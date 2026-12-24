import {
  page,
  lesson,
  walk,
  choose,
  flip,
  parts,
  lanes,
  machine,
  cheat,
  links,
  strip,
  code,
  runs,
  columns,
  waffle,
  steps,
  table,
  tiles,
  compare,
  story,
  labels,
  term,
  belt,
  anatomy,
} from '../../read/model.ts'
import { js, shell, sql, python } from '../../run/model.ts'
import { traffic } from '../../sims/machines.ts'

// The numbers of the last lesson come from the log that its simulators use.
const hits = traffic()
const failed = hits.filter((h) => h[3] === 500)
const minutes = Array.from({ length: 10 }, (_, i) => `08:5${i}`)
const failures = minutes.map((m) => failed.filter((h) => h[0].startsWith(m)).length)

export default {
  1201: lesson(
    [
      page(
        'One way in, two ways out',
        `A program doesn't know about your screen. It writes its results to a numbered door, and somebody else decides where that door leads. Door 1 is the [[standard output]], for results. Door 2 is the [[standard error]], for complaints. What the program reads comes in through door 0, the [[standard input]].

As long as you do nothing, both ways out end on your screen, and the way in is your keyboard. That's why you've never noticed that there are two.`,
        machine('0: what it reads', 'A program', '1: results|2: errors'),
      ),
      page(
        'One arrow or two',
        `With \`>\` behind a command, you connect door 1 to a file. The results end up there, and the screen stays empty. Run it twice, and the number of arrows makes all the difference.

A classic accident comes from the same rule: \`sort names.txt > names.txt\` leaves you with an empty file. The shell clears the target before \`sort\` gets to read it. Write to a new file, and rename it afterward.`,
        flip(
          'date > visits.txt=One arrow empties the file first and then writes. Whatever was in there is gone, even if the command fails.',
          'date >> visits.txt=Two arrows add to the end. After a week, you have seven lines.',
          term(
            '~',
            '$ date > visits.txt\n$ date > visits.txt\n$ cat visits.txt\nThu Dec 24 08:54:09 UTC 2026',
          ),
          term(
            '~',
            '$ date >> visits.txt\n$ date >> visits.txt\n$ cat visits.txt\nThu Dec 24 08:54:00 UTC 2026\nThu Dec 24 08:54:09 UTC 2026',
          ),
        ),
      ),
    ],
    [
      page(
        'Why complaints take their own way',
        `Imagine a nightly report. Forty lines of numbers go into a file, and a colleague opens it with a spreadsheet. If one source is missing, the program has to say so, but not in the middle of the numbers.

With two doors, both sides are happy. The file only holds data, and the warning still reaches a person. To move the complaints, put the number of the door in front of the arrow: \`2> problems.txt\`.`,
        links('1 · the results|2 · the complaints', 'report.csv|Your screen', '0>0|1>1'),
        compare(
          'With one door=A warning lands in line 17 of the table, and the sum is wrong.',
          'With two doors=The table is clean, and somebody reads the warning.',
        ),
      ),
      page(
        'The order of the arrows',
        `\`2>&1\` means "let door 2 go where door 1 goes right now". Those last two words matter. The shell reads from left to right, and later changes to door 1 don't move door 2 along with it.

In the first version, door 1 still leads to the screen when door 2 copies it. So the error goes to the screen, and only the results move to the file. If that's hard to remember, bash has a short form for both at once: \`&> both.txt\`.`,
        shell(
          `# One file exists, and the other one doesn't.
ls menu.txt prices.txt 2>&1 > both.txt

# Try the other order: > both.txt 2>&1
echo "In the file:"
cat both.txt`,
          'Put `> both.txt` first and `2>&1` after it. Now the error lands in the file, too.',
          'prices.txt 2>&1 > both.txt ~> prices.txt > both.txt 2>&1',
          '/In the file:[^]*cannot access/',
          'menu.txt=soup',
        ),
      ),
    ],
    [
      page(
        'Files that are no files',
        `\`/dev/null\` looks like a file, but it swallows whatever you write to it. It's handy when a command is chatty and you don't care: \`find / -name shop.conf 2> /dev/null\` hides a hundred lines of "Permission denied" and shows the one you wanted.

Use it with care, though. An error you've sent there is an error that nobody will ever see. In a script that runs at night, send it to a log.`,
        cheat(
          'Where should it go?',
          '> file: Results into a file, replacing what was there|>> file: Results to the end of a file|2> file: Only the errors|&> file: Both of them|2> /dev/null: Errors to nowhere|< file: Read from a file, not from the keyboard',
        ),
      ),
    ],
  ),
  1202: lesson(
    [
      page(
        'Like a garden hose',
        `"We should have some ways of connecting programs like garden hose." An engineer named Doug McIlroy wrote that in 1964. Nine years later, Unix got the [[pipe]], and it's still the best idea in this course.

The sign is \`|\`. It connects door 1 of the left program to door 0 of the right one. No file in between, no copying. \`ls\` has no option to count files, and it doesn't need one, since \`wc\` can count any lines from anywhere.`,
        belt('ls photos\n  cat.jpg\n  sea.jpg\n  sun.jpg\nwc -l\n  3', [1]),
      ),
      page(
        'Four tools, one answer',
        `Here are the votes for a drink, one per line. No single program can say which one won. Four of them in a row can, and each does something so simple that you could do it by hand.

\`sort | uniq -c | sort -rn\` is worth learning by heart. It answers "which one is most common?" for visitors, errors, words, or anything else with one item per line.`,
        walk(
          'cat=Hands over the votes, in the order they came in.|sort=Puts equal lines next to each other.|uniq -c=Folds equal neighbors into one line and counts them.|sort -rn=Sorts again, this time by number and with the largest on top.',
          (i) =>
            belt(
              [
                'cat votes.txt\n  tea\n  coffee\n  tea\n  tea\n  coffee',
                'sort\n  coffee\n  coffee\n  tea\n  tea\n  tea',
                'uniq -c\n  2 coffee\n  3 tea',
                'sort -rn\n  3 tea\n  2 coffee',
              ]
                .slice(Math.max(0, i - 1), i + 1)
                .join('\n'),
              [i ? 1 : 0],
            ),
        ),
      ),
    ],
    [
      page(
        'uniq only looks at its neighbor',
        `Leave out the first \`sort\`, and the counts are wrong. No error, no warning, just wrong numbers. The reason is how \`uniq\` works: it holds one line in its hand and compares it with the next. If they're the same, it counts on. If not, it starts over.

That sounds lazy, but it's what makes it fast. It never needs more memory than for two lines, even if the file has a billion.`,
        strip('tea|tea|coffee|tea', [0, 1], '2 tea||1 coffee|1 tea'),
        compare(
          'Without sort=“2 tea, 1 coffee, 1 tea”. The last tea came too late to be counted with the others.',
          'With sort=“1 coffee, 3 tea”. Equal lines stand together now, so nothing gets missed.',
        ),
      ),
      page(
        'The same idea in JavaScript',
        `Once you've seen pipes, you'll notice them elsewhere. In JavaScript, a chain of small steps does the same job on a list: \`filter\` is \`grep\`, \`map\` is \`cut\`, and \`slice\` is \`head\`.

In both worlds, the strength is the same. Each step can be read, tested and swapped on its own, because all they share is the shape of the data between them.`,
        js(
          `const visits = [
  { page: '/shoes', ms: 80 },
  { page: '/cart', ms: 910 },
  { page: '/hats', ms: 640 },
  { page: '/login', ms: 95 },
]

// Each step gets what the one before it returns.
const slowest = visits
  .filter((visit) => visit.ms > 500) // try > 50
  .sort((a, b) => b.ms - a.ms)
  .map((visit) => visit.page)

console.log(slowest.join('\\n'))`,
          'Lower the limit in `filter` to `50`. The two new pages are sorted in, and no other step changes.',
          'visit.ms > 500 ~> visit.ms > 50',
          '/^\\/cart\\s+\\/hats\\s+\\/login\\s+\\/shoes$/',
        ),
      ),
    ],
    [
      page(
        'All of them work at once',
        `It looks as if the programs take turns. In fact, they all start at the same moment. While \`cat\` still reads, \`grep\` is already searching the first lines, and \`head\` may already be done. When \`head\` has its ten lines, it leaves, and the others stop too.

Between two programs sits a small [[buffer]] of 64 KB on Linux. If the right one is slow, the left one waits. So a pipe can move terabytes and still needs hardly any memory. \`sort\` is the exception. It can't print anything before it has seen the last line.`,
        runs('cat:1 2 3 4 -|grep:- 1 2 3 4|sort:- - - - 1', [4], true),
      ),
    ],
  ),
  1203: lesson(
    [
      page(
        'A table without a spreadsheet',
        `Plenty of data already comes in columns. A log has a time, an address and a page. An export has commas. You can open that in a spreadsheet, or you can ask one question and get one answer.

Three small tools handle the simple cases. All they need to know is what separates the columns. For \`cut\`, that's \`-d\` for the sign and \`-f\` for the numbers of the columns.`,
        term(
          '~',
          '$ cat guests.csv\nBen,Rome,31\nCleo,Oslo,24\n$ cut -d, -f1,3 guests.csv\nBen,31\nCleo,24',
          [3],
        ),
        tiles(
          'cut=Keeps some columns and drops the others|:swap: tr=Swaps single letters, such as commas for spaces|sort -t, -k3 -n=Sorts by the third column, as numbers',
        ),
      ),
      page(
        'Search and replace, line by line',
        `\`sed\` edits text on its way through. Its most common order has three parts between slashes: \`s\` for substitute, what to look for, and what to put there. The part after the last slash is easy to forget.

Without \`g\`, only the first hit in each line changes. And the file itself stays as it was, because \`sed\` prints the result and writes nothing. If you do want to change the file, add \`-i\`, but look at the output first.`,
        shell(
          `# The shop moves from euros to dollars.
sed 's/EUR/USD/' prices.txt   # try s/EUR/USD/g`,
          'One line still says EUR at its end. Put a `g` after the last slash, for “global”.',
          "sed 's/EUR/USD/' prices.txt ~> sed 's/EUR/USD/g' prices.txt",
          '/^(?![^]*EUR)[^]*USD, was 90 USD/',
          'prices.txt=shoes 40 EUR\\ncoat 75 EUR, was 90 EUR\\nsocks 6 EUR',
        ),
      ),
    ],
    [
      page(
        'A test and a task',
        `\`awk\` reads a line, cuts it at the spaces, and gives each piece a number: \`$1\`, \`$2\` and so on. \`$0\` is the whole line. Then it goes through your rules. A rule has a test in front and a task in braces, and either of them may be missing.

No loop, no opening and closing of files. You only write what's special about your question. That makes it a small programming language for exactly one job, and few people ever need more than a line of it.`,
        anatomy(
          "awk:the program|'$2 > 50:lines where this is true|{ print $1 }':what to do with them|sales.txt:the table",
        ),
        labels(
          'stack',
          ':filter: `$2 > 50`=Without a task, it prints the whole line|:plus: `{ sum += $2 }`=Without a test, it runs for every line|:play: `END { print sum }`=Runs once, after the last line',
        ),
      ),
      page(
        'The same question in SQL',
        `"How much did each person spend?" In \`awk\`, you keep a sum for every name: \`{ sum[$1] += $2 }\`. A database calls it GROUP BY. It's the same thought: put equal names together, and add up what belongs to them.

So when is \`awk\` enough? If the data is one text file and the question comes up once, it's done before a database has even loaded the table. For several tables, or a question you ask every day, SQL wins.`,
        sql(
          `-- One row for each name, with everything they paid
SELECT name, SUM(price) AS spent
FROM sales
GROUP BY name   -- try item, here and above
ORDER BY spent DESC`,
          'Ask what each *item* brought in. Change `name` to `item` in both places.',
          'SELECT name, ~> SELECT item,\nGROUP BY name   -- try item, here and above ~> GROUP BY item',
          '/coat[^]*90[^]*shoes[^]*84/',
          "CREATE TABLE sales (name TEXT, price INTEGER, item TEXT);\nINSERT INTO sales VALUES ('Ben', 24, 'shoes'), ('Cleo', 90, 'coat'), ('Dan', 12, 'socks'), ('Ben', 45, 'hat'), ('Eve', 60, 'shoes'), ('Cleo', 15, 'socks');",
        ),
      ),
    ],
    [
      page(
        'Which tool for what?',
        `Five tools, and they overlap. Don't worry about the perfect choice. Take the simplest one that does the job, and move on to the next when it gets awkward.

One warning for real CSV files: a cell may contain a comma in quotes, as in \`"Rome, Italy"\`. \`cut\` and \`awk\` don't know about that and cut right through it. Then it's time for a tool that reads CSV properly, or a few lines of Python.`,
        cheat(
          'From simple to clever',
          'cut: Keep columns 1 and 3|tr: Commas to spaces, or small letters to capitals|sed: Replace a word, or delete some lines|awk: Compare, add up, count for each name|jq: The same for JSON',
        ),
      ),
    ],
  ),
  1204: lesson(
    [
      page(
        'Names for things you need again',
        `Your shell has a memory for small notes. Write \`city=Rome\`, and from then on \`$city\` stands for Rome. No spaces around the equals sign, though. With \`city = Rome\`, the shell looks for a program called \`city\` and hands it two arguments.

Some names are there from the start. \`$HOME\` is your home folder, \`$USER\` is your name, and \`$?\` is a number you'll meet soon. Close the window, and your own notes are gone.`,
        term(
          '~',
          '$ city=Rome\n$ echo "Next stop: $city"\nNext stop: Rome\n$ city = Rome\n! bash: city: command not found',
          [2],
        ),
      ),
      page(
        'Notes that travel along',
        `When your shell starts a program, that program gets a copy of some of your notes. Only some: by default, a variable is private to the shell. Here, a second bash plays the part of the program.

A variable that travels along is an [[environment variable]]. It's how a server gets told which database to use, without a line of code that says so. The copy only goes one way. Whatever the program changes, your shell never hears of it.`,
        shell(
          `# Which language should the program speak?
LANGUAGE=Italian   # try export LANGUAGE=Italian

bash -c 'echo "The program got: $LANGUAGE"'`,
          'Put `export` in front of the variable. Does the program find out now?',
          'LANGUAGE=Italian   # try export LANGUAGE=Italian ~> export LANGUAGE=Italian',
          'The program got: Italian',
        ),
      ),
    ],
    [
      page(
        'Command not found',
        `You type \`python\`, and something starts. But what, exactly? The shell keeps a list of folders in a variable called \`PATH\`. It looks through them from left to right and starts the first program with that name.

So "command not found" doesn't mean that a program isn't installed. It means that it isn't in any of these folders. And if the wrong version starts, there are usually two of them, and the older one comes first in the list.`,
        term(
          '~',
          '$ echo $PATH\n/usr/local/bin:/usr/bin:/bin\n$ type -a python\npython is /usr/local/bin/python\npython is /usr/bin/python',
          [3],
        ),
        labels(
          'row',
          ':1: /usr/local/bin=Looked at first. Its python wins|:2: /usr/bin=Has a python, too, but nobody asks anymore|:3: /bin=Never reached',
        ),
      ),
      page(
        'A new terminal knows nothing',
        `Every shell starts from zero. The reason that yours still feels like home is one file, which bash reads whenever a terminal opens. Follow it.

When you change that file, terminals that are already open don't notice. Type \`source ~/.bashrc\` to read it again, or open a new window.`,
        walk(
          'A window opens=The shell starts with a short list of variables, and nothing of what you typed yesterday.|It reads .bashrc=Line by line, as if you typed them. On a Mac, zsh reads .zshrc.|Shortcuts=An alias gives a long command a short name.|Folders=Your own folder joins the list in PATH.|Ready=The prompt appears, and all of it is there.',
          (i) =>
            code(
              "# ~/.bashrc\nalias ll='ls -lh'\nalias rm='rm -i'\nPATH=\"$PATH:$HOME/bin\"",
              [[], [0, 1, 2, 3], [1, 2], [3], []][i],
              [
                'Nothing read yet',
                'Read from top to bottom',
                'Two shortcuts',
                'One more folder',
                'Done',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What the shell writes down',
        `Everything you type is kept in a file called \`~/.bash_history\`. That's what Arrow up and \`Ctrl\` \`R\` search through. It's useful, and it has a catch: a password that you typed into a command is now in a text file.

So keep secrets out of the line. Let the program ask for them, or read them from a file with mode 600. In bash on Ubuntu and Debian, a line that starts with a space isn't written down either.`,
        compare(
          'Ends up in the history=The password stays in the file for months, and shows up in the list of running programs.',
          ':lock: Doesn’t=The program asks, and what you type then never passes through the shell.',
          term('~', '$ mysql -u ann -ptulip shop'),
          term('~', '$ mysql -u ann -p shop\nEnter password:'),
        ),
      ),
    ],
  ),
  1205: lesson(
    [
      page(
        'Everything that runs has a number',
        `Start the same program twice, and you have two of them, each with its own memory and its own work. A running program is called a [[process]], and the system gives each one a number, the PID.

You need that number to talk about it. \`ps aux\` prints the whole list, and \`top\` shows it live, with the busiest on top. When a machine feels slow, that's the first place to look.`,
        term(
          '~',
          '$ ps aux --sort=-%cpu\nUSER       PID  %CPU  %MEM  COMMAND\nann        733  98.6   4.0  convert video.mov\nann        904   1.2   3.1  python mail.py\nroot       231   0.1   0.4  sshd',
          [2],
        ),
        tiles(
          ':hash: PID=The number to use with *kill*|%CPU=100 means one processor core is fully busy|:memory: %MEM=Its share of the memory|USER=Whose program it is. You can only stop your own',
        ),
      ),
      page(
        'Start it, and keep typing',
        `Usually the shell waits until a command is done. An \`&\` at the end tells it not to. The program keeps running in the background, and you get your prompt back at once. Here, three downloads take 3, 2 and 4 seconds.

The three waits overlap, so the longest one decides. \`wait\` holds the script until all of them are back. Leave it out, and the last line would appear before the first download.`,
        shell(
          `download() {
  sleep "$2"   # stands for a slow network
  echo "$1 is here"
}

# One after the other. Try an & behind each one
download photos 3
download music 2
download film 4

wait
echo "All done after $SECONDS seconds"`,
          'Put an `&` behind each of the three downloads. How long does it take now, and who’s first?',
          'photos 3 ~> photos 3 &\nmusic 2 ~> music 2 &\nfilm 4 ~> film 4 &',
          'All done after 4 seconds',
        ),
      ),
    ],
    [
      page(
        'Kill is a rude name for a letter',
        `\`kill 614\` doesn't kill anything. It sends a [[signal]], a tiny message with only a number in it. The default is TERM, and it means "please finish". A well-made program saves its work, closes its files and leaves.

A stuck one may not answer. For that there's \`kill -9\`, or KILL. This one never reaches the program. The system simply takes it away, together with everything that wasn't saved. So ask first, wait a few seconds, and only then insist.`,
        lanes(
          'You|The editor',
          '0>1 TERM: please finish|1 Saves the letter|1>0 Gone, nothing lost|0>1x KILL: the editor never sees it',
        ),
        table(
          'Signal, How you send it, What it means/INT, Ctrl C, stop what you’re doing/TERM, kill 614, please finish/KILL, kill -9 614, gone at once',
        ),
      ),
      page(
        'In front and in the back',
        `Only one program at a time gets your keyboard. The others work behind it, and you can move them back and forth. Say a long conversion blocks your terminal.

Close the window, and programs in the background usually go with it. They get a signal that says the terminal hung up. \`nohup\` in front of a command makes it deaf to that one. On servers, many people work inside \`tmux\`, which stays open when the connection breaks.`,
        choose(
          'Ctrl Z|bg|fg|Ctrl C',
          [
            '{} pauses it. The program stands still, and you have the prompt back.',
            '{} lets it go on in the background, as if you had typed & right away.',
            '{} brings it back to the front, where it gets your keyboard again.',
            '{} ends it. That’s the INT signal, and most programs obey.',
          ],
          (i) =>
            term(
              '~',
              [
                '$ convert video.mov\n^Z\n[1]+  Stopped   convert video.mov\n$',
                '$ bg\n[1]+ convert video.mov &\n$',
                '$ fg\nconvert video.mov',
                '$ convert video.mov\n^C\n$',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What runs without you',
        `A web server has no window and nobody who types. It starts with the machine, runs in the background, and gets restarted if it crashes. Such a program is called a [[daemon]] or a service.

On most Linux servers, \`systemctl\` looks after them. That's why killing a service by hand is often pointless. A second later it's back, with a new number.`,
        cheat(
          'Words for a service',
          'systemctl status shop: Is it running, and what did it say last?|systemctl restart shop: Stop it and start it again|systemctl enable shop: Start it with the machine|journalctl -u shop: Everything it ever wrote|ss -ltnp: Who listens on which port?',
        ),
      ),
    ],
  ),
  1206: lesson(
    [
      page(
        'The number you never see',
        `Every program leaves a number behind when it ends, its [[exit status]]. The shell keeps it in \`$?\`, and \`echo $?\` shows it.

Zero means that all went well, and everything else is a failure. That feels upside down at first. But there's only one way to succeed and many ways to fail, so the other 255 numbers are free to say which one it was.`,
        term(
          '~',
          '$ grep tea menu.txt\ntea 2.50\n$ echo $?\n0\n$ grep wine menu.txt\n$ echo $?\n1',
          [3, 6],
        ),
        labels(
          'stack',
          '1=Something went wrong. For *grep*, it only means “not found”|126=The file is there, but you may not run it|127=Command not found|130=Somebody pressed Ctrl C|137=Killed with -9, often because the memory ran out',
        ),
      ),
      page(
        'If it worked, go on',
        `Two signs between commands look at that number. With \`&&\`, the next command only runs if the one before it succeeded. With \`||\`, only if it failed. A semicolon doesn't look at all, and that can hurt.

The other sign is good for a plan B: \`cat notes.txt || echo "no notes yet"\`. Read it as "do this, or else that".`,
        flip(
          'cd build ; rm -r *=The folder doesn’t exist, so *cd* fails. The semicolon doesn’t care, and *rm* empties the folder you’re standing in.',
          'cd build && rm -r *=*cd* fails, and the line ends right there. Nothing is lost.',
          steps('cd build: failed|rm -r *: runs anyway'),
          steps('cd build: failed|rm -r *: skipped'),
        ),
      ),
    ],
    [
      page(
        'What if really asks',
        `\`if\` in the shell doesn't compare numbers or words. It runs a command and looks at its status. That's all. So you can put any program behind it, and "found" or "reachable" becomes a condition.

And the brackets? \`[\` is a command as well, a very small one. It compares two things and ends with 0 or 1. Now the spaces make sense, too. \`[ -f shop.conf ]\` is a command with three arguments, and without the spaces there's no such command.`,
        code(
          'if grep -q ERROR app.log; then\n  echo "Please look at this"\nfi\n\nif [ -f shop.conf ]; then\n  echo "The settings are there"\nfi',
          [0, 4],
          'Two commands, asked for their status',
        ),
        labels(
          'stack',
          ':file: `[ -f name ]`=Is there a file with this name? With *-d*, a folder|:equal: `[ "$a" = "$b" ]`=Are these two texts the same?|:greater: `[ "$n" -gt 5 ]`=Is this number greater than 5?',
        ),
      ),
      page(
        'Your own command, with a status',
        `A function behaves like a small program, and the status of its last command becomes its own. So you can build a question, give it a name, and use it as if it had always been there.

Notice that the function prints nothing. It answers with a number, and the \`if\` reads it. Programs that check a server work the same way: 0 means fine, and anything else wakes somebody up.`,
        shell(
          `# Succeeds as long as the disk has some room.
enough_room() {
  [ "$1" -lt 90 ]   # try 80
}

for used in 40 85 97; do
  if enough_room "$used"; then
    echo "$used%: go on"
  else
    echo "$used%: stop"
  fi
done`,
          'Be more careful: change the limit to `80`. Which of the three disks changes sides?',
          '-lt 90 ~> -lt 80',
          '/40%: go on\\s+85%: stop\\s+97%: stop/',
        ),
      ),
    ],
    [
      page(
        'A pipe hides failures',
        `Of a whole row of programs, only the last one reports its status. If the backup in \`backup | gzip > all.gz\` fails halfway, \`gzip\` still packs what it got and says 0. You now have a broken backup and a green light.

\`set -o pipefail\` fixes that. The row counts as failed if any of its programs did. Together with two others, it belongs at the top of every script you'd be sad to see go wrong.`,
        cheat(
          'Three lines of defense',
          'set -e: Stop at the first command that fails|set -u: Stop when a variable has no value|set -o pipefail: A pipe fails if any part of it does|All at once: set -euo pipefail',
        ),
      ),
    ],
  ),
  1207: lesson(
    [
      page(
        'Save the line, keep the trick',
        `You've found the five commands that make a good backup. Next week, you'll have to find them again. Or you put them in a file, and from then on it's one word.

A script needs three things. The first line says which program should read it, and is called the [[shebang]]. The file must be allowed to run. And you call it with \`./\` in front, since the shell only searches the folders in \`PATH\` and not the one you're in.`,
        code(
          '#!/bin/bash\n# Pack my photos, by date\nday=$(date +%F)\ntar -czf "$day.tar.gz" ~/photos\necho "Saved $day.tar.gz"',
          [0, 2],
          'backup.sh',
        ),
        story(
          'Write=Put the commands into backup.sh, one per line|:key: Allow=*chmod +x backup.sh* makes it a program|:play: Run=*./backup.sh* starts it, today and any other day',
        ),
      ),
      page(
        'What comes after the name',
        `A script gets its arguments as numbers: \`$1\` is the first, \`$2\` the second. \`"$@"\` stands for all of them, however many there are, and keeps names with spaces in one piece. A function works the same way.

Try it without the quotes, too. The function then counts three files, and two of them don't exist.`,
        shell(
          `backup() {
  echo "$# files to save"

  for file in "$@"; do
    cp "$file" "$file.bak"
    echo "saved $file"
  done
}

backup plan.txt   # try backup plan.txt "my notes.txt"`,
          'Give it a second file as well: `"my notes.txt"`, with the quotes. How many does it count?',
          'backup plan.txt   # try backup plan.txt "my notes.txt" ~> backup plan.txt "my notes.txt"',
          '/2 files to save[^]*saved my notes\\.txt/',
          'plan.txt=swim\nmy notes.txt=milk',
        ),
      ),
    ],
    [
      page(
        'The script that deleted everything',
        `In January 2015, some people who used the game store Steam on Linux lost all their files. The cause was one line in a script: \`rm -rf "$STEAMROOT/"*\`. The variable was supposed to hold the folder of the store. If that folder had been moved, it was empty, and the line turned into \`rm -rf /*\`.

The author had even left a comment above it: "Scary!" A comment doesn't stop anything, though. \`set -u\` would have. So would a check that the folder is the right one.`,
        compare(
          ':target: What it was meant to do=Empty the folder of the store.',
          ':flame: What it did with an empty variable=Start at the top of the disk, and delete all it could.',
          term('', '$ rm -rf "/home/ann/steam/"*'),
          term('', '$ rm -rf "/"*'),
        ),
      ),
      page(
        'Five fields for any time',
        `A script gets really useful when nobody has to start it. \`cron\` does that. You give it a line with five fields and a command, and it looks once a minute whether they fit.

Two things surprise people. \`cron\` starts your script with a nearly empty \`PATH\` and from your home folder, so use absolute paths. And nobody sees its output. Send it to a file, errors included: \`>> backup.log 2>&1\`.`,
        term('crontab -e', '30 3 * * 1  /home/ann/backup.sh'),
        parts(
          'row',
          '30=The minute, from 0 to 59. */15 means every fifteen minutes.|3=The hour, from 0 to 23. So this runs at half past three in the morning.|* (day)=The day of the month. A star means “any”.|* (month)=The month, from 1 to 12.|1=The day of the week. 1 is Monday, and 1-5 are the working days.',
        ),
      ),
    ],
    [
      page(
        'When a script gets too long',
        `Shell scripts are unbeatable for starting programs and moving files around. They're bad at nearly everything else: calculating, handling lists, reading JSON, or recovering from an error halfway through.

A common rule of thumb is a hundred lines. If it gets longer, or you catch yourself writing clever tricks, move to Python. It isn't a defeat. The script has shown you what the job really is.`,
        cheat(
          'A script that others can run',
          'Start: #!/bin/bash, then set -euo pipefail|Quote: Every variable, every time|Try: Put echo in front of anything that deletes|Explain: One comment on top, and an example of how to call it|Proofread: shellcheck finds most mistakes for you',
        ),
      ),
    ],
  ),
  1208: lesson(
    [
      page(
        'Customers write before the alarm rings',
        `Thursday, 8:59. Three messages in five minutes say that paying doesn't work. The home page loads, so the server isn't down. You have a terminal, two logs and a boss who'd like to know how long this will take.

It's tempting to restart everything and hope. Sometimes that even helps, but then you've lost the evidence, and it comes back at night. Take two minutes and look first. A log has a line for every visit, so the answer is probably already written down.`,
        term(
          'ann@web-1: ~/logs',
          `$ head -3 access.log\n${hits
            .slice(0, 3)
            .map((h) => h.join(' '))
            .join('\n')}\n# time, address, page, status, milliseconds`,
        ),
        labels(
          'row',
          '200=All fine|404=No such page. Usually harmless|500=The server itself failed. That’s your problem',
        ),
      ),
      page(
        'Three questions, three short lines',
        `Which failures, which page, since when? Every question is a pipe with the same tail end that you already know, \`sort | uniq -c\`. Only the front changes.

Now you know more than any of the customers. It's the checkout only, it's every single attempt, and it started within one minute. Things that break at an exact minute rarely wear out. Somebody changed something.`,
        walk(
          'How bad is it?=Count the status codes. Most visits are fine, and 21 have failed.|Where?=Only the failures, and their page. It’s always the same one.|Since when?=The same lines, cut down to the minute. Not one before 8:54.',
          (i) =>
            belt(
              [
                "cut -d' ' -f4 access.log\n  200\n  200\n  …\nsort | uniq -c\n  130 200\n  9 404\n  21 500",
                "grep ' 500 ' access.log\n  08:54:00 10.0.0.4 /checkout 500 2989\n  …\ncut -d' ' -f3 | sort | uniq -c\n  21 /checkout",
                `grep ' 500 ' access.log\n  08:54:00 10.0.0.4 /checkout 500 2989\n  …\ncut -c1-5 | sort | uniq -c\n  ${failures
                  .map((n, k) => (n ? `${n} ${minutes[k]}` : ''))
                  .filter(Boolean)
                  .join('\n  ')}`,
              ][i],
              [1],
            ),
        ),
      ),
    ],
    [
      page(
        'A clue that leads nowhere',
        `One address stands out. \`10.0.0.77\` has ${failed.filter((h) => h[1] === '10.0.0.77').length} of the ${failed.length} failures, more than twice as many as anyone else. Is that an attack?

Look at what else it does: nothing but the checkout, again and again, every few seconds. That's a customer who wants to pay and keeps pressing the button. They aren't the cause. They're the one who suffers most.

It's an easy trap. The biggest number in a list draws the eye, but it may only show who tried most often. Before you block somebody, ask whether the others would be fine without them. Here, six other addresses fail, too.`,
        waffle(
          `One stubborn customer:${failed.filter((h) => h[1] === '10.0.0.77').length}|Six others:${failed.filter((h) => h[1] !== '10.0.0.77').length}`,
        ),
      ),
      page(
        'Compare before and after',
        `A number alone says little. Are 21 failed payments many? It depends on how many people tried. So put the two halves side by side: the minutes before 8:54, and the ones after.

From 0 to 100% within a minute: that's as clear as it gets. When you look for the moment of a change, slide the border until both sides look as pure as possible.`,
        python(
          `# What happened at the checkout: minute, status
visits = [(51, 200), (52, 200), (53, 200), (53, 200),
          (54, 500), (54, 500), (55, 500), (58, 500)]
change = 54  # try 53

def failure_rate(some_visits):
    failed = [v for v in some_visits if v[1] == 500]
    return round(100 * len(failed) / len(some_visits))

before = [v for v in visits if v[0] < change]
after = [v for v in visits if v[0] >= change]

print("before:", failure_rate(before), "%")
print("after: ", failure_rate(after), "%")`,
          'Move `change` to `53`. The line between good and bad gets blurry, so 54 was the right minute.',
          'change = 54 ~> change = 53',
          '/before: 0 %\\s+after:\\s+67 %/',
        ),
      ),
    ],
    [
      page(
        'After the fire',
        `Payments work again, so you could go back to your coffee. Write it down first. In a [[postmortem]], a team notes what happened, minute by minute, and what would have caught it sooner. It's about the process and never about blame. Cleo didn't break the shop. A release that starts without an important setting did.

The best lines in it are small and concrete, such as "the shop refuses to start if the bank's address is missing".`,
        columns(
          minutes.map((m, i) => `${m.slice(3)}:${failures[i]}`).join('|'),
          '',
          'Failed payments per minute, from 8:50 to 8:59',
        ),
        story(
          'Look=What fails, where, and since when?|Compare=What changed at that minute?|Repair=The smallest step back that helps|:shield: Prevent=Let the next release stop by itself',
        ),
      ),
    ],
  ),
}
