import { hands, sim, type Page } from '../../read/model.ts'
import { shell } from '../../run/model.ts'

export default {
  1193: [
    hands(
      'Look around, and leave something behind',
      `This terminal is real enough to break things, and nothing in it can hurt your computer. Type anything you like. The folders on the side show what your commands do.

One file here only shows up if you ask for everything. It's friendly.`,
      sim(
        'terminal',
        {
          world: 'home',
          lines: ['ls', 'ls -a', 'cat notes.txt', 'mkdir trip', 'help'],
          check: '[ -d trip ]',
        },
        'Look around with `ls`, read a file with `cat`, and make a folder called `trip`.',
        'done=1 commands>=3',
      ),
    ),
    hands(
      'Turn the switches',
      `The program stays the same, and so do the files. Only the letters behind the dash change. Watch what each of them adds, and how they work together.

Nobody learns these by heart. You remember the two or three that you keep using.`,
      sim(
        'options',
        { command: 'ls', on: ['-l'] },
        'Show everything, hidden names too, with the largest file on top and sizes you can read.',
        'l=1 a=1 h=1 S=1 r=0 t=0',
      ),
    ),
  ],
  1194: [
    hands(
      'Walk to the flag',
      `Every piece of a path is one step, and \`..\` is the step up. Start in \`paris\`, and see where each piece takes you.

If a piece doesn't fit, the walk ends there. That's what "No such file or directory" is telling you.`,
      sim(
        'walker',
        { from: '/home/ann/photos/paris', to: '/home/ben/shared' },
        'Get to the flag with a relative path, so without starting at `/` or `~`.',
        'there=1 absolute=0',
      ),
    ),
    hands(
      'Two places in one command',
      `\`cp\` takes two paths, and neither of them has to be where you are. You can fetch a file from one end of the tree and drop it at the other, without taking a single step.`,
      sim(
        'terminal',
        {
          world: 'home',
          lines: ['pwd', 'ls /var/log', 'tail /var/log/system.log', 'cd photos', 'cd ..'],
          check: '[ -f ~/photos/system.log ]',
        },
        'Put a copy of `/var/log/system.log` into your folder `photos`.',
        'done=1',
      ),
    ),
  ],
  1195: [
    hands(
      'A downloads folder after a busy month',
      `Three pictures, two bills and two broken downloads lie in one heap. With \`*.jpg\` you get hold of all pictures at once, and \`*.tmp\` stands for the leftovers.

Watch the side while you work. New things are marked, and deleted ones are crossed out.`,
      sim(
        'terminal',
        {
          world: 'mess',
          root: '/home/ann/downloads',
          first: 'cd downloads',
          lines: ['cd downloads', 'ls -l', 'mkdir photos bills', 'mv *.jpg photos', 'ls *.tmp'],
          check:
            'cd ~/downloads && [ -f photos/IMG_3.jpg ] && [ -f bills/bill-may.pdf ] && [ -f bills/bill-june.pdf ] && [ ! -e IMG_1.jpg ] && [ ! -e old.tmp ] && [ ! -e setup.tmp ]',
        },
        'Sort the pictures into `photos` and the bills into `bills`, and delete both `.tmp` files.',
        'done=1',
      ),
    ),
    hands(
      'What a name is worth',
      `On the left are names, on the right is what's on the disk. Copy, rename and link the song, then delete one name after the other. When does the music disappear?`,
      sim(
        'names',
        { hint: 'Try ln and cp, and compare.' },
        'Give the music three names without copying anything, so that none of them leads nowhere.',
        'names=3 contents=1 copied=0 broken=0',
      ),
    ),
  ],
  1196: [
    hands(
      'Watch a log while it grows',
      `This log gets new lines all the time, and now and then one of them is an error. The bar on the left is the whole file, and the green part is what you printed. Which of the four ways shows an error the moment it happens?`,
      sim(
        'growing',
        { how: 'cat' },
        'Pick a way to look, let the log grow, and catch one error as it arrives.',
        'live>=1',
      ),
    ),
    hands(
      'Cut out the middle',
      `There's no tool for "lines 41 to 43", and you don't need one. Take the first 43 lines, and keep the last three of those.

Error messages often name a line. This is how you look at it, with a few lines around it.`,
      shell(
        `# seq writes the numbers, one on each line.
seq 1 100 > numbers.txt

# Lines 41 to 43
head -43 numbers.txt | tail -3`,
        'Show lines 71 to 75 instead. Both numbers have to change.',
        'head -43 numbers.txt | tail -3 ~> head -75 numbers.txt | tail -5',
        '71\n72\n73\n74\n75',
      ),
    ),
  ],
  1197: [
    hands(
      'Three errors and a false friend',
      `The lines with a star report an error. One other line has the word in it, too, but means the opposite. Colored lines are the ones that \`grep\` would print.`,
      sim(
        'lens',
        { text: 'log', pattern: 'error', want: '^\\S+ ERROR' },
        'Find the three lines with a star, and no others.',
        'right=3 wrong=0',
      ),
    ),
    hands(
      'The tax is going to change',
      `You've just joined this project. The tax will change on January 1, and somebody asks: "Where do we have it written down?" It's in more places than one, as usual.

Searching the whole folder takes a second. Opening every file would take the afternoon.`,
      sim(
        'terminal',
        {
          world: 'project',
          root: '/home/ann/shop',
          lines: [
            'ls shop',
            'grep -r TAX shop',
            'grep -rn TODO shop',
            'find shop -name "*.js"',
            'find shop -size +100M',
          ],
          check:
            'grep -q cart.js ~/list.txt && grep -q price.js ~/list.txt && grep -q docs/tax.txt ~/list.txt && ! grep -q server.js ~/list.txt',
        },
        'Find every file in `shop` that contains `0.19`, and write the names into `list.txt`.',
        'done=1',
      ),
    ),
  ],
  1198: [
    hands(
      'Catch the three reports',
      `Write one pattern that catches the files with a star and leaves the others alone. \`*\` stands for anything, \`?\` for one letter, and \`[0-9]\` for one digit.

The line at the bottom is what \`ls\` really gets to see.`,
      sim(
        'globs',
        {
          files: 'mixed',
          pattern: 'report*',
          lines: ['report*', '*.pdf', 'report-*.pdf', 'report-?.pdf'],
        },
        'Catch the three files with a star, and nothing else.',
        'right=3 wrong=0',
      ),
    ),
    hands(
      'What rm gets to see',
      `Four files are in this folder, and one of them has a space in its name. Change the line, and watch what the program is handed. Colors mark where one piece ends and the next begins.`,
      sim(
        'splitter',
        {
          line: 'rm my notes.txt',
          lines: ['rm my notes.txt', 'rm my*.txt', 'cat $name', 'cat "$name"'],
        },
        'Delete the file called `my notes.txt`, and none of the others.',
        'args=1 files=3 errors=0',
      ),
    ),
  ],
  1199: [
    hands(
      'Set nine switches',
      `A sentence says who may do what with this script. Turn the switches until it's true. Red lines are still wrong, and the command below writes itself.

After a few of these, you'll read 750 like a word.`,
      sim(
        'switches',
        { scene: 'script', mode: '644' },
        'Set exactly the rights that the sentence asks for.',
        'wrong=0',
      ),
    ),
    hands(
      'The logo is missing, and a password isn’t',
      `The web server runs as the user \`www-data\`, who's a stranger to these files. It can't show the logo. At the same time, it could hand out a password to anybody who asks. Both are a matter of modes.`,
      sim(
        'terminal',
        {
          world: 'site',
          root: '/var/www/shop',
          first: 'cd /var/www/shop',
          lines: [
            'cd /var/www/shop',
            'ls -l . images config',
            'sudo -u www-data cat images/logo.svg',
            'sudo -u www-data cat config/secret.env',
            'chmod 755 images',
          ],
          check:
            'cd /var/www/shop && sudo -u www-data cat images/logo.svg && ! sudo -u www-data cat config/secret.env && cat config/secret.env',
        },
        'Let `www-data` read the logo, but not `config/secret.env`. You still need to read it yourself.',
        'done=1',
      ),
    ),
  ],
  1200: [
    hands(
      'Make room without breaking the shop',
      `Every rectangle is a file, drawn to scale. Look at what it is before you touch it. One file is being written to right now, and one of them the shop can't live without.`,
      sim(
        'space',
        {},
        'Get the disk to 50% or less. Keep every order, and leave no deleted file open.',
        'used<=50 lost=0 held=0',
      ),
    ),
    hands(
      'The same job, in a real terminal',
      `Now without the drawing. The bar on the side shows what \`df\` would say, and striped space belongs to a file that's deleted but still open.

If you get stuck there, \`lsof +L1\` tells you who's holding on to it.`,
      sim(
        'terminal',
        {
          world: 'disk',
          side: 'disk',
          root: '/var',
          lines: [
            'df -h',
            'du -ah /var | sort -rh | head -5',
            'ls -lh /var/log/shop',
            'cat notes.txt',
            'lsof +L1',
          ],
          check: '[ -s /var/lib/orders.db ]',
        },
        'Bring the disk down to 60% or less, with `orders.db` untouched.',
        'used<=60 done=1',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
