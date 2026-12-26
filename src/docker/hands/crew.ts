import { hands, sim, type Page } from '../../read/model.ts'
import { shell, yaml } from '../../run/model.ts'

const web = `web.js=page('/', () => 'Hive 4 weighs 31 kg')\\nlisten(3000)`
const crew = (name: string, more = '') =>
  `apiVersion: apps/v1\\nkind: Deployment\\nmetadata: {name: ${name}}\\nspec:\\n  replicas: 2\\n  selector:\\n    matchLabels: {app: ${name}}\\n  template:\\n    metadata:\\n      labels: {app: ${name}}\\n    spec:\\n      containers:\\n        - name: ${name}\\n          image: bees/${name}:1${more}\\n---\\napiVersion: v1\\nkind: Service\\nmetadata: {name: ${name}}\\nspec:\\n  selector: {app: ${name}}\\n  ports:\\n    - {port: 80, targetPort: 3000}`

export default {
  1639: [
    hands(
      'Who reads which note?',
      'You only change the wish. Press Step, and each of the three does what it finds on the board. Tap one of them to send it home, or a pod to cross it out.',
      sim(
        'noteboard',
        {},
        'Three pods should run while a fourth note waits for a machine. Who has to be missing?',
        'running=3 waiting=1',
      ),
    ),
    hands(
      'A wish that contradicts itself',
      'The Deployment looks for pods with the label `web`, but its own mold makes pods with another one. The cluster notices and refuses the whole file.',
      yaml(
        `apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
  replicas: 3
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      # Change this label, so that it matches the one above.
      labels: {app: hives}
    spec:
      containers:
        - name: web
          image: bees/web:1`,
        'Read the refusal and give the pods the label `app: web`.',
        'labels: {app: hives} ~> labels: {app: web}',
        '/web +3/3/',
        `${web}
@kube
@image bees/web:1 web.js
@save web.yaml
> kubectl apply -f web.yaml
> sleep 8
> kubectl get pods
> kubectl delete pod -l app=web --wait=false
> sleep 8
> kubectl get deployment web`,
      ),
      'In between, all three pods get deleted. Look at the last line: a moment later, there are three again, without anybody asking for them.',
    ),
  ],
  1640: [
    hands(
      'Follow one call',
      'Everything has been set up, and the page still doesn’t load. Open it and see how far the call gets. Tap a pod to make it busy, or replace all of them.',
      sim(
        'onename',
        {},
        'Repair the Service. Then get answers from six different addresses under the same name.',
        'seen>=6 ok=1',
      ),
    ),
    hands(
      'One door, two programs',
      'The Ingress sorts calls by their path. Whoever asks for `/api` should get the bare number from the API, and not the page made for people.',
      yaml(
        `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata: {name: hives}
spec:
  rules:
    - host: hives.example
      http:
        paths:
          - path: /
            pathType: Prefix
            backend: {service: {name: web, port: {number: 80}}}
          - path: /api
            pathType: Prefix
            # Change the name: calls for /api belong to api.
            backend: {service: {port: {number: 80}, name: web}}`,
        'Send everything under `/api` to the Service `api`.',
        '{number: 80}, name: web} ~> {number: 80}, name: api}',
        '/kg\\s31/',
        `web.js=page('/', () => 'Hive 4 weighs 31 kg')\\npage('/api', () => 'Not found, sorry')\\nlisten(3000)
api.js=page('/api', () => '31')\\nlisten(3000)
site.yaml=${crew('web')}\\n---\\n${crew('api')}
@kube ingress
@image bees/web:1 web.js
@image bees/api:1 api.js
@save door.yaml
> kubectl apply -f door.yaml
> kubectl apply -f site.yaml && sleep 8
> curl http://hives.example/
> curl http://hives.example/api`,
      ),
      'The longer path wins. That’s why `/` may stay in the list and catch everything else.',
    ),
  ],
  1641: [
    hands(
      'One image, two rooms',
      'Test and Live run the same image and have different notes. Change the unit for Live and wait. Then try the other ways of handing the note over.',
      sim(
        'twoplaces',
        {},
        'Get the page in Live to show pounds without a single restart.',
        'lb=1 restarts=0',
      ),
    ),
    hands(
      'Hand over the password',
      'In a Secret, `data` is meant for values that are already written in base64. This one isn’t, so the cluster refuses the file. For plain text, there’s another word.',
      yaml(
        `apiVersion: v1
kind: Secret
metadata: {name: db}
# Change data to stringData, and plain text is fine.
data: {password: honey}
---
apiVersion: v1
kind: Pod
metadata: {name: api}
spec:
  containers:
    - name: api
      image: bees/api:1
      env:
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef: {name: db, key: password}`,
        'Read the refusal, and write `stringData` in place of `data`.',
        'data: {password ~> stringData: {password',
        'got a password with 5 letters',
        `api.js=console.log('I got a password with ' + env.DB_PASSWORD.length + ' letters')\\nlisten(3000)
@kube
@image bees/api:1 api.js
@save api.yaml
> kubectl apply -f api.yaml
> sleep 6
> kubectl logs api
> kubectl get secret db -o jsonpath='{.data.password}'; echo`,
      ),
      'Look at the last line. The cluster has turned your text into base64 by itself. It’s the same word in other letters, and nothing more.',
    ),
  ],
  1642: [
    hands(
      'Eight pods, four machines',
      'The pods arrive one by one, and you see the points the scheduler gives. In the end, two are left standing, although most machines have little to do.',
      sim(
        'seating',
        {},
        'Seat all eight, and never two copies of web on one machine.',
        'seated>=8 pairs=0',
      ),
    ),
    hands(
      'A little too tight',
      'This program needs about 100 MB. Its limit is 64. Watch what the cluster does with a program that takes more than it may have.',
      yaml(
        `apiVersion: apps/v1
kind: Deployment
metadata: {name: api}
spec:
  replicas: 1
  selector:
    matchLabels: {app: api}
  template:
    metadata:
      labels: {app: api}
    spec:
      containers:
        - name: api
          image: bees/api:1
          resources:
            requests: {cpu: 100m, memory: 64Mi}
            # Try more memory here, such as 256Mi.
            limits: {memory: 64Mi}`,
        'Find the reason in the output. Then raise the limit to `256Mi`.',
        'limits: {memory: 64Mi} ~> limits: {memory: 256Mi}',
        '/1/1 +Running +0/',
        `api.js=console.log('Loading the weights of a year')\\nsleep(1)\\nuse(100)\\npage('/', () => 'ok')\\nlisten(3000)
@kube
@image bees/api:1 api.js
@save api.yaml
> kubectl apply -f api.yaml
> sleep 20
> kubectl get pods
> kubectl describe pod -l app=api | grep -A 3 "Last State"`,
      ),
      'OOM stands for “out of memory”. The program itself never notices, so its log simply ends in the middle.',
    ),
  ],
  1643: [
    hands(
      'Three evenings on film',
      'Each evening is filmed, with one picture every two seconds. Red bars are visitors who got nothing. Choose what happens tonight, and which precautions you take.',
      sim('filmstrip', {}, 'Get through all three evenings without losing a visitor.', 'nights>=3'),
    ),
    hands(
      'How many may be missing?',
      'Version 2 needs three seconds to start. This file allows two of the two pods to be missing during the change. A small loop opens the page once a second.',
      yaml(
        `apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
  replicas: 2
  strategy:
    # Change this to 0: nobody leaves before a new one is ready.
    rollingUpdate: {maxSurge: 1, maxUnavailable: 2}
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: bees/web:1
          readinessProbe:
            httpGet: {path: /, port: 3000}
            periodSeconds: 1`,
        'Don’t let any old pod leave too early: set `maxUnavailable` to `0`.',
        'maxUnavailable: 2 ~> maxUnavailable: 0',
        '/(Version \\d\\s*){6}/',
        `v1.js=page('/', () => 'Version 1')\\nlisten(3000)
v2.js=sleep(3)\\npage('/', () => 'Version 2')\\nlisten(3000)
door.yaml=apiVersion: v1\\nkind: Service\\nmetadata: {name: web}\\nspec:\\n  selector: {app: web}\\n  ports:\\n    - {port: 80, targetPort: 3000}\\n---\\napiVersion: networking.k8s.io/v1\\nkind: Ingress\\nmetadata: {name: web}\\nspec:\\n  rules:\\n    - host: hives.example\\n      http:\\n        paths:\\n          - path: /\\n            pathType: Prefix\\n            backend: {service: {name: web, port: {number: 80}}}
@kube ingress
@image bees/web:1 v1.js
@image bees/web:2 v2.js
@save web.yaml
> kubectl apply -f web.yaml
> kubectl apply -f door.yaml && sleep 8
> kubectl set image deployment/web web=bees/web:2
> for i in 1 2 3 4 5 6; do curl -sf hives.example || echo "Nobody there"; sleep 1; done`,
      ),
      'With 0, the change takes a little longer, because the pods take turns. Nobody notices it, though.',
    ),
  ],
  1644: [
    hands(
      'Four patients',
      'Four parts of the site don’t run, each for a different reason. Look first, with the commands below the terminal or your own. Then repair the file and apply it.',
      sim('crewdesk', {}, 'Heal all four.', 'healthy>=4'),
    ),
    hands(
      'What does the last line say?',
      'Somebody has rolled out an image that doesn’t exist. The first commands show how you’d find out. The one below the comment should repair it.',
      shell(
        `kubectl create deployment web --image=bees/web:v2
sleep 20

kubectl get pods
kubectl describe pod -l app=web | grep "Failed to pull"

# Which tags are there? 1 and 2. Change v2 to one of them.
kubectl set image deployment/web web=bees/web:v2
sleep 8
kubectl get pods`,
        'The tag is called `2`, not `v2`. Repair the last `set image`.',
        'web=bees/web:v2 ~> web=bees/web:2',
        '/1/1 +Running/',
        `${web}\n@kube\n@image bees/web:1 web.js\n@image bees/web:2 web.js`,
      ),
      'One wrong letter, and the word in the list says ImagePullBackOff. The message behind it names the image, so you can compare it letter by letter.',
    ),
  ],
} as Record<number, [Page, Page]>
