import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  race,
  versus,
  machine,
  cheat,
  links,
  strip,
  chips,
  table,
  wire,
  tiles,
  compare,
  story,
  labels,
  lengths,
  term,
  folders,
  belt,
  anatomy,
  keys,
} from '../../read/model.ts'
import { shell, python } from '../../run/model.ts'
import { letters } from '../../sims/shells.ts'

export default {
  1193: lesson(
    [
      page(
        'A conversation instead of buttons',
        `Buttons are quick to learn, but they only offer what somebody prepared. A terminal works the other way around. You type a line, press Enter, and get an answer. Then it's your turn again.

Two things share the work here. The window is the [[terminal]], and it only shows text. The program inside, which reads your line and does something with it, is called the [[shell]]. On most Linux servers that's *bash*, on a Mac it's *zsh*, and nearly everything in this course is the same in both.

The \`$\` isn't something you type. It's the shell saying "your turn".`,
        term('ann@web-1: ~', '$ whoami\nann\n$ date\nThu Dec 24 08:54:00 UTC 2026\n$'),
      ),
      page(
        'Every line has the same shape',
        `A line in the shell reads like an instruction to a colleague: do this, in this way, to that. The spaces matter, because that's where the shell cuts.

Once you see the three parts, an unfamiliar command gets a lot less scary. You may not know what \`tar -xzf backup.tar.gz\` does, but you can tell the program from its options, and both from the file.`,
        anatomy('ls:the program|-l:how|photos:to what'),
        parts(
          'row',
          'Program=The first word is always the name of a program. *ls* is short for “list”, and most of these names were kept short because people type them all day.|Options=They start with a dash and change how it works. Letters can share one dash, so *-l -a* and *-la* mean the same.|Arguments=Everything else says what to work on: files, folders, or words to look for.',
        ),
      ),
    ],
    [
      page(
        'Silence is good news',
        `Did \`mkdir trip\` work? It printed nothing, and that's a yes. Most commands only speak up when they have an answer or a problem, so that the important lines don't drown.

When something goes wrong, read the message from left to right. First comes who's complaining, then about what, and the reason is at the end. It's rarely friendly, but it's nearly always exact.`,
        term('~', '$ mkdir trip\n$ cat notes.tx\n! cat: notes.tx: No such file or directory', [2]),
        labels(
          'row',
          ':play: cat=The program that has the problem|:file: notes.tx=What it stumbled over. Here, a letter is missing|:ask: No such file…=The reason. Search for these words if they’re new to you',
        ),
      ),
      page(
        'Let the shell do the typing',
        `People who are fast in a terminal don't type fast. They let a few keys do the work. Pick one and see what happens to the line.

Tab does more than save time. If it won't finish a name, that name probably doesn't exist, and you've caught a typo before pressing Enter.`,
        choose(
          'Tab|Arrow up|Ctrl R|Ctrl C',
          [
            '{} finishes the word. If several names fit, press it twice to see all of them.',
            '{} brings back the line from before, ready to be changed. Press it again to go further back.',
            '{} searches everything you’ve typed so far. A few letters are enough.',
            '{} stops whatever is running and gives you an empty line. It’s the way out when something takes forever.',
          ],
          (i) =>
            term(
              '~',
              [
                '$ cat no\n# Tab\n$ cat notes.txt',
                '$\n# Arrow up\n$ ls -la photos',
                "(reverse-i-search)`tar': tar -xzf backup.tar.gz",
                '$ sleep 1000\n^C\n$',
              ][i],
              i < 2 ? [2] : [],
            ),
        ),
      ),
    ],
    [
      page(
        'Nobody remembers all of it',
        `Even people with twenty years of practice look things up. \`ls\` alone has about sixty options, and most people use five of them.

What helps is knowing where to ask. The manual is long and dry, but the examples near its end are often just what you need. Type \`/\` and a word to search in it, and \`q\` to get out again.`,
        cheat(
          'Where to ask',
          'ls --help: A short list of the options|man ls: The whole manual, page by page|type ls: What this word stands for on your machine|history: What you did last time, when it worked',
        ),
      ),
    ],
  ),
  1194: lesson(
    [
      page(
        'One tree for everything',
        `On a phone, files belong to apps. In Linux and on a Mac, every file has a place in one large tree. The tree starts at the [[root folder]], written as a single \`/\`. Whatever you plug in or install ends up somewhere below it.

At every moment, your shell is standing in one of these folders. \`pwd\` tells you which one, and \`cd\` takes you to another.`,
        folders(`
/ # where everything starts
  etc/ # settings
  home/
    ann/ * you start here
      photos/
    ben/
  usr/
    bin/ # programs
  var/
    log/ # what happened, line by line
`),
      ),
      page(
        'The same place, said in different ways',
        `There are two kinds of directions. "12 Main Street" works from anywhere in town, while "two doors to the left" depends on where you stand. An [[absolute path]] is like the first, and a [[relative path]] like the second.

You're in \`/home/ann\`. See where each of these leads.

Which one is better? For typing, take the short one. In a script or a setting, use the absolute path, because nobody knows from where it will run.`,
        2,
        choose(
          '/var/log|photos|../ben|~/photos',
          [
            '{} starts with a slash, so it begins at the top. It means the same wherever you are.',
            '{} begins right here. From another folder, it would lead somewhere else or nowhere.',
            '{} goes one folder up first, and from there down to ben.',
            '{} starts in your home folder, since ~ is short for /home/ann.',
          ],
          (i) =>
            folders(
              `/\n  home/\n    ann/${i < 4 ? ' # you are here' : ''}\n      photos/${i % 2 ? ' * leads here' : ''}\n    ben/${i === 2 ? ' * leads here' : ''}\n  var/\n    log/${i === 0 ? ' * leads here' : ''}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Names made of dots',
        `Four short names turn up everywhere, and it pays to know them by heart. The first two aren't tricks of the shell. They really are in every folder, and \`ls -a\` shows them.

That also explains the odd \`./\` in front of some commands. \`./backup.sh\` means "the file called backup.sh right here".`,
        strip('.|..|~|-', [0], 'here|one up|home|where I was'),
        tiles(
          ':target: . (one dot)=This folder. *cp ../a.txt .* copies a file to where you are|:up: .. (two dots)=The folder above. *../..* goes up twice|:home: ~ (tilde)=Your home folder, from anywhere|:undo: - (dash)=Only for *cd*. It takes you back to the folder before',
        ),
      ),
      page(
        'One line, two different files',
        `A relative path borrows its beginning from the folder you're standing in. That makes it short, and it's also why a command that worked a minute ago suddenly finds nothing. Here, the same line runs in two places.

When a file "isn't there", type \`pwd\` before anything else. More often than not, the file is fine and you're in the wrong place.`,
        shell(
          `cd ~/summer
cat plan.txt

# Now stand somewhere else.
cd ~/summer   # try cd ~/winter
cat plan.txt`,
          'Change the second `cd` to `~/winter`. The last line stays the same, but its answer doesn’t.',
          'cd ~/summer   # try cd ~/winter ~> cd ~/winter',
          '/swim[^]*ski/',
          'summer/plan.txt=swim\nwinter/plan.txt=ski',
        ),
      ),
    ],
    [
      page(
        'What lives where',
        `Log in to a server you've never seen, and you'll still find your way. The folders at the top have had the same names for decades, so everybody knows where to look first.

On a Mac you'll find most of them too, next to larger ones such as \`/Applications\` and \`/Users\`.`,
        cheat(
          'A map for any Linux machine',
          '/etc: Settings, nearly all of them plain text|/var/log: What the programs wrote down. Look here when something breaks|/home: One folder for each person|/usr/bin: The programs you can call by name|/tmp: Scratch space that gets emptied now and then',
        ),
      ),
    ],
  ),
  1195: lesson(
    [
      page(
        'Four verbs for most of the work',
        `Tidying up a folder takes four verbs: make, copy, move and delete. Their names lost a few letters over the years, but they still sound like what they do.

All of them follow one order. First comes what you have, then where it goes: \`cp cat.jpg trip\` means "take cat.jpg and put a copy into trip".`,
        story(
          'mkdir trip=Make a folder|cp cat.jpg trip=Put a copy into it|mv sea.jpg trip=Move the other one there|rm cat.jpg=Delete the original',
          (i) =>
            folders(
              [
                'cat.jpg\nsea.jpg\ntrip/ * new',
                'cat.jpg\nsea.jpg\ntrip/\n  cat.jpg * new',
                'cat.jpg\nsea.jpg -\ntrip/\n  cat.jpg\n  sea.jpg * moved',
                'cat.jpg -\ntrip/\n  cat.jpg\n  sea.jpg',
              ][i],
            ),
        ),
      ),
      page(
        'Renaming is moving',
        `You won't find a command called "rename". A file's name is just the last part of its path, so giving it a new one is the same as moving it to another path. Compare the two.

Folders need one more word. \`cp\` refuses to copy a folder unless you add \`-r\`, which stands for *recursive*: the folder, everything in it, and everything in that.`,
        flip(
          'cp plan.txt old.txt=Afterward, there are two files. Change one, and the other stays as it was.',
          'mv plan.txt old.txt=Afterward, there’s still one file, under a new name. Nothing was copied, so it’s instant even for a huge movie, as long as it stays on the same disk.',
          folders('plan.txt\nold.txt * a copy'),
          folders('plan.txt -\nold.txt * the same file'),
        ),
      ),
    ],
    [
      page(
        'There is no trash can',
        `\`rm\` doesn't move files to a trash can. It removes their names at once, and the space is free for something else. No command brings them back. Unless you have a backup, that's it.

A small habit protects you. Before you delete with a pattern, list with the same pattern. If \`ls\` shows only what you want to lose, press Arrow up and change \`ls\` to \`rm\`.`,
        term(
          '~/downloads',
          "$ ls *.tmp\nold.tmp\nsetup.tmp\n$ rm *.tmp\n$ ls *.tmp\n! ls: cannot access '*.tmp': No such file or directory",
          [3],
        ),
        labels(
          'stack',
          ':ask: rm -i=Asks before each file|:folder: rm -r=Deletes a folder with everything in it|:bolt: rm -f=Never asks and never complains. Use it only when you’re sure',
        ),
      ),
      page(
        'Writing over a file is silent, too',
        `There's a second way to lose work, and it doesn't look dangerous at all. If the target already exists, \`cp\` and \`mv\` replace it without a word.

With \`-i\` it asks you instead. Many people turn that on for good, by giving \`cp\`, \`mv\` and \`rm\` a new meaning in their settings. You'll see how in a later lesson.`,
        shell(
          `echo "the final version" > report.txt
echo "an old draft" > draft.txt

# This writes over report.txt. Try cp -n
cp draft.txt report.txt
cat report.txt`,
          'Change `cp` to `cp -n`, which means “no overwriting”. Is the final version still there?',
          'cp draft.txt report.txt ~> cp -n draft.txt report.txt',
          'the final version',
        ),
      ),
    ],
    [
      page(
        'A name is not the file',
        `The last model showed something that most people never notice. A file on the disk has no name of its own. The name is an entry in a folder, and it leads to the contents.

A second entry for the same contents is a [[hard link]]. A [[symbolic link]] is different: it's a small signpost that only knows a path. If the path is gone, it leads nowhere.

Signposts are everywhere on servers. A release can be as simple as turning \`current\` to a new folder, and turning it back if something breaks.`,
        folders(`
/srv/shop/
  version-41/
  version-42/
  current -> version-42 * what visitors see
`),
      ),
    ],
  ),
  1196: lesson(
    [
      page(
        "Don't print the phone book",
        `\`cat\` prints a file from start to end. That's perfect for a short note. With a log of two million lines, your screen turns into a waterfall, and all you see is the very end.

So the first question is which part you need. The newest lines of a log are at its end, so \`tail\` is the usual way in. \`head\` shows the beginning, which is where a table has its column names.`,
        strip('1|2|…|1999|2000', [3, 4], 'head -2||||tail -2'),
        lengths(
          'All of it, with cat:2000|The start, with head:10|The end, with tail:10',
          'lines',
          'What reaches your screen from a log with 2,000 lines',
        ),
      ),
      page(
        'Not even large files are slow',
        `Reading a huge file takes a while, even for a fast disk. But \`head\` stops after ten lines, and \`tail\` jumps straight to the end. Neither ever looks at the middle.

Here's a log of 4 GB on a disk that reads 1 GB per second.

The tool for looking around is \`less\`. It shows one page and loads the next one when you ask. Space moves on, \`/\` searches, \`G\` jumps to the end and \`q\` quits. The manual pages open in \`less\`, too.`,
        2,
        race(
          'tail:2|head:2|less:5|cat:4000',
          'ms',
          'Roughly, for the time until you see something useful. With *cat*, you wait for the end.',
        ),
      ),
    ],
    [
      page(
        'Measure before you open',
        `Before opening a file you don't know, ask how big it is. It takes a second and saves you from the waterfall.

\`file\` looks at the first few bytes and says what's really inside. The ending of a name is only a habit. Nothing stops a picture from being called \`notes.txt\`, and if your screen fills with strange signs, that's probably what happened.`,
        term(
          '~/logs',
          '$ ls -lh app.log\n-rw-r--r-- 1 ann ann 212M Dec 24 08:54 app.log\n$ wc -l app.log\n2100450 app.log\n$ file app.log\napp.log: ASCII text',
        ),
        tiles(
          ':hash: wc -l=How many lines are there?|:ruler: ls -lh=How big is it, in sizes people can read?|file=What’s really in it?',
        ),
      ),
      page(
        'Why the tools stay small',
        `How can \`head\` work with a file that's larger than the memory? It never holds more than one line. Python can do the same: a \`for\` loop over a file takes a line, works with it, and lets it go.

Reading the whole file into one variable would work as well, right up to the day it's larger than your memory. Most tools in this course go line by line for exactly that reason.`,
        python(
          `lines_read = 0

def big_file():
    global lines_read
    for number in range(1, 5001):
        lines_read += 1
        yield "line " + str(number)

wanted = 5  # try 2

for line in big_file():
    print(line)
    if lines_read == wanted:
        break  # nobody reads the other lines

print("read", lines_read, "of 5000 lines")`,
          'Set `wanted` to `2`. How many of the 5,000 lines does the program have to touch?',
          'wanted = 5 ~> wanted = 2',
          'read 2 of 5000 lines',
        ),
      ),
    ],
    [
      page(
        'Text is the common language',
        `Settings, logs, web pages, program code, tables: under the hood, all of these are plain text. That was a choice, and a good one. A tool that understands lines of text can work with every one of them, including files that didn't exist when the tool was written.

It also means that you never depend on one program to open your data. In ten years, \`cat\` will still read it.`,
        links(
          'A log|Settings|Program code|A table (CSV)',
          'cat, less|grep|wc, sort',
          '0>0|0>1|1>0|1>1|2>1|2>2|3>0|3>2',
          'What it is|What can read it',
        ),
      ),
    ],
  ),
  1197: lesson(
    [
      page(
        'Two ways to lose something',
        `"Where did I put that file?" and "Which file mentions the tax?" sound alike, but they're two different questions. The first is about names, sizes and dates. The second is about what's inside.

The shell has one tool for each. \`find\` walks through folders and looks at the outside of files. \`grep\` opens them and reads every line.`,
        versus(
          'find looks at: the name; the size; the age; the owner',
          'grep looks at: every line; for a word; or for a pattern',
        ),
      ),
      page(
        'What a search needs to know',
        `\`grep\` prints the lines that contain what you're looking for. That simple idea gets powerful with a few letters behind the dash. Try them on a short log.

Two more are worth knowing: \`-r\` searches a folder with everything in it, and \`-n\` puts the line number in front. Together, they answer "where in this project is that word?" in one go.`,
        choose(
          'grep error|grep -i error|grep -c ERROR|grep -v INFO',
          [
            '{} finds one line, since capital letters count as different letters.',
            '{} ignores capitals, and suddenly there are three.',
            '{} counts the lines and doesn’t print them.',
            '{} turns the question around: everything *without* INFO.',
          ],
          (i) =>
            term(
              '~',
              [
                '$ grep error app.log\nINFO no error since May',
                '$ grep -i error app.log\nINFO no error since May\nERROR bank did not answer\nERROR order 1003 lost',
                '$ grep -c ERROR app.log\n2',
                '$ grep -v INFO app.log\nWARN slow answer\nERROR bank did not answer\nERROR order 1003 lost',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Conditions add up',
        `\`find\` starts at a folder and walks through everything below it. Each condition you add lets fewer files through, like a row of sieves.

The numbers have a sign, and it matters. \`+100M\` means more than 100 megabytes, and \`-mtime -2\` means changed less than two days ago. Without a sign, it means exactly that much, which is rarely what you want.`,
        anatomy(
          'find:the program|logs:start here|-name "*.log":with this name|-size +100M:and larger than this',
        ),
        tiles(
          ':folder: -type d=Only folders. With *f*, only files|:calendar: -mtime +30=Last changed more than 30 days ago|:ruler: -size +1G=Larger than a gigabyte|:letters: -iname=Like *-name*, but capitals don’t matter',
        ),
      ),
      page(
        'Look first, then act',
        `Finding is often only half of the job. With \`-delete\` at the end, \`find\` removes whatever got through the sieves. That's why careful people run the line without it first, and read the list.

The logs in this folder are 2, 12, 45 and 80 days old.

Put \`-delete\` last. \`find\` works from left to right, so with \`-delete\` in front, everything is gone before the name is even looked at.`,
        2,
        shell(
          `# Which logs are older than 30 days?
find logs -name "*.log" -mtime +30   # try +7

# Only when the list looks right:
find logs -name "*.log" -mtime +30 -delete
ls logs`,
          'Your team only keeps one week. Change both `+30` to `+7`, and see what’s left.',
          '+30   # try +7 ~> +7\n+30 -delete ~> +7 -delete',
          '/october\\.log\\s+today\\.log/',
          '@file logs/today.log 4K 2\n@file logs/last-week.log 9K 12\n@file logs/november.log 80K 45\n@file logs/october.log 95K 80',
        ),
      ),
    ],
    [
      page(
        'Describe what you mean',
        `Sometimes you don't know the word, only what it looks like: a line that starts with a date, or a price with two digits after the point. A [[regular expression]] describes such a shape.

These six signs cover most days. With \`grep -E\`, all of them work as shown, and the same signs work in Python, JavaScript and most editors.`,
        cheat(
          'Six signs that get you far',
          '^: The start of the line. ^ERROR only fits at the front|$: The end of the line|.: Any single letter, and \\. is a real point|+: One or more of what stands before it|*: The same, but none is fine, too|[0-9]: One letter out of these',
        ),
      ),
    ],
  ),
  1198: lesson(
    [
      page(
        'The star never arrives',
        `Say you type \`rm *.tmp\`. You'd think that \`rm\` knows what the star means, but it has never seen one. The shell goes first. It looks into the folder, finds the names that fit, and writes them into the line. Only then does \`rm\` start, with a list of ordinary names.

Such a pattern is called a [[glob]]. Since the shell does the work, it's the same for every program, even for one you wrote yourself.`,
        machine('rm *.tmp', 'The shell', 'rm|old.tmp|setup.tmp'),
      ),
      page(
        'What happens before anything runs',
        `Between Enter and the first letter of output, your line goes through a small factory. Follow one line through it.

If a command surprises you, put \`echo\` in front of it. You'll see the line as the program would get it, and nothing happens to your files.`,
        walk(
          'Cut=The shell cuts the line wherever there’s a space. Text in quotes stays in one piece.|Fill in=Names with a dollar sign are replaced by their values. Here, *$DIR* becomes *logs*.|Look up=Patterns are replaced by the files that fit.|Start=The first word is the program. It gets all the others as a finished list.',
          (i) =>
            chips(
              [
                'ls|-l|$DIR/*.log',
                'ls|-l|logs/*.log',
                'ls|-l|logs/a.log|logs/b.log',
                'ls|-l|logs/a.log|logs/b.log',
              ][i],
              [[], [2], [2, 3], [0]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Spaces cut, quotes hold',
        `Every rule has its price, and this one's price is the space. A file called \`my notes.txt\` looks like two files to the shell, because the line gets cut before anyone checks which files exist.

Quotes keep the pieces together. There are two kinds, and they differ in one point: whether \`$\` still means something inside.`,
        table(
          'You type, The program gets/rm my notes.txt, two names: my and notes.txt/rm "my notes.txt", one name/echo "$USER", ann/echo \'$USER\', $USER as it stands',
        ),
        compare(
          ':quote: Double quotes=Keep the words together, and still fill in variables. Your first choice.',
          ':lock: Single quotes=Leave everything exactly as you typed it. Good for text with dollar signs and stars.',
        ),
      ),
      page(
        'The loop that lost a photo',
        `The same trap waits in every script, one step later. Here, the space comes out of a variable. The shell fills in the name first and cuts afterward, so \`our cat.jpg\` falls apart.

The rule is short: always write \`"$name"\`, never \`$name\`. It costs two letters, and it's the most common mistake that reviewers find in shell scripts.`,
        shell(
          `# Make a backup of every photo.
for photo in *.jpg; do
  cp $photo backup   # try "$photo"
done

ls backup`,
          'Put quotes around `$photo`, so that all three photos get into the backup.',
          'cp $photo backup ~> cp "$photo" backup',
          'our cat.jpg',
          'beach.jpg=(sand)\nour cat.jpg=(a cat)\nsun.jpg=(sun)\nbackup/',
        ),
      ),
    ],
    [
      page(
        'When nothing fits',
        `What if the folder holds no PDF at all? Then bash leaves the pattern as it is, and \`ls *.pdf\` complains about a file that's really called \`*.pdf\`. In zsh the whole line fails, and nothing starts.

Two more surprises: a star skips names that begin with a dot, and a file called \`-r\` looks like an option. The easiest cure is to choose names that never cause trouble.`,
        cheat(
          'Names that never cause trouble',
          'Letters: Lowercase, digits, dash, underscore, dot|Spaces: Better a dash, as in our-cat.jpg|First letter: Never a dash|Dates: 2026-12-24, since these sort by themselves|Numbers: 01, 02 and 10, for the same reason',
        ),
      ),
    ],
  ),
  1199: lesson(
    [
      page(
        'Three people, three rights',
        `A server is a shared house. Several people work there, and so do programs that run under names of their own. For every file, the system therefore asks two things: who are you, and what do you want to do?

There are three answers to each. You're the owner, a member of the file's group, or somebody else. And you may read, write or run it. Three times three gives nine switches, and \`ls -l\` prints them in one odd word.`,
        keys('rwxr-x---', 'Ann, the owner|Her team|Everyone else'),
      ),
      page(
        'Three switches, one digit',
        `Nine letters are clumsy to type, so people use a digit for each group. Read counts 4, write counts 2, run counts 1, and you add up what's switched on. That's why 7 means everything and 5 means read and run.

\`chmod 750 backup.sh\` sets all nine at once. For a single switch there's a shorter way: \`chmod +x backup.sh\` only adds the right to run it.`,
        dial(
          'Mode',
          '400|600|644|*750|755|777',
          (n) =>
            ({
              400: '{} lets only the owner read it, and not even they can change it by accident. Good for keys.',
              600: '{} lets the owner read and write, and nobody else gets in. Good for passwords.',
              644: '{} lets everyone read it, and only the owner change it. That’s the usual mode for a file.',
              750: '{} lets the owner do everything and the team look and run. Strangers get nothing.',
              755: '{} lets everyone read and run it. That’s the usual mode for programs and folders.',
              777: '{} lets anyone on this machine change it. There’s almost never a good reason.',
            })[n] ?? '',
          (n) => keys(letters(parseInt(String(n), 8))),
        ),
      ),
    ],
    [
      page(
        'A folder is a list of names',
        `For a folder, the three letters mean something else, and this trips up nearly everyone. A folder is a list of names. Reading it shows the names, writing to it changes the list, and \`x\` lets you go through it to what's inside.

One consequence surprises people. Deleting a file changes the list and not the file. So whoever may write to a folder can delete files in it, even files they aren't allowed to read.`,
        table(
          'Letter, On a file, On a folder/r, read it, list the names/w, change it, add and delete names/x, run it, go inside',
        ),
      ),
      page(
        'Rights are bits',
        `Behind the digits there's something even simpler: nine bits, one per switch. Python can take a mode apart with the same trick that the system uses. It moves the three bits of one group to the end and looks only at those.

Digits from 0 to 7 are called [[octal]]. One digit holds exactly three bits, and that's the whole reason why file modes are written this way.`,
        python(
          `mode = 0o644  # 0o means octal. Try 0o750

groups = {"owner": 6, "team": 3, "others": 0}

for who, places in groups.items():
    bits = (mode >> places) & 0b111

    text = "r" if bits & 4 else "-"
    text += "w" if bits & 2 else "-"
    text += "x" if bits & 1 else "-"
    print(who, bits, text)`,
          'Change the mode to `0o750`. Who loses a right, and who gains one?',
          'mode = 0o644 ~> mode = 0o750',
          '/owner 7 rwx\\s+team 5 r-x\\s+others 0 ---/',
        ),
      ),
    ],
    [
      page(
        'Borrowing the master key',
        `Some files belong to nobody in particular: settings in \`/etc\`, programs in \`/usr\`. They're owned by the [[root user]], for whom none of the nine switches matter. With \`sudo\` in front, a single command runs with that power.

It's tempting to use it whenever something says "Permission denied". Don't. The message is a question: should you be allowed to do this? If yes, fix the owner or the mode. If you answer with \`sudo\` or \`chmod 777\`, the door stays open for everyone after you.`,
        compare(
          'A good reason for sudo=Installing a program, changing a setting in /etc, restarting a service.',
          'A bad reason=“It didn’t work without it.” Look at *ls -l* first, and see who owns the file.',
          term('~', '$ sudo nano /etc/hosts'),
          term('~', '$ sudo chmod -R 777 /var/www'),
        ),
      ),
    ],
  ),
  1200: lesson(
    [
      page(
        'Nothing can be saved',
        `It's 8:54, and the shop stops taking orders. No update went out, and nobody touched the server. Even the log breaks off in the middle of a line. Try to write one word into a file, and you get the reason.

A full disk is one of the most common failures there is, and it rarely looks like one. Programs crash with odd messages, logins fail, a database refuses to start. All of them tried to write something, and there was no room. So it's worth ruling out early.`,
        term(
          'ann@web-1: ~',
          '$ tail -2 app.log\n08:53:58 order 1002 saved\n08:54:01 order 10\n$ echo hello > test.txt\n! bash: echo: write error: No space left on device',
        ),
      ),
      page(
        'From the whole disk to one file',
        `Don't guess. Start with the whole disk, and take the biggest piece at every step. It works like zooming in on a map, and three or four commands are usually enough.

Notice what we didn't do: delete the first big thing in sight. \`/var/lib\` has 2 GB as well, and that's the database with every order in it.`,
        walk(
          'Is it full?=*df* asks the disk itself. 100% settles it.|Which folder?=*du* adds up the files below a folder. */var* is far ahead.|Which one in there?=The same again, one level down. It’s the logs.|Which file?=One log has grown to 12 GB. Now you know what you’re dealing with.',
          (i) =>
            term(
              'ann@web-1: ~',
              [
                '$ df -h /\nFilesystem  Size  Used  Avail  Use%\n/dev/vda1    40G   40G      0  100%',
                '$ du -sh /* | sort -rh | head -3\n19G\t/var\n9.6G\t/usr\n3.6G\t/home',
                '$ du -sh /var/* | sort -rh | head -2\n17G\t/var/log\n2.0G\t/var/lib',
                '$ ls -lhS /var/log/shop\n-rw-r--r-- 1 ann ann  12G app.log\n-rw-r--r-- 1 ann ann 3.1G app.log.1',
              ][i].replaceAll('\t', '  '),
              [i ? 1 : 2],
            ),
        ),
      ),
    ],
    [
      page(
        'Deleted, and still there',
        `You delete the 12 GB log, and \`df\` still says 100%. Did \`rm\` fail? No. It took away the name, but the shop still has the file open and keeps writing to it. The contents stay until the last program lets go.

That's why \`du\` and \`df\` can disagree. \`du\` walks through the names it can see, while \`df\` asks the disk. If \`df\` shows more, look for a deleted file that's still open: \`lsof +L1\` lists them.`,
        wire(
          'A name:0:0|The shop:0:1|12 GB on the disk:1:0',
          '0>2x app.log is gone|1>2 Still has it open',
          [2],
        ),
        labels(
          'stack',
          'Restart the program=It closes the file, and the space comes back|:wipe: truncate -s 0 app.log=Empties the file and keeps the name. The program goes on writing, and nobody notices',
        ),
      ),
      page(
        'Sizes that people can read',
        `\`du -h\` prints sizes such as 95M and 2.6G. Sorted as plain numbers, 95 would come before 2.6, and the biggest file would end up in the middle. \`sort -h\` knows what the letters mean.

Keep this line. \`du -ah | sort -rh | head\` answers "what's so big in here?" on any machine, and you'll need it more often than you'd think.`,
        shell(
          `# Every file in the folder, sorted by size
du -ah logs | sort -h   # try sort -rh | head -3`,
          'Turn the order around with `-rh`, and keep only the top with `| head -3`.',
          'sort -h   # try sort -rh | head -3 ~> sort -rh | head -3',
          '/^\\S+\\s+logs\\n[^\\n]*app\\.log\\n[^\\n]*app\\.log\\.1$/',
          '@file logs/app.log 2.6G 0\n@file logs/app.log.1 810M 7\n@file logs/mail.log 95M 3\n@file logs/old.log.gz 12M 60\n@file logs/start.log 4K 90',
        ),
      ),
    ],
    [
      page(
        'So that it never happens again',
        `The disk has room again, and the shop is selling. If you stop here, you'll be back in a few weeks. A log that grew to 12 GB once will do it again.

Most servers already have a tool for this. \`logrotate\` closes the log every night, keeps a week of old ones in packed form, and deletes the rest. All it needs is a few lines of settings. An alarm at 80% gives you days to react, while an alarm at 100% only tells you what your customers already know.`,
        cheat(
          'When a disk is full',
          'See: df -h, then du from the top down|Decide: What is it, and who still needs it?|Free: Old logs and copies first, and never the database|Compare: Does df agree? If not, a deleted file is still open|Prevent: Rotate the logs, and set an alarm at 80%',
        ),
      ),
    ],
  ),
}
