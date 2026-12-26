// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  image:
    'A finished package with a program and everything it needs. It never changes, and any number of containers can be started from it.',
  container:
    'A running copy of an image, kept apart from everything else on the computer. It ends when its first program ends.',
  registry:
    'A place where images are kept, so that other computers can fetch them. Docker Hub is the best-known public one.',
  dockerfile:
    'A text file with the steps for building an image, one per line, from the base to the start command.',
  layer:
    'What one line of a Dockerfile has changed on the disk. An image is a pile of layers, and each of them can be kept and shared.',
  'multi-stage build':
    'A Dockerfile with several beginnings. The early parts build the program, and only the result is copied into the last one.',
  tag: 'The part behind the colon in the name of an image, such as 24-alpine. It can be moved to a newer image at any time.',
  'copy-on-write':
    'Many share one original, and a copy is only made for the one who changes something, at the moment of the change.',
  compose:
    'A part of Docker that reads one file with several containers, networks and volumes, and starts or stops them together.',
  'health check':
    'A small question that is asked again and again, such as “do you accept connections?”. It tells a program that runs from one that works.',
  kubernetes:
    'A program that runs containers on many machines. You describe what should be there, and it keeps comparing and repairing. Often written K8s.',
  deployment:
    'A wish for a number of equal, replaceable pods. It also takes care of new versions and of the way back.',
  pod: 'The smallest thing Kubernetes runs: one container, or a few that share an address and always sit on the same machine.',
  'api server':
    'The place where all wishes and all states of a cluster are kept. Everybody else only talks to it, never to each other.',
  kubelet:
    'The program on each machine of a cluster that starts and stops containers there and reports how they’re doing.',
  service: 'A name and an address that stay the same, in front of pods that come and go.',
  'readiness probe':
    'A question the kubelet asks a container again and again. Only while the answer is good does the pod get visitors.',
  'gateway api':
    'The successor of Ingress: rules for calls from outside, divided between the people who run the door and those who run the programs.',
  configmap: 'A note with settings that the cluster keeps and hands to pods, as variables or as files.',
  secret:
    'Like a ConfigMap, but for passwords and keys, so that separate rules can say who may read it. It isn’t encrypted by that alone.',
  namespace:
    'A room inside a cluster. Names only have to be unique in the same room, and many rules apply to one room.',
  scheduler: 'The part of a cluster that picks a machine for each new pod.',
  'rolling update':
    'A new version replaces the old one pod by pod, while visitors keep getting answers.',
  replicaset:
    'The helper of a Deployment that keeps a certain number of pods of one version alive. You rarely touch it yourself.',
  poddisruptionbudget:
    'A rule for planned work on machines: how many pods of a program have to stay up while others move.',
  statefulset:
    'A wish for pods that aren’t interchangeable. Each one keeps its name and its disk, even if it’s replaced.',
  persistentvolumeclaim:
    'An order slip for a disk: how big, how fast, who may use it. The cluster gets one and ties the two together.',
  operator:
    'A program inside the cluster that knows how to look after one certain thing, such as a PostgreSQL database with copies.',
  job: 'A wish for work with an end. It’s fulfilled once the work has succeeded as often as it should.',
  cronjob: 'Creates a Job again and again, at the times you’ve written down.',
  idempotent:
    'Doing it twice has the same result as doing it once. Pressing the button for floor 3 is an example.',
  horizontalpodautoscaler:
    'Changes the number of pods according to how busy they are, between a lower and an upper limit.',
  'cluster autoscaler':
    'Orders another machine when pods don’t find a place, and returns machines that are nearly empty.',
  rbac: 'Role-based access control. Rules that say who may do what with which things. What isn’t allowed is forbidden.',
  networkpolicy:
    'A guest list for pods: who may call them, on which port, and whom they may call themselves.',
  kernel: 'The innermost part of an operating system. All containers on a machine share the same one.',
  gitops:
    'Git describes how the cluster should look, and a program inside the cluster keeps making it true.',
  kustomize:
    'A part of kubectl that takes a set of files and changes a few lines for each place, without copying the rest.',
}
