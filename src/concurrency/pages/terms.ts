// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  thread:
    'One path through a program that’s being followed right now. A program can have several, and each one is at its own line.',
  scheduler:
    'The part of an operating system that decides which thread runs on which core, and when it’s the next one’s turn.',
  concurrency:
    'Several things are in progress during the same time. They may take turns, or they may really run at the same instant.',
  parallelism: 'Several things happen at the very same instant, for example on different cores.',
  'race condition':
    'A mistake that only shows up if things happen in an unlucky order. The result depends on who’s quicker.',
  'lost update':
    'Two threads read the same old value and both write a new one. The second write wipes out the first.',
  heisenbug: 'A bug that changes or disappears as soon as you try to look at it.',
  'check-then-act':
    'Code that first looks whether something is allowed and then does it. In between, the answer can become wrong.',
  stack:
    'The private memory of a thread. The variables that a function creates for itself live there, and no other thread uses them.',
  'data race':
    'Two threads use the same piece of memory, at least one of them writes, and nothing decides who goes first.',
  state:
    'Everything that matters for what can happen next: the shared values, and how far each thread has come.',
  lock: 'Something that only one thread can hold at a time. Everyone else who wants it has to wait. Also called a mutex.',
  'critical section': 'The part of a program between taking a lock and giving it back.',
  invariant:
    'A promise about your data that always holds when nobody is working on it, for example “the total equals the sum of the rows”.',
  atomic:
    'Something that happens completely or not at all. Nobody can get in between or see it half-done.',
  spinlock: 'A lock whose waiting threads keep looking until it’s free, without going to sleep.',
  futex:
    '“Fast userspace mutex”: a number in a program’s own memory, and a way to ask Linux to let you sleep until it changes.',
  'coarse lock':
    'One lock that protects a lot, for example a whole table. The opposite is a fine-grained lock.',
  gil: 'The global interpreter lock: in the usual Python, only the thread that holds it can run Python code.',
  'read-write lock': 'A lock that lets in many readers at once, or a single writer.',
  starvation:
    'A thread waits forever because others keep getting ahead of it, although nothing is stuck.',
  'lock striping':
    'A few locks share many things among them, for example by the remainder of a division.',
  deadlock:
    'Everybody in a group waits for something that another one in the group holds, so nobody can ever go on.',
  'lock ordering':
    'The rule that everybody who needs several locks takes them in the same order. Then the waiting can’t make a circle.',
  'thread dump':
    'A list of all threads of a running program, with the line each one is at and often the locks it holds and wants.',
  livelock: 'Threads keep reacting to each other and stay busy, but none of them gets anywhere.',
  'exponential backoff':
    'Wait before you try again, and double the possible wait after every failure. A random part keeps everyone from coming back at once.',
  'priority inversion':
    'Something important has to wait for something unimportant, because that holds a lock and doesn’t get its turn.',
  polling: 'Asking again and again whether something has happened, instead of being told.',
  event: 'A flag that’s down at first. Threads can sleep until somebody raises it, and it stays up.',
  'condition variable':
    'A waiting room that belongs to a lock. You sleep there until somebody calls, and then you look again for yourself.',
  'spurious wakeup':
    'A thread wakes up from a wait although nobody has called. A loop around the wait takes care of it.',
  'lost wakeup':
    'A call that comes before anybody is asleep. It has no effect, and whoever lies down afterward sleeps on.',
  semaphore:
    'A number that you can take from and add to. If it’s zero, whoever wants to take something has to wait.',
  'bounded buffer':
    'A queue with a limited number of places. If it’s full, whoever adds has to wait, and if it’s empty, whoever takes.',
  'back pressure': 'A full queue makes the sender wait or slow down, so that work doesn’t pile up.',
  barrier: 'A point where everyone waits until the last one has arrived. Then all go on together.',
  coroutine:
    'A function that can stop in the middle, let others go on, and continue later at the same place.',
  'event loop':
    'One thread that goes around: it picks the next piece of work that can go on, runs it, and picks again.',
  microtask:
    'Work that comes right after the current script, before clicks, timers and everything else.',
  'cooperative scheduling':
    'Whoever runs keeps the thread until they give it back on their own. Nobody interrupts them.',
  'structured concurrency':
    'Whatever starts inside a block has to end inside it. Errors go up, and nothing is left running.',
  ownership:
    'At any time, exactly one part of the program is responsible for a thing, and only that part may change it.',
  channel:
    'A queue between threads that’s built into a language. With no places, sender and receiver have to meet.',
  select: 'One wait for several things at once. The first one that happens decides what comes next.',
  actor: 'A part of a program with a mailbox and memory of its own. It handles one message at a time.',
  pipeline: 'Several stations in a row, each with its own worker, with queues in between.',
  immutable:
    'Never changed after it’s been made. If you want something different, you make a new version.',
  'store buffer':
    'A small notepad in every processor core. What it writes goes there first and reaches the shared memory later.',
  'sequential consistency':
    'The textbook’s idea of memory: all steps of all threads happen in one single row, and everybody sees the same one.',
  'happens-before':
    'An order between two steps that a program can rely on. Locks, messages, and starting or ending a thread create it.',
  release: 'A write that others wait for. Nothing that comes before it in the code may slip behind it.',
  acquire: 'A read that waits for others. Nothing that comes after it in the code may get ahead of it.',
  'compare and swap':
    'One single move: if a value is still the same as you’ve seen it, replace it. If not, do nothing and say so.',
  'lock-free':
    'Somebody always gets on, even if any one of the threads is put to sleep in the middle of its work.',
  'aba problem':
    'A value changes from A to B and back to A. Whoever only compares the value thinks that nothing has happened.',
  'cache line':
    'The piece in which memory travels between the main memory and the cores, usually 64 bytes.',
  'false sharing':
    'Two threads use different data, but it’s in the same cache line. So they slow each other down anyway.',
  'sharded counter':
    'A number that’s split up into several counters, so that many can count at once. For the total, you add them up.',
  'litmus test':
    'A tiny program with a few lines per thread that shows what a computer’s memory may and may not do.',
  'amdahl’s law':
    'The part of a job that only one can do at a time limits how much quicker it gets, no matter how many people help.',
  work: 'All minutes of all jobs added up. It’s the time that one single person would need.',
  span: 'The longest string of jobs that have to come one after another. Nobody can be quicker than that.',
  'fork and join':
    'Split the work in two, do both halves at the same time, wait for both, and put the results together.',
  'work stealing':
    'Everybody works on their own pile. Whoever has nothing left takes a piece from the other end of somebody else’s.',
  reduction:
    'Many values become one, in pairs and in rounds. It works if the brackets don’t change the result.',
  'prefix sum':
    'For each place, the sum of everything up to there. It can be worked out in rounds, by everybody at once.',
  'little’s law':
    'The number of people inside is the number that arrive per second, times the seconds that each one stays.',
}
