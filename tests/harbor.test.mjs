import test from 'node:test'
import assert from 'node:assert/strict'
import { harbor, sail } from '../src/run/harbor/index.ts'
import { session } from '../src/run/shell.ts'
import { parseYaml, toYaml } from '../src/run/harbor/yaml.ts'

// The practice Docker and Kubernetes. The expected texts were recorded with Docker 29 and
// Kubernetes 1.37 on a real computer.
const flat = (s) => s.trimEnd().replaceAll('\n', '\\n')
function machine(setup, files = {}) {
  const made = harbor(),
    text = Object.entries(files).map(([name, t]) => `${name}=${flat(t)}`)
  const lines = setup.split('\n'),
    images = lines.filter((l) => l.startsWith('@image'))
  const shell = session(
    [...lines.filter((l) => !images.includes(l)), ...text, ...images].join('\n'),
    made.plug,
  )
  const run = (code) =>
    shell
      .run(code, false)
      .map((e) => e.out ?? e.error.text)
      .join('\n')
  return { ...made, shell, run }
}
const server = `page('/', () => 'Hive 4 weighs 31 kg')
page('/healthz', () => 'ok')
sleep(2)
listen(3000)
console.log('Ready on port 3000')`
const deployment = (name, { more = '', count = 2, image = 'hives:1' } = {}) => `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${name}
spec:
  replicas: ${count}
  selector:
    matchLabels: { app: ${name} }
  template:
    metadata:
      labels: { app: ${name} }
    spec:
      containers:
        - name: ${name}
          image: ${image}
${more}`
const service = (name) => `---
apiVersion: v1
kind: Service
metadata:
  name: ${name}
spec:
  selector: { app: ${name} }
  ports:
    - port: 80
      targetPort: 3000
`
const ready = `          readinessProbe:
            httpGet: { path: /healthz, port: 3000 }
            periodSeconds: 1
`
const crew = (files, options = '') =>
  machine(`@kube ${options}\n@image hives:1 server.js\n@image hives:2 server.js`, {
    'server.js': server,
    ...files,
  })

