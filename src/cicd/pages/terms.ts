// Short explanations for the words that are underlined in the lessons
export const terms: Record<string, string> = {
  'continuous integration':
    'Everybody brings their changes together at least once a day, and a machine builds and tests the result each time.',
  'continuous delivery':
    'Every change that passes the checks could go live at any time. A person decides when.',
  'continuous deployment': 'Every change that passes the checks goes live on its own.',
  branch: 'A line of work of your own in a repository. What you change there, the others don’t see yet.',
  merge: 'Putting two branches back together.',
  'main line':
    'The branch that everybody starts from and comes back to, usually called main. Also known as the trunk.',
  'semantic conflict':
    'Two changes that don’t touch the same lines, but don’t work together. Git can’t notice it.',
  'pull request':
    'A request to bring a branch into the main line, with a place to look at it, discuss it and test it.',
  yaml: 'A way to write down settings as plain text. What belongs together has the same indentation.',
  run: 'One round of a pipeline from the event that started it to the last step.',
  'exit code':
    'The number that a program leaves behind when it ends. Zero means that everything went well.',
  bisection:
    'Searching by looking at the middle and throwing away the half that can’t be it. Also called binary search.',
  event: 'Something that happens in or around a repository and can start a pipeline, such as a push.',
  cron: 'A program from Unix that starts things at fixed times, and the five fields that describe such a time.',
  runner:
    'The computer that works on a job. Usually, it’s created for this job and thrown away afterward.',
  'self-hosted runner': 'A computer of your own that works on jobs. You look after it yourself.',
  artifact: 'Files that a job keeps for later, for example a finished program or a report.',
  output: 'A short text that one step or job hands to the next ones.',
  'critical path':
    'The slowest chain of jobs that wait for each other. It decides how long everything takes.',
  skipped: 'Not started, because something before it failed or a condition didn’t hold.',
  cache: 'A store of things that could be fetched again, but only slowly.',
  fingerprint:
    'A short number that is worked out from a file. If the file changes, so does the number. Also called a hash.',
  matrix: 'A list of versions or systems. The robot runs the same job once for each combination.',
  monorepo: 'One repository that holds several apps and libraries.',
  'dependency graph': 'A map of which part uses which other parts.',
  linter:
    'A program that reads code without running it, and points at everything that looks like a mistake.',
  hook: 'A command that Git runs by itself at a certain moment, for example before each commit.',
  'flaky test': 'A test that is sometimes green and sometimes red, although the code is the same.',
  'code coverage': 'The share of the lines that ran at least once during the tests.',
  'mutation testing': 'Changing small spots of a program on purpose, to see whether any test notices.',
  shard: 'One of several parts of the tests, which run on different machines at the same time.',
  'merge queue':
    'A line of approved changes. Each one is tested on top of all those in front of it before it gets into main.',
  'branch protection':
    'Rules of a repository that say who may change a branch, and what has to be green first.',
  registry:
    'A store for finished packages or container images. Each one has a name, a version and a fingerprint.',
  'reproducible build':
    'A build that turns the same code into exactly the same bytes, whoever runs it and whenever.',
  'semantic versioning':
    'An agreement about version numbers: breaking change, new feature, repair, separated by dots.',
  'lock file':
    'A list of the exact versions of all libraries, also of those that came along with others.',
  'key rotation': 'Making a new key, giving it to everyone who needs it, and switching the old one off.',
  oidc: 'OpenID Connect. A way to prove who you are with a signed letter from somebody that the other side trusts.',
  'least privilege': 'Everybody and everything gets only the rights that the task needs, and no more.',
  sbom: 'Software bill of materials: a list of all the parts in a program that a machine can read.',
  provenance: 'A note about where a package comes from: which code, which recipe, which machine.',
  slsa: 'Supply-chain Levels for Software Artifacts. A ladder of steps that make a build harder to fake.',
  deployment: 'Bringing a new version onto the servers. The users don’t have to notice it.',
  release: 'Making something new visible to the users.',
  'dark launch': 'Letting new code work with real requests, without showing its results to anybody.',
  'rolling update':
    'Replacing old copies of a program with new ones, a few at a time, while the others keep working.',
  'blue-green deployment':
    'Two complete copies side by side. A switch in front of them decides which one the users get.',
  'load balancer':
    'The spot that all requests come by, and that hands them on to one of several servers.',
  'canary release':
    'Giving a new version to a small share of the users first, and watching them before the others follow.',
  'feature flag': 'A switch in the code that turns a feature on or off while the program is running.',
  migration: 'A change to the shape of a database, written down as a small program.',
  'expand and contract':
    'Changing something shared in small steps: first add the new, move everybody over, then remove the old.',
  rollback: 'Putting the previous version back into use.',
  'roll forward': 'Repairing a mistake with another new version, and not by going back.',
  environment:
    'A place that a job can deploy to, with rules of its own: who has to agree, from which branch, with which keys.',
  dora: 'A research group that has studied since 2014 how teams bring software to their users.',
  'little’s law':
    'How many are in a line, divided by how many get through per day, is how many days each one takes.',
  drift: 'What’s really running is no longer what’s written down, because somebody changed it by hand.',
  gitops: 'The wanted state is a file in Git, and a robot keeps making the real system match it.',
  'preview environment':
    'A small copy of the whole app for one single change. It goes when the change is merged.',
}
