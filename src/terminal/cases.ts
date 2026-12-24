import { n0, nice, per, type Case } from '../interview/model.ts'
import { belt, cheat, code, folders, keys, sim, term, wire } from '../read/model.ts'

const gb = (n: number) => (n < 10 ? n.toFixed(1) : n0(n)) + ' GB'
const days = (n: number) => (n < 1 ? 'less than a day' : n < 1.5 ? '1 day' : n0(n) + ' days')
const time = (minutes: number) =>
  minutes < 1.5
    ? n0(minutes * 60) + ' seconds'
    : minutes < 100
      ? n0(minutes) + ' minutes'
      : n0(minutes / 60) + ' hours'

// Four interviews in front of a terminal, two for each unit. Every step comes with the lines that
// somebody would type.
const all: Case[] = [
  {
    title: 'No space left on device',
    brief:
      'It’s Thursday, 8:54, and our shop has stopped taking orders. Here’s a terminal on the server. What do you type first?',
    aim: 'Do you look before you delete, and do you know what must never be deleted?',
    asks: [
      [
        'What exactly fails?',
        'Customers see “Something went wrong” when they pay. The home page still loads.',
        'Reading works and writing doesn’t. That smells like a full disk or a wrong permission, and `df -h` tells them apart in a second.',
      ],
      [
        'What else runs on this machine?',
        'The database with all orders. Same disk.',
        'Now deleting is dangerous. Name the one file you won’t touch before you look for one to remove.',
      ],
      [
        'Is there a backup?',
        'Every night at three, on another machine.',
        'Good to know, but six hours of orders would still be lost. It’s a safety net, and not a plan.',
      ],
      [
        'Did it happen before?',
        'In October. Somebody deleted a file, and it was fine again.',
        'So the cause was never repaired. Half of the interview is about November, when it comes back.',
      ],
    ],
    dials: [
      { name: 'Size of the disk', min: 20, max: 400, step: 10, start: 40, unit: ' GB' },
      { name: 'Used by everything else', min: 10, max: 90, step: 5, start: 60, unit: '%' },
      { name: 'Log written in a day', min: 0.2, max: 6, step: 0.2, start: 1.2, unit: ' GB' },
    ],
    math: ([disk, other, daily]) => {
      const free = disk * (1 - other / 100)
      return [
        ['Room for logs', gb(free)],
        ['Full after', days(free / daily)],
        ['An alarm at 80% leaves you', days(Math.min(free, disk * 0.2) / daily)],
        ['A week of logs, packed', gb(0.7 * daily)],
      ]
    },
    say: ([disk, other, daily]) =>
      `At ${gb(daily)} a day, the free space lasts ${days((disk * (1 - other / 100)) / daily)}. Buying a larger disk only moves that date. Packed and deleted after a week, the same logs need about ${gb(0.7 * daily)} forever.`,
    plan: wire(
      'df:0:0|du:1:0|app.log:2:0|The shop:2:1|logrotate:1:1|An alarm:0:1',
      '0>1 It’s full, so find out where|1>2 12 GB in one file|3>2 Still writes into it|4>2 Packs it every night|5>0 Looks every minute',
      [2],
    ),
    steps: [
      [
        'Is it full, and where?',
        'Ask the disk first, then go down one folder at a time. After three lines you’re at a single file, and you haven’t changed anything yet.',
        3,
        2,
      ],
      [
        'Make room, gently',
        'The shop has this file open. Deleting it would free nothing until a restart, so empty it instead. Orders work again a second later.',
        4,
        3,
      ],
      [
        'Make it stay that way',
        'From now on, a program packs the log every night and drops what’s older than a week. That’s a file with six lines.',
        5,
        4,
      ],
      [
        'Hear about it earlier',
        'An alarm at 80% leaves days to react. At 100%, the customers are your alarm.',
        6,
        5,
      ],
    ],
    looks: [
      term(
        'ann@web-1: ~',
        '$ df -h /\nFilesystem  Size  Used  Avail  Use%\n/dev/vda1    40G   40G      0  100%\n$ du -ah /var | sort -rh | head -3\n17G  /var\n17G  /var/log\n12G  /var/log/shop/app.log',
        [2, 6],
      ),
      term(
        'ann@web-1: ~',
        '$ tail -100 app.log > /tmp/last-lines.txt\n! tail: write error: No space left on device\n$ truncate -s 0 /var/log/shop/app.log\n$ df -h / | tail -1\n/dev/vda1    40G   28G    12G   70%',
        [4],
      ),
      code(
        '/var/log/shop/app.log {\n  daily\n  rotate 7\n  compress\n  copytruncate\n}',
        [1, 2],
        '/etc/logrotate.d/shop',
      ),
      term(
        'ann@web-1: ~',
        '$ crontab -l\n* * * * *  /home/ann/bin/disk-alarm 80\n# Sends one message, and not one per minute',
      ),
    ],
    twists: [
      {
        name: 'rm did nothing',
        ask: 'A colleague was faster and deleted the log with rm. The disk is still at 100%.',
        weak: 'Then I’ll look for something else to delete.',
        strong:
          'The name is gone, but the shop still has the file open, and so the 12 GB are still taken. I’d show it with `lsof +L1`, then restart the shop. That closes the file, and the space is back.',
        at: [2, 3],
        look: term(
          'ann@web-1: ~',
          '$ sudo lsof +L1\nCOMMAND  PID  SIZE  NAME\nshop     812   12G  app.log (deleted)\n$ sudo systemctl restart shop',
          [2],
        ),
      },
      {
        name: 'Half empty, and still full',
        ask: 'Another server says the same, but df shows 48% used.',
        weak: 'Then df must be wrong. I’d restart the machine.',
        strong:
          'A disk can also run out of entries for files. `df -i` counts those. The cause is usually a folder with millions of tiny files, such as old sessions. I’d find it, delete the old ones with `find`, and clean up every night.',
        at: [0, 1],
        look: term(
          'ann@web-2: ~',
          '$ df -i /\nFilesystem  Inodes  IUsed  IFree  IUse%\n/dev/vda1     2.5M   2.5M      0   100%',
          [2],
        ),
      },
      {
        name: 'It’s the database',
        ask: 'This time the logs are small. The orders themselves take 34 GB.',
        weak: 'We delete the oldest orders.',
        strong:
          'Orders are what the company lives on, and tax law wants them kept for years. So the disk has to grow, or the database moves to its own. For today, I’d make room elsewhere and say clearly how many days that buys.',
        at: [1],
        look: term(
          'ann@web-1: ~',
          '$ du -sh /var/lib/orders /var/log\n34G   /var/lib/orders\n180M  /var/log',
          [1],
        ),
      },
    ],
    more: [
      [
        'Why not simply restart the server?',
        'A restart does free deleted files that were still open. But it also takes the home page down, and the disk would be full again tomorrow, with less evidence.',
      ],
      [
        'What do you tell the team while you’re working?',
        'One line, right away: “Disk full on web-1, orders fail since 8:54, I’m making room, next message in ten minutes.” It stops five others from logging in and deleting things, too.',
      ],
      [
        'How would you find out how many orders were lost?',
        'The web server’s log has every attempt with its time. I’d count the failed payments since 8:54 and hand that list to the people who can write to the customers.',
      ],
    ],
    sheet: cheat(
      'A full disk on one card',
      'First: df -h, and df -i if it makes no sense|Find: du -ah, sort -rh, head|Never: The database, or a file you can’t explain|Open files: Empty them, or restart the program|Afterward: Rotate the logs, and an alarm at 80%',
    ),
    model: sim(
      'space',
      {},
      'Get below 70% without touching anything the shop needs, and with no deleted file left open.',
      'used<=70 lost=0 held=0',
    ),
  },
  {
    title: 'A file for three, open to forty',
    brief:
      'A new colleague was looking around on our server and found a list with everybody’s salary. They told us right away. How could that happen, and what do you do now?',
    aim: 'Can you close one door properly, without opening or breaking three others?',
    asks: [
      [
        'Who’s supposed to read the list?',
        'Three people in the HR team. Nobody else, not even the administrators, if we can avoid it.',
        'Three people means a group. Rights belong to the group, so nobody has to change a file when somebody new joins.',
      ],
      [
        'Who can log in to this server?',
        'Forty people, and a few programs with accounts of their own.',
        '“Everyone else” on this machine is forty people and the web server. That third group of switches matters a lot.',
      ],
      [
        'What did the rights look like?',
        '-rw-rw-rw-, on every file in that folder.',
        'Nobody sets this on purpose. Somebody had a problem and solved it with `chmod -R 777` or its sibling. Look for the reason, or it’ll happen again.',
      ],
      [
        'Has anybody else opened it?',
        'We don’t know.',
        'The date of the last access is a hint, but no proof. So act as if it had been read, and let the people in charge of privacy know today.',
      ],
    ],
    dials: [
      { name: 'People with an account', min: 5, max: 400, step: 5, start: 40 },
      { name: 'Files in the shared folder', min: 500, max: 60000, step: 500, start: 12000 },
      { name: 'Open to everyone', min: 1, max: 60, step: 1, start: 15, unit: '%' },
    ],
    math: ([people, files, open]) => {
      const loose = Math.round((files * open) / 100)
      return [
        ['Files that everyone can open', n0(loose)],
        ['People who could read them', n0(people)],
        ['Looking at each one by hand', time((loose * 10) / 60)],
        ['With find', 'a second or two'],
      ]
    },
    say: ([people, files, open]) =>
      `${n0((files * open) / 100)} files are open to ${n0(people)} people. Nobody can look through that by hand, at ten seconds each. One line of \`find\` lists them, and a second one closes them.`,
    plan: wire(
      'Forty people:0:0|/srv/hr:1:0|salaries.csv:2:0|Group hr:2:1|A nightly look:1:1',
      '0>1x x to walk in|1>2 The list inside|3>2 r for three members|4>1 Anything open to all?',
      [1, 2],
    ),
    steps: [
      [
        'Close the file, right now',
        'One command, before any discussion. The owner may write, the group may read, and everyone else gets nothing.',
        3,
        2,
      ],
      [
        'Give it to the right group',
        'The file belongs to the group hr, and three people are members. When somebody leaves the team, they leave the group, and no file has to change.',
        4,
        3,
      ],
      [
        'Look for the others',
        'It was never just this one file. A search shows everything that’s open to all, and it runs every night from now on.',
        5,
        4,
      ],
    ],
    looks: [
      keys('rw-r-----', 'Ann, the owner|The HR team|Everyone else'),
      term(
        'ann@files-1: ~',
        '$ sudo chown -R ann:hr /srv/hr\n$ sudo chmod 750 /srv/hr\n$ getent group hr\nhr:x:1040:mia,tom,eva\n$ ls -ld /srv/hr\ndrwxr-x--- 2 ann hr 4096 Dec 24 08:54 /srv/hr',
        [3],
      ),
      term(
        'ann@files-1: ~',
        '$ find /srv -type f -perm -o=r | wc -l\n1800\n$ find /srv/hr -perm -o=r\n/srv/hr/old/salaries-2025.csv',
        [3],
      ),
    ],
    twists: [
      {
        name: 'The export stops',
        ask: 'An hour later, the monthly report fails. It runs as the user “reports” and needs this file.',
        weak: 'Then we give everyone the right to read it again.',
        strong:
          'Now we know who opened the door in the first place, and why. The program gets the one right it needs: it joins the group hr, or better, reads a second file that only has the sums. Everyone else stays outside.',
        at: [2, 3],
        look: term(
          'ann@files-1: ~',
          '! reports: cannot open /srv/hr/salaries.csv: Permission denied\n$ sudo usermod -aG hr reports',
        ),
      },
      {
        name: 'A copy in a home folder',
        ask: 'You find the same file in the home folder of somebody from sales.',
        weak: 'I delete it, and that’s that.',
        strong:
          'Rights belong to a file and don’t travel with its contents. The copy has a new owner and new rights. I wouldn’t delete it in secret. HR and the privacy team decide what happens, and I tell them what I’ve found and when.',
        at: [0, 2],
        look: folders(
          '/srv/hr/\n  salaries.csv # closed\n/home/lee/\n  downloads/\n    salaries.csv * a copy',
        ),
      },
      {
        name: 'Twelve people with sudo',
        ask: 'By the way, twelve of the forty have sudo.',
        weak: 'They’re colleagues, and we trust them.',
        strong:
          'For them, the nine switches don’t count at all. It’s less about trust than about accidents and stolen passwords. I’d ask who really needs it, and encrypt the list, so that the file alone is worth nothing.',
        at: [0],
        look: term(
          'ann@files-1: ~',
          '$ getent group sudo\nsudo:x:27:ann,ben,cleo,dan,eve,finn,gia,hal,ida,jon,kim,lee',
          [1],
        ),
      },
    ],
    more: [
      [
        'Why is x on a folder so important?',
        'It’s the right to walk through. Without it, nobody gets to anything below, whatever the files themselves allow. So the folder is a second lock, in case one file inside is wrong again.',
      ],
      [
        'How do you keep new files from being open?',
        'With umask. It says which rights a new file doesn’t get. With 027, others get nothing from the start, and nobody has to remember it.',
      ],
      [
        'What do you say to the colleague who found it?',
        'Thank you, and I mean it. If people get into trouble for reporting something like this, we won’t hear about the next one.',
      ],
    ],
    sheet: cheat(
      'An open file on one card',
      'Now: chmod 640, and 750 for the folder|Who: Rights go to a group, and people join it|Others: find -perm -o=r shows what else is open|Why: Who opened it, and what did they need?|Copies: They have rights of their own',
    ),
    model: sim(
      'switches',
      { scene: 'letter', mode: '666' },
      'Set the rights for the list: Ann keeps it up to date, her team reads it, and nobody else gets in.',
      'wrong=0',
    ),
  },
  {
    title: 'Many visitors, no customers',
    brief:
      'Since last night, our site has had three times as many visits as usual. Sales are flat, and pages have become slow. You get the log, with four million lines. What’s going on?',
    aim: 'Can you turn a vague worry into one question that a single line can answer?',
    asks: [
      [
        'What’s in a line?',
        'Time, address, page, status and milliseconds, with spaces in between.',
        'Then `cut` and `awk` can take it apart. Write down which column is which before you type anything.',
      ],
      [
        'What’s a normal night?',
        'About 1.3 million visits, from 90,000 addresses.',
        'Now you can compare. That’s 14 visits for each address, so one with 200,000 would stand out at once.',
      ],
      [
        'Can I work on the server itself?',
        'It’s already slow, so rather not.',
        'Copy the log to another machine first. `sort` on four million lines would take exactly the power that the customers need.',
      ],
      [
        'May I block somebody?',
        'If you’re sure who it is.',
        'That’s the real question. Finding the largest number takes a minute, and finding out who’s behind it takes longer.',
      ],
    ],
    dials: [
      { name: 'Lines in the log', min: 0.5, max: 20, step: 0.5, start: 4, unit: ' million' },
      { name: 'Share of one address', min: 1, max: 90, step: 1, start: 62, unit: '%' },
      { name: 'Hours in the log', min: 1, max: 24, step: 1, start: 10 },
    ],
    math: ([lines, share, hours]) => {
      const each = (lines * 1e6) / (hours * 3600)
      return [
        ['Visits per second', n0(each)],
        ['From that one address', ((each * share) / 100).toFixed(1)],
        ['Without it', per(100 - share) + ' of the load'],
        ['Size of the log', gb((lines * 1e6 * 45) / 1e9)],
      ]
    },
    say: ([lines, share, hours]) =>
      `One address asks for ${(((lines * 1e6) / (hours * 3600)) * (share / 100)).toFixed(1)} pages every second, for ${n0(hours)} hour${hours === 1 ? '' : 's'}. No person reads that fast. If it stops, the server is left with ${per(100 - share)} of its work.`,
    plan: wire(
      'The log:0:0|cut:1:0|sort, uniq -c:2:0|Its pages:2:1|Who is it?:1:1|A limit:0:1',
      '0>1 Four million lines|1>2 Only the addresses|2>3 62% come from one|3>4 /shoes/1, /shoes/2 …|4>5 Slow down, don’t block',
      [2, 4],
    ),
    steps: [
      [
        'Count the addresses',
        'Take the second column, sort it, count it, and sort by number. The answer sits in the first line, and it’s far ahead of the rest.',
        3,
        2,
      ],
      [
        'What does it want?',
        'Now only the lines of that one address. It goes through the catalog in order, page by page, and never opens the cart.',
        4,
        3,
      ],
      [
        'Who’s behind it?',
        'That’s a program that copies our prices, or a search engine at work. The name it gives and the owner of the address tell you which.',
        5,
        4,
      ],
      [
        'Slow it down',
        'A limit of two pages a second for each address. Real visitors never notice, and the server can breathe again.',
        6,
        5,
      ],
    ],
    looks: [
      belt(
        "cut -d' ' -f2 night.log\n  10.0.9.80\n  10.0.0.7\n  …\nsort | uniq -c | sort -rn | head -3\n  2480113 10.0.9.80\n  312 10.0.0.7\n  298 10.0.0.19",
        [1],
      ),
      belt(
        "grep ' 10.0.9.80 ' night.log\n  02:00:06 10.0.9.80 /shoes/1 …\n  02:00:10 10.0.9.80 /shoes/2 …\ncut -d' ' -f3 | head -4\n  /shoes/1\n  /shoes/2\n  /shoes/3\n  /shoes/4",
        [1],
      ),
      term(
        'ann@web-1: ~',
        "$ grep ' 10.0.9.80 ' night.log > robot.log\n$ grep -c /cart robot.log\n0\n$ host 10.0.9.80\n10.0.9.80 is crawler.prices.example",
        [2, 4],
      ),
      code(
        'limit_req_zone $remote_addr\n  zone=visitors:10m\n  rate=2r/s;\n\nlimit_req\n  zone=visitors burst=20;',
        [2],
        'Settings of the web server nginx',
      ),
    ],
    twists: [
      {
        name: 'A thousand addresses',
        ask: 'You block it. Ten minutes later, the same visits come from a thousand addresses.',
        weak: 'We block those thousand as well.',
        strong:
          'Then the address is the wrong column. I’d group by something they still have in common: the network, the name of the browser, or the order of the pages. And limits should protect the expensive pages, whoever asks.',
        at: [2, 5],
        look: belt(
          "cut -d' ' -f2 night.log | cut -d. -f1-3\n  10.7.1\n  10.7.1\n  …\nsort | uniq -c | sort -rn | head -2\n  1904551 10.7.1\n  388 10.0.0",
          [1],
        ),
      },
      {
        name: 'It’s a search engine',
        ask: 'The address belongs to a large search engine.',
        weak: 'Too many visits are too many. Blocked.',
        strong:
          'Then we’d be gone from the search results in a few days. I’d rather make its work cheap: ready-made pages for it, a list of what changed, and an answer that says “too many requests, come back later” when we’re busy.',
        at: [4, 5],
        look: term(
          'ann@web-1: ~',
          '$ curl -I shop.example/shoes/12\nHTTP/1.1 429 Too Many Requests\nRetry-After: 120',
          [1],
        ),
      },
      {
        name: 'The log doesn’t fit',
        ask: 'Next month, the log is 300 GB. Sorting takes forever.',
        weak: 'We need a machine with more memory.',
        strong:
          'There are far fewer addresses than lines. `awk` can keep one counter for each address and read the file once, without any sorting. If this becomes a daily question, the logs belong in a system made for searching them.',
        at: [0, 2],
        look: code(
          "awk '\n  { visits[$2]++ }\n  END {\n    for (a in visits)\n      print visits[a], a\n  }' night.log | sort -rn",
          [1],
          'One counter for each address, and only the short list gets sorted',
        ),
      },
    ],
    more: [
      [
        'Why sort before uniq?',
        'uniq only compares a line with the one before it. Without sorting, the same address would show up again and again with small numbers.',
      ],
      [
        'How sure are you that it isn’t a person?',
        'By three things together: the speed, the exact order of the pages, and not a single visit to the cart. One of them alone could be a coincidence.',
      ],
      [
        'What would you keep from today?',
        'The line itself, as a small script with the file as its argument. Next time, the first answer takes ten seconds, and anybody on the team can get it.',
      ],
    ],
    sheet: cheat(
      'Strange traffic on one card',
      'Compare: What does a normal night look like?|Count: One column, then sort, uniq -c, sort -rn|Follow: What does the first one want?|Ask: Who is it, before you block anybody|Protect: A limit for each address, and the script for next time',
    ),
    model: sim(
      'stations',
      {
        file: 'night.log',
        start: ['cat night.log'],
        pool: ["cut -d' ' -f2", "cut -d' ' -f3", 'sort', 'uniq -c', 'sort -rn', 'head -1'],
        want: '52 10.0.9.80',
      },
      'Get one line with the busiest address and the number of its visits.',
      'right=1 errors=0',
    ),
  },
  {
    title: 'A backup that nobody watches',
    brief:
      'Write a script that saves our orders every night. When you’re done, tell me how we’d notice that it has stopped working.',
    aim: 'Do you think about the night when something goes wrong, or only about the script?',
    asks: [
      [
        'How much can we afford to lose?',
        'A day would hurt, but we’d survive it. A week would be the end.',
        'Once a night is enough, then. And missing two nights in a row has to wake somebody up.',
      ],
      [
        'Where should the copy go?',
        'We hadn’t thought about it. The same server?',
        'Then one broken disk takes both. The copy belongs on another machine, best in another building.',
      ],
      [
        'How large are the orders?',
        '20 GB, and growing.',
        'Copying takes minutes, not seconds. The script needs a plan for being interrupted halfway through.',
      ],
      [
        'Has anybody ever restored one?',
        'Not that I know of.',
        'So nobody knows whether there’s a backup. A copy that’s never been opened is only a hope.',
      ],
    ],
    dials: [
      { name: 'Size of the orders', min: 1, max: 200, step: 1, start: 20, unit: ' GB' },
      { name: 'Nights to keep', min: 1, max: 60, step: 1, start: 14 },
      { name: 'Speed of the copy', min: 10, max: 500, step: 10, start: 50, unit: ' MB/s' },
    ],
    math: ([size, nights, speed]) => [
      ['One copy takes', time((size * 1000) / speed / 60)],
      ['Packed, about', gb(size * 0.3)],
      ['Space for all of them', gb(size * 0.3 * nights)],
      ['At most lost', 'one day of orders'],
    ],
    say: ([size, nights, speed]) =>
      `For ${time((size * 1000) / speed / 60)}, the copy isn’t finished yet, and the machine could stop at any moment in between. ${n0(nights)} packed nights need about ${gb(size * 0.3 * nights)}, if text shrinks to a third.`,
    plan: wire(
      'cron:0:0|backup.sh:1:0|Another server:2:0|A test restore:2:1|A message:1:1',
      '0>1 Every night at 3:17|1>2 A copy, then its real name|2>3 Once a week|1>4 “Done” after each success',
      [1, 3],
    ),
    steps: [
      [
        'A script that stops when it should',
        'The first line of defense is `set -euo pipefail`. After that, it’s one line: save and pack. A failure ends the script with a number that isn’t zero.',
        2,
        1,
      ],
      [
        'A copy that’s whole or not there',
        'The file gets a temporary name while it’s being written. Only when it’s complete does it get its real one, and a rename happens all at once.',
        3,
        2,
      ],
      [
        'Open it once a week',
        'A second script unpacks the latest copy on another machine and counts the orders. If the number makes no sense, it fails.',
        4,
        3,
      ],
      [
        'Notice the silence',
        'After every success, the script reports in. A watcher elsewhere raises the alarm if it hasn’t heard anything for 26 hours. So it also notices a script that never started.',
        5,
        4,
      ],
    ],
    looks: [
      code(
        '#!/bin/bash\nset -euo pipefail\n\nday=$(date +%F)\nsave_orders | gzip \\\n  > "/backup/$day.gz"',
        [1],
        'backup.sh, the first version',
      ),
      code(
        'copy="/backup/$day.gz"\n\nsave_orders | gzip \\\n  > "$copy.part"\nmv "$copy.part" "$copy"',
        [3, 4],
        'Written under another name, then renamed',
      ),
      term(
        'ann@backup-1: ~',
        '$ gunzip -c 2026-12-24.gz | wc -l\n1204882\n$ ./restore-test.sh\n1204882 orders, 3911 more than last week. Looks right.',
        [3],
      ),
      code(
        '# Only if all went well\ncurl -fsS \\\n  https://watch.example/ok',
        [1],
        'backup.sh, at the end',
      ),
    ],
    twists: [
      {
        name: 'The disk fills up halfway',
        ask: 'One night, the backup server runs out of space in the middle of a copy.',
        weak: 'We’d see an error in the log.',
        strong:
          '`gzip` fails, `set -e` stops the script, and only a .part file is left. Yesterday’s copy is untouched, and no message goes out, so the watcher calls. I’d also delete old copies *after* a new one is complete, and never before.',
        at: [1, 2],
        look: folders('/backup/\n  2026-12-22.gz\n  2026-12-23.gz\n  2026-12-24.gz.part * only half'),
      },
      {
        name: 'Two at the same time',
        ask: 'The copy gets slower, and one night it’s still running when the next one starts.',
        weak: 'We start it a bit earlier.',
        strong:
          'Two of them would write over each other. `flock` holds a lock: the second one sees that it’s taken and leaves with an error. And a backup that takes 24 hours is a message of its own.',
        at: [0, 1],
        look: term(
          'ann@web-1: ~',
          '$ crontab -l\n17 3 * * *  flock -n /tmp/backup.lock /home/ann/backup.sh',
          [1],
        ),
      },
      {
        name: 'Works by hand, fails at night',
        ask: 'You start it yourself, and all is well. At 3:17, it says “command not found”.',
        weak: 'Then cron must be broken.',
        strong:
          'cron starts with a nearly empty PATH and doesn’t read .bashrc, so it can’t find save_orders. I’d write the full path into the script, and test it with `env -i`, which takes all my variables away.',
        at: [0, 1],
        look: term(
          'ann@web-1: ~',
          '$ env -i /home/ann/backup.sh\n! /home/ann/backup.sh: line 5: save_orders: command not found\n$ type save_orders\nsave_orders is /opt/shop/bin/save_orders',
          [1],
        ),
      },
    ],
    more: [
      [
        'Why 3:17, and not three o’clock?',
        'Because everybody picks the full hour. Dozens of jobs start at 3:00 and fight for the same disk. An odd minute costs nothing.',
      ],
      [
        'Why not a finished program for backups?',
        'For a real company, I’d take one. They pack better, encrypt, and only store what’s new. The questions stay the same, though: where is it, who notices, and who has opened it?',
      ],
      [
        'Is a copy of the database file good enough?',
        'Not while the database is writing. The copy could hold half of an order. The database has its own command that saves one clean moment, and that’s what save_orders calls.',
      ],
    ],
    sheet: cheat(
      'A backup on one card',
      'Where: On another machine|Whole: Write it as .part, then rename it|Strict: set -euo pipefail, and quotes|Proof: Unpack one every week|Silence: Raise the alarm if no message arrives',
    ),
    model: sim(
      'schedule',
      { line: '0 * * * *', lines: ['0 3 * * *', '*/15 9-17 * * 1-5', '30 8 * * 1', '0 0 1 * *'] },
      'Run the backup once every night, between midnight and six, on all seven days.',
      'runs=7 night=7 days=7',
    ),
  },
]
export const cases = nice(all)
