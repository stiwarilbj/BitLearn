// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  cloud:
    'Computers, storage and services that belong to a provider. You rent them by the second or by the gigabyte, and order them over the network, by hand or by program.',
  hypervisor: 'The software that cuts a real machine into several virtual ones and keeps them apart.',
  'virtual machine':
    'A slice of a real machine that behaves like a computer of its own, with cores, memory, a disk and an operating system.',
  scheduler: 'The program that decides on which machine something new will run.',
  'burstable machine':
    'A cheap machine that may use a fraction of its cores all the time and a full core for short periods. What it doesn’t use is saved up.',
  image:
    'A finished disk with an operating system and programs on it. New machines or containers start from a copy of it.',
  'start script':
    'Commands that run once, when a new machine starts for the first time. Often called user data.',
  'ephemeral disk':
    'A disk inside the host. It’s fast, and its contents are gone when the machine stops or moves.',
  snapshot: 'A copy of a disk or a database as it was at one moment.',
  'shared responsibility':
    'The line between what the provider takes care of and what stays with you. Its place depends on the service.',
  'infrastructure as a service':
    'You rent machines, disks and networks, and look after everything that runs on them. Short: IaaS.',
  'platform as a service':
    'You bring a program, and the provider runs it. The operating system isn’t your concern. Short: PaaS.',
  'software as a service':
    'You use a finished app and bring only your data and your people. Short: SaaS.',
  dns: 'The phone book of the internet. It turns a name such as owlbook.example into an address, and the answer may be remembered for a while.',
  region:
    'A city or area where a provider has several data centers. You choose it when you order something.',
  'availability zone':
    'One or more data centers with their own power, cooling and network, within a region. If one zone fails, the others go on.',
  'cascading failure': 'One part fails, its load moves to the others, and those fail because of it.',
  'recovery time objective': 'How long a service may be down after something bad happens. Short: RTO.',
  'recovery point objective':
    'How much of the newest data may be missing after something bad happens, measured in time. Short: RPO.',
  'health check':
    'A question that a program asks again and again to find out whether another one is still working.',
  'time to live': 'How long an answer may be remembered before somebody has to ask again. Short: TTL.',
  'data residency':
    'In which country or region data is stored. Contracts and laws often have something to say about it.',
  pseudonymization:
    'Names are replaced by numbers, and the list that connects the two is kept apart and well guarded.',
  'block storage':
    'A disk on the network that belongs to one machine. Any small block on it can be changed.',
  'shared storage': 'A folder that several machines can open at the same time.',
  'object storage':
    'Storage for whole files, reached over the web. A file is replaced as a whole, never changed in the middle.',
  bucket:
    'A container in object storage with a name of its own. All files in it lie side by side, without real folders.',
  durability:
    'How unlikely it is that stored data gets lost. Eleven nines means 99.999999999% in a year.',
  'erasure coding':
    'Data is cut into pieces, and spare pieces are computed from them. Any part of them that’s large enough brings back the rest.',
  'multipart upload': 'A big file travels in numbered pieces that the storage puts together at the end.',
  'signed link':
    'A web address with a time limit and a signature. Whoever holds it may do exactly one thing until the time is up.',
  versioning: 'Overwriting or deleting a file keeps the older versions of it.',
  'delete marker': 'A newest “version” that says a file is deleted. If you remove it, the file is back.',
  'lifecycle rule': 'A rule that moves or deletes files when they reach a certain age.',
  'object lock': 'For a set time, nobody can delete or overwrite a file, not even an administrator.',
  'storage class':
    'A price level for stored files. Cheaper classes cost more to read or need more time.',
  'container image':
    'A finished package with a program and everything it needs to run. Any number of containers can be started from it.',
  container:
    'A running copy of an image. It’s shut off from its neighbors, and shares the kernel of the host with them.',
  'micro-vm': 'A very small virtual machine with a tiny kernel. It starts in a fraction of a second.',
  kubernetes:
    'Free software that looks after containers on many machines. You say what you want, and it keeps it that way.',
  'desired state':
    'A description of how things should be. A program compares it with reality again and again and repairs the difference.',
  'resource request':
    'What a container reserves in memory and cores. It decides which machine has room for it.',
  'liveness probe': 'The question “are you alive?”. After several times no, the container is restarted.',
  'readiness probe':
    'The question “are you ready?”. As long as the answer is no, the container gets no visitors.',
  'rolling update': 'Old copies are replaced by new ones step by step, while the service keeps running.',
  selector: 'A condition such as “app=shop”. It picks everything that carries these labels.',
  'canary release':
    'A new version first gets a small share of the visitors. If it goes well, the share grows.',
  kernel:
    'The innermost part of an operating system. It hands out memory, disks and time, and keeps programs apart.',
  function:
    'A small piece of code that only runs when something happens. The provider starts it and clears it away again.',
  serverless:
    'You rent work instead of machines. There are servers, but somebody else looks after them, and you pay per use.',
  'visibility timeout':
    'The time for which a letter in a queue stays hidden after somebody has taken it. Without a confirmation, it shows up again.',
  idempotent:
    'Doing it twice has the same effect as doing it once. That makes repeated messages harmless.',
  'poison message': 'A message that fails every time it’s read, because something in it is broken.',
  'dead-letter queue':
    'A second queue for messages that have failed several times. A person can look at them there.',
  event:
    'A short message that something has happened, such as “order paid”. The sender doesn’t know who’s listening.',
  saga: 'A process with several steps in different systems. For each step, there’s one that undoes it.',
  policy:
    'A list of rules about who may do what with which things. A program checks it for every single request.',
  'least privilege': 'Everybody gets the rights they need for their work, and no others.',
  'confused deputy': 'An honest program with many rights is tricked into using them for somebody else.',
  'blast radius': 'Everything that’s affected when one part is broken or taken over.',
  tags: 'Labels on machines, disks and buckets, such as team or purpose. They make it possible to sort the bill.',
  egress:
    'Data that leaves the cloud. It’s charged for each gigabyte, while data coming in is usually free.',
  commitment:
    'A promise to rent a certain amount for one or three years. In return, there’s a discount, whether you use it or not.',
  'spot instances':
    'Machines that nobody is renting right now, for much less money. The provider can take them back at short notice.',
  checkpoint:
    'A saved state of unfinished work. After an interruption, the program continues from there.',
  'infrastructure as code':
    'Writing down machines, networks and databases in text files. A tool reads the files and builds what they say.',
  drift:
    'The gap between what’s written in the recipe and what’s really running, usually because somebody changed something by hand.',
  plan: 'A list of what a tool would create, change and delete. Nothing happens until somebody agrees.',
  state:
    'The notebook of the tool. It says which name in the recipe belongs to which real machine or bucket.',
  lock: 'A sign that says somebody’s writing right now. Everybody else has to wait, so that no change gets lost.',
  module: 'A building block of a recipe with a few inputs. It’s written once and used many times.',
  immutable:
    'Never changed after it’s been started. If something has to be different, a new one takes its place.',
  standby:
    'A second database in another house that has every entry right away. It takes over when the main one fails.',
  partition:
    'A part of the data with its own place, for example a folder for each month. Whatever isn’t asked for stays closed.',
  'key-value store':
    'A database that finds things by their label only. It’s very fast, as long as you know the label.',
  'hot partition':
    'One part of a database that gets most of the work, while the other parts have nothing to do.',
  quota:
    'A limit on how much of something an account may use. Some can be raised if you ask, others can’t.',
  'control plane':
    'The part of a cloud in which things are created, changed and deleted. It’s complex and fails more often.',
  'data plane':
    'The part of a cloud that does the daily work, such as answering visitors and reading files.',
  'static stability':
    'Building so that a failure needs no action. Whatever is needed is already running.',
  'seven rs':
    'Seven ways to deal with a program when moving to a cloud: retire, retain, rehost, relocate, repurchase, replatform, refactor.',
  latency:
    'How long it takes until the first bit arrives. It says nothing about how much arrives afterward.',
  'hybrid cloud': 'One part runs in a cloud and another in your own building, and both work together.',
  'lock-in': 'How tied you are to one provider, because leaving would take a lot of time and money.',
  'edge computing':
    'Computing close to where something happens, for example in a workshop, instead of far away in a data center.',
  'carbon intensity':
    'How many grams of CO₂ are caused by one kilowatt-hour. It changes with the place and the time of day.',
}
