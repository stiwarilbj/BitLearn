import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  balance,
  code,
  compare,
  dial,
  labels,
  lanes,
  lengths,
  lesson,
  lines,
  links,
  machine,
  page,
  runs,
  story,
  strip,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const devices = [
  lesson(
    [
      page(
        'Everyone speaks a different language',
        `There are thousands of printers, cameras, disks and network cards. Each has its own commands. Should every program know all of them?

Of course not. Programs say *print this*, and somewhere there’s a translator who knows how your printer likes to hear it. This translator is the [[driver]]. Most of the code in the Linux kernel consists of drivers.`,
        links(
          'Print|Save|Send',
          'Printer driver|Disk driver|Network driver',
          '0>0|1>1|2>2',
          'What you want|Who knows how',
        ),
      ),
      page(
        'Layer by layer',
        `A request to read a file passes through several offices on its way down.

Each layer only knows its neighbors. If you replace your disk with a different model, only the lowest one changes.`,
        labels(
          'stack',
          'File system=“Bytes 0 to 4,095 of notes.txt. That’s block 812.”|Block layer=“Somebody else wants block 813. I’ll put the two together.”|Driver=“For this model, that’s command 0x02, with these numbers.”|Controller=“Got it.” The little computer in the disk gets to work.',
        ),
      ),
    ],
    [
      page(
        'The same four words for everyone',
        `How can the kernel treat all disks alike? It demands a few functions from every driver: open, read, write, close. *How* they do it is up to them.

You may know this from programming as an *interface*. It’s one of the oldest examples there is.`,
        code(
          'struct driver {\n    int (*open)(...);\n    int (*read)(...);\n    int (*write)(...);\n    int (*close)(...);\n};',
          [2, 3],
          'Shortened: what every driver has to offer',
        ),
      ),
      page(
        'When a driver crashes',
        `A driver runs inside the kernel, with all its rights. It’s often written by the manufacturer of the device.

In the past, faulty drivers caused most of the blue screens on Windows. That’s why some have been moved out into ordinary processes.`,
        python(
          `inside = True  # try False

try:
    memory = [0] * 10
    memory[99] = 1  # a bug in the driver
except IndexError:
    # Inside the kernel, there's no wall around it.
    print("everything stops" if inside
          else "restart the driver, the rest keeps running")`,
          'Let it run outside the kernel: set `inside` to `False`.',
          'inside = True ~> inside = False',
          'the rest keeps running',
        ),
      ),
    ],
    [],
    [
      'One part of the kernel speaks the device’s own language. All the others only say what they want.',
      'Follow the request downward. At first, it’s about files, then about blocks, and at some point about one particular device.',
    ],
    [
      'The driver translates a general wish into the commands of one certain device.',
      'Everything above the driver works for any disk. Only from there on does the model matter.',
    ],
  ),
  lesson(
    [
      page(
        'Are we there yet?',
        `There are two kinds of children on a long drive. One asks every minute: *Are we there yet?* The other sleeps and says: *Wake me when we’re there.*

A processor can treat its devices in either way. Asking again and again is called [[polling]]. Being woken up is an [[interrupt]].`,
        versus(
          'Asking: Finds out quickly; Never rests',
          'Being called: Can do other things; Each call disturbs',
        ),
      ),
      page(
        'What does a call cost?',
        `An interrupt isn’t free: stop, save, find the cause, handle it, go on. Let’s say that takes 2 microseconds.

At a certain rate, the processor would do nothing but answer the phone.`,
        dial(
          'Events per second',
          '10|*1000|100000|500000',
          (n) =>
            'With {} events per second, the calls alone use **' +
            fmt(n * 0.0002) +
            '%** of the processor.',
        ),
      ),
    ],
    [
      page(
        'The best of both',
        `Network cards do something clever. As long as it’s quiet, they call. When the first packet arrives, the kernel switches off the calls and starts asking.

In Linux, it’s called NAPI. You could also call it common sense: if the phone never stops ringing, stay next to it.`,
        story(
          'Quiet=No packets. The card would call if something came.|First packet=It calls. The kernel comes and switches the bell off.|Storm=The kernel keeps looking by itself and takes whatever’s there.|Quiet again=Nothing for a while. The kernel turns the bell back on.',
        ),
      ),
      page(
        'When every microsecond counts',
        `The newest disks answer within a few microseconds. That’s about as long as falling asleep and waking up.

So for such devices, it can be worth it to simply keep looking, with a whole core that does nothing else. It seems wasteful. But if somebody pays for ten million requests per second, it’s the cheaper solution.`,
        lengths(
          'Fast SSD:10|Sleep and wake:5|Old hard disk:8000',
          'μs',
          'With the old disk, nobody notices the trip. With the fast one, it’s half of the time.',
        ),
      ),
    ],
    [],
    [
      '',
      'There are twelve ticks and at most four checks. How far apart do the checks have to be to fit?',
    ],
    [
      'If the answer comes almost at once or without a break, asking is cheaper than being called.',
      'Fewer checks cost less, but you find out later that something has happened.',
    ],
    'The answer is there before an interrupt could be handled.|There’s always something new, so each look pays off.|Hours can pass between two keys.|It’s idle most of the day.',
  ),
  lesson(
    [
      page(
        'The mail carrier',
        `Imagine your mail carrier rang the bell for every single letter. Twenty letters, twenty walks to the door.

So they put everything in the mailbox and ring once. A busy device does the same: it waits a moment, collects, and calls once for all. That’s [[interrupt moderation]].`,
        compare(
          'A call for each=An interruption for every letter. You get nothing else done.',
          'One for all=One interruption. The first letter had to wait a little.',
          runs('Bell:! ! ! ! ! ! ! !'),
          runs('Bell:- - - - - - - !'),
        ),
      ),
      page(
        'What does the first one say?',
        `Packets arrive every 10 microseconds. The card reports after a certain number.

You’re trading waiting time for peace. How much is right depends on who’s waiting.`,
        dial(
          'Packets per call',
          '1|4|*10|50',
          (n) =>
            'With {} packet' +
            (n > 1 ? 's' : '') +
            ' per call, there are ' +
            (100000 / n).toLocaleString('en-US') +
            ' calls per second, and the first packet waits **' +
            (n - 1) * 10 +
            ' μs**.',
        ),
      ),
    ],
    [
      page(
        'And if nobody follows?',
        `The card collects until it has ten. Nine have arrived. Then nothing more comes.

So there are always two limits: *when it’s full, or when it takes too long*. You’ll find this pair everywhere, from the network card to the bus that leaves with half its seats empty.`,
        python(
          `timer = False  # try True
collect, arrived = 10, 9

if arrived >= collect:
    print("reported right away")
elif timer:
    # Whoever comes first, the tenth packet or the clock
    print("reported after 50 microseconds")
else:
    print("nine packets wait, and nobody knows")`,
          'Add an alarm clock: set `timer` to `True`.',
          'timer = False ~> timer = True',
          'reported after 50',
        ),
      ),
      page(
        'Who gets which setting?',
        `A server that sends videos doesn’t care about 50 microseconds. It wants to push through as much as possible, with little effort. A stock exchange counts single microseconds and is happy to pay with an entire core.

It’s the same card and the same driver, only with a different number. Whoever knows what they need can find a lot of speed here.`,
        versus('Video server: Large bundles; Little effort', 'Stock exchange: No bundles; No waiting'),
      ),
    ],
    [],
    [
      '',
      'There may be four calls at most. How many events have to go into each one so that all of them fit?',
    ],
    [
      'Bundling divides the cost of the calls by the size of the bundle.',
      'The first event of a bundle pays for it, since it has to wait for the others.',
    ],
    'Full price for each one.|A tenth of the calls.|A hundredth, and the longest wait.',
  ),
  lesson(
    [
      page(
        'The boss carries boxes',
        `A truck brings a thousand boxes. Should the boss carry each one from the truck to the shelf? They could. But then they’d have no time for anything else.

It’s better to say: *shelf 7, and tell me when you’re done*. With [[DMA]], the processor does exactly that. The device carries its data to memory on its own.`,
        compare(
          'Without DMA=The processor fetches every piece from the device and puts it in memory.',
          'With DMA=The processor gives one order. The device delivers directly into memory.',
          lanes('Device|CPU|Memory', '0>1 Piece|1>2 Piece|0>1 Piece|1>2 Piece'),
          lanes('Device|CPU|Memory', '1>0 Put it at 7|0>2 All of it|0>1 Done'),
        ),
      ),
      page(
        'How much would you carry?',
        `A fast disk delivers 7 GB per second. If the processor had to touch every 8 bytes, how much work would that be?

And we haven’t done anything with the data yet. It would only have been carried.`,
        python(
          `gb_per_second = 7  # a fast drive, try 1
bytes_at_once = 8

# This is what the core would do, just to carry data.
steps = gb_per_second * 1e9 / bytes_at_once
print(round(steps / 1e9, 1), "billion steps per second")`,
          'Read `1` GB per second.',
          'gb_per_second = 7 ~> gb_per_second = 1',
          '0.1 billion',
        ),
      ),
    ],
    [
      page(
        'Who does the buffer belong to?',
        `As long as the device is writing, nobody else may touch the memory. Otherwise you’ll read half of the old and half of the new.

It’s the same agreement as with shared memory: hand it over, and don’t look until you’re told.`,
        story(
          'Prepare=The driver chooses a buffer and makes sure that it stays where it is.|Hand over=It tells the device the address. From now on, hands off!|Transfer=The device writes. The processor does something else.|Take back=The device reports. Now the buffer belongs to the driver again.',
        ),
      ),
      page(
        'Trust is good',
        `A device that can write to memory could write *anywhere*. A faulty card could overwrite the kernel. A manipulated USB stick could read your passwords.

So modern computers have a second translator, one for devices. It works like the [[page table]] for processes. Each device sees only the memory that it’s been given.`,
        links('Network card|Disk', 'Its buffer|Its buffer ', '0>0|1>1', 'Device|What it can see'),
      ),
    ],
    [],
    [
      '',
      'Before the device may write, somebody has to say where. And the data may be read only after the device has reported.',
    ],
    [
      'The processor starts the transfer and is told when it’s done. It doesn’t carry anything itself.',
      'The buffer belongs to the device while it’s being filled, and to the processor afterward.',
    ],
    'Without an address, the device wouldn’t know where to write.|Meanwhile, the processor does something else.|It says that it’s finished.|Now the data can be used.',
  ),
  lesson(
    [
      page(
        'Four ovens, one pizza',
        `A pizzeria has four ovens. You order one pizza, wait until it’s there, and then order the next. Three ovens stay cold.

Many fast disks are like that. Inside, they have several chips that work side by side. If you send them one request at a time, most of the disk is asleep. The number of requests on their way is called [[queue depth]].`,
        runs('Oven 1:1 2 3 4|Oven 2:- - - -|Oven 3:- - - -|Oven 4:- - - -'),
      ),
      page(
        'Fill the ovens',
        `A disk can handle 8 requests at once, and each takes 0.1 ms.

Up to 8, the speed doubles again and again, and you didn’t have to buy anything.`,
        dial(
          'Depth',
          '1|2|4|*8|16',
          (n) =>
            'With a depth of {}, the disk manages **' +
            (Math.min(n, 8) * 10000).toLocaleString('en-US') +
            ' requests per second**. Each takes ' +
            fmt((Math.max(n, 8) / 8) * 0.1) +
            ' ms.',
        ),
      ),
    ],
    [
      page(
        'Beyond the limit',
        `If you send 16 requests to a disk with 8 lanes, the speed stays the same. But now each one waits before it’s even started.

This applies to every line in the world: once all the counters are busy, more people only mean more waiting.`,
        compare(
          'Up to the limit=More at once means more per second. The single request doesn’t notice anything.',
          'Past the limit=Nothing more per second. Each single request takes longer.',
          lines('Per second:1 2 4 8 8 8', 'Depth', 'Speed'),
          lines('Wait:1 1 1 1 2 4', 'Depth', 'Time'),
        ),
      ),
      page(
        'Where do they come from?',
        `If your program reads a block, waits, and reads the next one, the depth is 1. You could start many threads that each read. Or you use an interface that accepts a whole list of requests.

On Linux, there’s one called *io_uring*. A program puts its wishes into a shared ring and collects the results from a second one, hardly ever making a [[system call]].`,
        machine('read 1|read 2|read 3', 'RING', 'done 2|done 1|done 3'),
      ),
    ],
    [
      page(
        'And if you need the answer first?',
        `Sometimes the next request depends on the last answer. Read block 5, and in it you find where to go next.

That’s why structures on disks are built *flat*. Fewer steps in a row are worth more than a small total amount.`,
        python(
          `depends = True  # each question needs the last answer, try False
questions, places = 12, 4

# You can't ask what you don't know yet.
at_once = 1 if depends else places
print(questions // at_once, "rounds")`,
          'Get rid of the dependence: set `depends` to `False`.',
          'depends = True ~> depends = False',
          '3 rounds',
        ),
      ),
    ],
    ['', 'Twelve requests in three rounds. How many have to be on their way in each round?'],
    [
      'A device that can do several things at once only shows its speed if it always has enough to do.',
      'The right depth fills all the lanes. More doesn’t help and only makes the line longer.',
    ],
  ),
  lesson(
    [
      page(
        'Two buckets at the well',
        `One person draws water, and the other carries it to the garden. With only one bucket, one of them is always standing around.

With two buckets, one is being filled while the other is on its way. Then they swap. This is [[double buffering]].`,
        compare(
          'One bucket=Fill, carry, fill, carry. Somebody’s always waiting.',
          'Two buckets=One fills while the other carries. Nobody waits.',
          runs('Fill:1 - 2 - 3 -|Carry:- 1 - 2 - 3'),
          runs('Fill:1 2 3 4 5 6|Carry:- 1 2 3 4 5'),
        ),
      ),
      page(
        'You’re looking at it',
        `Your screen shows a new picture 60 times per second. If the program drew directly onto the visible picture, you’d see half-finished windows flickering.

So the picture you’re looking at right now is finished, and next to it the following one is being made.`,
        walk(
          'Draw=The program draws in the back, where you can’t see it.|Finished=The new picture is complete.|Swap=In one step, back becomes front.|Go on=The old picture is now in the back, and it’ll be painted over.',
          (i) =>
            strip(
              [
                'old picture|half done',
                'old picture|new picture',
                'new picture|old picture',
                'new picture|half done',
              ][i],
              [0],
              'front|back',
            ),
        ),
      ),
    ],
    [
      page(
        'What if one side is slower?',
        `Drawing takes longer than one picture on the screen. What happens at the moment of the swap?

Sometimes you see this in games: suddenly, it runs at 30 pictures instead of 60, although only a little time was missing.`,
        python(
          `draws_in = 25  # ms for each picture, try 15
screen_every = 16

shown = []
for tick in range(1, 4):
    ready = tick * screen_every // draws_in
    before = (tick - 1) * screen_every // draws_in
    # Nothing new? Then the old picture stays.
    shown.append("new" if ready > before else "old")
print(*shown)`,
          'Draw faster: `15` ms.',
          'draws_in = 25 ~> draws_in = 15',
          'new new new',
        ),
      ),
      page(
        'Three or more?',
        `If two buffers are good, wouldn’t three be better? With three, the program can go on drawing even if the screen isn’t ready to swap yet.

But the picture you see is older then. In a game, this means: you press, and the reaction comes a moment later. More buffers even out fluctuations and cost time. Musicians who record on a computer know this well.`,
        balance('Smooth', 'Immediate', 0),
      ),
    ],
    [],
    [
      'One is writing and one is reading. What must never happen with the page that somebody’s reading at the moment?',
      'Look for the plan in which both work in the same tick, but never on the same buffer.',
    ],
    [
      'The point isn’t to work one after the other. It’s that nobody overwrites what’s still needed.',
      'With two buffers, both sides can work all the time and only swap at the end.',
    ],
  ),
  lesson(
    [
      page(
        'The truck full of disks',
        `You have to send a hundred terabytes from Boston to Seattle. Through a fast connection, that takes ten days. If you load the disks into a truck, it takes two.

So the truck has a huge [[bandwidth]]. Its [[latency]], on the other hand, is dreadful. If you only want to ask *how are you?*, don’t take the truck.`,
        versus(
          'Truck: Two days until the first byte; Then all of it',
          'Cable: 40 ms until the first byte; Then drop by drop',
        ),
      ),
      page(
        'Which one do you need?',
        `You have a connection with 20 ms of latency and 100 MB per second.

For small things, only the latency counts. For large ones, only the bandwidth. In between, both do.`,
        dial(
          'Size in MB',
          '0.01|*1|10|1000',
          (n) =>
            'A file of {} MB takes 20 ms plus ' +
            fmt(n * 10) +
            ' ms. ' +
            (n < 1
              ? '**Nearly all of it is waiting.**'
              : n < 5
                ? '**Both parts matter.**'
                : '**Nearly all of it is transfer.**'),
        ),
      ),
    ],
    [
      page(
        'More lanes won’t make you faster',
        `A highway gets a third lane. More cars get through per hour. But does your own trip take less time?

You can buy bandwidth. Latency is often a matter of physics: through a glass fiber from Europe to Australia, even light takes about 80 ms.`,
        python(
          `mbit = 100  # try 200
trip = 50  # ms there and back

def takes(megabit):
    return trip + megabit / mbit * 1000

# Which of the two gets noticeably faster?
print("page:", round(takes(0.16), 1), "ms")
print("film:", round(takes(8000) / 1000), "s")`,
          'Double the lanes: `mbit = 200`.',
          'mbit = 100 ~> mbit = 200',
          'page: 50.8',
        ),
      ),
      page(
        'How to hide latency',
        `If you can’t make the trip shorter, make fewer trips. Ask for everything at once. Or ask before anyone needs it.

A kernel does this with files. If you read block 1 and then block 2, it fetches 3, 4 and 5 without being asked. When you get there, they’re already waiting. It’s called *read-ahead*, and it’s built on nothing but [[locality]].`,
        lanes(
          'Program|Kernel|Disk',
          '0>1 Block 2|1>2 Blocks 2 to 5|2>1 All four|0>1 Block 3|1>0 Already here',
        ),
      ),
    ],
    [],
    [
      'Latency is how long one thing takes. Bandwidth is how much gets through altogether. Ask whether waiting or quantity is the problem.',
      'Two seconds, twelve MiB in each, and every transfer brings four. How many transfers is that?',
    ],
    [
      'One is about how long you wait for the first byte, the other about how many come per second.',
      'The bandwidth adds up all the transfers. How long a single one waited isn’t visible in it.',
    ],
    'It’s about the start, not the amount.|A delay per action.|It’s about the amount.|The pipe is too narrow for both.',
  ),
  lesson(
    [
      page(
        'A letter for the neighbor',
        `The bell rings, and you go to the door. A package, but not for you. You take it, call upstairs, *there’s something for you!*, and go back to your book.

Devices ring at whoever’s home. The program that’s running at that moment is interrupted, although it never ordered anything.`,
        lanes('Disk|Program B|Program A', '1 B is running|0>1 Finished!|1>2 Wake up, A|1 B goes on'),
      ),
      page(
        'Which request was it?',
        `A disk has 30 requests in progress. One of them is done. How does the [[driver]] know which one?

The answers often come in a different order. The disk does what’s closest first.`,
        walk(
          'Label=When the driver sends a request, it gives it a number, such as 17.|Remember=In a table, it notes: 17 belongs to program A, and the data goes to this buffer.|Report=The disk says: “17 is done.”|Look up=The driver finds A in the table and wakes it up.',
        ),
      ),
    ],
    [
      page(
        'In a hurry, and later',
        `While the kernel handles an interrupt, others have to wait. So it does only what’s urgent and puts off everything else.

It’s like in the emergency room: first stop the bleeding, then fill in the form.`,
        compare(
          'Right away=Take note of what’s done, and tell the device that you’ve seen it. A few microseconds.',
          'In a moment=Check the data, pass it on, wake programs. It may be interrupted again.',
        ),
      ),
      page(
        'How long until A continues?',
        `The data is here. Before program A uses it, there’s still a chain of small delays: the interrupt, the wake-up, the wait for a free core.

Usually, they add up to a few microseconds. On a busy system, the last one can take *milliseconds*. If a disk is fast and the program slow all the same, this is where you should look.`,
        bars('Interrupt|Wake-up|Wait for a core', [2, 3, 900], 'Microseconds on a busy machine'),
      ),
    ],
    [
      page(
        'From wish to result',
        `You’ve followed a request through all the layers and back. Every device works this way, from the keyboard to the graphics card.

Next, we’ll look inside the devices that store your data. There, it’s about arms, platters and electrons.`,
        tiles(
          'Who speaks to the device?=The **driver**.|Who carries the data?=The device itself, with **DMA**.|How do you know it’s done?=An **interrupt**, or by asking.|How do you use it well?=Keep **enough requests** on their way.',
        ),
      ),
    ],
    [
      'The disk needed a while. In the meantime, the core did something else. So who’s running when the disk reports?',
      'The signal hits somebody who has nothing to do with it. Only then does the search for the right one begin.',
    ],
    [
      'A device doesn’t know who’s running. It simply reports, and the kernel finds out whom it’s for.',
      'Waking up and running are separate steps, with a decision by the scheduler in between.',
    ],
  ),
]
