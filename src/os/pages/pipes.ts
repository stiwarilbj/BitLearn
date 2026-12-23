import { python, shell } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  code,
  compare,
  dial,
  flip,
  labels,
  lanes,
  lesson,
  lines,
  links,
  loop,
  machine,
  page,
  runs,
  steps,
  story,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const pipes = [
  lesson(
    [
      page(
        'The coat check, once more',
        `You don’t carry your coat around all evening. You’ve got a small number, and at the desk, they know which coat it belongs to.

If a program opens a file, the kernel gives it such a number: a [[file descriptor]]. From then on, the program says only *read from number 3*. Everything else is in the kernel’s table.`,
        links('0|1|2|3', 'Keyboard|Screen|report.txt', '0>0|1>1|2>1|3>2', 'Number|What’s behind it'),
      ),
      page(
        'Three are already there',
        `Every program starts with three open numbers. It never had to ask for them. They come from whoever started the program.

It’s a tiny agreement from the 1970s, and thousands of tools can be connected with it to this day.`,
        labels(
          'row',
          '0=Standard input. Usually the keyboard.|1=Standard output. Usually the screen.|2=Standard error. Also the screen, but separate, so that errors don’t get lost among the results.',
        ),
      ),
    ],
    [
      page(
        'Everything is a file',
        `The nice thing about it: a number may stand for a file, a keyboard, a network connection or a pipe. The program reads and writes in the same way.

So a program that counts words can count them in a file, from the keyboard or from the internet, without a single changed line. It asks for number 0 and doesn’t care what’s behind it.`,
        code(
          '$ wc -l < report.txt\n42\n$ cat a.txt b.txt | wc -l\n97',
          [0, 2],
          'Same program, different source',
        ),
      ),
      page(
        'The numbers run out',
        `A process may only have a limited number open, often 1,024. A server forgets to close its connections.

*Too many open files* is one of the most common messages in the life of a server. Now you know what it means: someone isn’t returning their numbers.`,
        python(
          `close = False  # try True
limit, open_now = 1024, 3

for n in range(5000):
    if open_now == limit:
        print("too many open files, at number", n)
        break
    open_now += 1
    if close:
        open_now -= 1  # the ticket is free again
else:
    print("opened all 5000")`,
          'Close each file: set `close` to `True`.',
          'close = False ~> close = True',
          'opened all 5000',
        ),
      ),
    ],
    [],
    ['', 'Look for the line in P’s table that leads to notes. The number of that line is the answer.'],
    [
      'The number only makes sense together with the process it belongs to.',
      'A descriptor is just the position in a table. What’s in it can change.',
    ],
    'Where a program reads from.|Where results go.|Where complaints go.|The next free number.',
  ),
  lesson(
    [
      page(
        'Two hands, one book',
        `You and a friend are reading *one* book together. There’s one bookmark. If your friend turns the page, it’s turned for you, too.

Or each of you has a copy of your own, with a bookmark of your own. Both are possible with files. A copy of the number (\`dup\`) is the first. Opening it twice is the second.`,
        links('Number 3|Number 4', 'Position 120', '0>0|1>0', 'Duplicate|Same bookmark'),
      ),
      page(
        'Read 10 bytes, twice',
        `A file contains the alphabet. You read 10 letters through number 3 and then 10 through number 4.

Both can be what you want. You only have to know which one you have.`,
        compare(
          'Number 4 is a duplicate=First A to J, then **K to T**. The bookmark is shared.',
          'Number 4 was opened separately=First A to J, then **A to J** again. Two bookmarks.',
          links('3|4', 'Position 20', '0>0|1>0'),
          links('3|4', 'Position 10|Position 10 ', '0>0|1>1'),
        ),
      ),
    ],
    [
      page(
        'Why would anyone want that?',
        `You start a program and want everything it prints to go into a file: results *and* errors.

With two separate bookmarks, both would start at 0 and write over each other. With a shared one, everything ends up neatly one after the other.`,
        code('$ make > log.txt 2>&1', [0], '2>&1 means: 2 becomes a duplicate of 1'),
        shell(
          `# try 2>&1 at the end
ls photo.png lost.png > all.txt

wc -l all.txt`,
          'Send the errors along: use `2>&1`.',
          'ls photo.png lost.png > all.txt ~> ls photo.png lost.png > all.txt 2>&1',
          '2 all.txt',
          'photo.png=x',
        ),
      ),
      page(
        'Children inherit',
        `After a [[fork]], the child has the same numbers as its parent, and they share the bookmarks. If parent and child write to the same log, the lines come one after another and don’t overwrite each other.

This inheritance is practical, but it can also surprise you. A child may hold a file open that you’ve long since closed. We’ll see soon where this leads.`,
        links('Parent: 3|Child: 3', 'Position 120', '0>0|1>0'),
      ),
    ],
    [],
    [
      'There’s one bookmark in the book, and two people are holding the book. What happens if one of them turns the page?',
      'The bookmark is at 3 and should move to 8. B does the reading, but whose bookmark is it?',
    ],
    [
      'A duplicate is a second number for the same open file, with the same position.',
      'It doesn’t matter through which number you read. The shared position moves.',
    ],
  ),
  lesson(
    [
      page(
        'A tube through the wall',
        `Two rooms, and a tube through the wall. On one side, someone puts in little balls. On the other side, someone takes them out. They don’t have to know each other.

A [[pipe]] is such a tube between two processes. It has one end for writing and one for reading, and the bytes come out in the same order in which they went in.`,
        machine('writer', 'PIPE', 'reader'),
      ),
      page(
        'You know them already',
        `Each \`|\` on the command line is a pipe. In this example, there are two.

Three small programs, each good at one thing. Together, they do something that none of them could do alone.`,
        code('$ cat names.txt | sort | uniq', [0], 'Three programs, two pipes'),
        labels(
          'row',
          'cat=Reads the file and writes it into the first pipe.|sort=Reads from the first, sorts, and writes into the second.|uniq=Reads from the second and removes repeated lines.',
        ),
      ),
    ],
    [
      page(
        'Is anyone still there?',
        `The tube is empty. Should you wait or go home? It depends on whether there’s still someone on the other side.

The second case is called [[end of file]]. The program gets zero bytes as an answer and knows: that was it.`,
        compare(
          'Somebody’s still there=You wait. The kernel puts you to sleep until something arrives.',
          'Everyone has left=Nothing will ever come. The kernel tells you, and you can finish your work.',
        ),
      ),
      page(
        'And the other way around?',
        `What if there’s nobody left to *read*, but someone goes on writing?

That’s why \`yes | head -3\` stops at once, although *yes* would like to go on printing forever.`,
        shell(
          `# head stops early, and then seq is stopped, too
seq 1 100000 | head -n 5

echo "done, and we never saw line 100000"`,
          'Read just the first `2` lines.',
          'head -n 5 ~> head -n 2',
          '/^2\\ndone/',
        ),
      ),
    ],
    [],
    [
      '',
      'Two things have to be true: nothing is left in the pipe, and nobody can put anything in anymore.',
    ],
    [
      'An empty pipe alone doesn’t mean the end. Somebody may still be about to write.',
      'The end is reached only when the pipe is empty and all writing ends are closed.',
    ],
    'There’s something to read.|It might still get something.|Nobody can bring anything anymore.|The rest is delivered first.',
  ),
  lesson(
    [
      page(
        'The sink with a slow drain',
        `The water runs in faster than it runs out. For a while, all is well: the sink fills up. Then you have to turn down the tap, or your kitchen gets wet.

A [[pipe]] is a sink with a built-in tap. If it’s full, the kernel puts the writer to sleep. When there’s room again, it wakes it up.`,
        lines('In the pipe:0 16 32 48 64 64 64 64', 'Milliseconds', 'KB'),
      ),
      page(
        'Nobody has to say anything',
        `On Linux, a pipe holds 64 KB. The writer produces 20 MB per second, and the reader manages 12.

This is called [[backpressure]]. The two programs don’t know about each other, and still they adapt.`,
        story(
          'At first=The pipe is empty. The writer goes at full speed.|Filling up=8 MB more per second go in than come out. After 8 ms, the pipe is full.|Full=The writer falls asleep and is woken whenever there’s room.|From now on=Both run at 12 MB per second. The slower one sets the pace.',
        ),
      ),
    ],
    [
      page(
        'What if there were no limit?',
        `Imagine that the pipe could grow forever. That sounds friendly, doesn’t it? Nobody would ever have to wait.

A limit isn’t a weakness. It’s what keeps the system in balance.`,
        dial(
          'Seconds',
          '1|*60|3600',
          (n) =>
            'Without a limit, after {} second' +
            (n > 1 ? 's' : '') +
            ', **' +
            (n * 8 < 1000 ? n * 8 + ' MB' : fmt((n * 8) / 1000) + ' GB') +
            '** would be waiting in memory.',
        ),
      ),
      page(
        'A deadlock with two tubes',
        `Two programs talk through two pipes. A sends a large question and only then reads the answer. B already answers while it’s still reading.

If both pipes are full, A waits for B to read, and B waits for A to read. That’s a [[deadlock]], without a single lock. If you’ve ever started a program from Python and it just hung there: it was probably this.`,
        loop('A writes, pipe full|B writes, pipe full'),
      ),
    ],
    [],
    ['', 'Two more bytes go in than come out per round. How many rounds until there are eight?'],
    [
      'A full pipe makes the writer exactly as fast as the reader.',
      'The buffer only delays the moment at which the slower one sets the pace.',
    ],
  ),
  lesson(
    [
      page(
        'How the shell does it',
        `You type \`ls | wc\`. Neither of the two programs knows about the other, and neither was written for that. So how do they get connected?

The [[shell]] does it, in the moment between [[fork]] and [[exec]]. You remember: that’s when the child is already on its own but still runs the shell’s code.`,
        links('ls: 1|wc: 0', 'Pipe', '0>0|1>0', 'Program and number|'),
      ),
      page(
        'Changing the wiring',
        `The child that’s about to become *ls* swaps its number 1.

Afterward, it becomes *ls*. And *ls* writes to number 1, as it always has.`,
        code(
          'r, w = os.pipe()\nif os.fork() == 0:\n    os.dup2(w, 1)     # 1 is now the pipe\n    os.close(r)\n    os.close(w)\n    os.execvp("ls", ["ls"])',
          [2, 5],
          'Change the wiring, then become ls',
        ),
        story(
          'pipe=The kernel makes a tube and returns two numbers, one for each end.|fork=The child inherits both.|dup2=In the child, number 1 now leads into the tube.|exec=The child becomes ls. The wiring stays in place.',
        ),
      ),
    ],
    [
      page(
        'Who still has which end?',
        `Count the writing ends after the fork. The parent has one, and the child has one. In the child, there’s even a second one as number 1.

This is the most common mistake in every operating systems course. The program works, and then it just doesn’t stop.`,
        python(
          `parent_closed = False  # try True
ls_done = True

could_write = [not ls_done, not parent_closed]
print("wc:", "still waiting" if any(could_write) else "finished")`,
          'Let the parent close its end: set `parent_closed` to `True`.',
          'parent_closed = False ~> parent_closed = True',
          'finished',
        ),
      ),
      page(
        'Small tools, large effects',
        `This way of connecting programs has shaped a whole culture: write programs that do one thing well. Let them read text and write text. The rest is done by the pipe.

With five tiny programs that are all older than you, perhaps, you can find the ten most frequent words of a novel. In one line.`,
        steps('Split into words|Sort them|Count equal ones|Sort by count|Show the first ten'),
      ),
    ],
    [],
    [
      'What are the three standard numbers for? One is for input, and two are for output. Which of them is for normal results?',
      'Each program keeps only the end that it really uses. And the parent doesn’t take part in the conversation.',
    ],
    [
      'A program writes to number 1 as always, and doesn’t notice that it leads into a pipe.',
      'Every end that isn’t needed has to be closed, or the reader waits in vain.',
    ],
  ),
  lesson(
    [
      page(
        'Whiteboard or letter',
        `You can write a letter to your colleague. It gets carried, and it’s complete when it arrives. Or you both use the same whiteboard. That’s faster, since nothing has to be carried.

But a whiteboard doesn’t say when you’re done writing. Your colleague may be reading half a sentence. Pipes are letters. [[Shared memory]] is the whiteboard.`,
        versus(
          'Pipe: Copied twice; The kernel coordinates',
          'Shared memory: Not copied; You coordinate',
        ),
      ),
      page(
        'How much do you save?',
        `A camera delivers pictures of 8 MB, 60 of them per second. Another process is to display them.

For small messages, it doesn’t matter. For video, it’s the difference between smooth and stuttering.`,
        flip(
          'Through a pipe=Each picture is copied into the kernel and out again. That’s about 1 GB per second, just for copying.',
          'With shared memory=The camera writes the picture once. The display reads it right there. Nothing is copied.',
          lanes('Camera|Kernel|Display', '0>1 Picture|1>2 Picture'),
          links('Camera|Display', 'Picture', '0>0|1>0'),
        ),
      ),
    ],
    [
      page(
        'The little flag',
        `The simplest agreement is a sign next to the picture: *ready*. The writer puts it up when everything’s there. The reader looks at the sign first.

It works only if the order is kept, and that’s less obvious than it sounds.`,
        story(
          'Write=The camera writes the picture. The sign says: not ready.|Ready=Now the camera turns the sign over: ready.|Look=The display sees “ready”.|Read=Only now does it read the picture. It’s complete.',
        ),
      ),
      page(
        'The order isn’t guaranteed',
        `A modern processor likes to rearrange writes if it thinks nobody will notice. To the other core, it may look as if the sign had been turned *before* the picture was finished.

So there are special operations. A *release* says: everything I’ve written before must be visible by now. An *acquire* says: I’ll only read on after this. Together, they form a gate. If you use a lock or a finished queue, it’s already built in.`,
        steps('Write the data|release: turn the sign|acquire: see the sign|Read the data'),
      ),
    ],
    [],
    [
      'Both can write to the same place at the same time. What have you learned to use in such situations?',
      'First the message, then the sign that it’s there. And the reader looks at the sign before reading the message.',
    ],
    [
      'Shared memory carries data very quickly, but it doesn’t say when the data is complete.',
      'The flag comes after the data for the writer, and before the data for the reader.',
    ],
  ),
  lesson(
    [
      page(
        'One waiter, two hundred tables',
        `A bad restaurant has a waiter for each table, and most of them stand around. A good one has a waiter who looks around the room: who’s raising a hand?

A server with thousands of connections works the same way. It doesn’t wait at one of them. It asks the kernel: *who’s got something for me?* This is an [[event loop]].`,
        loop('Who has news?|Read it|Answer'),
      ),
      page(
        'What does it bring?',
        `Ten thousand visitors are connected. At any moment, about twenty of them are actually sending something.

That’s how web servers such as nginx work, and JavaScript as well.`,
        compare(
          'One thread each=Ten thousand threads, and nearly all of them are asleep. Each needs a stack and a record.',
          'One loop=One thread goes around and only takes care of those with news.',
          waffle('Asleep:99|Working:1'),
          loop('Who has news?|Read it|Answer'),
        ),
      ),
    ],
    [
      page(
        'The false alarm',
        `The kernel reports: *connection 7 has data*. You go there, and it’s empty. How’s that possible?

That’s why you switch these connections to *non-blocking*. If nothing’s there, you get an immediate *come back later* and don’t fall asleep.`,
        python(
          `may_wait = True  # try False
letters = []  # a colleague already took the only one

if letters:
    print("read:", letters.pop())
elif may_wait:
    print("asleep, and all the others have to wait")
else:
    # "Nothing here" is an answer, too.
    print("nothing here, go on with the others")`,
          'Be ready for it: set `may_wait` to `False`.',
          'may_wait = True ~> may_wait = False',
          'go on with the others',
        ),
      ),
      page(
        'The one rule of the loop',
        `A single waiter for all the tables works very well, as long as they never sit down. If one guest wants to discuss the wine list for ten minutes, two hundred others are waiting.

So nothing in the loop may take long: no large calculation, no waiting for a slow disk. Such things go to a [[thread pool]], and the loop only picks up the result.`,
        runs('Loop:a b c d - - - -|With a slow job:a B B B B c d -'),
      ),
    ],
    [
      page(
        'Three answers when reading',
        `When you read from such a connection, there are three possible answers. Each asks for something different.

If you mix up the last two, you hang up on people who were just thinking for a moment.`,
        tiles(
          'Some bytes=Work with them, and ask again.|“Nothing right now”=Everything’s fine. Back to the **loop**.|Zero bytes=The other side has hung up. **Close** the connection.',
        ),
      ),
    ],
    [
      'The bell rings: something’s there. But are you the only one who heard it, or might somebody else be faster?',
      'There’s nothing to read at the moment, and the connection is still open. What’s the most useful thing you can do now?',
    ],
    [
      '*Readable* is a snapshot, not a reservation.',
      '*Nothing there right now* isn’t an error and isn’t the end. You just move on.',
    ],
  ),
  lesson(
    [
      page(
        'The party that won’t end',
        `A party is over when *everyone* has left. If one guest has fallen asleep on the couch, you can’t lock up. It doesn’t matter that they aren’t doing anything anymore.

A [[pipe]] is over when all writing ends are closed. A single forgotten one is enough, and the reader waits until the end of time.`,
        links('Producer|Shell|Helper', 'Writing end', '0>0|1>0|2>0'),
      ),
      page(
        'Count along',
        `At the start, there are two open writing ends. The reader has read everything.

The kernel only has a counter for that. When it reaches zero, it wakes up the reader and says: [[end of file]].`,
        walk(
          '2 open=Producer and shell. The reader sleeps.|1 open=The producer is done and ends. The kernel closes its end. The reader is still asleep.|0 open=The shell closes its copy. The reader wakes up and gets zero bytes.',
          (i) => links('Producer|Shell', 'Writing end', ['0>0|1>0', '1>0', ''][i]),
        ),
      ),
    ],
    [
      page(
        'Searching at a real system',
        `A program hangs. You suspect a pipe. On Linux, you can look at who has which ends open.

You don’t need to read any code for this. The kernel knows everything you want to know.`,
        code(
          '$ lsof | grep pipe\nsort   4811  0r  pipe:[8812]\nbash   4790  4w  pipe:[8812]',
          [2],
          'r reads, w writes',
        ),
        python(
          `writes_to = {"shell": [17], "editor": [21]}  # try [] for the shell

holders = [who for who in writes_to if 17 in writes_to[who]]
# A tool like lsof makes exactly this list.
print("pipe 17 is held by:", ", ".join(holders) or "nobody")`,
          'Close it: set `shell` to `[]`.',
          '"shell": [17] ~> "shell": []',
          'nobody',
        ),
      ),
      page(
        'A rule for life with pipes',
        `Close each end as soon as you know that you don’t need it. In the parent, right after the [[fork]]. In the child, right before the [[exec]].

There’s also a mark, *close on exec*, which makes the kernel do it for you. Many languages set it automatically today, because this mistake has cost so many people an evening.`,
        steps('Create the pipe|Fork|Everyone closes what isn’t theirs|Exec'),
      ),
    ],
    [
      page(
        'Talking without a phone',
        `Processes live behind walls. In this unit, you’ve seen all the ways through.

Outside of the computer, it goes on: disks, networks, keyboards. They have their own speed and their own ideas.`,
        tiles(
          'A stream of text=A **pipe**. Simple, orderly, with a built-in brake.|Large pictures, very fast=**Shared memory**, plus a sign that says when it’s ready.|Many partners at once=An **event loop** that asks who has news.',
        ),
      ),
    ],
    [
      '',
      'The writer finishes, the parent cleans up, and the reader empties the pipe. The end comes at the very end.',
    ],
    [
      'The kernel counts open ends. It can’t know who still intends to write.',
      'What’s in the pipe is delivered before the end is reported.',
    ],
    'The kernel does that by itself at the exit.|It’s the reading side. It doesn’t matter here.|One writing end is still there, so nobody can say it’s over.|That’s how it should be.',
  ),
]
