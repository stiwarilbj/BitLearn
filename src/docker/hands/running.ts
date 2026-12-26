import { hands, sim, type Page } from '../../read/model.ts'
import { yaml } from '../../run/model.ts'

const web = `page('/', () => 'Hive 4 weighs 31 kg')\\nlisten(3000)`
const small = (name: string, port = 3000, count = 1) =>
  `apiVersion: apps/v1\\nkind: Deployment\\nmetadata: {name: ${name}}\\nspec:\\n  replicas: ${count}\\n  selector:\\n    matchLabels: {app: ${name}}\\n  template:\\n    metadata:\\n      labels: {app: ${name}}\\n    spec:\\n      containers:\\n        - name: ${name}\\n          image: bees/${name}:1\\n---\\napiVersion: v1\\nkind: Service\\nmetadata: {name: ${name}}\\nspec:\\n  selector: {app: ${name}}\\n  ports:\\n    - {port: ${port}}`

export default {
  1645: [
    hands(
      'Whose disk is it?',
      'Write a few notes into one of the three pods and throw it away. Then do the same with the other kind.',
      sim(
        'lockers',
        {},
        'Get notes back twice: after throwing a pod away, and after going down to one copy and up again.',
        'back>=1 shelf>=1',
      ),
    ),
    hands(
      'One folder off',
      'The program counts its starts in the folder `/data`. The disk is there, too, but it’s been attached to a different folder. So the count begins at 1 every time.',
      yaml(
        `apiVersion: apps/v1
kind: StatefulSet
metadata: {name: db}
spec:
  serviceName: db
  selector: {matchLabels: {app: db}}
  template:
    metadata:
      labels: {app: db}
    spec:
      containers:
        - name: db
          image: bees/db:1
          volumeMounts:
            # Change the path to the folder that the program uses.
            - {name: disk, mountPath: /var/db}
  volumeClaimTemplates:
    - metadata: {name: disk}
      spec:
        accessModes: [ReadWriteOnce]
        resources: {requests: {storage: 1Gi}}`,
        'Attach the disk to `/data`, so that the count survives.',
        'mountPath: /var/db ~> mountPath: /data',
        'Start number 2',
        `db.js=append('/data/starts', 'x')\\nconsole.log('Start number ' + read('/data/starts').split('x').slice(1).length)\\nlisten(5432)
@kube
@image bees/db:1 db.js
@save db.yaml
> kubectl apply -f db.yaml
> sleep 10
> kubectl logs db-0
> kubectl delete pod db-0
> sleep 8
> kubectl logs db-0`,
      ),
      'Nobody warned you. A disk in the wrong folder looks perfectly healthy, until the first pod is replaced. So try it once before real data moves in.',
    ),
  ],
  1646: [
    hands(
      'One night, minute by minute',
      'Each bar is a report. While the big backup runs, a report takes 45 minutes in place of 12. Choose how often it starts, and what happens if the last one isn’t done.',
      sim(
        'nightshift',
        {},
        'Send the controllers away, too. Still: never two at once, none cut off, and at least 13 finished.',
        'out=1 most=1 cut=0 done>=13',
      ),
    ),
    hands(
      'It gives up too early',
      'The report needs the database, which only wakes up a few seconds later. With this file, the job has a single attempt, and it’s over before the database is there.',
      yaml(
        `apiVersion: batch/v1
kind: Job
metadata: {name: report}
spec:
  # Change this: how often may it try again?
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: report
          image: bees/report:1`,
        'Allow a few more attempts, such as `4`, and compare the lists.',
        'backoffLimit: 0 ~> backoffLimit: 4',
        '/report +Complete +1\\/1/',
        `report.js=connect('db', 5432)\\nconsole.log('40 hives gained 12 kg')
db.js=listen(5432)
db.yaml=${small('db', 5432)}
@kube
@image bees/report:1 report.js
@image bees/db:1 db.js
@save report.yaml
> kubectl apply -f report.yaml
> sleep 4
> kubectl apply -f db.yaml
> sleep 40
> kubectl get pods -l job-name=report
> kubectl get job report`,
      ),
      'The first attempt stays in the list, with its error. The second one started ten seconds later and found the database awake.',
    ),
  ],
  1647: [
    hands(
      'Draw the rush yourself',
      'The blue line shows the visitors. Drag it with your finger, or take one of the two days. The green area is the room in all pods that are ready.',
      sim(
        'drawday',
        {},
        'At least 150 visitors a second at the peak, nobody turned away, and no more than 280 pod minutes.',
        'lost=0 paid<=280 top>=150',
      ),
    ),
    hands(
      'Percent of nothing',
      'Fifteen people a second open the page, and the autoscaler should add pods. It can’t. Somebody has switched off the line it needs for its percentages.',
      yaml(
        `apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: bees/web:1
          # Try the next line without its # sign.
          # resources: {requests: {cpu: 200m}}`,
        'Say what a pod asks for, and watch the last list grow.',
        '# resources: ~> resources:',
        '/cpu: \\d+%\\/50% +1 +6 +[2-6]/',
        `web.js=page('/', () => { work(40)\\n return 'Hive 4 weighs 31 kg' })\\nlisten(3000)
@kube metrics
@image bees/web:1 web.js
@load 15 http://web
@save web.yaml
> kubectl apply -f web.yaml
> kubectl expose deployment web --port=80 --target-port=3000
> kubectl autoscale deployment web --cpu=50% --min=1 --max=6
> sleep 100
> kubectl get hpa`,
      ),
      'In the column TARGETS, there’s a number now in place of `<unknown>`. It’s the most common reason why an autoscaler does nothing at all.',
    ),
  ],
  1648: [
    hands(
      'Close the holes',
      'Every hole is a right. Tap one to close it, and the cluster tries all seven commands again. Tap a line to read what it says.',
      sim(
        'punchcard',
        {},
        'Both jobs still work, and a thief can’t do any of the five things.',
        'jobs=2 harm=0',
      ),
    ),
    hands(
      'The guest list of the database',
      'There’s a list for db now, but the wrong name is on it. The guest page gets in, and the API waits in front of a closed door.',
      yaml(
        `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: db}
spec:
  podSelector:
    matchLabels: {app: db}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            # Change the name: only api may talk to db.
            matchLabels: {app: web}
      ports:
        - {port: 5432}`,
        'Put `api` on the list in place of `web`.',
        'matchLabels: {app: web} ~> matchLabels: {app: api}',
        '/api: 31 kg\\s+web: no answer/',
        `web.js=${web}
db.js=page('/', () => '31 kg')\\nlisten(5432)
site.yaml=${small('web')}\\n---\\n${small('api')}\\n---\\n${small('db', 5432)}
@kube
@image bees/web:1 web.js
@image bees/api:1 web.js
@image bees/db:1 db.js
@save guests.yaml
> kubectl apply -f guests.yaml
> kubectl apply -f site.yaml && sleep 8
> echo "api: $(kubectl exec deploy/api -- wget -qO- -T 2 http://db:5432 2>/dev/null || echo no answer)"
> echo "web: $(kubectl exec deploy/web -- wget -qO- -T 2 http://db:5432 2>/dev/null || echo no answer)"`,
      ),
      'The rule hangs on db, not on web. That way, a new program can’t get in either, even if nobody has thought of it yet.',
    ),
  ],
  1649: [
    hands(
      'The robot and the night shift',
      'Left is what Git says, right is what’s really there. Commit something, or meddle with the cluster directly. Then wait for the robot.',
      sim(
        'twonotes',
        {},
        'Let the robot repair a change made at night. Then undo a release with Git alone.',
        'healed>=1 undone>=1 same=1',
      ),
    ),
    hands(
      'A release in one line',
      'This is the whole file for Live. Everything else comes from the base. `kubectl diff` shows what would change, before anything does.',
      yaml(
        `resources: [../base]
images:
  - name: bees/web
    # Change the tag: Test has been fine with version 2.
    newTag: "1"
replicas:
  - {name: web, count: 3}`,
        'Release version `2`, and look for it in the list at the end.',
        'newTag: "1" ~> newTag: "2"',
        '/3\\/3.*bees\\/web:2/',
        `web.js=${web}
base/web.yaml=${small('web')}
base/kustomization.yaml=resources: [web.yaml]
live/
@kube
@image bees/web:1 web.js
@image bees/web:2 web.js
@save live/kustomization.yaml
> kubectl apply -k base && sleep 6
> kubectl diff -k live | grep "^[-+] "
> kubectl apply -k live && sleep 10
> kubectl get deployment web -o wide`,
      ),
      'Lines with a minus go, lines with a plus come. This one line is also the whole release in the history, together with a name and a date.',
    ),
  ],
  1650: [
    hands(
      'Twelve minutes of a Saturday',
      'All of it is real, except for the bees: pods, probes and visitors come from the same practice cluster as before. Decide what to prepare, and let it run.',
      sim(
        'warmday',
        {},
        'Answer everybody, with at most four copies on a quiet morning.',
        'over=1 lost=0 copies<=4',
      ),
    ),
    hands(
      'The last look at the machines',
      'Before the big day, one machine gets an update and has to be emptied. This budget says that both copies must stay, always. So neither of them may move.',
      yaml(
        `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: {name: web}
spec:
  # Change this: with 1, one of the two may move.
  minAvailable: 2
  selector:
    matchLabels: {app: web}`,
        'Let the machine get empty, with one copy staying at any time.',
        'minAvailable: 2 ~> minAvailable: 1',
        'node/node-1 drained',
        `web.js=${web}
web.yaml=${small('web', 3000, 2)}
@kube
@image bees/web:1 web.js
@save budget.yaml
> kubectl apply -f budget.yaml
> kubectl apply -f web.yaml && sleep 8
> kubectl get pdb
> kubectl drain node-1 --ignore-daemonsets --timeout=15s
> kubectl get pods -o wide`,
      ),
      'The column ALLOWED DISRUPTIONS tells you beforehand. If there’s a 0, no machine will ever get empty, and the update waits with it.',
    ),
  ],
} as Record<number, [Page, Page]>
