import { hands, sim, type Page } from '../../read/model.ts'
import { shell } from '../../run/model.ts'

export default {
  1201: [
    hands(
      'Connect the two doors',
      `This little program prints three results and two complaints. Lead each door somewhere, then read the command that does it. It can also run more than once.`,
      sim(
        'plumbing',
        {},
        'Run it twice, collect the results of both runs in a file, and keep the errors on the screen.',
        'file=6 fileErrors=0 screenErrors=4 runs=2',
      ),
    ),
    hands(
      'A file, written by a command',
      `With \`<<END\`, everything up to the line that says END goes into door 0. It's the usual way to write a small file from inside a script.

Quotes around END mean "leave the text exactly as it is", so a dollar sign stays a dollar sign.`,
      shell(
        `shop=Tulip

# Everything up to END becomes the file.
cat > welcome.txt <<'END'
Welcome to $shop!
We open at 9.
END

cat welcome.txt`,
        'The name of the shop should be filled in. Remove the quotes around the first `END`.',
        "<<'END' ~> <<END",
        'Welcome to Tulip!',
      ),
    ),
  ],
  1202: [
    hands(
      'Who won the vote?',
      `Twelve votes, and a pipe that counts them wrong. Every command shows what comes out of it, so you can see where it goes astray. Add commands, move them, or type your own.`,
      sim(
        'stations',
        {
          file: 'votes.txt',
          start: ['cat votes.txt', 'uniq -c'],
          pool: ['sort', 'sort -rn', 'head -2', 'wc -l', 'grep tea'],
          want: '6 tea/3 coffee/2 juice/1 cocoa',
        },
        'Make a ranking: each drink once, with its votes, and the winner on top.',
        'right=1 errors=0',
      ),
    ),
    hands(
      'Where do the guests come from?',
      `A list of guests has a name, a city and an age in each line. \`cut\` keeps the city, and the rest you know already.

Put your own question in front: with \`-f3\`, it counts ages.`,
      shell(
        `# Column 2 is the city.
cut -d, -f2 guests.csv | sort | uniq -c   # try | sort -rn | head -1`,
        'Only show the city with the most guests: add `| sort -rn | head -1`.',
        'uniq -c   # try | sort -rn | head -1 ~> uniq -c | sort -rn | head -1',
        '/(?<![^])\\s*3 Rome(?![^])/',
        'guests.csv=Ben,Rome,31\\nCleo,Oslo,24\\nAnn,Rome,45\\nDan,Lima,19\\nEve,Oslo,52\\nFinn,Rome,28',
      ),
    ),
  ],
  1203: [
    hands(
      'Build a question from parts',
      `Pick columns, set a limit, add things up. The line of \`awk\` below grows with every click, and the table shows which cells it looks at.`,
      sim(
        'columns',
        { cols: [1, 2] },
        'How much money has really come in? Add up only the prices that are paid.',
        'sum=174',
      ),
    ),
    hands(
      'How long does an answer take?',
      `Each line has a page, a status and the time in milliseconds. This program adds up column 3 for some of the lines and divides by how many there were.

An average over everything would have told you nothing. The two groups have hardly anything in common.`,
      shell(
        `# Only pages that worked have status 200.
awk '$2 == 200 { sum += $3; count++ }
     END { print sum / count " ms on average" }' visits.txt`,
        'Now look at the pages that failed, with status `500` instead of `200`.',
        '$2 == 200 ~> $2 == 500',
        '3000 ms on average',
        'visits.txt=/shoes 200 80\\n/cart 200 60\\n/checkout 500 2900\\n/hats 200 70\\n/checkout 500 3100\\n/ 200 50',
      ),
    ),
  ],
  1204: [
    hands(
      'Three pythons, one name',
      `This machine has the same program three times, in three versions. The shell takes the first one it meets, and never looks further. Change the order, and see who answers.`,
      sim(
        'lookup',
        {
          path: ['/usr/bin', '/usr/local/bin', '~/bin'],
          name: 'python',
          names: ['python', 'ls', 'backup', 'deploy'],
        },
        'Make `python` start version 3.12, without taking a folder out of the list.',
        'version=3.12 folders=3',
      ),
    ),
    hands(
      'Give your own tools a home',
      `Two small programs of yours lie in \`~/bin\`, and the shell can't find them. Add that folder to \`PATH\`, and write the same line into \`.bashrc\`, so that it still works tomorrow.`,
      sim(
        'terminal',
        {
          world: 'tools',
          lines: ['hello', 'ls -l bin', 'echo $PATH', 'PATH="$PATH:$HOME/bin"', 'cat .bashrc'],
          check: 'which hello && grep -q PATH ~/.bashrc',
        },
        'Make `hello` work, and add the line that does it to the end of `.bashrc`.',
        'done=1',
      ),
    ),
  ],
  1205: [
    hands(
      'Four programs and a tired machine',
      `The processor is at 100%. Two of these programs have to survive: the shop, and a letter that nobody has saved yet. Send signals, and see who listens.

One of them has stopped listening altogether. That's what the hard way is for.`,
      sim(
        'tasks',
        { on: 733 },
        'Get below 30%, with no work lost and the shop still running.',
        'load<=30 lost=0 port=0',
      ),
    ),
    hands(
      'The port is taken',
      `You want to start the new shop, and it says: "Port 8080 is already in use." Somebody else is sitting there. It's probably last week's version, which nobody stopped.`,
      sim(
        'terminal',
        {
          world: 'port',
          side: 'tasks',
          lines: ['curl localhost:8080', 'ss -ltnp', 'ps aux', 'kill 733'],
          check: '! ss -ltnp | grep -q 8080 && pgrep -f mail && pgrep -f convert',
        },
        'Find out who holds port 8080, and stop that program. Leave the others alone.',
        'done=1',
      ),
    ),
  ],
  1206: [
    hands(
      'Never deploy when a test fails',
      `Three commands in a row, and the second one fails. With semicolons, nobody cares, and the broken version goes live. Tap a command to let it fail or work, and change what's between them.`,
      sim(
        'chain',
        { steps: ['build', 'test', 'deploy'], joins: [';', ';'], ok: [true, false, true] },
        'Let the tests run and fail. The deploy must not start after that.',
        'ok2=0 r2=1 r3=0',
      ),
    ),
    hands(
      'The script that congratulates itself',
      `Look at the last line of the output. The copy failed, and the script still celebrates. By default, a script goes on after an error, as if you had put a semicolon behind every line.`,
      shell(
        `# Try to put set -e into the next line.

echo "Copying version 42"
cp new/shop.js live/shop.js

echo "Version 42 is live!"`,
        'Add a line with `set -e` at the top. Now the script stops where it should.',
        '# Try to put set -e into the next line.\n ~> set -e  # stop at the first error\n',
        '/^(?![^]*is live!$)[^]*cannot stat/',
        'live/shop.js=version 41',
      ),
    ),
  ],
  1207: [
    hands(
      'Make it safe before it meets a bad day',
      `Three lines that empty a folder. They work, as long as all is well. Look at the other three situations, and at what gets lost in each of them. Two of the switches together prevent all of it.`,
      sim(
        'dry',
        {},
        'No photo and no thesis may get lost in any of the four situations, and it still has to clean up.',
        'harm=0 works=1 space=1',
      ),
    ),
    hands(
      'When should it run?',
      `Write five fields, and see the week they describe. Each square is an hour, and the shaded ones are at night. \`1-5\` is a range, \`*/15\` means every fifteenth, and a comma makes a list.`,
      sim(
        'schedule',
        { line: '30 * * * *', lines: ['0 3 * * *', '*/15 9-17 * * 1-5', '0 8,20 * * *', '0 0 1 * *'] },
        'Send the daily report at 18:30 on every working day, and never on a weekend.',
        'runs=5 days=5 weekend=0 night=0 work=0',
      ),
    ),
  ],
  1208: [
    hands(
      'The pages that nobody finds',
      `Nine visits ended with a 404. Is that a second problem, or the same one? Build a pipe that shows which page these people wanted.

An old advertisement, probably. It's worth a note, but it isn't what's stopping the payments.`,
      sim(
        'stations',
        {
          file: 'access.log',
          start: ['cat access.log'],
          pool: ["grep ' 404 '", "grep ' 500 '", "cut -d' ' -f3", "cut -d' ' -f2", 'sort', 'uniq -c'],
          want: '9 /old-sale',
        },
        'Show the page behind the 404s, in one line, with the number of visits in front.',
        'right=1 errors=0',
      ),
    ),
    hands(
      'Find the cause, and repair it',
      `It's 8:59, and everything you need is on this machine: two logs, a list of releases, the settings, and yesterday's copy of them. What happened just before 8:54?

The shop reads its settings when it starts, so restart it at the end. Then \`curl\` tells you whether people can pay again.`,
      sim(
        'terminal',
        {
          world: 'shop',
          lines: [
            'ls -R',
            'grep ERROR logs/app.log | head -3',
            'cat logs/deploy.log',
            'cat shop.conf',
            'diff backup/shop.conf shop.conf',
            'sudo systemctl restart shop',
            'curl localhost:8080/checkout',
          ],
          check: 'grep -q "^port=8080" ~/shop.conf && curl -s localhost:8080/checkout | grep -q Paid',
        },
        'Put the lost setting back into `shop.conf`, and restart the shop, so that people can pay.',
        'done=1',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
