import {
  page,
  lesson,
  walk,
  choose,
  flip,
  parts,
  cheat,
  versus,
  columns,
  code,
  strip,
  runs,
  loop,
  steps,
  term,
  branch,
  wire,
  anatomy,
  formula,
} from '../../read/model.ts'

export default {
  1645: lesson(
    [
      page(
        'The database that woke up empty',
        `Thea moves everything into the cluster in one evening, the database included. It runs as a Deployment, like web. On Thursday, a machine is updated, the pod is replaced, and two years of weights are gone. Nothing was broken. A new pod simply starts with an empty disk.

A copy of web is like an umbrella from the stand by the door: any of them will do. A database is more like a toothbrush. It has to be the same one tomorrow. For programs like that, there’s the [[StatefulSet]].`,
        versus(
          'Deployment: any copy will do; new names every time; starts all at once; for web and api',
          'StatefulSet: each copy is somebody; the name stays; one after the other; for databases',
        ),
      ),
      page(
        'What a StatefulSet promises',
        `It makes pods from a mold as well. But it treats them as individuals, and keeps four promises to each of them.`,
        parts(
          'grid',
          'A name=The pods are called db-0, db-1 and db-2. If db-1 disappears, the next one is called db-1 again.|A disk=Each of them gets a disk of its own, and the name leads back to it. db-1 always finds the disk of db-1.|An order=db-1 only starts once db-0 is ready. When you go down, the highest number leaves first.|An address=With a Service without an address of its own, you can call db-0 directly. That matters if only db-0 may write.',
        ),
      ),
    ],
    [
      page(
        'An order slip for a disk',
        `A pod doesn’t say which disk it wants. It hands in an order slip, the [[PersistentVolumeClaim]]: ten gigabytes, please, and fast ones. Somebody in the background reads it, creates a disk with the cloud provider and writes the number on the slip.

From then on, the slip and the disk belong together, no matter how many pods come and go. One thing is easy to forget, though. In most clouds, a disk stays in the data center where it was made. A pod that needs it can only start there.`,
        wire('db-0:0:0|slip:1:0|disk:2:0', '0>1 ten gigabytes, please|1>2 number vol-0c4', [1]),
      ),
      page(
        'What happens to the disk?',
        `Before you trust a disk with anything, it’s good to know what it survives. Go through the five cases, from harmless to final.`,
        choose(
          'the pod crashes|you delete the pod|you go from 3 copies to 1|its machine goes dark|you delete the slip',
          [
            'If {}, the box is restarted, and the disk is still attached.',
            'If {}, a new one with the same name starts and gets the same disk.',
            'If {}, the disks of db-1 and db-2 stay, and wait. So does the bill for them.',
            'If {}, the disk is fine, but db-1 doesn’t start elsewhere by itself. The cluster can’t be sure that the old one is really off, and two of them would ruin the data.',
            'If {}, the disk is usually deleted along with it, for good. That’s what `reclaimPolicy: Delete` means, and it’s the default in most clouds.',
          ],
          (i) =>
            strip(
              ['db-1|disk', 'db-1|disk', 'db-0|-|disk 1', '-|disk', '-|-'][i],
              [1, 1, 2, 1, 1].slice(i, i + 1),
              ['restarts|stays', 'new|stays', 'runs|gone|waits', 'waits|stays', 'waits|deleted'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What it doesn’t do for you',
        `Three pods with a database don’t make a cluster of databases. They have never heard of each other. Who may write, who copies from whom, and who takes over if db-0 fails: all of that has to be set up. An [[operator]] is a program that knows these steps for one certain database and carries them out.

And a disk isn’t a backup. If somebody deletes the wrong table, it’s gone from there, too. So many teams keep only web and api in the cluster and rent the database from their cloud. That’s not giving up. It’s one worry less.`,
        cheat(
          'Before a database moves in',
          'Backup: Have you ever restored one, and how long did it take?|Copies: Who takes over if db-0 is gone?|Updates: Who does them, and at what time?|Disk: What happens when it’s full?|Way out: Would a rented one cost less than your nights?',
        ),
      ),
    ],
  ),
  1646: lesson(
    [
      page(
        'Some work has an end',
        `Every night, Alma’s report adds up what all hives have gained. It takes twelve minutes, and then it’s done. If you put such a program into a Deployment, something strange happens: it finishes, and the cluster starts it again. After all, the wish says “always one”.

For work with an end, there’s the [[Job]]. It counts how often the work has succeeded, not how many pods are running. And a [[CronJob]] creates such a Job at certain times, like an alarm clock.`,
        runs('web:on on on on on|report:- on done - -', [2], true),
      ),
      page(
        'Four lines worth a second look',
        `The plan with the five fields is the same as on any Linux server. The interesting lines are the ones below it.`,
        parts(
          'stack',
          '`schedule: "30 4 * * *"`=Every day at 4:30. Minute, hour, day, month, weekday.|`timeZone: Europe/Vienna`=Without this line, the clock of the cluster counts, and that’s mostly set to UTC.|`concurrencyPolicy: Forbid`=If yesterday’s report still runs, today’s has to wait. By default, both would run.|`startingDeadlineSeconds: 3600`=If it can’t start within an hour, it’s better to skip it than to surprise people at noon.',
        ),
      ),
    ],
    [
      page(
        'Count on it running twice',
        `A CronJob starts about once per appointment. “About” is meant seriously. Every now and then, there may be two, or none. And if a machine fails halfway through, the Job starts from the beginning, although half of the work is done.

So write it in a way that a second run does no harm. Don’t add 31 kilograms to a sum. Write down that today’s value is 31, as often as you like. Before you send an invoice, note that you’re about to send it. That’s called [[idempotent]], and it saves you a lot of apologies.`,
        versus(
          'Harmful the second time: add 31 to the sum; send 900 invoices; delete the oldest file',
          'Harmless: set today to 31; send what isn’t marked as sent; delete files older than May 3',
        ),
      ),
      page(
        'If it fails',
        `A Job doesn’t give up right away. It tries again, after 10 seconds, 20, 40 and so on, up to six times by default. You choose what a new attempt means.`,
        flip(
          '`restartPolicy: Never`=Every attempt is a new pod. The old ones stay for a while, so you can still read what each of them said. That’s the better choice while you’re looking for a mistake.',
          '`restartPolicy: OnFailure`=The box is started again inside the same pod. That’s tidier. But when the Job finally gives up, the pod is removed, and its log is gone, too.',
          term(
            'alma@laptop',
            '$ kubectl get pods\nNAME           READY  STATUS\nreport-8vk2x   0/1    Error\nreport-q5m7d   0/1    Error\nreport-zt4lc   0/1    Completed',
            [2, 3],
          ),
          term(
            'alma@laptop',
            '$ kubectl get pods\nNAME           READY  STATUS     RESTARTS\nreport-8vk2x   0/1    Completed  2',
            [2],
          ),
        ),
      ),
    ],
    [
      page(
        'Nobody misses a job that doesn’t run',
        `When web is down, people call. When the nightly backup hasn’t run for five weeks, it’s quiet, until somebody needs it. So don’t only report errors. Report silence, too: if the last success is older than a day, somebody gets a message.

Be careful with the hour as well. In many countries, the clocks change twice a year, somewhere between one and three in the morning. An appointment at 2:30 then happens twice, or not at all. At 4:30, nobody has to think about that.`,
        cheat(
          'Before you plan it',
          'Time: Not on the full hour, and not between 1 and 3|Zone: Write it down with `timeZone`|Twice: Does a second run do any harm?|Limit: `activeDeadlineSeconds` stops a job that hangs|Silence: Who hears about it if it didn’t run?|By hand: `kubectl create job test --from=cronjob/report`',
        ),
      ),
    ],
  ),
  1647: lesson(
    [
      page(
        'A sum that fits on a napkin',
        `On the first warm weekend of the year, ten times as many people look at their hives. On Tuesday, everything is quiet again. You could keep enough pods for the weekend all year long. Or you let the [[HorizontalPodAutoscaler]] count, HPA for short.

Every 15 seconds, it looks at how busy the pods are and works out how many would be right. Four pods at 90 percent do the same work as six at 60. That’s all there is to it. If the result is less than a tenth away from where it is now, it leaves things alone.`,
        formula('4:pods|×|90%:how busy|÷|60%:wanted|=|6:pods'),
      ),
      page(
        'Percent of what?',
        `Say each pod is using 150m of a CPU right now, and your target is 60 percent. Whether that’s a lot depends on a number from another lesson: what the pod has asked for.`,
        choose(
          'asks for 100m|asks for 200m|asks for 500m|asks for nothing',
          [
            'If a pod {}, 150m are 150 percent. The autoscaler wants more than twice as many.',
            'If a pod {}, 150m are 75 percent. Out of four pods, it makes five.',
            'If a pod {}, 150m are 30 percent. It takes two of the four away, although nothing has changed.',
            'If a pod {}, there’s nothing to calculate a percentage from. The list says `<unknown>`, and nothing ever happens.',
          ],
          (i) => columns(`Used:150|Asked for:${[100, 200, 500, 0][i]}`, 'm'),
        ),
      ),
    ],
    [
      page(
        'Up in seconds, down in minutes',
        `It adds pods right away, but it’s in no hurry to take them away. It waits for five quiet minutes first. Otherwise, a short dip would send pods home that are needed again a minute later.

Even so, it always comes a little late. The numbers are up to half a minute old, and a new pod has to start first. If your program takes 90 seconds for that, the rush is over before help arrives. So there are two things to work on: programs that start quickly, and a target that leaves some air. At 50 percent, half of each pod is there for surprises.`,
        runs('Visitors:12 90 90 12 12 12 12|Pods:2 4 8 8 8 8 2', [1], true),
      ),
      page(
        'When there’s no room left',
        `More pods need more space, and at some point, all machines are booked. Then a second program joins in, which orders machines.`,
        walk(
          'More pods, please=The HPA wants eight in place of four. Two find a place. The other two are Pending.|Somebody notices=The [[cluster autoscaler]] looks for pods that don’t fit anywhere, and checks whether a new machine would help.|A new machine=It orders one from the cloud. That takes a minute or two, sometimes more.|Moving in=The machine joins the cluster, the image is downloaded, and the last two pods start.|The way back=If a machine stands around half empty for about ten minutes, its pods move, and it’s returned.',
          (i) =>
            strip(
              [
                'north|south|2 wait',
                'north|south|2 wait',
                'north|south|ordered',
                'north|south|west',
                'north|south|-',
              ][i],
              [[2], [2], [2], [2], [2]][i],
              [
                'full|full|no place',
                'full|full|would help?',
                'full|full|starting',
                'full|full|2 pods',
                'full|full|returned',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Not everything gets faster this way',
        `More pods help if each of them has its own work to do. If they all wait for the same database, more of them only make the line longer. So find out first where the time goes.

CPU is a good sign for programs that calculate. For those that work through a list, the length of the list says more. And always set an upper limit. It protects the database behind it, and your bill, from a mistake that makes all pods busy for nothing.`,
        cheat(
          'What to count',
          'Web and API: CPU, or requests per second|Workers with a queue: How many messages are waiting|Memory: Rarely. Many programs never give it back|Lower limit: What an ordinary morning needs, but at least two|Upper limit: What the database can take|Start: The faster a pod is ready, the higher the target may be',
        ),
      ),
    ],
  ),
  1648: lesson(
    [
      page(
        'A key that fits every lock',
        `So that the first release would work, Juna gave the build server all rights. That was two years ago. Then its password shows up in a public log, and a stranger spends a weekend looking around. They delete nothing. They start 200 pods that calculate coins, and read every password in the cluster.

The cluster could have refused all that. With [[RBAC]], you write down who may do what with which things. Whatever isn’t written down is forbidden. And there’s no way to forbid something, so a rule can never take away what another one allows.`,
        anatomy('robot:who|patch:may do what|deployments:with which things|hives:where'),
      ),
      page(
        'Three files for one sentence',
        `The sentence is spread over three things. That’s confusing at first, and practical later on, when five people should get the same rights.`,
        parts(
          'stack',
          'ServiceAccount=Who? An identity for a program. Every pod has one, and its key lies in a folder inside the pod.|Role=What? A list of verbs and things, such as `get` and `list` for `pods`. It’s valid in one [[namespace]]. A ClusterRole goes further.|RoleBinding=It ties the two together. Without it, both of the others have no effect.',
        ),
      ),
    ],
    [
      page(
        'In the hallway, all doors are open',
        `By default, every pod can call every other pod, across all namespaces. The guest book of one club can talk to the database of another. Nobody planned it that way. It’s just that nobody has closed anything.

A [[NetworkPolicy]] is a guest list for certain pods. As soon as there’s one for db, only those on the list may come in, and everybody else waits in vain. It doesn’t get an error, by the way, only silence. Check that the network of your cluster supports it. Some accept the file and do nothing.`,
        wire('api:0:0|db:1:0|web:2:0', '0>1 on the list|2>1x silence', [1]),
      ),
      page(
        'As little as possible, inside too',
        `Suppose somebody gets into a box after all, through a hole in a library. How far they get from there is decided by a few lines.`,
        flip(
          'As it comes=Many images run as root. The program can write anywhere in its box, load tools and look for a way out. Its key for the cluster lies in a folder, whether it needs one or not.',
          'With a few lines=An ordinary user, a disk that can’t be written to, and no special powers. The key isn’t handed out in the first place. For most web programs, nothing changes.',
          code('containers:\n  - name: web\n    image: bees/web:1'),
          code(
            'automountServiceAccountToken: false\ncontainers:\n  - name: web\n    image: bees/web:1\n    securityContext:\n      runAsNonRoot: true\n      readOnlyRootFilesystem: true\n      capabilities: {drop: [ALL]}',
            [0, 5, 6, 7],
          ),
        ),
      ),
    ],
    [
      page(
        'One room for each club',
        `A namespace is a room with its own names, its own rights and its own limits. It’s the simplest way to keep forty clubs apart: one room each, one role that’s only valid there, a guest list for the network, and a cap on what they may use.

But the walls are thin. All rooms share the same machines and the same [[kernel]]. For clubs that know each other, that’s fine. If strangers run their own code there, give them separate machines, or a cluster of their own.`,
        cheat(
          'A new room',
          'Rights: A Role for this room only. No ClusterRole|Network: Close everything first, then open what’s needed|Pods: The label `pod-security.kubernetes.io/enforce: restricted`|Limits: A ResourceQuota for CPU, memory and number of pods|Test: `kubectl auth can-i --list --as=… -n hives`',
        ),
      ),
    ],
  ),
  1649: lesson(
    [
      page(
        'Which version is running, exactly?',
        `“Version latest,” says Bela on the phone, and that’s no help at all. Since this morning, three different images have had that name. On two machines, the first one is running, and on the third, the last one.

A name for an image should never change its meaning. The simplest one is the commit it was built from. Then you can go from any pod back to the exact line of code, and from any commit to its image. Build the image once, and carry the same one from Test to Live. If you build it again for Live, you’ve tested something else.`,
        steps('Commit 9d3f2aa|Tests|One image, web:9d3f2aa|Test|Live'),
      ),
      page(
        'The way of one small change',
        `Alma corrects a typo at 9:00. At 9:14, everybody can see it. In between, there’s nothing left to do but read along.`,
        walk(
          '9:00, a commit=Alma pushes the change. A computer that has nothing else to do picks it up.|9:02, tests=If one of them fails, it ends here, and no image is built.|9:05, an image=It’s built once, checked for known holes and put into the registry, as `web:9d3f2aa`.|9:06, one line=The computer changes a single line in a second folder, where all the files for the cluster live.|9:09, a robot=Inside the cluster, a robot notices the new line and applies the file.|9:14, done=One pod after the other is replaced. If the new ones don’t get ready, the old ones stay.',
          (i) =>
            code(
              [
                'fix: honey has one n',
                '214 tests passed',
                'docker build -t bees/web:9d3f2aa .\ndocker push bees/web:9d3f2aa',
                'images:\n  - name: bees/web\n    newTag: 9d3f2aa   # was 4be1c07',
                'kubectl apply -k live',
                'deployment "web" successfully rolled out',
              ][i],
              [[], [], [1], [2], [], []][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The robot sits inside',
        `The usual way is that the build server gets a key for the cluster and pushes the new version in. That works, but a key to everything now lies outside.

With [[GitOps]], it’s the other way around. A robot lives in the cluster and reads a folder in Git every few minutes. If something is different there, it brings the cluster in line. Nobody outside needs a key. The history in Git is the history of the cluster, with names and reasons. And if somebody changes something by hand at night, it stands out. Well-known robots are Argo CD and Flux.`,
        loop('Read Git|Look at the cluster|Different?|Apply the file'),
      ),
      page(
        'One base, two rooms',
        `Test and Live are the same except for a few lines. Copies of whole files would drift apart within weeks. [[Kustomize]] is part of \`kubectl\` and only writes down what’s different.`,
        flip(
          'test=One copy is enough here, and new versions arrive first. Everything else comes from the base.',
          'live=The same base with more copies. The tag only changes once Test has been fine for a while.',
          code(
            '# test/kustomization.yaml\nresources: [../base]\nimages:\n  - name: bees/web\n    newTag: 9d3f2aa\nreplicas:\n  - {name: web, count: 1}',
            [4, 6],
          ),
          code(
            '# live/kustomization.yaml\nresources: [../base]\nimages:\n  - name: bees/web\n    newTag: 4be1c07\nreplicas:\n  - {name: web, count: 6}',
            [4, 6],
          ),
        ),
      ),
    ],
    [
      page(
        'What Git can’t take back',
        `\`git revert\` brings back the old version within minutes, without a meeting. That’s wonderful, and it makes people careless about the one thing it doesn’t cover: the database. If version 2 has deleted a column, version 1 won’t find it anymore.

So change it in two releases. First add the new column, and let both versions live with it for a while. The old one goes a week later, once nobody asks for it. Passwords are the other exception. They don’t belong in Git, not even in a private one.`,
        cheat(
          'Good habits',
          'Tags: The commit, never `latest`|Images: Build once, then carry the same one along|Passwords: Encrypted in Git, or fetched from a vault|Database: First add, then use, then remove|Emergency: By hand if you must. Then put it into Git the same day',
        ),
      ),
    ],
  ),
  1650: lesson(
    [
      page(
        'What it does alone, and what it won’t',
        `Eighteen lessons ago, Alma’s site ran on a laptop and nowhere else. Now it runs on three machines, and it can take quite a bit. It’s worth being clear about what exactly you’ve got.

A cluster keeps the number of copies, replaces what fails and sends visitors to whoever is ready. It doesn’t understand your program. A page that shows wrong weights looks healthy to it. And it does exactly what the file says, even if the file is nonsense.`,
        versus(
          'By itself: replaces pods and machines; brings updates without a gap; adds copies when it’s busy',
          'Never: notices wrong results; makes backups; fixes a slow query; decides what matters',
        ),
      ),
      page(
        'Minute by minute after a power cut',
        `At 11:00, the machine called north goes dark, with three of eight copies on it. This is what happens next, with the usual settings.`,
        walk(
          '11:00:00, silence=Nobody knows yet. Three of eight calls go to pods that don’t answer. A door that tries again elsewhere hides most of it.|11:00:50, suspicion=north hasn’t reported for 50 seconds. It’s marked as NotReady, and its pods leave the list of the Service. From now on, no visitor lands there.|11:00:51, relief=Five copies carry what eight did. That works if you’ve planned with some air. Otherwise, they get slow right now.|11:05:50, help=After five more minutes, the pods from north are written off, and three new ones start elsewhere.|13:20, back again=The power returns. north joins in, but nobody moves back by themselves. New pods will go there first.',
          (i) =>
            strip(
              [
                'north|south|west',
                'north|south|west',
                'north|south|west',
                'north|south|west',
                'north|south|west',
              ][i],
              [[0], [0], [1, 2], [1, 2], [0]][i],
              ['3 silent|3|2', 'NotReady|3|2', 'NotReady|3|2', 'NotReady|4|4', 'empty|4|4'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Do you need it at all?',
        `Sometimes the honest answer is no. A cluster is a machine that wants to be looked after. There are three new versions a year, each of them supported for about 14 months. There’s a second language of files, and one more place where something can be broken.

A single server with Compose has carried many companies further than they’d admit. It’s time for more once a dead machine costs you real money, several teams get in each other’s way, or the load jumps up and down. Until then, simpler is a feature.`,
        branch(
          'May it be down for an hour?{yes~One server;no~Many programs, many teams?{no~Let a cloud run your boxes;yes~A cluster}}',
        ),
      ),
      page(
        'Four ways to run your boxes',
        `Between a laptop and a cluster of your own, there’s a lot of room. What you’ve learned about images is good for all of it.`,
        choose(
          'One server with Compose|A cloud that runs boxes|A rented cluster|Your own cluster',
          [
            '{}: one file, one machine, one evening. If the machine fails, you’re offline until you’ve set up the next one.',
            '{}: you hand in an image and get an address. It scales by itself, and you never see a machine. You get fewer knobs.',
            '{}: the cloud runs the API server and its data, you take care of the rest. That’s what most teams with a cluster do.',
            '{}: you look after everything, including the part that must never fail. It’s right for people who have to, or who love it.',
          ],
          (i) =>
            strip(
              'image|updates|machines|control',
              [[0, 1, 2, 3], [0], [0, 1], [0, 1, 2, 3]][i],
              ['you|you|you|–', 'you|they|they|they', 'you|you|they, partly|they', 'you|you|you|you'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The evening before',
        `Tomorrow will be 24 degrees and sunny, and half of the country will look at its bees. Alma goes through the list once more. None of it is magic. It’s two copies in place of one, a question before the first visitor, and somebody who has practiced the way back.

Then Alma closes the laptop. That’s perhaps the best thing about all this. It isn’t that nothing fails anymore. It’s that something may fail on a Saturday, and it can wait until Monday.`,
        cheat(
          'Before the first warm Saturday',
          'Copies: At least two of everything, on different machines|Question: A readiness probe that tells the truth|Numbers: Requests for every pod, and memory limits|Room: One machine may fail, and it still fits|Way back: `kubectl rollout undo`, tried out this month|Data: A backup that you’ve really restored once|People: Who gets the call, and what may they decide?',
        ),
      ),
    ],
  ),
}
