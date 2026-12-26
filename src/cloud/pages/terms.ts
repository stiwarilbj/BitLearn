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
}
