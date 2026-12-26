import {
  page,
  lesson,
  walk,
  choose,
  flip,
  parts,
  cheat,
  versus,
  lengths,
  columns,
  code,
  strip,
  runs,
  loop,
  term,
  branch,
  wire,
} from '../../read/model.ts'

const wish = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: bees/web:1`

export default {
  1639: lesson(
    [
      page(
        'The night of the hailstorm',
        `Alma’s site did so well that forty clubs use it now. At two in the morning, hail takes out the power in the room with the only server, and all forty are offline until somebody wakes up. Docker can restart a container. It can’t replace a computer.

[[Kubernetes]] makes several machines act like one. You don’t tell it what to do. You hand in a wish, such as “three copies of web, always”, and it looks after that wish day and night, even if a machine disappears.`,
        wire(
          'You:0:1|Cluster:1:1|north:2:0|south:2:1|west:2:2',
          '0>1 three copies, always|1>2 one here|1>3 one here|1>4 one here',
          [1],
        ),
      ),
      page(
        'The wish, line by line',
        `A wish is a YAML file, much like the one for Compose. This one is a [[Deployment]], the usual kind for a program that should always be there. The smallest thing it deals with is a [[pod]]: one container, or a few that belong together.`,
        walk(
          'What it is=Every wish names its kind and has a name of its own. That’s how you find it again.|How many=This is the number you’ll change most often. The rest mostly stays.|Which ones are mine=The Deployment counts the pods with this label. It doesn’t remember names.|The mold=From here on, the file describes one pod. Every copy is made from it, label included.|What runs=The image, as before. The cluster fetches it on whichever machine gets the pod.',
          (i) => code(wish, [[0, 1, 2, 3], [5], [6, 7], [8, 9, 10], [11, 12, 13, 14]][i]),
        ),
      ),
    ],
    [
      page(
        'Nobody gives orders',
        `You’d expect a boss who tells the machines what to do. There isn’t one. In the middle, there’s only a board with notes, the [[API server]], and a few programs around it that keep reading it.