test('YAML is read and written like kubectl does it', () => {
  const text = 'a:\n- x: 1\n  y: "2"\n- z: |\n    one\n    two\nb: {}\nc: true\n'
  assert.equal(toYaml(parseYaml(text)[0]), text)
  assert.deepEqual(parseYaml('a: 1\n---\nb: [x, "y: z"] # note'), [{ a: 1 }, { b: ['x', 'y: z'] }])
  assert.throws(() => parseYaml('a:\n\t- b'), /line 2: found a tab character that violates indentation/)
})
test('layers are cached until a line or a file changes', () => {
  const { run } = machine('@docker', {
    Dockerfile:
      'FROM node:24-alpine\nWORKDIR /app\nCOPY package.json .\nRUN npm install\nCOPY . .\nCMD ["node", "server.js"]',
    'server.js': server,
    'package.json': '{"dependencies":{"express":"5"}}',
  })
  const cached = (s) => (s.match(/CACHED/g) ?? []).length
  assert.equal(cached(run('docker build -t hives .')), 0)
  assert.equal(cached(run('docker build -t hives .')), 4)
  assert.equal(cached(run('echo "// new" >> server.js; docker build -t hives .')), 3)
  assert.equal(cached(run('echo " " >> package.json; docker build -t hives .')), 1)
})
test('containers run, stop, fail and keep nothing without a volume', () => {
  const { run } = machine('@docker\n@image hives server.js\n@image broken broken.js', {
    'server.js': server,
    'broken.js': "console.log('Starting')\nthrow Error('DB_HOST is missing')",
  })
  run('docker run -d --name web -p 8080:3000 hives; sleep 3')
  assert.equal(run('curl localhost:8080'), 'Hive 4 weighs 31 kg')
  assert.match(
    run('docker ps'),
    /hives +"docker-entrypoint\.s…" +3 seconds ago +Up 3 seconds +0\.0\.0\.0:8080->3000\/tcp/,
  )
  run('docker exec web sh -c "echo 31 > /note"')
  assert.equal(run('docker exec web cat /note'), '31')
  run('docker rm -f web; docker run -d --name web hives; sleep 1')
  assert.equal(run('docker exec web cat /note'), "cat: can't open '/note': No such file or directory")
  run('docker volume create notes; docker run -d --name a -v notes:/data hives; sleep 1')
  run(
    'docker exec a sh -c "echo 31 > /data/note"; docker rm -f a; docker run -d --name b -v notes:/data hives; sleep 1',
  )
  assert.equal(run('docker exec b cat /data/note'), '31')
  run('docker run --name bad broken')
  assert.match(run('docker ps -a'), /Exited \(1\)/)
  assert.match(run('docker logs bad'), /Starting\n.*Error: DB_HOST is missing/s)
  assert.match(
    run('docker run -d -p 8080:3000 hives; docker run -d -p 8080:3000 hives'),
    /port is already allocated/,
  )
})
test('names work on a network of your own, and only there', () => {
  const { run } = machine('@docker\n@image hives server.js', { 'server.js': server })
  run(
    'docker pull -q alpine:3; docker network create apiary; docker run -d --name api --network apiary hives; docker run -d --name far hives; sleep 3',
  )
  assert.equal(
    run('docker run --rm --network apiary alpine:3 wget -qO- http://api:3000'),
    'Hive 4 weighs 31 kg',
  )
  assert.match(
    run('docker run --rm --network apiary alpine:3 wget -qO- http://far:3000'),
    /bad address 'far:3000'/,
  )
  assert.match(run('docker run --rm alpine:3 wget -qO- http://localhost:3000'), /Connection refused/)
})
test('Compose starts parts in order and waits for a healthy database', () => {
  const file = (condition) => `services:
  api:
    image: hives
    ports: ["8080:3000"]
    depends_on:
      db: { condition: ${condition} }
  db:
    image: postgres:18-alpine
    environment: { POSTGRES_PASSWORD: honey }
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 2s
`
  const parts = (condition) =>
    machine('@docker\n@image hives server.js', {
      'compose.yaml': file(condition),
      'server.js': "connect('db', 5432)\nlisten(3000)\npage('/', () => 'ok')",
    })
  const late = parts('service_healthy')
  assert.match(late.run('docker compose up -d'), /Container ann-db-1 Healthy/)
  assert.match(late.run('sleep 1; docker compose ps'), /ann-api-1 .*Up/)
  const early = parts('service_started')
  early.run('docker compose up -d; sleep 1')
  assert.doesNotMatch(early.run('docker compose ps'), /api/)
  assert.match(early.run('docker compose ps -a'), /ann-api-1 .*Exited \(1\)/)
})
test('mistakes in a manifest get the answers of a real server', () => {
  const good = deployment('web'),
    { run } = crew({
      'typo.yaml': good.replace('replicas', 'replica'),
      'word.yaml': good.replace('replicas: 2', 'replicas: "two"'),
      'pair.yaml': good.replace('labels: { app: web }', 'labels: { app: wbe }'),
      'kind.yaml': good.replace('kind: Deployment', 'kind: Deploymnt'),
      'pad.yaml': good.replace('  selector', '   selector'),
    })
  const says = (file, text) => assert(run('kubectl apply -f ' + file).includes(text), file)
  says('typo.yaml', 'strict decoding error: unknown field "spec.replica"')
  says(
    'word.yaml',
    'json: cannot unmarshal string into Go struct field DeploymentSpec.spec.replicas of type int32',
  )
  says(
    'pair.yaml',
    'spec.template.metadata.labels: Invalid value: {"app":"wbe"}: `selector` does not match template `labels`',
  )
  says(
    'kind.yaml',
    'no matches for kind "Deploymnt" in version "apps/v1"\nensure CRDs are installed first',
  )
  says(
    'pad.yaml',
    'error: error parsing pad.yaml: error converting YAML to JSON: yaml: line 6: did not find expected key',
  )
  assert.equal(run('kubectl get pods'), 'No resources found in default namespace.')
})
test('what the real tools have and this one lacks isn’t called a mistake', () => {
  const { run } = crew({
    'pod.yaml': `apiVersion: v1
kind: Pod
metadata: { name: a }
spec: { hostPID: true, containers: [{ name: a, image: nginx:alpine }] }`,
    'place.yaml': deployment('web').replace(
      '      containers:',
      '      image: hives:1\n      containers:',
    ),
    'limits.yaml': 'apiVersion: v1\nkind: LimitRange\nmetadata: { name: a }',
  })
  assert.match(run('kubectl apply -f pod.yaml'), /real cluster knows the field spec\.hostPID/)
  assert.match(run('kubectl apply -f limits.yaml'), /real cluster knows the kind LimitRange/)
  // The same word in the wrong place stays a mistake.
  assert.match(run('kubectl apply -f place.yaml'), /unknown field "spec\.template\.spec\.image"/)
  assert.match(run('kubectl debug a'), /isn't part of this practice cluster/)
  assert.match(run('kubectl gett pods'), /unknown command "gett" for "kubectl"/)
  assert.equal(run('kubectl get pods --watch'), '^C')
  const docker = machine('@docker', {
    'compose.yaml': 'services:\n  a: { image: "nginx:alpine", logging: { driver: local } }',
    Dockerfile: 'FROM alpine:3\nONBUILD RUN ls',
  })
  assert.match(docker.run('docker compose up -d'), /logging isn't part of this practice shell/)
  assert.match(docker.run('docker build .'), /ONBUILD isn't part of this practice shell/)
  const bare = machine('@docker', { Dockerfile: '# Later\n' })
  assert.match(bare.run('docker build .'), /the Dockerfile cannot be empty/)
  assert.match(docker.run('docker swarm init'), /isn't part of this practice shell/)
  assert.match(docker.run('docker biuld .'), /unknown command: docker biuld/)
})
test('pods that can’t start say why', () => {
  const set = (more) => deployment('web', { count: 1, more })
  const state = (file, options) => {
    const { run } = crew({ 'web.yaml': file, 'bad.js': "throw Error('no')" }, options)
    run('kubectl apply -f web.yaml; sleep 45')
    return [run('kubectl get pods'), run('kubectl describe pod')]
  }
  const [a, b] = state(set('').replace('hives:1', 'hives:one'))
  assert.match(a, /0\/1 +ImagePullBackOff +0 /)
  assert.match(b, /Failed to pull image "hives:one"/)
  const [c, d] = state(set('          envFrom:\n            - configMapRef: { name: units }\n'))
  assert.match(c, /CreateContainerConfigError/)
  assert.match(d, /Error: configmap "units" not found/)
  const [e, f] = state(set('          resources:\n            requests: { memory: 200Gi }\n'))
  assert.match(e, /Pending/)
  assert.match(
    f,
    /0\/4 nodes are available: 1 node\(s\) had untolerated taint\(s\), 3 Insufficient memory/,
  )
  const [g, h] = state(set('          command: ["node", "-e", "throw Error(1)"]\n'))
  assert.match(g, /CrashLoopBackOff +3 \(/)
  assert.match(h, /Back-off restarting failed container web/)
})
test('a readiness check keeps requests away from pods that aren’t ready', () => {
  const lost = (more) => {
    const { run, crew: c } = crew({ 'web.yaml': deployment('web', { more, count: 3 }) + service('web') })
    run('kubectl apply -f web.yaml; sleep 10')
    const load = { rate: 30, url: 'http://web', ok: 0, failed: 0, history: [], shed: 0 }
    c.loads.push(load)
    assert.match(
      run('kubectl set image deployment/web web=hives:2; kubectl rollout status deployment/web'),
      /deployment "web" successfully rolled out$/,
    )
    return load.failed
  }
  assert(lost('') > 20)
  assert.equal(lost(ready), 0)
})
test('a rollout that can’t finish keeps the old pods, and undo brings the old version back', () => {
  const { run } = crew({ 'web.yaml': deployment('web', { more: ready, count: 3 }) })
  run('kubectl apply -f web.yaml; sleep 10; kubectl set image deployment/web web=hives:3; sleep 20')
  assert.match(run('kubectl get deployment web'), /web +3\/3 +1 +3 /)
  assert.match(
    run('kubectl rollout status deployment/web --timeout=5s'),
    /error: timed out waiting for the condition/,
  )
  assert.equal(run('kubectl rollout undo deployment/web'), 'deployment.apps/web rolled back')
  assert.match(
    run('kubectl rollout history deployment/web'),
    /REVISION +CHANGE-CAUSE\n2 +<none>\n3 +<none>/,
  )
})
test('a dead machine is noticed after 50 seconds, and its pods move five minutes later', () => {
  const { run, crew: c } = crew({ 'web.yaml': deployment('web', { count: 3 }) })
  run('kubectl apply -f web.yaml; sleep 5')
  c.nodes.find((n) => n.name === 'node-1').up = false
  assert.doesNotMatch(run('sleep 45; kubectl get nodes'), /NotReady/)
  assert.match(run('sleep 10; kubectl get nodes'), /node-1 +NotReady/)
  assert.equal(run('sleep 240; kubectl get pods').match(/Running/g).length, 3)
  const after = run('sleep 65; kubectl get pods')
  assert.match(after, /Terminating/)
  assert.equal(after.match(/Running/g).length, 3)
})
test('more visitors bring more pods, and they stay for five minutes', () => {
  const { run, crew: c } = crew(
    {
      'web.yaml':
        deployment('web', {
          more: ready + '          resources:\n            requests: { cpu: 200m }\n',
        }).replace('hives:1', 'slow:1') + service('web'),
      'slow.js': 'work(40)\n' + server,
    },
    'metrics\n@image slow:1 slow.js',
  )
  run('kubectl apply -f web.yaml; kubectl autoscale deployment web --cpu=50% --min=2 --max=8; sleep 40')
  const count = () => +run('kubectl get deployment web -o jsonpath={.spec.replicas}')
  const load = { rate: 20, url: 'http://web', ok: 0, failed: 0, history: [], shed: 0 }
  c.loads.push(load)
  run('sleep 20')
  assert.equal(count(), 6)
  run('sleep 20')
  assert.equal(count(), 8)
  load.rate = 1
  run('sleep 240')
  assert.equal(count(), 8)
  run('sleep 100')
  assert.equal(count(), 2)
})
test('a budget stops a drain that would take too many pods', () => {
  const { run } = crew({
    'web.yaml':
      deployment('web', { more: ready, count: 3 }) +
      `---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: web }
spec:
  minAvailable: 3
  selector:
    matchLabels: { app: web }`,
  })
  run('kubectl apply -f web.yaml; sleep 8')
  assert.match(
    run('kubectl drain node-1 --ignore-daemonsets --timeout=20s'),
    /Cannot evict pod as it would violate the pod's disruption budget/,
  )
  run('kubectl scale deployment web --replicas=4; sleep 8')
  assert.match(run('kubectl drain node-1 --ignore-daemonsets'), /node\/node-1 drained$/)
})
test('a StatefulSet keeps its names and its data', () => {
  const { run } = crew({
    'db.yaml': `apiVersion: v1
kind: Service
metadata: { name: db }
spec:
  clusterIP: None
  selector: { app: db }
  ports: [{ port: 5432 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: db }
spec:
  serviceName: db
  replicas: 2
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      containers:
        - name: db
          image: hives:1
          volumeMounts: [{ name: data, mountPath: /data }]
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests: { storage: 1Gi }`,
  })
  run('kubectl apply -f db.yaml; sleep 15; kubectl exec db-1 -- sh -c "echo 31 > /data/w"')
  run('kubectl delete pod db-1; sleep 5')
  assert.equal(run('kubectl exec db-1 -- cat /data/w'), '31')
  run('kubectl scale statefulset db --replicas=1; sleep 40')
  assert.doesNotMatch(run('kubectl get pods'), /db-1/)
  assert.match(run('kubectl get pvc'), /data-db-1 +Bound/)
})
test('rights and network rules apply to who asks', () => {
  const { run } = crew({
    'web.yaml': deployment('web') + service('web'),
    'api.yaml': deployment('api') + service('api'),
    'rule.yaml': `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: api }
spec:
  podSelector:
    matchLabels: { app: api }
  ingress:
    - from:
        - podSelector:
            matchLabels: { app: web }`,
  })
  run('kubectl apply -f web.yaml -f api.yaml -f rule.yaml; sleep 8')
  assert.equal(
    run('kubectl exec deploy/web -- wget -qO- http://api').split('\n').at(-1),
    'Hive 4 weighs 31 kg',
  )
  assert.match(
    run('kubectl run guest --rm -i --restart=Never --image=busybox -- wget -qO- -T 3 http://api'),
    /download timed out/,
  )
  run(
    'kubectl create serviceaccount robot; kubectl create role ship --verb=get,patch --resource=deployments',
  )
  run('kubectl create rolebinding robot --role=ship --serviceaccount=default:robot')
  const can = (what) => run(`kubectl auth can-i ${what} --as=system:serviceaccount:default:robot`)
  assert.equal(can('patch deployments'), 'yes')
  assert.equal(can('get secrets'), 'no')
})
test('an overlay changes a few lines and leaves the rest', () => {
  const { run } = crew({
    'base/web.yaml': deployment('web') + service('web'),
    'base/kustomization.yaml': 'resources: [web.yaml]',
    'prod/kustomization.yaml':
      'resources: [../base]\nnamespace: prod\nreplicas: [{ name: web, count: 5 }]\nimages: [{ name: hives, newTag: "2" }]',
  })
  run('kubectl create namespace prod; kubectl apply -k prod; sleep 5')
  assert.match(run('kubectl get deployment -n prod -o wide'), /web +5\/5 .* hives:2 /)
  assert.match(run('kubectl get service web -n prod'), /web +ClusterIP/)
})
test('the editor marks the line that an error names', () => {
  const list = sail({
    lang: 'docker',
    before: '@docker\n> docker build .\n> docker images',
    code: 'FROM node:24-alpine\nCOPPY . .',
  })
  assert.equal(list.find((e) => e.at)?.at, 2)
  // Nothing else runs after a file that was refused.
  assert.deepEqual(
    list.filter((e) => e.tone === 'note').map((e) => e.out),
    ['$ docker build .'],
  )
})
