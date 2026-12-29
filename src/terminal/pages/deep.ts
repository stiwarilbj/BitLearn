import {
  anatomy,
  belt,
  cheat,
  choose,
  columns,
  dial,
  flip,
  folders,
  lesson,
  links,
  machine,
  page,
  steps,
  strip,
  term,
  walk,
} from '../../read/model.ts'

const visits = ['Ada', 'Bo', 'Bo', 'Kai', 'Ada', 'Bo', 'Kai', 'Ada']
function tally(n: number) {
  const ordered = visits.slice(0, n).sort()
  return [...new Set(ordered)].map((name) => [name, ordered.filter((v) => v === name).length] as const)
}
const price = (n: number) => 3 * 5 + n * 7

export default {
  2257: lesson(
    [
      page(
        'Same letters, different command',
        'You type `ls` on two machines. One shows colors and appends slashes to folders. The other prints plain names. The difference might happen before the program starts. An interactive Bash shell can expand an alias into a longer command as it reads your line. A function can also hide an installed program.\n\nStart with `type ls`. In Bash, `type -a ls` lists alternatives. For a script that only needs to know whether a name resolves, check the status of `command -v ls`.',
        term(
          'interactive Bash',
          "$ type ls\nls is aliased to 'ls -F'\n$ command ls\nnotes  receipts\n$ ls\nnotes  receipts/",
          [1, 5],
        ),
      ),
      page(
        'Who changes the working folder?',
        'A child process inherits a working folder. Changing the child’s folder leaves the parent where it was. That explains why the shell implements `cd` itself. Run through the same move in a child and in the interactive [[shell]].',
        flip(
          'A separate Bash=The child moves and prints its location. It exits, leaving the parent in its original folder.',
          'This Bash=The current shell changes its own working folder. The next command starts there too.',
          term('parent', "$ bash -c 'cd /tmp && pwd'\n/tmp\n$ pwd\n/home/ann"),
          term('parent', '$ cd /tmp && pwd\n/tmp\n$ pwd\n/tmp'),
        ),
      ),
    ],
    [
      page(
        'A slash skips the search',
        'When Bash needs an external executable and the command has no slash, it searches directories from `$PATH` in order. It can remember a successful lookup. `hash -r` clears Bash’s remembered paths after a tool moves.\n\nWith `./report` you specify the location directly. A script in this folder can exist and still be absent from a search for `report`. You also need permission to execute the script and traverse its parent directories.',
        folders(
          '/\n  home/\n    ann/\n      report * ./report\n  usr/\n    local/\n      bin/\n        report # first on PATH\n    bin/\n      report # second on PATH',
        ),
      ),
      page(
        'Watch one value become two words',
        'Bash expands a variable, then an unquoted result can split at whitespace and undergo filename matching. Quotes around the assignment protect the original value only while assigning it. The later use needs its own quotes. Try all three spellings with `file="June sales"`.',
        choose(
          'Unquoted|Double quotes|Single quotes',
          [
            '{} lets Bash split the result at the space. The program sees two arguments.',
            '{} let Bash expand the variable but keep one argument, including its space.',
            '{} pass the five characters of `$file` literally. There is no variable lookup.',
          ],
          (i) =>
            machine(
              ['$file', '"$file"', "'$file'"][i],
              'Arguments',
              ['June|sales', 'June sales', '$file'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A three-command diagnostic',
        'When a script works in your terminal but fails on a schedule, compare the working folder, the search path and the exact argument boundaries. Scheduled jobs often start with a different environment. Keep secrets out of diagnostic logs.',
        cheat(
          'Before changing the script',
          'pwd: Where does a relative path start?|type: What does this name resolve to?|printf: Put brackets around each argument|Double quotes: Preserve a single expanded path',
        ),
      ),
    ],
  ),
  2258: lesson(
    [
      page(
        'A directory is a list of names',
        'A bakery keeps a price sheet called `menu`. Two counters should see every edit. A third needs a frozen copy. On a typical Unix filesystem a directory maps names to file records called [[inodes|inode]]. Each record holds metadata and points to the contents.\n\nWith a fresh destination, `cp menu archive` makes a separate file. `ln menu counter` gives the same file a second name. Neither hard link is the original as far as the filesystem is concerned.',
        links('menu|counter|archive', 'File 41 · $12|File 75 · $12', '0>0|1>0|2>1', 'Names|Files'),
      ),
      page(
        'Remove a name, keep the bytes',
        'On one filesystem, three hard links point to a single file. Remove names one at a time. Assume no program has the file open. The space becomes eligible for reuse when the last link disappears.\n\nAn open file can survive even that last removal. A log writer can keep consuming disk space after its filename disappears.',
        dial(
          'Names removed',
          [0, 3, 0],
          (n) =>
            'After removing {} ' +
            (n === 1 ? 'name' : 'names') +
            ', ' +
            (n === 3
              ? 'no name reaches the file. Its storage can be reclaimed.'
              : 3 - n + ' ' + (n === 2 ? 'link remains.' : 'links remain.')),
          (n) =>
            folders(
              'desk/\n' +
                ['menu', 'window', 'counter']
                  .map((s, i) => '  ' + s + (i < n ? ' - removed' : ' * file 41'))
                  .join('\n'),
            ),
        ),
      ),
    ],
    [
      page(
        'A signpost remembers a path',
        'A [[symbolic link]] contains a path. If that path is relative, the system resolves it from the directory holding the link. Moving just the link can break it. A symlink may point across filesystems, while a hard link must stay on the same one.\n\nHere `readlink live` prints `releases/may` even if May has been removed. Inspecting the stored path and successfully opening the destination are different tests.',
        folders('shop/\n  live -> releases/may * relative target\n  releases/\n    may/\n      menu'),
      ),
      page(
        'Two ways to publish a price',
        'An editor can rewrite a file in place or save a new file and rename it over the old one. Follow the names after a change from $12 to $15. Assume both files are on the same filesystem.',
        flip(
          'Rewrite the contents=Both hard links still reach record 41. Readers may see a partial write while it changes.',
          'Rename a staged file=The live name switches to record 92. The second hard link and already open readers stay with record 41.',
          links('live|counter', '41 · $15', '0>0|1>0'),
          links('live|counter', '92 · $15|41 · $12', '0>0|1>1'),
        ),
      ),
    ],
    [
      page(
        'Choose what should stay the same',
        'For a link that follows the latest release, keep the path stable. For a second name that follows in-place writes, keep the file record stable. For a copy that can change independently, create a new file.',
        cheat(
          'Three promises',
          'cp: Independent contents at a new path|ln: Another name for this file record|ln -s: Another way to reach this path|ls -li: Compare inode numbers on one filesystem',
        ),
      ),
    ],
  ),
  2259: lesson(
    [
      page(
        'A search has a starting line',
        'An engineer needs yesterday’s logs without accidentally touching older archives. Read `find` from left to right. Where should the walk begin? How deep can it go? Which entries qualify? What should happen to each one?\n\nWith no action, a simple search prints each matching path. Keep it that way while you refine the selection. A misplaced starting point changes the whole search.',
        anatomy("find:walk|logs:start|-type f:files|-name '*.log':name test"),
      ),
      page(
        'Depth counts edges',
        'Start at `logs` and count one edge every time you descend. The starting point itself is depth zero. Change `-maxdepth` and watch the eligible files. A name test alone says nothing about how deep a match can be.',
        dial(
          'Maximum depth',
          [0, 3, 1],
          (n) =>
            'With depth {}, ' +
            (n === 0
              ? 'the only candidate is a directory. The file test rejects it.'
              : n + ' regular ' + (n === 1 ? 'file passes' : 'files pass') + ' both tests.'),
          (n) =>
            folders(
              'logs/\n  api.log' +
                (n >= 1 ? ' * hit' : '') +
                '\n  old/\n    worker.log' +
                (n >= 2 ? ' * hit' : '') +
                '\n    may/\n      pay.log' +
                (n >= 3 ? ' * hit' : ''),
            ),
        ),
      ),
    ],
    [
      page(
        'An exact boundary in bytes',
        'In GNU `find`, the default size unit is a 512-byte block. File sizes round up to whole units before comparison. A plus sign means strictly greater than the specified number of units. So `-size +1k` excludes a file of exactly 1,024 bytes and includes one of 1,025 bytes.\n\nUse `-size +1024c` to express the same threshold directly in bytes. This tests file length. Disk blocks actually used can differ.',
        strip('0|1|1024|1025|2048', [3, 4], '0 units|1 unit|1 unit|2 units|2 units'),
      ),
      page(
        'Pass the names intact',
        'Two receipts have spaces in their names. Printing them and then splitting the text on whitespace loses the original boundaries. Step through the safer version. The plus sign lets `find` pass multiple paths in one invocation, up to the system’s argument limit.',
        walk(
          'Walk=Visit the folder and its descendants.|Test=Keep only regular files ending in `.txt`. The quoted wildcard reaches `find` unchanged.|Hand off=Each full path becomes one argument at `{}`. No second shell has to interpret the spaces.',
          (i) =>
            [
              folders('bills/\n  May sale.txt\n  June sale.txt\n  note.tmp'),
              folders('bills/\n  May sale.txt * selected\n  June sale.txt * selected\n  note.tmp'),
              machine('bills/May sale.txt|bills/June sale.txt', 'cat', 'paid 12|paid 17'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Preview a batch before acting',
        'Put the tests before the action. To preview, run the search with `-print` and inspect the paths. For a task such as reading files, replace that action with `-exec cat {} +`. Keep the braces and plus sign as separate arguments.',
        cheat(
          'Read the expression',
          '-type f: Keep regular files|-name: Match just the last path component|-path: Match the path including directories|-exec: Pass each selected path as an argument',
        ),
      ),
    ],
  ),
  2260: lesson(
    [
      page(
        'Search for a release tag',
        'A deployment dashboard reports three references to version `v1.2`. Only two are real. The shell removed the quotes around the pattern. Then `grep` read it as a [[regular expression]], where the dot matches a single character. The two interpreters have different jobs.\n\nFor an exact piece of text inside a line, use `grep -F`. To match a whole line, add `-x`. Try `grep -Fx v1.2 releases` in the editor.',
        term('releases', "$ grep -n 'v1.2' releases\n1:v1.2\n2:v1x2\n3:v1.2", [2]),
      ),
      page(
        'Move the boundaries',
        'An incident log mentions the word ERROR in several places. Only some lines describe actual failures. Move the beginning and end anchors to see which lines survive. An anchor constrains position without consuming a character.',
        choose(
          'Anywhere|Beginning|Whole line',
          [
            '{} catches a message that merely mentions ERROR.',
            '{} requires the first character of the line to start the match.',
            '{} excludes extra text on either side, even a trailing space.',
          ],
          (i) =>
            term(
              'events',
              [
                '$ grep ERROR events\nERROR\nERROR disk\nno ERROR today',
                "$ grep '^ERROR' events\nERROR\nERROR disk",
                "$ grep '^ERROR$' events\nERROR",
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What happened just before it?',
        'A timeout often makes sense only after the line above it. With `-B 1` ask for one line before, with `-A 1` ask for one after, and with `-C 1` ask for both. Add `-n` to recover the original line numbers.\n\nRead the punctuation beside each number. A colon marks a match and a dash marks context. Overlapping context becomes a single group.',
        term(
          'service.log',
          '$ grep -n -C 1 TIMEOUT service.log\n7-pool full\n8:TIMEOUT\n9-retrying',
          [2],
        ),
      ),
      page(
        'Absence or a broken search?',
        'A monitor runs GNU `grep` on one file. Silence can mean nothing matched or that the file could not be read. Choose a source and examine the result, diagnostic stream and [[exit status]]. Read `$?` immediately because the next command replaces it.',
        choose(
          'Found|No hit|Missing file',
          [
            '{} gives status zero because at least one line matched.',
            '{} gives status one. The search ran successfully but selected nothing.',
            '{} gives status two in GNU grep. Treat missing evidence as a separate incident.',
          ],
          (i) =>
            machine(
              ['log: FAIL', 'log: OK', 'absent path'][i],
              'grep FAIL',
              ['FAIL|status 0', 'no output|status 1', 'file error|status 2'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Save the right unit of evidence',
        'A line may mention several failed orders. Decide whether the report counts lines, matching fragments or distinct order IDs. A correct command can still answer the wrong question.',
        cheat(
          'The grep shelf',
          '-F: Take punctuation literally|-i: Ignore case|-n: Keep source line numbers|-c: Count selected lines|-o: Print each nonempty match',
        ),
      ),
    ],
  ),
  2261: lesson(
    [
      page(
        'Three visits or three visitors?',
        'A museum logs names at the door. The first report shows Ada twice even though it used `uniq`. That program compares neighbors. When a different line arrives, it can finish counting the previous group and forget it.\n\nSort first to bring equal names together. There is a cost. A global sort generally needs to see the whole input before it can emit the first sorted line. Keep the original if arrival order matters.',
        belt('cat visits\n  Ada\n  Bo\n  Ada\nsort\n  Ada\n  Ada\n  Bo\nuniq -c\n  2 Ada\n  1 Bo', [1]),
      ),
      page(
        'Let people through the door',
        'Advance the visitor log one record at a time. The bars show what `sort | uniq -c` would produce if you closed the file at this point. The sum of the bars counts visits. The number of bars counts distinct names.',
        dial(
          'Visits',
          [3, 8, 4],
          (n) =>
            'After {} visits, ' +
            tally(n).length +
            ' distinct names appear. The latest entry belongs to ' +
            visits[n - 1] +
            '.',
          (n) =>
            columns(
              tally(n)
                .map(([name, count]) => name + ':' + count)
                .join('|'),
              'visits',
            ),
        ),
      ),
    ],
    [
      page(
        'A key needs a beginning and an end',
        'A leaderboard has a team, a score and a time. In `sort -k2,2n` the first 2 starts at the second field. The comma and second 2 stop there. The letter n requests a numeric comparison. Without an end position, a text key can include every later column.\n\nWhen numeric scores tie, GNU sort normally compares the complete lines as a last resort. Use `-s` to preserve input order for equal keys when the earlier record should win.',
        anatomy('sort:order|-k2,2nr:score, high first|scores:file'),
      ),
      page(
        'A tie changes the question',
        'Two riders finish in 42 seconds. Choose whether to keep both or keep one representative time. With a numeric key, `sort -u` tests equality on the key. A separate `uniq` tests neighboring full lines instead.',
        flip(
          'Distinct riders=The sorted rows differ in their names. Both riders survive a full-line comparison.',
          'Distinct times=One representative remains for the shared numeric time. The other name is lost.',
          belt(
            'times\n  Ada 42\n  Bo 42\n  Kai 50\nsort -k2,2n\n  Ada 42\n  Bo 42\n  Kai 50\nuniq\n  Ada 42\n  Bo 42\n  Kai 50',
          ),
          belt('times\n  Ada 42\n  Bo 42\n  Kai 50\nsort -k2,2nu\n  Ada 42\n  Kai 50'),
        ),
      ),
    ],
    [
      page(
        'Read a ranking from left to right',
        'To publish a top three, decide how to handle a tie at third place. A fixed number of lines can cut through a tie. If every tied rider deserves a place, find the cutoff score and select every row meeting it.',
        cheat(
          'Four small jobs',
          'sort: Bring equal values together|uniq -c: Count adjacent runs|sort -rn: Rank counts from largest to smallest|head -n 3: Keep at most three rows',
        ),
      ),
    ],
  ),
  2262: lesson(
    [
      page(
        'A separator is a decision',
        'The quantities look aligned on screen, but the file contains runs of spaces. `cut` with a single space delimiter treats every space as a boundary. Two neighboring delimiters create an empty field. The default field splitting of `awk` ignores leading and trailing blanks and combines runs of spaces or tabs.\n\nUse `cut` for predictable positions, such as the second tab-separated field. If a line has no delimiter, `cut` normally passes it through. Use `-s` when you want to skip those lines.',
        term(
          'stock',
          "$ cat stock\ntea    12 green\nrice 7 white\n$ awk '{print $2}' stock\n12\n7",
          [4, 5],
        ),
      ),
      page(
        'Which column is the second?',
        'Switch the reader for the very same line. The empty box is a field of length zero. On the default settings, `awk` can handle the padding without knowing how wide the first column looks.',
        flip(
          'cut with a space=Two adjacent spaces leave an empty second field. The number is now in field three.',
          'awk by default=A run of spaces separates two nonempty fields. The quantity is back in field two.',
          strip('tea|empty|12|green', [1], '1|2|3|4'),
          strip('tea|12|green', [1], '1|2|3'),
        ),
      ),
    ],
    [
      page(
        'A pattern chooses, an action prints',
        'An `awk` program runs a rule on each record, usually a line. `$0` means the entire record. `$1` means the first field. A condition before braces decides whether the action runs. Single quotes keep Bash from expanding those dollar signs first.\n\nFor simple comma-delimited data, `-F,` sets the separator. A real CSV file can contain quoted commas or newlines. Use a CSV reader for that format.',
        anatomy("awk:reader|-F,:separator|'$2 >= 3:condition|{print $1}':action|sales:source"),
      ),
      page(
        'Accumulate a total without keeping rows',
        'Tea sold three units at $5 each. Rice sells for $7 a unit. Vary the rice quantity. Each new row updates one running value. The `END` action prints the final value only after the input ends.',
        dial(
          'Bags of rice',
          [1, 7, 2],
          (n) =>
            'With {} ' +
            (n === 1 ? 'bag' : 'bags') +
            ', rice contributes $' +
            7 * n +
            ' and the total is $' +
            price(n) +
            '.',
          (n) =>
            belt(
              'sales\n  tea,3,5\n  rice,' +
                n +
                ',7\nadd quantity × price\n  0 + 15 = 15\n  15 + ' +
                7 * n +
                ' = ' +
                price(n) +
                '\nEND\n  ' +
                price(n),
            ),
        ),
      ),
    ],
    [
      page(
        'Correct a label without changing the source',
        'For a renamed product, use `sed` to transform a stream. In `s/tea/chai/g` the first slash pair surrounds a pattern, the next part supplies the replacement, and g means every matching occurrence per line. Without g only the first match on each line changes.\n\nTo change only a product field, anchor the pattern to the beginning and include its delimiter. Preview the output before saving it. The in-place option differs between GNU and macOS tools.',
        term(
          'sales',
          "$ echo 'tea,tea box' | sed 's/tea/chai/g'\nchai,chai box\n$ echo 'tea,tea box' | sed 's/^tea,/chai,/'\nchai,tea box",
          [3],
        ),
      ),
    ],
  ),
  2263: lesson(
    [
      page(
        'The copy happens now',
        'A report prints data on file descriptor 1 and diagnostics on descriptor 2. Bash connects the ends of a pipeline before applying a command’s own redirects. Then it processes the redirects in written order.\n\nThe spelling `2>&1` copies the current destination of descriptor 1 into descriptor 2. It does not make a permanent relationship between the two. Move descriptor 1 later and descriptor 2 keeps the earlier destination.',
        links('1 · data|2 · errors', 'output file|terminal', '0>0|1>1', 'Descriptor|Destination'),
      ),
      page(
        'Trace the two redirects',
        'A colleague writes `report 2>&1 > out` and still sees errors in the terminal. Walk through the line from a fresh Bash prompt. Each step changes just one connection.',
        walk(
          'Start=Both descriptors point at the terminal.|Copy=Descriptor 2 copies the current destination of 1. Both still reach the terminal.|Open out=Descriptor 1 now points at the file. Descriptor 2 still reaches the terminal.',
          (i) =>
            links(
              '1 · output|2 · error',
              'terminal|out',
              i === 2 ? '0>1|1>0' : '0>0|1>0',
              'Streams|Targets',
              i === 1 ? [1] : [0],
            ),
        ),
      ),
    ],
    [
      page(
        'Place the branch deliberately',
        'A support team needs the full log and a count of warning lines. Put `tee` before `grep` to preserve every line. If you put it after the filter, the saved file has already lost the surrounding events. Only standard output travels down a normal [[pipe]].\n\nA single `>` can redirect output away from a pipe entirely. Use `tee` when both destinations need a copy.',
        belt(
          'cat events\n  OPEN\n  WARN\n  CLOSE\ntee audit\n  OPEN\n  WARN\n  CLOSE\ngrep WARN\n  WARN\nwc -l\n  1',
          [1],
        ),
      ),
      page(
        'A successful count of nothing',
        'A pipeline ends with `wc -l`. There are no failures in today’s input. The counter succeeds on zero lines while `grep` returns one. Switch the policy and see what a script following the pipeline will read.',
        flip(
          'Default Bash=Only the last command supplies the status. A broken earlier stage can also be hidden.',
          'Bash with pipefail=The rightmost nonzero status wins. All stages must succeed for the pipeline to return zero.',
          term('default', '$ grep FAIL events | wc -l\n0\n$ echo $?\n0', [3]),
          term('pipefail', '$ set -o pipefail\n$ grep FAIL events | wc -l\n0\n$ echo $?\n1', [4]),
        ),
      ),
    ],
    [
      page(
        'Keep the evidence and the status',
        'An empty report may be legitimate. In a Bash script, capture `"${PIPESTATUS[@]}"` immediately after a pipeline to keep each stage’s status. Check whether a filter found nothing or an input failed. Handle those situations separately.',
        cheat(
          'Three different questions',
          'tee: Which rows should the audit keep?|2>&1: Where does output go at this step?|pipefail: Can an earlier error reach the caller?|PIPESTATUS: Which stages returned nonzero?',
        ),
      ),
    ],
  ),
  2264: lesson(
    [
      page(
        'A green light and a missing order',
        'At 08:00 a bakery writes its first order. A backup runs at 08:01. Rice arrives at 08:02. The archive is readable and the script exited successfully. At 08:03 a restore finds only tea.\n\nA backup has at least two promises. Can we recover what we captured? Is that capture recent enough? Write down the last order you expect to recover before judging the result.',
        steps('08:00 · tea|08:01 · backup|08:02 · rice|08:03 · restore'),
      ),
      page(
        'Move the capture time',
        'The order list grows by one row each minute, starting at minute one. Each backup here is an instantaneous snapshot taken after that minute’s order. Move the backup and watch which orders would survive a disk failure after minute five.',
        dial(
          'Minute of snapshot',
          [1, 5, 2],
          (n) =>
            'At minute {}, ' +
            n +
            ' ' +
            (n === 1 ? 'order is' : 'orders are') +
            ' recoverable. ' +
            (n === 5 ? 'Nothing arrived later.' : 5 - n + ' arrived later.'),
          (n) =>
            strip(
              'tea|rice|cake|pie|milk',
              Array.from({ length: n }, (_, i) => i),
              Array.from({ length: 5 }, (_, i) => (i < n ? 'saved' : 'late')).join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'Unpack into a separate directory',
        'Read `tar -czf shop.tgz shop` as a series of choices. Create a bundle, compress it with gzip and write to the file named just after f. The last argument identifies the source. Swap c for t to list members or x to extract them.\n\nFor this trusted practice archive, create a new folder first. Use `-C check` to change the extraction destination. Preserve the original for comparison. A listing alone cannot verify the recovered contents.',
        folders(
          'work/\n  shop.tgz\n  shop/\n    orders # live\n  check/\n    shop/\n      orders * restored',
        ),
      ),
      page(
        'Read the difference as an instruction',
        'Use `diff check/orders orders`. The left file is the restored copy and the right file is the live reference. In the default output, `1a2` means add the right file’s second line after the left file’s first. Reverse the inputs and the suggested change reverses too.',
        flip(
          'Restore first=The right side has an extra order. The greater-than sign marks the line to add.',
          'Live first=The second line on the left has no counterpart. The less-than sign marks the line to remove.',
          term('comparison', '$ diff check/orders orders\n1a2\n> rice', [2]),
          term('comparison', '$ diff orders check/orders\n2d1\n< rice', [2]),
        ),
      ),
    ],
    [
      page(
        'A restore you can defend',
        'A matching text file is one piece of evidence. Record when the backup was taken, confirm the expected paths, compare known contents and try opening the result with the application. For a database receiving writes, use its supported backup mechanism to capture a consistent state.\n\nRepeat the rehearsal on a schedule. Keep the backup separate from the disk whose failure you are preparing for.',
        cheat(
          'Recovery checklist',
          'List: Inspect the expected member paths|Restore: Use a fresh destination|Compare: Status 0 means equal, 1 means different|Investigate: A diff status above 1 means trouble|Reopen: Verify a real task with the recovered data',
        ),
      ),
    ],
  ),
}