Each of them looks after one thing. One compares the number of pods with the wish and pins up what’s missing. The next one writes a machine on every note that doesn’t have one. And on each machine, a [[kubelet]] looks for its own name and starts what’s written there. Nobody waits for anybody. If one of them crashes, it simply reads the board again afterward.`,
        loop('Read the wish|Look what’s there|Do one small thing|Look again'),
      ),
      page(
        'What if one of them is missing?',
        `Since they only talk through the board, each part can fail on its own. What stops then says a lot about what the part is good for.`,
        choose(
          'API server|scheduler|controllers|kubelet on north',
          [
            'Without the {}, nobody can read or change a wish. `kubectl` gets no answer. But all pods keep running, and visitors don’t notice.',
            'Without the {}, running pods don’t care. Only new ones wait, with the status Pending.',
            'Without the {}, nobody counts anymore. If a pod disappears, nobody replaces it.',
            'Without the {}, this one machine doesn’t report in. After a while, its pods are started somewhere else.',
          ],
          (i) =>
            strip(
              ['visitors|new wishes', 'visitors|new pods', 'visitors|repairs', 'visitors|north'][i],
              [1],
              'fine|stopped',
            ),
        ),
      ),
    ],
    [
      page(
        'Half a dozen commands for every day',
        `You talk to the cluster with one program, \`kubectl\`, and that one only talks to the board. Most of its commands are built alike: a verb, a kind of thing, a name. So once you know \`get pods\`, you also know \`get services\` and \`delete pod web-x7k2p\`.

Keep the files with your wishes in Git. What you’ve only typed, nobody will remember next month.`,
        cheat(
          'kubectl every day',
          'Hand in a wish: `kubectl apply -f web.yaml`|See what’s there: `kubectl get pods`|Look closely: `kubectl describe pod web-x7k2p`|Listen: `kubectl logs deployment/web`|Step inside: `kubectl exec -it web-x7k2p -- sh`|Before you apply: `kubectl diff -f web.yaml`',
        ),
      ),
    ],
  ),
  1640: lesson(
    [
      page(
        'Addresses with a short life',
        `Every pod gets an address of its own, such as 10.244.2.3. It lasts as long as the pod, which is often only until the next version. So nobody who wants to call web tomorrow should write that number down.

A [[Service]] solves this. It has a name and an address that stay, and behind them it keeps a list of all pods that are there right now. Whoever calls \`http://web\` ends up at one of them. Which one doesn’t matter, because they’re all alike.`,
        wire(
          'api:0:1|web:1:1|10.244.1.4:2:0|10.244.2.3:2:1|10.244.3.3:2:2',
          '0>1 http://web|1>2 this time|1>3 next time|1>4 or here',
          [1],
        ),
      ),
      page(
        'Three lines that have to match',
        `The file for a Service is short. If it doesn’t work, the cause is almost always one of these three lines.`,
        parts(
          'stack',
          '`selector: {app: web}`=It looks for pods with this label, letter by letter. If there are none, its list stays empty, and nobody complains.|`port: 80`=The door of the Service itself. Whoever calls `http://web` knocks here.|`targetPort: 3000`=The door of the program inside the pod. If you leave this line out, the number from `port` is used, and for many programs that’s the wrong one.',
        ),
      ),
    ],
    [
      page(
        'There, but not ready',
        `A pod that has just started may need a few seconds to load. Another one may be drowning in work. Both are there, but they shouldn’t get visitors.

That’s what the [[readiness probe]] is for: a small page such as \`/healthz\`, which the kubelet asks for every few seconds. As long as the answer is good, the pod is on the list of the Service. Otherwise it’s taken off the list and left alone until it feels better. Without such a question, a pod counts as ready the moment it runs.`,
        runs('The pod:starts starts works works drowns works|On the list:- - yes yes - yes', [4], true),
      ),
      page(
        'Four ways in',
        `So far, web can only be called from inside the cluster. For visitors from outside, there are several ways, from improvised to proper.`,
        choose(
          'ClusterIP|NodePort|LoadBalancer|Ingress',
          [
            'A Service of the type {} is the normal case. It can only be reached from inside, which is just right for a database.',
            'With {}, every machine opens the same high port, such as 30080. That’s fine for trying something out, but not a pretty address.',
            'With {}, the cloud provider sets up a public address for this one Service, and usually bills each of them.',
            'An {} is one door for many Services. It sorts by host name and path, and takes care of the certificate.',
          ],
          (i) =>
            [
              wire('web:0:0|db:1:0', '0>1 db, port 5432', [1], '0:0:1:0:Cluster'),
              wire('You:0:0|north:1:0|web:2:0', '0>1 port 30080|1>2 port 3000', [1]),
              wire('You:0:0|Balancer:1:0|web:2:0', '0>1 203.0.113.9|1>2 port 3000', [1]),
              wire(
                'You:0:1|Ingress:1:1|web:2:0|shop:2:2',
                '0>1 hives.example|1>2 path /|1>3 path /shop',
                [1],
              ),
            ][i],
        ),
      ),
    ],
    [
      page(
        'If nobody answers',
        `Follow the call from the inside out, and you’ll find the break within minutes.

One more thing, for when you read older guides. Ingress NGINX, for years the program behind most Ingress files, was retired in March 2026. For new clusters, the project recommends the [[Gateway API]]. Its files look different, but the idea is the same: one door, and rules that say who goes where.`,
        cheat(
          'From the inside out',
          'Pods: `kubectl get pods`. Are they there, and ready?|List: `kubectl get endpointslices`. Are there any addresses on it?|Ports: Does `targetPort` match what the program listens to?|Name: `kubectl exec deploy/web -- wget -qO- http://api`|Around it: `kubectl port-forward svc/web 8080:80`, then try your own browser',
        ),
      ),
    ],
  ),
  1641: lesson(
    [
      page(
        'Nine hundred invitations',
        `Alma tries a new version on a second site, just for testing. It works well, and 900 members get an invitation to a party that doesn’t exist. The address of the mail server was part of the image, so the test site used the real one.

An image should be the same everywhere, or testing it proves nothing. Whatever differs from place to place belongs outside, on a note next to the pod. Test has one note, Live has another, and the image doesn’t know where it is.`,
        versus(
          'In the image: the program; its libraries; a sensible default',
          'On the note: addresses; passwords; everything that differs',
        ),
      ),
      page(
        'Two kinds of notes',
        `The cluster keeps such notes for you, separately from the pods. There are two kinds, and pods use both in the same way: as variables, or as files in a folder.`,
        flip(
          'ConfigMap=For everything that anybody may see: addresses, units, how much to log. If a pod asks for a [[ConfigMap]] that doesn’t exist, it doesn’t start.',
          'Secret=For passwords and keys. A [[Secret]] is a kind of its own, so that you can decide who may read it. Everything beyond that has to be switched on.',
          code(
            'kind: ConfigMap\nmetadata: {name: settings}\ndata:\n  unit: kg\n  mail: mail.test',
            [3, 4],
          ),
          code('kind: Secret\nmetadata: {name: db}\nstringData:\n  password: honey', [3]),
        ),
      ),
    ],
    [
      page(
        'When does the program hear about it?',
        `You change a note, and then you wait. For how long depends on how the pod gets it. Variables are handed over at the start and never again. Files are exchanged while the program runs, usually within a minute or two, but it has to look at them again. And a single file mounted with \`subPath\` is never exchanged.

Many teams don’t rely on any of this. They give each version of a note its own name, such as \`settings-7f3a\`, and point the Deployment to it. Then a new setting is a new version like any other, and there’s a way back.`,
        runs(
          'The note:kg lb lb lb lb|A variable:kg kg kg kg kg|A folder:kg kg lb lb lb|With subPath:kg kg kg kg kg',
          [1],
          true,
        ),
      ),
      page(
        'Where passwords turn up',
        `They rarely get stolen from the place where they’re kept. They show up somewhere else, often for months, because nobody thought of looking there.`,
        parts(
          'grid',
          'In the image=Everybody who can download the image can read all of its layers, even the ones that were covered later.|In Git=Deleting it in the next commit doesn’t help, because it’s still in the history. Change the password.|In the log=One helpful line that prints all settings at the start is enough.|In a variable=Every program started from this one inherits it, and error reports like to send it along. A file is more discreet.',
        ),
      ),
    ],
    [
      page(
        'Written differently isn’t locked',
        `A Secret shows \`aG9uZXk=\` in place of the password. That looks safe, but it’s only base64, a way to write bytes with plain letters. Anybody can turn it back, without a key.

What really protects it are rules about who may read it. Be careful here: whoever may start pods in a [[namespace]] can hand them any Secret in there, and read it that way. The second protection is encryption where the cluster keeps its data. Kubernetes itself doesn’t switch that on, so ask whoever runs yours.`,
        term(
          'alma@laptop',
          `$ kubectl get secret db -o jsonpath='{.data.password}'
aG9uZXk=
$ echo aG9uZXk= | base64 -d
honey`,
          [3],
        ),
      ),
    ],
  ),
  1642: lesson(
    [
      page(
        'Two rounds for every pod',
        `A new pod needs a machine, and the [[scheduler]] picks one. It goes through all machines twice. In the first round, everyone who can’t take the pod is out: not enough room, reserved for others, no video card. In the second round, the rest get points, for having a lot of room, for example, or for not having a copy of the same program yet. Most points win.

If nobody is left after the first round, the pod waits. Its status is Pending, and it gets another try whenever something changes.`,
        branch(
          'Enough room?{no~Out;yes~Reserved for others?{yes~Out;no~The right kind?{no~Out;yes~Gets points}}}',
        ),
      ),
      page(
        'What you ask for, and what you may take',
        `For CPU and memory, each container can name two numbers. They look alike and do very different things. By the way, \`250m\` is a quarter of a CPU.`,
        flip(
          '`requests`=This much is kept free for the pod. The scheduler only counts with this number. It never looks at how much is really used.',
          '`limits`=This much it may take at most. Beyond it, the CPU only gets slower. Memory has no “slower”, so the program is killed, with the number 137.',
          code(
            'resources:\n  requests:\n    cpu: 250m\n    memory: 256Mi\n  limits:\n    memory: 256Mi',
            [1, 2, 3],
          ),
          code(
            'resources:\n  requests:\n    cpu: 250m\n    memory: 256Mi\n  limits:\n    memory: 256Mi',
            [4, 5],
          ),
        ),
      ),
    ],
    [
      page(
        'Fully booked, and half asleep',
        `A machine is full once all of it has been asked for, even if nobody uses it. Think of a train where every seat is reserved and eleven people sit in it. The next one still isn’t allowed to get on.

It happens all the time, because people ask for a bit more, just to be safe. With forty clubs, that’s how you end up paying for nine machines where three would do. The cure is a little boring: look at what a program has really used over two weeks, and ask for that, plus some air.`,
        lengths(
          'What’s there:6|Asked for:5.8|Used:0.7',
          ' CPUs',
          'Three machines on an ordinary Tuesday. The next pod that asks for half a CPU stays outside.',
        ),
      ),
      page(
        'Please sit over there',
        `Sometimes you know better than the points do. You can say so in the file of the pod, or on the machine.`,
        choose(
          'nodeSelector|taint|spread|affinity',
          [
            'With a {}, a pod asks for machines with a certain label. It’s simple and strict.',
            'A {} works the other way around. The machine says “reserved”, and only pods that tolerate it may sit there.',
            'With a {}, copies are divided evenly over machines or data centers. Every important program should have it.',
            'With {}, a pod wants to be close to another one, or as far away from it as possible.',
          ],
          (i) =>
            code(
              [
                'spec:\n  nodeSelector:\n    gpu: "yes"',
                'kubectl taint node north \\\n  gpu=yes:NoSchedule',
                'topologySpreadConstraints:\n  - maxSkew: 1\n    topologyKey: kubernetes.io/hostname\n    whenUnsatisfiable: DoNotSchedule\n    labelSelector:\n      matchLabels: {app: web}',
                'affinity:\n  podAntiAffinity:\n    requiredDuringScheduling…:\n      - topologyKey: kubernetes.io/hostname',
              ][i],
              [[2], [1], [2], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A number for every pod',
        `A pod without any numbers can sit anywhere, but it’s among the first to go when memory runs short on its machine. So every pod gets numbers. They don’t have to be perfect on the first day. Start with a guess, look at \`kubectl top pods\` after a week, and correct it.`,
        cheat(
          'Good starting points',
          'CPU: Ask for what it needs in a normal busy hour|Memory: Ask for the highest value of the last weeks|Memory limit: The same number, so there are no surprises|CPU limit: Often better left out. It slows a program down while the machine is bored|Copies: At least two, spread over machines',
        ),
      ),
    ],
  ),
  1643: lesson(
    [
      page(
        'One in, one out',
        `Version 2 is ready, and it’s Saturday afternoon. In the old days, Alma put up a sign: back in ten minutes. Now it’s enough to change the image in the file. The cluster starts one new pod, waits until it’s ready, and only then lets an old one go. That’s called a [[rolling update]].

For a few minutes, both versions answer side by side. So version 2 has to get along with version 1, above all in the database. If it renames a column, half of the visitors get errors.`,
        strip('v2|v2, starts|v1|v1', [1], 'ready|not yet|stays|goes next'),
      ),
      page(
        'Behind the scenes',
        `The Deployment never touches a pod itself. It has helpers, one for each version, and only changes their numbers. Go through one change step by step.`,
        walk(
          'A second helper=You change the image. The Deployment creates a second [[ReplicaSet]], which doesn’t have any pods yet.|One more=The new one may have one pod. The old one keeps its three, so for a moment there are four.|Ready?=The new pod has to answer the readiness probe first. Until then, nothing else happens.|One less=Now the old helper gives up one pod. Then it all starts over, until it’s 3 to 0.|The way back=The old ReplicaSet stays, with zero pods. That’s why `kubectl rollout undo` is so quick.',
          (i) =>
            strip(
              ['v1|v1|v1', 'v1|v1|v1|v2 ?', 'v1|v1|v1|v2', 'v1|v1|v2|v2 ?', 'v2|v2|v2'][i],
              [[], [3], [3], [2, 3], []][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Three different questions',
        `The kubelet can ask a program three things. Are you done starting? Until then, the other two questions wait. Are you ready for visitors? If not, nobody is sent there. Are you still alive? If not, the container is restarted.

The last one is dangerous. If that page also checks the database, and the database stumbles, all pods fail at once and get restarted in the middle of the trouble. So only ask whether the program itself still reacts. When in doubt, leave this question out.`,
        code(
          `startupProbe:       # done starting?
  httpGet: {path: /up, port: 3000}
  failureThreshold: 30
readinessProbe:     # ready for visitors?
  httpGet: {path: /ready, port: 3000}
livenessProbe:      # still alive?
  httpGet: {path: /up, port: 3000}`,
          [0, 3, 5],
        ),
      ),
      page(
        'Two ways to go wrong',
        `Bad versions come in two kinds. The cluster stops one of them by itself, and the other one needs somebody who’s watching.`,
        flip(
          'It doesn’t start=The new pod never gets ready, so the old ones stay, and visitors notice nothing. `rollout status` waits, gives up after ten minutes and returns an error. Your build script should listen to that.',
          'It runs, but wrongly=It says it’s ready, and shows every weight as 0. No probe sees that. It takes numbers from real use, and somebody who types `rollout undo`.',
          term(
            'alma@laptop',
            '$ kubectl rollout status deploy/web\nWaiting for deployment "web" rollout to finish…\n! error: deployment "web" exceeded its progress deadline',
            [2],
          ),
          term(
            'alma@laptop',
            '$ curl hives.example\nHive 4 weighs 0 kg\n$ kubectl rollout undo deploy/web\ndeployment.apps/web rolled back',
            [1],
          ),
        ),
      ),
    ],
    [
      page(
        'When a machine has to go',
        `Machines need updates, too. Before you switch one off, you empty it with \`kubectl drain\`. Its pods are asked to leave and start again elsewhere.

If you do this with several machines in a row, all copies of a program might be on the move at once. A [[PodDisruptionBudget]] prevents that. It says how many have to stay, and \`drain\` waits until that’s possible. It only helps with planned work, though, because a power cut doesn’t ask. And if there’s a single copy that has to stay, that machine never gets empty.`,
        term(
          'alma@laptop',
          `$ kubectl drain north --ignore-daemonsets
node/north cordoned
evicting pod default/web-x7k2p
pod/web-x7k2p evicted
node/north drained
# … update, restart, and open it again
$ kubectl uncordon north
node/north uncordoned`,
          [4],
        ),
      ),
    ],
  ),
  1644: lesson(
    [
      page(
        'One word says how far it got',
        `\`kubectl get pods\` shows a word for each pod. Most people skip it and start guessing, but it’s half of the search, because it tells you how far the pod got.

Pending means that it has no machine yet. With ImagePullBackOff, it has a machine, but not the image. With CrashLoopBackOff, the program started and gave up, several times. And Running with 0/1 means that it runs but doesn’t count as ready.`,
        term(
          'alma@laptop',
          `$ kubectl get pods
NAME          READY  STATUS
db-7knmf      0/1    Pending
web-p6xzj     0/1    ImagePullBackOff
api-fkcld     0/1    CrashLoopBackOff
scale-6qhck   0/1    Running`,
          [2, 3, 4, 5],
        ),
      ),
      page(
        'Where to look next',
        `Each word sends you to a different place. Two commands are enough for all four of them: \`describe\` and \`logs\`.`,
        choose(
          'Pending|ImagePullBackOff|CrashLoopBackOff|Running, 0/1',
          [
            'With {}, `describe` lists why each machine was out. Here, somebody wrote 64Gi where 64Mi was meant.',
            'With {}, `describe` shows the full name of the image. It’s usually a typo, a missing tag or a missing login.',
            'With {}, read the log. If it’s empty, the pod has just been restarted, and `--previous` shows the last words before that.',
            'With {}, `describe` shows what the probe asked for, and what it got back.',
          ],
          (i) =>
            code(
              [
                '0/4 nodes are available:\n  1 node(s) had untolerated taint(s),\n  3 Insufficient memory.',
                'Failed to pull image "bees/web:11":\n  bees/web:11: not found',
                '$ kubectl logs api-fkcld --previous\nError: DB_HOST is missing',
                'Readiness probe failed:\n  Get "http://10.244.1.9:8080/":\n  connect: connection refused',
              ][i],
              [[2], [1], [1], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Ten seconds, twenty, forty',
        `When a program keeps crashing, the kubelet doesn’t start it again right away. It waits 10 seconds, then 20, then 40, up to five minutes. That’s what “BackOff” stands for. It isn’t an error of its own, just a break.

This matters once you’ve found the cause. If it was outside, a missing database for instance, the pod may still sit out its five minutes while everything is fine again. Delete it, and a fresh one starts at once.`,
        columns(
          '1st:10|2nd:20|3rd:40|4th:80|5th:160|6th:300|7th:300',
          ' s',
          'The break before each new attempt',
        ),
      ),
      page(
        'Read it from the bottom',
        `\`describe\` prints two screens of text. Start at the end, because that’s where the events are, with the latest last. This is what a line consists of.`,
        parts(
          'stack',
          '`Warning`=Something didn’t work. Lines with Normal only say what has been done.|`Failed`=What happened, in one word. It’s the best thing to search for.|`2m (x5 over 4m)`=It has happened five times within four minutes, and the last time was two minutes ago. Once can be chance. Five times isn’t.|`kubelet`=Who says so. The scheduler and the controllers write here, too.|`Failed to pull image …`=The message itself. Read it to the end, because the useful part often comes last.',
        ),
      ),
    ],
    [
      page(
        'One screw at a time',
        `Follow the path of a request and check one thing after the other. Write down what you’ve seen, not what you suspect. And change one thing per attempt. If you turn three screws at once and it works, you won’t know which one it was, and next time you’ll start from zero.`,
        cheat(
          'In this order',
          'Word: `kubectl get pods`|Details: `kubectl describe pod …`, from the bottom|Last words: `kubectl logs … --previous`|Door: `kubectl get endpointslices`. Is anybody on the list?|Neighbors: `kubectl get events --sort-by=.lastTimestamp`|What’s new?: `kubectl rollout history deploy/web`',
        ),
      ),
    ],
  ),
}
