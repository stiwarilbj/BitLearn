import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  balance,
  branch,
  choose,
  compare,
  dial,
  labels,
  lesson,
  links,
  note,
  page,
  runs,
  shelf,
  stack,
  story,
  strip,
  table,
  tiles,
  versus,
  waffle,
} from '../../read/model.ts'

export const isolation = [
  lesson(
    [
      page(
        'Who has a key?',
        `In an apartment building, you have the key to your own apartment. The janitor has the one to the basement. Visitors can only get into the hallway.

On Unix, each file belongs to an [[owner]] and to a group. For everybody else, there’s a third category. And for each of the three, there are [[permissions|permission]]: read, write, run.`,
        table('Who,Read,Write,Run/Owner,yes,yes,no/Group,yes,no,no/Others,no,no,no'),
      ),
      page(
        'Nine letters',
        `In a list of files, you see something like \`rwxr-x---\`. It’s not a secret code. Cut it into three parts.

With a bit of practice, you’ll read it at a glance.`,
        labels(
          'row',
          'rwx=The owner may read, write and run it.|r-x=The group may read and run it, but not change it.|---=Everyone else may do nothing at all.',
        ),
      ),
    ],
    [
      page(
        'When does the kernel check?',
        `You open a file, and your access is allowed. While you’re reading, somebody takes away your permission. What happens?

It’s like a movie ticket. It’s checked at the entrance, not every minute.`,
        python(
          `again = False  # open it once more? try True
allowed = True

ticket = "open file" if allowed else None  # checked right here
allowed = False  # now the owner takes the right away

if again:
    ticket = "open file" if allowed else None
print("still reading" if ticket else "permission denied")`,
          'Open it again: set `again` to `True`.',
          'again = False ~> again = True',
          'permission denied',
        ),
      ),
      page(
        'The one who’s allowed everything',
        `There’s one user for whom these rules don’t apply: the administrator, called *root* on Unix. A program that runs as root can read any file, end any program and delete the whole system.

So the most important rule is: don’t work as root. If a program with these rights has a bug, nobody stops it. The next lessons are about how to do with less.`,
        balance('Convenient', 'Dangerous', 2),
      ),
    ],
    [],
    [
      '',
      'Three groups and two actions. The owner may do both, the group may do one of them, and the others neither.',
    ],
    [
      'The first group that fits you decides, and only its three letters count.',
      'Write access for the owner says nothing about the group.',
    ],
  ),
  lesson(
    [
      page(
        'A dark hallway',
        `You’re in a dark hallway with many doors. If you know you want to go to the fifth on the left, you’ll find it without any light. But you can’t see what other doors there are.

That’s a folder with the right to *walk through* but not to *look around*. With folders, the letters mean something else than with files.`,
        table(
          'Letter,For a file,For a folder/r,read it,see the list/w,change it,add and delete names/x,run it,walk through',
        ),
      ),
      page(
        'Try the combinations',
        `A folder contains *plan.txt*. What can you do with which rights?

The third one surprises many people: you see the names, and you still can’t get to any of them.`,
        choose('r and x|only x|only r', [
          'With {}, you see the list, and you can open the files. **The normal case.**',
          'With {}, you see no list. But “plan.txt” opens **if you know its name**.',
          'With {}, you see the names. But you **can’t open** any of the files.',
        ]),
      ),
    ],
    [
      page(
        'Every door on the way',
        `To get to \`/home/kim/plan.txt\`, you walk through three folders. How many permissions do you need?

If you ever see *permission denied* although the file is open to everyone: look at the folders above it.`,
        story(
          '/=You need the right to walk through the root. Everyone has it.|home=Walk through this one, too.|kim=And through this one. If Kim has closed it, your way ends here.|plan.txt=Only now do the letters of the file itself matter.',
        ),
      ),
      page(
        'Who may delete?',
        `You have a file that nobody except you may change. It’s in a folder in which everyone may write. Can a stranger delete it?

That’s why the shared folder for temporary files has a special mark: in there, only the owner may delete.`,
        python(
          `folder = "rwx"  # try "r-x"
file = "r--"  # nobody may write to the file

# Deleting changes the list of names, and that's the folder's.
print("deleted" if "w" in folder and "x" in folder
      else "can't be deleted")`,
          'Lock the folder: set it to `"r-x"`.',
          'folder = "rwx" ~> folder = "r-x"',
          "can't be deleted",
        ),
      ),
    ],
    [],
    [
      'Folders have three permissions as well, but they mean something different. Which one lets you walk through?',
      'You know the name already, so you don’t need the list. What’s the least that gets you to the file?',
    ],
    [
      'For a folder, *run* means: you may go through it.',
      'Going through and looking around are separate rights, and here one is enough.',
    ],
  ),
  lesson(
    [
      page(
        'The spare key',
        `You let a plumber in to repair the sink. Do you give them the key to the safe as well? Not because you distrust them. It’s just not necessary.

With programs, this attitude is called [[least privilege]]. Give each one what it needs for its task, and nothing on top. If something goes wrong, the damage stays small.`,
        versus('Needed: Kitchen; Sink', 'Not needed: Safe; Diary; Car keys'),
      ),
      page(
        'How large is the damage?',
        `A program for viewing pictures has a security hole. Somebody sends you a manipulated photo.

The hole is the same both times. The difference was decided long before.`,
        compare(
          'With all your rights=The attacker reads your mail, your photos and your passwords. After all, the program could, too.',
          'Locked in=The attacker can read exactly one picture: the one they sent you.',
          waffle('Within reach:100'),
          waffle('Within reach:1|Out of reach:99'),
        ),
      ),
    ],
    [
      page(
        'Give things back early',
        `A web server needs a special right to start, because port 80 is reserved. After that, it doesn’t need it anymore.

The dangerous part then no longer has the dangerous rights. Many services have been built this way for decades.`,
        story(
          'Start=It begins with all rights.|Prepare=It opens port 80 and its log file.|Give up=It becomes an ordinary user. There’s no way back.|Work=Only now does it talk to strangers from the internet.',
        ),
      ),
      page(
        'Hand over a number, not a key',
        `There’s an especially elegant way. You open the file yourself and give the worker only the open [[file descriptor]].

It can work with this one file, and with nothing else. It doesn’t even need the right to open files. It doesn’t know what the file is called or where it is. You’ve handed it the glass of water and kept the kitchen locked.`,
        links('Input: 0|Output: 1', 'photo.jpg|small.jpg', '0>0|1>1', 'Worker has|And nothing else'),
      ),
    ],
    [
      page(
        'How do you know what it needs?',
        `Nobody likes to guess. And if you’re too strict, the program stops working.

Your phone does the same thing. It asks *may this app use the camera?* at the moment when the app wants it.`,
        python(
          `given = ["read photo"]  # add "write result"

for step in ["read photo", "write result"]:
    if step not in given:
        # The error tells you what to add next.
        print("denied:", step)
        break
else:
    print("it runs")`,
          'Give it what’s missing: add `"write result"`.',
          'given = ["read photo"] ~> given = ["read photo", "write result"]',
          'it runs',
        ),
      ),
    ],
    ['', 'It reads from one side and writes to the other. Is there anything else it needs?'],
    [
      'Everything that a program doesn’t need is only useful to an attacker.',
      'Two handles are enough. Each additional one would be a risk without a benefit.',
    ],
    'It can’t work without it.|The result has to go somewhere.|It only needs a single photo.|A resizer doesn’t have to call anybody.|There’s nothing to administer.',
  ),
  lesson(
    [
      page(
        'Room 1 on every floor',
        `On every floor of the hotel, there’s a room 1. If you live on the third floor, you just say *room 1*. At the reception, it’s called *301*.

In Linux, a [[namespace]] does this with process numbers. Inside, the numbering starts at 1. From outside, the same process has a different number.`,
        links('Inside: 1|Inside: 2', 'Outside: 713|Outside: 714', '0>0|1>1', 'Container|Host'),
      ),
      page(
        'What can have its own view?',
        `Process numbers are only one of several things. For each one, the kernel can show a group its own version.

Put them all together, and a program believes it has a computer to itself. That’s the main ingredient of a [[container]].`,
        labels(
          'grid',
          'Processes=It sees only its own, starting at 1.|Network=It has its own address and its own ports.|Files=It sees its own root folder with other files in it.|Host name=It believes that the computer has a different name.',
        ),
      ),
    ],
    [
      page(
        'A window, not a wall',
        `From inside, you can’t see out. But what about the other way around?

So the numbers aren’t secret. Whoever runs the host can see everything and end everything.`,
        compare(
          'From inside=Two processes: number 1 and number 2. Nothing else seems to exist.',
          'From outside=Hundreds of processes. Two of them are the ones in the container, numbers 713 and 714.',
          note('ps in the container', '1: server|2: worker'),
          note('ps on the host', '1: init|712: login|713: server|714: worker'),
        ),
      ),
      page(
        'The first one has duties',
        `Number 1 is special, inside as well. You know it from the first unit: it looks after orphans. If a parent dies, its children come to number 1, and it has to collect their results.

If you put an ordinary program there that knows nothing about this, [[zombies|zombie]] pile up. That’s why many containers start a tiny helper first, which does nothing but this one job.`,
        branch('1: helper{2: your server{3: worker;4: worker}}'),
      ),
    ],
    [
      page(
        'A view isn’t a limit',
        `A program in its own little world sees only two processes. Can it still slow down everything else?

*Seeing* and *using* are two different things. The next two lessons are about the second.`,
        python(
          `limit = None  # percent of the core, try 20
sees = ["itself"]

# It doesn't see the others, but it can still crowd them out.
takes = min(100, limit or 100)
print("sees", sees, "and takes", takes, "%")`,
          'Set a limit as well: `limit = 20`.',
          'limit = None ~> limit = 20',
          'takes 20 %',
        ),
      ),
    ],
    [
      'A person can have a badge number in the company and a different one at the gym. How’s that possible with processes?',
      'In one of the three views, this task is the first one of all. Which number does it have there?',
    ],
    [
      'A number is only valid within a certain view, and a process can appear in several of them.',
      'Different numbers don’t mean different processes. It’s the same one, seen from another place.',
    ],
  ),
  lesson(
    [
      page(
        'Prepaid minutes',
        `You have a phone card with 100 minutes per month. If your whole family uses it, it’s empty after a week. Then nobody can make a call until the first of the next month.

A [[control group]] can get such a budget of processor time, a [[quota]]. It’s renewed ten times per second. Whoever has used it up waits.`,
        runs('Group:R R - - - R R - - -'),
      ),
      page(
        'How long does it last?',
        `A group gets 50 ms in each period of 100 ms.

With one thread, you’ll hardly notice. With many, everything stands still for most of the time.`,
        dial(
          'Busy threads',
          '1|2|*5|10',
          (n) =>
            'With {} busy thread' +
            (n > 1 ? 's' : '') +
            ', the budget is used up after **' +
            50 / n +
            ' ms**. Then the group waits for ' +
            (100 - 50 / n) +
            ' ms.',
        ),
      ),
    ],
    [
      page(
        'The mysterious pause',
        `A service in a [[container]] usually answers in 5 ms. Every now and then, it takes 95. The processor is at 30%. What’s wrong?

It’s one of the most frequent puzzles in modern data centers. The solution isn’t in the program. It’s in the settings.`,
        python(
          `budget = 20  # try 60
needs = [10, 45, 15, 50]  # ms in each period

# Compare this number before you blame the program.
breaks = sum(1 for n in needs if n > budget)
print("breaks:", breaks, "in", len(needs), "periods")`,
          'Raise the budget: set `budget` to `60`.',
          'budget = 20 ~> budget = 60',
          'breaks: 0',
        ),
      ),
      page(
        'Share or limit?',
        `There are two ways to restrict a group, and they behave very differently when the computer has nothing to do.

A *weight* says: if it gets tight, you get this part. If nobody else wants it, you may have everything. A *quota* is a hard limit. It applies even if the core is bored. It wastes something, but it’s predictable.`,
        versus('Weight: Only counts in a crowd; Nothing is wasted', 'Quota: Always counts; Predictable'),
      ),
    ],
    [
      page(
        'Threads that know too much',
        `A program asks: *how many cores do I have?* The computer answers: *64*. So it starts 64 threads. But its budget is only enough for 2 cores.

Good runtimes ask about the budget today, and not about the cores.`,
        story(
          'Start=64 threads begin at the same moment.|After 3 ms=The budget for this period is used up. All 64 stop.|After 100 ms=Everything starts again, for another 3 ms.|Better=Two threads could run without a break and would get the same amount done, with no pauses.',
        ),
      ),
    ],
    [
      '',
      'Two workers use up two milliseconds of processor time in each millisecond. When are twelve used up?',
    ],
    [
      'The budget counts the time on all cores together, so four threads use it up four times as fast.',
      'It’s about processor time, not about the clock on the wall.',
    ],
  ),
  lesson(
    [
      page(
        'Your shelf in the fridge',
        `In a shared apartment, everyone has one shelf in the fridge. Yours is full. The others are half empty. Can you put your milk there? No, that was the agreement.

So you throw out something of your *own*. For memory, a [[control group]] works the same way: each group has its limit, and everything it uses is charged to it.`,
        strip(
          'milk|cheese|jam|eggs|-|-|-|-',
          [4, 5, 6, 7],
          'yours|yours|yours|yours|others|others|others|others',
        ),
      ),
      page(
        'What’s charged?',
        `It’s not only what the program itself requested. Files that it reads and that stay in the [[page cache]] count as well.

That’s good news. Before anyone gets hurt, there’s something that can be given up.`,
        labels(
          'row',
          'Program data=Can’t simply be thrown away. If there’s swap, it can be moved there.|File cache=Can be dropped at once. It’s still on the disk.|Kernel records=Small, but they count, too: for processes, connections and files.',
        ),
      ),
    ],
    [
      page(
        'Step by step to the limit',
        `A group may use 512 MB. It has 480 and wants another 50.

So a container can die although the computer has a hundred gigabytes free. Now you know why.`,
        story(
          'Request=480 + 50 = 530. That’s 18 too many.|Look=Is there any file cache in the group? Yes, 60 MB.|Clear=18 MB of it are dropped.|Granted=Now there are exactly 512. The request succeeds.',
        ),
      ),
      page(
        'If there’s nothing left to drop',
        `This time, there’s no cache left. Everything belongs to the program.

It sounds brutal. But the alternative would be that one group takes down the entire computer.`,
        python(
          `files = 0  # MB that could go, try 5
too_much = 4
group = {"web": 12, "helper": 3}

if files >= too_much:
    print("everyone lives")
else:
    # Mostly it hits the one that uses the most.
    print("ended:", max(group, key=group.get))`,
          'Leave some files to drop: `files = 5`.',
          'files = 0 ~> files = 5',
          'everyone lives',
        ),
      ),
    ],
    [],
    [
      'The building has plenty of room. But this one tenant has a lease with a limit. What happens when they reach it?',
      'Add the new charge to what’s already there, and compare it with the limit. The difference has to go.',
    ],
    [
      'It’s the group’s own limit that counts. What’s free elsewhere doesn’t help it.',
      'You only have to clear out as much as you’re over the limit.',
    ],
  ),
  lesson(
    [
      page(
        'Rooms, apartments, houses',
        `Two people can share a room, live in two apartments of the same building, or in two houses. The more there is between them, the less they hear of each other. And the more it costs.

Two processes share a room. Two [[containers|container]] are apartments in the same building. A [[virtual machine]] is a house of its own.`,
        shelf('Process:3|Container:4|Virtual machine:9'),
      ),
      page(
        'Whose kernel is it?',
        `The most important difference is hidden at the very bottom: what does the [[host]] share with its tenants?

If there’s a hole in the shared kernel, an attacker gets from one container into all of them. With virtual machines, they’d first have to break through the [[hypervisor]].`,
        compare(
          'Containers=All of them use the *same* kernel, that of the host.',
          'Virtual machines=Each one brings its *own* kernel. Below is a thin layer that shares out the hardware.',
          stack('App 1  ·  App 2|One kernel|Hardware', 1),
          stack('App 1  ·  App 2|Kernel 1  ·  Kernel 2|Hypervisor|Hardware', 1),
        ),
      ),
    ],
    [
      page(
        'A computer in a computer',
        `The [[guest]] thinks that it’s running on real hardware. It has page tables and believes that frame 5 is really frame 5.

Without help from the hardware, that would be terribly slow. Processors have had it built in since about 2006.`,
        story(
          'Program=It says: address 100.|Guest table=The guest’s kernel translates it to “frame 5”. For the guest, that’s real memory.|Host table=But “frame 5” is only an invention. The host translates it once more: to frame 812.|Memory=Only frame 812 really exists.',
        ),
      ),
      page(
        'Which one do you choose?',
        `There’s no winner, only suitable and less suitable ones.

Large providers combine both: each customer gets a small virtual machine, and inside it the containers are running.`,
        tiles(
          'Programs from strangers=**Virtual machines.** The wall has to be thick.|Fifty of your own services=**Containers.** They start in a blink and need little.|Windows on a Linux computer=**Virtual machine.** A container can’t bring its own kernel.',
        ),
      ),
    ],
    [
      page(
        'The weight of a house',
        `A container starts in about half a second and needs hardly more memory than the program itself. A small virtual machine takes a few seconds and needs memory for a whole operating system.

Sometimes the weight is exactly what you want to pay for.`,
        dial(
          'Services',
          '1|*10|100',
          (n) =>
            'With {} service' +
            (n > 1 ? 's' : '') +
            ' and 300 MB for each guest system, virtual machines need **' +
            fmt((n * 300) / 1000) +
            ' GB more** than containers.',
        ),
      ),
    ],
    [
      '',
      'Two translations, one after the other. The program starts with its own address, and the last one is the real one.',
    ],
    [
      'The less they share, the thicker the wall is, and the heavier it is as well.',
      'The guest believes in its own memory. It’s only the second translation that makes it real.',
    ],
    'They live in the same system and see each other.|The same kernel, but a curtain in between.|Each one has its own kernel.',
  ),
  lesson(
    [
      page(
        'Build your own container',
        `You’ve collected all the parts in this unit. A [[container]] isn’t a thing of its own in the kernel. It’s a name for a combination.

There’s no call named *create container*. A tool such as Docker makes a handful of ordinary calls, one after the other, and then starts your program.`,
        stack(
          'Your program|Own view: namespaces|Limits: control groups|Few rights: least privilege|Own files: an image',
        ),
      ),
      page(
        'Leave something out',
        `What happens if one of the parts is missing?

Each part closes a different gap, and none of them can replace another one. That’s why it takes all of them.`,
        tiles(
          'Without the view=It works, but the programs see and disturb each other: same ports, same file names.|Without the limits=One program eats up the entire computer.|Without fewer rights=A break-in in the container quickly becomes a break-in on the host.',
        ),
      ),
    ],
    [
      page(
        'Everybody has to fit',
        `On a machine with 8 cores and 16 GB, two services are supposed to live together. A needs 3 cores and 10 GB. B needs 4 cores and 8 GB.

Resources can’t be exchanged for one another. A core that’s left over doesn’t help you if memory is missing.`,
        python(
          `mb = [400, 400, 400]  # try 300 for each
ms = [20, 20, 20]

# Time is easy here. What about memory?
print("time", sum(ms), "of 100, memory", sum(mb), "of 1000")
print("it fits" if sum(ms) <= 100 and sum(mb) <= 1000 else "no")`,
          'Make room: use `mb = [300, 300, 300]`.',
          'mb = [400, 400, 400] ~> mb = [300, 300, 300]',
          'it fits',
        ),
      ),
      page(
        'How much do you promise?',
        `Services rarely need their maximum. If you reserve it for everyone, your expensive computers stand around half empty. If you promise too much, it gets tight at some point.

With processor time, that’s bearable: everything gets a bit slower. With memory, something dies. So people are generous with cores and careful with memory.`,
        versus(
          'Too much processor time promised: Everyone gets slower',
          'Too much memory promised: Someone gets ended',
        ),
      ),
    ],
    [
      page(
        'Living together',
        `You’ve now seen how strangers share a computer without hurting one another.

What’s missing is the skill to look into a running system and find what’s wrong. That’s what the last unit is for.`,
        labels(
          'nest',
          'Hardware=Shared by everyone.|Virtual machine=A thick wall. Its own kernel.|Container=A curtain and a budget. The same kernel.|Process=Its own memory, but otherwise among others.',
        ),
      ),
    ],
    [
      'Separate names don’t slow anybody down. What you need is something that measures and stops.',
      'Add up both columns for each plan. And don’t forget what Batch needs at least.',
    ],
    [
      'A view hides the others, and a quota limits what you can take from them. You need both.',
      'A plan is good only if it keeps *all* the limits at the same time.',
    ],
  ),
]
