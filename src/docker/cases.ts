import { money, n0, nice, per, type Case } from '../interview/model.ts'
import { cheat, code, columns, mock, note, sim, term, wire } from '../read/model.ts'

const time = (s: number) =>
  s < 90
    ? n0(Math.max(1, s)) + ' s'
    : s < 5400
      ? n0(s / 60) + ' min'
      : s < 172800
        ? n0(s / 3600) + ' h'
        : n0(s / 86400) + ' days'
const size = (mb: number) =>
  mb < 1000 ? n0(mb) + ' MB' : (mb / 1000).toFixed(mb < 1e4 ? 1 : 0).replace('.0', '') + ' GB'

// Six interviews of 45 minutes, two for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'Coffee, forty times a day',
    brief:
      'We make a game with trading cards. Whenever somebody changes a line, the build takes 14 minutes, and the image is 2.3 GB. My people have started to collect changes, because nobody likes to wait. Can you make it faster, without us having to change the program?',
    aim: 'Do you look first, and do you know what a layer is good for?',
    asks: [
      [
        'What changes in a typical commit?',
        'Our own code, a few kilobytes. New libraries come perhaps twice a month.',
        'So most of the 14 minutes go into things that haven’t changed. They should come from the cache.',
      ],
      [
        'Where do the 14 minutes go?',
        'Nobody has looked. It just scrolls by.',
        'I’d look before I touch anything. Docker prints how long each step took. My guess is that all libraries are downloaded every single time.',
      ],
      [
        'What’s in those 2.3 GB?',
        'The program is about 40 MB, and the pictures of the cards are 300 MB. As for the rest, no idea.',
        'Probably compilers, test data and the whole history of the project. `docker history` shows it layer by layer.',
      ],
      [
        'Where are the images built?',
        'With a rented build service. We get a fresh machine each time.',
        'A fresh machine has an empty cache, so a better order alone won’t help. The cache has to live somewhere that lasts, such as the registry.',
      ],
    ],
    dials: [
      { name: 'Builds a day', min: 5, max: 200, step: 5, start: 40 },
      { name: 'Minutes per build', min: 1, max: 40, step: 1, start: 14 },
      { name: 'Size of the image in MB', min: 100, max: 6000, step: 100, start: 2300 },
      { name: 'Servers that fetch it', min: 1, max: 100, step: 1, start: 20 },
    ],
    math: ([builds, mins, mb, servers]) => [
      ['Waiting per day', time(builds * mins * 60)],
      ['Per year with 220 days', n0((builds * mins * 220) / 60) + ' h'],
      ['One server, at 200 Mbit/s', time((mb * 8) / 200)],
      ['Sent for each release', size(mb * servers)],
    ],
    say: ([builds, mins, mb, servers]) =>
      mins <= 3
        ? `${mins === 1 ? 'A minute is' : `${mins} minutes are`} fine. Nobody goes for coffee. Then I’d look at the ${size(mb)} next, because ${servers === 1 ? 'the server has' : `${servers} servers have`} to fetch them with every release.`
        : `${builds} builds of ${mins} minutes are ${time(builds * mins * 60)} of waiting, every day. That’s why people collect changes, and big changes break more. I’d aim for two minutes on a normal commit.`,
    plan: wire(
      'Developer:0:0|Build:1:0|Registry:2:0|Servers:3:0|Cache:1:1|Card pictures:3:1',
      '0>1 A commit|1>2 An image|2>3 Only new layers|4>1 Finished layers|5>3 300 MB, once',
      [1],
    ),
    steps: [
      [
        'Look, and then put it in order',
        'I read one build from top to bottom. The project is copied first, and then the libraries are installed. So every changed letter makes the libraries new. I swap the two: first the list of libraries, then `npm ci`, then the code. That’s two lines, and nobody has to change the program.',
        4,
        3,
      ],
      [
        'A cache that outlives the machine',
        'The build machine is new each time and has forgotten everything. So the build stores its finished layers in the registry and fetches them again at the start. Now only what comes after the first change has to be done. A normal commit takes about a minute.',
        5,
        4,
      ],
      [
        'Only what’s needed travels',
        'Building happens in one stage, and the finished program moves to a second, small one. Compilers and tests stay behind. The pictures go into a storage of their own, because they change four times a year. What’s left is about 250 MB, and for a normal commit, only a few of them are new.',
        6,
        5,
      ],
    ],
    looks: [
      term(
        'build, before',
        'COPY . .              4 s\nRUN npm install     612 s\nRUN npm run build   148 s\nexporting layers     76 s',
        [1],
      ),
      code(
        'docker buildx build . \\\n  --tag cards/shop:9d3f2aa \\\n  --cache-from type=registry,ref=cards/cache \\\n  --cache-to type=registry,ref=cards/cache,mode=max',
        [2, 3],
      ),
      columns('Before:2300|Two stages:550|No pictures:250', ' MB'),
    ],
    twists: [
      {
        name: 'Quick, but stale',
        ask: 'Builds take 50 seconds now. But a hole in the base system is still in our image, although it was fixed a week ago.',
        weak: 'Then we’ll have to switch the cache off again.',
        strong:
          'A cache also keeps what ought to be new. Once a night, I’d build with `--pull --no-cache`, and the next day starts from there. And a small tool should tell us when the base image has a new version, so that somebody decides on it.',
        at: [1, 4],
        look: term(
          'every night',
          '$ docker build --pull --no-cache .\nbase image         new since Tuesday\nknown holes        0   (was 3)\ncache              replaced',
          [2],
        ),
      },
      {
        name: 'The key one layer down',
        ask: 'Somebody has found our key for the payment service in the image. The very next line deletes it, though.',
        weak: 'If it’s deleted, there’s no problem.',
        strong:
          'It’s still in the layer before. Whoever has the image has the key. So the key gets changed today, before anything else. From now on, I’d hand it in with `RUN --mount=type=secret`. Then it’s only there during that one step and in none of the layers.',
        at: [1, 2],
        look: code(
          'COPY pay.key .\nRUN npm run build && rm pay.key\n\n# better: it never gets into a layer\nRUN --mount=type=secret,id=pay \\\n  npm run build',
          [0, 4],
        ),
      },
      {
        name: 'New laptops',
        ask: 'Half of the team has new laptops with ARM chips. An image from one of them doesn’t start on the servers.',
        weak: 'Everybody has to go back to the old laptops.',
        strong:
          'An image is made for one kind of processor. The build service should build it for the servers, or for both kinds with `--platform linux/amd64,linux/arm64`. And no image that goes live should come from a laptop, whatever is inside.',
        at: [0, 3],
        look: term(
          'server 7',
          '$ docker run cards/shop:from-ida\nexec /usr/local/bin/node: exec format error',
          [1],
        ),
      },
    ],
    more: [
      [
        'Would a tiny base image have solved all of it?',
        'It would save 100 or 200 MB, out of 2,300. Most of it is compilers and pictures. I’d do it last, and only after a test, because some libraries behave differently on Alpine.',
      ],
      [
        'How do you know that you’re done?',
        'When people stop collecting their changes. In numbers: a normal commit in under two minutes, and a server that’s ready within ten seconds. After that, I’d stop. The next minute would cost a week.',
      ],
      [
        'And if you only had one afternoon?',
        'Then I’d swap the two lines and turn on the cache in the registry. That’s an hour of work and brings most of it. The rest of the afternoon, I’d write down where the time goes now.',
      ],
    ],
    sheet: cheat(
      'A slow build',
      'First: Read one build, with times|Order: Rare things on top, code at the bottom|Cache: Somewhere that outlives the machine|Two stages: Building here, shipping there|Large files: Not in the image|Secrets: Never in a layer|Nightly: Once from scratch',
    ),
    model: sim(
      'xray',
      {},
      'The shop allows 230 MB at most. And the password has no business in there.',
      'mb<=230 secret=0',
    ),
  },
  {
    title: 'A till in forty toy shops',
    brief:
      'We have forty small toy shops. In each one, a little computer under the counter runs the scanner and the till. Updates come on a USB stick, once a year. The internet is bad there, and nobody in the shops knows about computers. How would you run our software?',
    aim: 'Do you choose something small enough, and does it work offline?',
    asks: [
      [
        'Does a shop have to sell when the internet is down?',
        'Of course. It’s down somewhere every week.',
        'Then everything that’s needed for selling runs in the shop: the till, the prices and a small database. The cloud only collects and sends.',
      ],
      [
        'How many programs run on this computer?',
        'Three. The till, the prices and a database.',
        'Three containers on one machine. That’s what Compose is for. Forty clusters would be forty more things that can break.',
      ],
      [
        'Who can help on site?',
        'The person at the till. They can pull the plug and put it back in.',
        'Then pulling the plug has to be the cure and not the problem. Everything must start by itself, in any order.',
      ],
      [
        'What’s the worst thing an update could do?',
        'Forty shops that can’t sell on the last Saturday before Christmas.',
        'So never all of them at once, and never on a Saturday. First one shop, then a few, then the rest. And the way back has to work without the internet.',
      ],
    ],
    dials: [
      { name: 'Shops', min: 1, max: 500, step: 1, start: 40 },
      { name: 'Size of the image in MB', min: 20, max: 1000, step: 20, start: 180 },
      { name: 'Line of a shop in Mbit/s', min: 1, max: 100, step: 1, start: 8 },
      { name: 'Changed per update in MB', min: 1, max: 100, step: 1, start: 4 },
    ],
    math: ([shops, mb, line, fresh]) => {
      let waves = 0
      for (let done = 0, next = 1; done < shops; next *= 5, waves++) done += next
      return [
        ['First download per shop', time((mb * 8) / line)],
        ['Each update after that', time((Math.min(mb, fresh) * 8) / line)],
        ['Sent to all shops', size(shops * Math.min(mb, fresh))],
        ['Waves of 1, 5, 25 and so on', n0(waves)],
      ]
    },
    say: ([shops, mb, line, fresh]) =>
      fresh >= mb
        ? 'If everything changes each time, layers don’t help. Then something at the top of the Dockerfile is new with every build, and I’d look for that first.'
        : shops <= 3
          ? 'For so few shops, I’d still build it the same way. The part that makes it safe is the way back, not the number of shops.'
          : `The whole image takes ${time((mb * 8) / line)} per shop. But only ${fresh} MB change with each update, so it’s ${time((fresh * 8) / line)} from the second time on. Even a bad line manages that overnight.`,
    plan: wire(
      'Scanner:0:0|Till:1:0|Database:2:0|Updater:1:1|Registry:2:1|Head office:3:0',
      '0>1 A barcode|1>2 Price? Sold!|4>3 At night, new layers|3>1 Swaps the version|2>5 Sales, when online|5>4 Who gets what?',
      [1],
    ),
    steps: [
      [
        'One file under the counter',
        'Three containers in one Compose file: till, prices and database. The database keeps its data in a volume. Each part has `restart: unless-stopped`, so it comes back after a power cut, and the till waits until the database answers. If the internet is gone, the shop doesn’t even notice.',
        3,
        2,
      ],
      [
        'Updates by themselves, at night',
        'A small script asks the registry for a new version every night. It downloads the changed layers first and only then swaps. If the till isn’t healthy after two minutes, it goes back to the old image, which is still on the disk. No person has to be there.',
        5,
        4,
      ],
      [
        'The office decides who’s first',
        'Sales wait in the database until there’s a line to the office. The office keeps a list with the version for each shop. A new one goes to the shop next door on Monday, to five more on Wednesday, and then to the rest. In December, the list doesn’t change at all.',
        6,
        6,
      ],
    ],
    looks: [
      code(
        'services:\n  till:\n    image: toys/till:31\n    restart: unless-stopped\n    depends_on:\n      db: {condition: service_healthy}\n  db:\n    image: postgres:18-alpine\n    volumes: [sales:/var/lib/postgresql]',
        [3, 5, 8],
      ),
      term(
        'shop 17, 3:12 am',
        '$ ./update.sh\npulled   toys/till:32   4 MB\nstarted  toys/till:32\nhealthy? no, after 2 min\nback to  toys/till:31   healthy',
        [4],
      ),
      mock(
        'phone Head office',
        'h Version 32\nrow Shop 1, next door | fine\nrow Five more | since Wednesday\nrow The other 34 | wait\nmain Send it to the rest',
      ),
    ],
    twists: [
      {
        name: 'The plug',
        ask: 'There’s a power cut, right in the middle of an update. The computer is back, but the till isn’t.',
        weak: 'That’s very unlikely. We’ll send somebody.',
        strong:
          'With forty shops, unlikely things happen every month. The updater writes down the last version that worked, before it changes anything. After a start, it looks there first. And since downloading and swapping are two steps, half a download never gets to run.',
        at: [1, 3],
        look: term(
          'shop 9',
          '$ cat /var/lib/till/last-good\ntoys/till:31\n$ docker compose up -d\ntill  healthy',
          [1],
        ),
      },
      {
        name: 'Eleven shops in one week',
        ask: 'After eleven months, eleven tills stop within the same week. Nobody has changed anything.',
        weak: 'The computers are getting old, then.',
        strong:
          'When that many fail at the same time, something has filled up at the same speed. I’d bet on the disk. By default, Docker keeps logs without any limit, and old images as well. I’d limit the logs, clean up with each update, and have every shop report its free space at night.',
        at: [1, 2],
        look: code(
          'services:\n  till:\n    logging:\n      driver: local\n      options:\n        max-size: 10m\n        max-file: "3"',
          [5, 6],
        ),
      },
      {
        name: 'Up in the mountains',
        ask: 'Three shops in ski resorts have been without internet for five weeks.',
        weak: 'They’ll get the update when they’re back.',
        strong:
          'They keep selling, and the sales wait in the database. That was the point. If an update really can’t wait, I’d send the image as a file: `docker save` here, a stick in the mail, `docker load` there. It’s the same image, with the same name. Only the way is different.',
        at: [2, 5],
        look: term(
          'on a stick',
          '$ docker save toys/till:32 -o till.tar\n# three days later, 1,900 meters up\n$ docker load -i till.tar\nLoaded image: toys/till:32',
          [3],
        ),
      },
    ],
    more: [
      [
        'Everybody uses Kubernetes. Why don’t you?',
        'Its strength is moving programs to another machine. In a shop, there’s only one. It would need memory, updates and somebody who understands it, and it would bring very little here. Compose does the one thing we need.',
      ],
      [
        'What would change your mind?',
        'A second computer in each shop, so that one may fail. Or twenty programs in place of three. Then I’d look at a small Kubernetes such as k3s, which is made for places like that.',
      ],
      [
        'Can’t somebody just take the computer with them?',
        'They can. So the disk is encrypted, there are no card numbers on it, and each shop has a key of its own for the registry and the office. If a computer disappears, I lock that one key, and the other 39 carry on.',
      ],
    ],
    sheet: cheat(
      'Many small places',
      'Offline: The normal case, not the exception|Size: One machine, three programs, Compose|Restart: By itself, in any order|Update: First download, then swap|Way back: The old image stays on the disk|Waves: One, five, the rest|Disk: Limit logs, remove old images',
    ),
    model: sim(
      'glass',
      {},
      'The till gets a new version. Three sales have to survive that, and not a single one may be lost.',
      'old>=3 lost=0',
    ),
  },
  {
    title: 'Thirty tickets a minute',
    brief:
      'We sell train tickets, day and night. Twelve times a month, we release something, always at three in the morning, with a sign on the page: “Back in a minute.” Now customer numbers have to get longer, in a table with 60 million rows. How do we do that without the sign?',
    aim: 'Can the old and the new version live side by side?',
    asks: [
      [
        'What exactly happens in that minute?',
        'We stop all four copies, change the table and start the new version.',
        'So old and new never had to get along. Without the sign, both run for a few minutes. That changes how I have to treat the table.',
      ],
      [
        'How do you know that a new copy is ready?',
        'It takes about 20 seconds. After that, it simply works.',
        'Then the cluster has to ask. Otherwise it sends people there from the very first second.',
      ],
      [
        'What happens to somebody who’s just paying?',
        'It breaks off. They call us, or they don’t.',
        'A copy has to finish what it has begun before it leaves. That takes a signal, a program that listens to it, and enough time.',
      ],
      [
        'How do you find out that a release was bad?',
        'The phones start ringing at seven.',
        'That’s four hours. I’d watch the tickets per minute. If the number falls right after a release, we go back without waiting for a call.',
      ],
    ],
    dials: [
      { name: 'Tickets a minute', min: 1, max: 600, step: 1, start: 30 },
      { name: 'Seconds with the sign', min: 5, max: 900, step: 5, start: 60 },
      { name: 'Releases a month', min: 1, max: 100, step: 1, start: 12 },
      { name: 'Copies', min: 1, max: 20, step: 1, start: 4 },
    ],
    math: ([rate, secs, many, copies]) => [
      ['Not sold per release', n0((rate * secs) / 60)],
      ['Not sold per year', n0(((rate * secs) / 60) * many * 12)],
      ['See a bad first copy', per(100 / (copies + 1))],
      ['One after the other, at 30 s', time(copies * 30)],
    ],
    say: ([rate, secs, many, copies]) =>
      copies === 1
        ? 'With a single copy, the new one has to start next to the old one, or there’s a gap. And if the machine fails, there’s nothing left. I’d want two before we talk about anything else.'
        : `${n0(((rate * secs) / 60) * many * 12)} tickets a year get stuck at the sign. Not all of them are lost, but some people take the car. ${many > 30 ? 'With this many releases, it has to work during the day anyway.' : 'Without the sign, we could also release at ten in the morning, when everybody’s there to help.'}`,
    plan: wire(
      'Travelers:0:0|Front door:1:0|Version 8:2:0|Version 9:2:1|Customers:3:0|Filler:3:1|Numbers:1:1',
      '0>1 Tickets|1>2 Most of them|1>3 Once it’s ready|2>4 Short number|3>4 Writes both|5>4 Fills the rest|3>6 Tickets a minute|6>1 Stop, go back',
      [1],
    ),
    steps: [
      [
        'One in, one out',
        'The cluster starts one copy of version 9, asks it until it’s ready, and only then lets one of version 8 go. Nobody is there too few, so I set `maxUnavailable: 0`. A leaving copy gets no new visitors, finishes the purchases it has, and then stops.',
        4,
        3,
      ],
      [
        'The table changes in three releases',
        'First, there’s a new, empty column next to the old one. That takes a moment. Version 9 writes both and reads the old one. A filler copies the 60 million old numbers, in bites of a few thousand. Once all are there, version 10 reads the new column. A week later, version 11 removes the old one.',
        6,
        6,
      ],
      [
        'Somebody watches the only number that counts',
        'After the first new copy, the change pauses for ten minutes. If fewer tickets are sold per minute than usual, or if there are more errors, it goes back by itself. Only then do the other copies follow. We could do that at ten in the morning, with everybody awake.',
        7,
        8,
      ],
    ],
    looks: [
      code(
        'strategy:\n  rollingUpdate: {maxSurge: 1, maxUnavailable: 0}\ntemplate:\n  spec:\n    terminationGracePeriodSeconds: 300\n    containers:\n      - name: tickets\n        readinessProbe:\n          httpGet: {path: /ready, port: 3000}',
        [1, 4, 7],
      ),
      code(
        '-- release 9: add, takes a moment\nALTER TABLE customers\n  ADD COLUMN number_long bigint;\n-- in between: fill, 5,000 rows at a time\n-- release 10: read the new column\n-- release 11: remove the old one',
        [2],
      ),
      columns(
        'Before:31|Start:30|5 min:29|10 min:12|15 min:30',
        '',
        'Tickets a minute. After ten minutes, it went back by itself.',
      ),
    ],
    twists: [
      {
        name: 'The slowest buyer',
        ask: 'Somebody takes four minutes to pay. Their copy is switched off after 30 seconds.',
        weak: 'Four minutes are too long. That’s their problem.',
        strong:
          'Thirty seconds is only the default. I’d give each copy five minutes to finish. During that time, it’s off the list and gets nobody new. It’s even better if a purchase isn’t kept in the copy at all but in the database. Then any other one can carry on.',
        at: [2],
        look: term(
          'version 8, copy 3',
          '10:04:10  told to stop, off the list\n10:04:10  2 purchases open\n10:06:02  1 purchase open\n10:08:01  all done, goodbye',
          [3],
        ),
      },
      {
        name: 'Six minutes of silence',
        ask: 'You add the column, and for six minutes, nobody can buy anything.',
        weak: 'Large tables simply take long.',
        strong:
          'Adding an empty column is quick, but it needs a lock for a moment. If a long report is reading the table, it waits, and everybody else waits behind it. I’d set `lock_timeout` to two seconds, so it gives up and tries again later. And the long report doesn’t run at that time.',
        at: [4, 5],
        look: term(
          'the second try',
          "SET lock_timeout = '2s';\nALTER TABLE customers ADD COLUMN …\nERROR: canceling statement due to lock timeout\n-- 30 seconds later\nALTER TABLE",
          [2],
        ),
      },
      {
        name: 'Back, but to what?',
        ask: 'Version 9 has been live for an hour, and it has a mistake. You go back. Now version 8 finds numbers that are too long for it.',
        weak: 'Then we can’t go back anymore.',
        strong:
          'That’s why version 9 can read long numbers but doesn’t hand out any yet. They’re turned on a week later, with a switch and not with a release. Until then, the way back is open. Whatever can’t be undone gets a day of its own.',
        at: [2, 3],
        look: note(
          'What may happen when',
          'Release 9: understands both|A week later: long ones|Until then: back at any time',
        ),
      },
    ],
    more: [
      [
        'Wouldn’t two complete systems be simpler, and you switch over?',
        'It’s a good way for the program, and going back takes a second. But both systems share the table, so the three releases stay. And for a while, you pay for everything twice. I’d do it for a really big change.',
      ],
      [
        'Why not keep releasing at three in the morning?',
        'Because tired people make mistakes, and nobody is there to help. If a release is boring enough, it can happen at ten in the morning. Until then, it isn’t good enough.',
      ],
      [
        'How long does all of this take?',
        'About three weeks from the first column to the last, and most of that is waiting. The work itself is a few days. The sign on the page would be quicker. But we’ll need this way again next month.',
      ],
    ],
    sheet: cheat(
      'Changing it while it runs',
      'One at a time: A new one, ready, then an old one goes|Ask: A readiness probe, before the first visitor|Finish: Time for whoever is still paying|Table: Add, fill, use, remove|Lock: Give up after two seconds|Watch: The number the business lives on|Way back: Open, until you close it on purpose',
    ),
    model: sim(
      'filmstrip',
      {},
      'Finance allows two copies at most. Get through all three evenings without losing anybody.',
      'nights>=3 copies<=2',
    ),
  },
  {
    title: 'Twelve teams in one house',
    brief:
      'We’re a publisher with twelve teams. Each of them has its own servers, and most of those are bored. We want one cluster for everybody. The teams are afraid of each other, and the finance people are afraid of the bill. How would you set it up?',
    aim: 'Do you separate people well enough, without building twelve of everything?',
    asks: [
      [
        'Do the teams trust each other?',
        'They’re colleagues. But the payroll team doesn’t want anybody near its data.',
        'For eleven of them, rooms in one cluster are enough. Payroll gets machines of its own, or a small separate cluster. The walls between rooms are thin.',
      ],
      [
        'Who’s going to look after it?',
        'Two people, next to their other work.',
        'Then we rent the cluster, and the teams have to be able to help themselves. With two people, everything that needs a ticket turns into a line.',
      ],
      [
        'How many programs are there, and how busy are they?',
        'About 180. Most of them have a handful of users.',
        'It gets expensive if small programs ask for a lot. I’d start with numbers from real use, not with wishes.',
      ],
      [
        'What would be the worst that could happen?',
        'The games team takes down the front page on election night.',
        'So the front page gets a higher priority and machines of its own for that night. And nobody else can use up its share.',
      ],
    ],
    dials: [
      { name: 'Teams', min: 1, max: 60, step: 1, start: 12 },
      { name: 'Programs per team', min: 1, max: 60, step: 1, start: 15 },
      { name: 'Each asks for this many CPUs', min: 0.1, max: 4, step: 0.1, start: 0.5 },
      { name: 'Really used, in percent', min: 1, max: 100, step: 1, start: 12 },
    ],
    math: ([teams, each, cpu, used]) => {
      const asked = teams * each * cpu,
        real = (asked * used) / 100
      return [
        ['Asked for', n0(asked) + ' CPUs'],
        ['Used', (real < 10 ? real.toFixed(1) : n0(real)) + ' CPUs'],
        ['Machines with 16 CPUs', n0(Math.ceil(asked / 15 - 1e-9))],
        ['Asking for twice the use', n0(Math.ceil(Math.min(asked, real * 2) / 15 - 1e-9))],
      ]
    },
    say: ([teams, each, cpu, used]) => {
      const asked = teams * each * cpu,
        now = Math.ceil(asked / 15 - 1e-9),
        then = Math.ceil(Math.min(asked, (asked * used) / 50) / 15 - 1e-9)
      return used >= 50
        ? `At ${used} percent, the numbers are honest. Then the ${n0(now)} machines are needed, and I’d rather watch out for some air on busy days.`
        : now === then
          ? 'It’s so little that better numbers don’t save a machine. I’d take two anyway, so that one may fail.'
          : `The machines are booked, not busy. If everybody asked for twice what they use, ${n0(then)} of ${n0(now)} would do. That’s the first conversation I’d have, before we buy anything.`
    },
    plan: wire(
      'Git:0:0|Robot:1:0|Eleven rooms:2:0|Rules:2:1|Payroll:3:0|Front page:1:1|Bill:3:1',
      '0>1 Files|1>2 Applies them|3>2 Rights and limits|2>4x No way in|1>5 Own machines|2>6 Who used what?',
      [2],
    ),
    steps: [
      [
        'A room for every team',
        'Each team gets a namespace and a folder in Git. A robot in the cluster applies what’s in there. So nobody needs the big key, and every change has a name and a second pair of eyes. A new team is a new folder, and that takes ten minutes.',
        3,
        2,
      ],
      [
        'The same rules in every room',
        'Each room comes with a role that’s only valid there, a cap on CPU and memory, and a network that’s closed to the others. Pods may not run as root. Payroll moves to machines nobody else may use, and there’s no way in from the other rooms.',
        5,
        4,
      ],
      [
        'Everybody sees what they use',
        'The front page gets a priority and its own machines, so it’s the last to go when it gets tight. And once a month, each team gets a list: what they asked for, what they used, and what it cost. Nobody pays yet. But most of them lower their numbers after the first one.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        'apiVersion: v1\nkind: Namespace\nmetadata:\n  name: games\n  labels:\n    pod-security.kubernetes.io/enforce: restricted',
        [3, 5],
      ),
      code(
        'kind: ResourceQuota\nmetadata: {name: cap, namespace: games}\nspec:\n  hard:\n    requests.cpu: "8"\n    requests.memory: 32Gi\n    pods: "60"',
        [4, 5, 6],
      ),
      columns(
        'Asked:8|Used:0.9|Suggested:2',
        ' CPUs',
        'The games team in March: $410 a month, and $100 would do',
      ),
    ],
    twists: [
      {
        name: 'Full, but asleep',
        ask: 'Nothing fits into the cluster anymore. But the machines are only 12 percent busy.',
        weak: 'Then we’ll buy more machines.',
        strong:
          'They’re booked, not busy. The scheduler only counts what pods ask for. I’d compare that with four weeks of real use and suggest better numbers to each team. The cap for each room makes sure that asking for more has a price. After that, half of the machines can go.',
        at: [2, 6],
        look: term(
          'one machine',
          '$ kubectl describe node north | tail\nResource  Requests      Limits\ncpu       15600m (98%)  40\n$ kubectl top node north\nnorth     1840m   12%',
          [2, 4],
        ),
      },
      {
        name: 'Every day at ten',
        ask: 'At ten, the ad team starts its reports, and everybody else’s pages get slow.',
        weak: 'The ad team has to stop that.',
        strong:
          'When a machine gets tight, each pod is only sure of what it has asked for. So first I’d check whether the pages ask for enough. Then the reports move to machines with a taint, where nobody else sits, or into the night. They won’t mind being an hour later.',
        at: [2, 3],
        look: code(
          '# on the machines for reports\nkubectl taint node r1 work=reports:NoSchedule\n\n# in the file of the reports\ntolerations:\n  - {key: work, value: reports, effect: NoSchedule}',
          [1, 5],
        ),
      },
      {
        name: 'One word too many',
        ask: 'Somebody wants to clean up and types `kubectl delete namespace games`. It works.',
        weak: 'We’ll have to tell people to be more careful.',
        strong:
          'Everything in there is gone, and most of the disks, too. The mistake isn’t the typing. It’s a role that allowed it. Rooms are only removed through Git, with a second person. The programs are back within minutes, because all files are there. The data has to come from the backup.',
        at: [1, 2],
        look: term(
          'afterward',
          '$ kubectl delete namespace games\nError from server (Forbidden): namespaces\n"games" is forbidden: User "ivo" cannot\ndelete resource "namespaces"',
          [1],
        ),
      },
    ],
    more: [
      [
        'Why not a small cluster for each team?',
        'That would be twelve times the updates, the monitoring and the empty reserve, with two people. I’d only do it where the walls have to be really thick, as with payroll.',
      ],
      [
        'What do the teams have to learn?',
        'As little as possible. They get a template with ten lines to fill in: name, image, address, how much. The rest comes from us. Whoever wants to know more is welcome, but nobody has to.',
      ],
      [
        'How would you start on Monday?',
        'With one friendly team and one program that nobody would miss for an hour. If that runs for a month, the next two follow. The front page comes last, not first.',
      ],
    ],
    sheet: cheat(
      'One cluster, many teams',
      'Room: A namespace for each team|Rights: Only in their own room, through Git|Network: Closed, then opened piece by piece|Cap: CPU, memory, number of pods|Thick walls: Own machines, or an own cluster|Numbers: From real use, not from wishes|Help: A template, not a ticket',
    ),
    model: sim(
      'punchcard',
      {},
      'This robot only reads along, for the newsletter team. It may read the log of web. It can’t ship anything or do any harm.',
      'jobs=1 harm=0',
    ),
  },
  {
    title: 'Salt before seven',
    brief:
      'We work out which roads need salt in the morning. The weather arrives at four. At seven, 900 routes have to be done, and each one takes four minutes to calculate. We have eight computers for that, and they manage 360. How do we get to 900?',
    aim: 'Do you split the work, and do you expect some of it to fail?',
    asks: [
      [
        'Does one route depend on another?',
        'No. Each one only needs the weather and the map.',
        'Then it’s made for splitting. That’s 900 small pieces, and I can do as many at once as I like.',
      ],
      [
        'Does it need special machines?',
        'A third of the routes are in the mountains. They need a GPU, the others don’t.',
        'So there are two kinds of machines. The expensive ones are only there from half past three to seven, and nobody else may sit on them.',
      ],
      [
        'What if three routes are missing at seven?',
        'Then a person decides. It’s only bad if nobody knows.',
        'So at any time, it has to be visible what’s done and what’s missing. And yesterday’s result is better than an empty line.',
      ],
      [
        'Is the weather always there at four?',
        'Mostly. Sometimes it’s ten past, and twice every winter, it comes twice.',
        'Then the clock isn’t enough. The work starts when the data is there. And a second delivery must not do any harm.',
      ],
    ],
    dials: [
      { name: 'Routes', min: 100, max: 5000, step: 100, start: 900 },
      { name: 'Minutes per route', min: 1, max: 30, step: 1, start: 4 },
      { name: 'Hours we have', min: 0.5, max: 6, step: 0.5, start: 2.5 },
      { name: 'Fail the first time, in percent', min: 0, max: 30, step: 1, start: 2 },
    ],
    math: ([routes, mins, hours, bad]) => {
      const work = (routes * mins * (1 + bad / 100)) / 60
      return [
        ['Work in total', n0(work) + ' h'],
        ['At the same time', n0(Math.ceil(work / hours - 1e-9))],
        ['Second attempts', n0((routes * bad) / 100)],
        ['A night, at $0.10 an hour each', money(work * 0.1)],
      ]
    },
    say: ([routes, mins, hours, bad]) => {
      const work = (routes * mins * (1 + bad / 100)) / 60,
        many = Math.ceil(work / hours - 1e-9)
      return many <= 8
        ? `${many} at the same time would do. Your eight computers are enough for that. Then I’d look for why it takes so long, before I build anything.`
        : bad >= 15
          ? `If ${bad} percent fail, there’s something wrong with the program. More machines only hide that. I’d look at ten of the failures by hand first.`
          : `It’s ${n0(work)} hours of work, and ${hours === 0.5 ? 'half an hour' : hours + ' hours'} to do it in. So ${n0(many)} have to run at once. It costs about the same as with one, because each machine is only there for as long as it calculates.`
    },
    plan: wire(
      'Weather:0:0|Night job:1:0|Workers:2:0|Results:3:0|GPU workers:2:1|Count:3:1|Road office:3:2',
      '0>1 It’s there|1>2 600 pieces|2>3 One file each|1>4 300 pieces|4>3 The same files|3>5 What’s missing?|5>6 At 6:30, a list',
      [1],
    ),
    steps: [
      [
        'Small pieces with numbers',
        'As soon as the weather is there, a job starts with 600 numbered pieces, one for each ordinary route. Each pod takes one number, calculates that route and writes one file. Twenty-five run at the same time. If one fails, only that route starts over, and nobody else notices.',
        4,
        3,
      ],
      [
        'Expensive machines for three hours',
        'The mountains get a job of their own, on machines with a GPU. Those are ordered at half past three and returned at seven. A taint keeps everybody else away, so no small web page sits on the most expensive seat in the house.',
        5,
        5,
      ],
      [
        'A list of what’s missing',
        'Every few minutes, somebody counts the files. At half past six, the road office gets a list, even if it’s complete. For a missing route, it shows yesterday’s, clearly marked. The office can call the driver. That’s better than a red light nobody understands.',
        7,
        7,
      ],
    ],
    looks: [
      code(
        'kind: Job\nmetadata: {name: salt-2026-12-26-04}\nspec:\n  completionMode: Indexed\n  completions: 600\n  parallelism: 25\n  backoffLimitPerIndex: 3',
        [4, 5, 6],
      ),
      code(
        'tolerations:\n  - {key: gpu, operator: Exists}\ncontainers:\n  - name: mountains\n    image: salt/route:9d3f2aa\n    resources:\n      limits: {nvidia.com/gpu: 1}',
        [1, 6],
      ),
      mock(
        'phone 6:30 am',
        'h 897 of 900 are ready\nrow Route 412 | from yesterday\nrow Route 413 | from yesterday\nrow Route 780 | still running\nmain Show all routes',
      ),
    ],
    twists: [
      {
        name: 'Route 412',
        ask: 'Route 412 crashes every time. After a few attempts, the whole job stops, and 300 others are missing.',
        weak: 'We should allow many more attempts.',
        strong:
          'The attempts are counted for the whole job, and 412 has used them all up. With `backoffLimitPerIndex`, every route has its own three. Then 899 get done, and 412 ends up on the list. In the morning, somebody can look at what’s special about it. A new bridge, perhaps.',
        at: [2, 5],
        look: term(
          'the job',
          '$ kubectl get job salt-2026-12-26-04 -o yaml\nstatus:\n  succeeded: 599\n  failedIndexes: "412"',
          [3],
        ),
      },
      {
        name: 'Two deliveries',
        ask: 'By mistake, the weather arrives twice, at 4:00 and at 4:06. Now two jobs are running.',
        weak: 'It’ll be fine. The second one is newer.',
        strong:
          'The job is named after the hour of the data. A second one with the same name simply isn’t created. If the data really is new, it gets a name of its own, and the old job is stopped. And since each route writes its own file, even a double run only writes the same thing twice.',
        at: [0, 1],
        look: term(
          '4:06 am',
          '$ kubectl create -f salt.yaml\nError from server (AlreadyExists): error when\ncreating "salt.yaml": jobs.batch\n"salt-2026-12-26-04" already exists',
          [1],
        ),
      },
      {
        name: 'No GPU today',
        ask: 'At half past three, the cloud has no machines with a GPU left.',
        weak: 'Then the mountains have to wait today.',
        strong:
          'I’d ask in two other regions first, that’s why it’s half past three and not four. If there’s nothing, the mountains run on ordinary machines with a coarser map. It takes longer, and it’s less exact. But a rough answer at ten to seven beats a perfect one at nine.',
        at: [4],
        look: note(
          'In this order',
          'Region 1: none left|Region 2: 6 of 12|Plan B: the coarse map|Ready at: 6:50',
        ),
      },
    ],
    more: [
      [
        'Why not simply one very large server?',
        'It would work for a while. But it’s only needed for three hours a night, in winter. With pieces, I rent exactly those hours. And if one machine fails, I lose one route for four minutes, not the whole morning.',
      ],
      [
        'How would you practice a night like that?',
        'With last January’s weather, on a Tuesday afternoon. I’d also unplug two machines in the middle of it and give it a broken route. If the list at the end is right, I’d trust it.',
      ],
      [
        'And with 5,000 routes next winter?',
        'The same file with other numbers. At some point, something else will be the brake, such as the storage for the map that 150 pods read at once. I’d find that out in October, not in the first snow.',
      ],
    ],
    sheet: cheat(
      'Much work before a deadline',
      'Split: Small pieces that don’t need each other|Number them: Then it’s clear what’s missing|Attempts: For each piece, not for all together|Twice: Must not do any harm|Expensive machines: Only for hours, behind a taint|Deadline: Report before it, not after it|Plan B: Rough and on time',
    ),
    model: sim(
      'nightshift',
      {},
      'The road office wants a map every 15 minutes. Never two at once, none cut off, and at least 19 finished.',
      'most=1 cut=0 done>=19',
    ),
  },
  {
    title: 'Twenty to three, at the clinic',
    brief:
      'We’re a clinic with a small cluster of three machines. Last night at 2:40, one of them died. The web pages were back within minutes, but the database wasn’t, until somebody drove in at six. For three hours, the wards wrote everything on paper. What happened, and what do we change?',
    aim: 'Do you know why a database isn’t simply started somewhere else?',
    asks: [
      [
        'What did the cluster say about the database?',
        '“Terminating”, for three hours. And there was no new one next to it.',
        'It does that on purpose. It only knows that the machine is silent, not that it’s off. If the old database were still running, a second one could ruin the data.',
      ],
      [
        'Where’s the disk?',
        'Inside the machine that died. It’s the fastest one we have.',
        'Then it couldn’t have started anywhere else anyway. We need a second copy of the data, not just of the program.',
      ],
      [
        'How much may get lost?',
        'Nothing that a doctor has written down. Not one entry.',
        'Then an entry only counts as saved once it’s on two machines. That makes each one a few milliseconds slower, and it’s worth it.',
      ],
      [
        'And how long may it be down?',
        'Five minutes would be fine. Three hours are not.',
        'Within five minutes, nobody can drive in. So it has to switch over by itself. And something has to make sure that the old one really is out.',
      ],
    ],
    dials: [
      { name: 'Entries an hour at night', min: 10, max: 1000, step: 10, start: 120 },
      { name: 'Minutes until somebody’s there', min: 5, max: 600, step: 5, start: 200 },
      { name: 'Hours since the last backup', min: 1, max: 48, step: 1, start: 5 },
      { name: 'Database in GB', min: 5, max: 2000, step: 5, start: 80 },
    ],
    math: ([entries, mins, hours, gb]) => [
      ['Written on paper', n0((entries * mins) / 60)],
      ['Gone if the disk is dead', n0(entries * hours)],
      ['Loading a backup, 100 MB/s', time((gb * 1000) / 100)],
      ['With a second copy', 'about 1 min'],
    ],
    say: ([entries, mins, hours, gb]) =>
      hours <= 1
        ? `With a backup every hour, up to ${n0(entries)} entries are missing. That’s much better than a night, but it still isn’t “not one”. For that, it takes a second copy that’s always up to date.`
        : (gb * 1000) / 100 > 7200
          ? `Loading ${n0(gb)} GB takes ${time((gb * 1000) / 100)}. At this size, a backup is only the last resort. A second copy that’s already running is the only way to stay below five minutes.`
          : `${n0((entries * mins) / 60)} entries on paper have to be typed in again. If the disk is dead, another ${n0(entries * hours)} are gone for good, because the last backup was ${hours} hours old. That second number is the one that worries me.`,
    plan: wire(
      'Wards:0:0|Web:1:0|db-0:2:0|db-1:3:0|Operator:2:1|Backup:3:1|Printer:1:1',
      '0>1 An entry|1>2 Save|2>3 Saved there, too?|4>2 Still there?|4>3 Take over!|3>5 Every five minutes|1>6 A list, every hour',
      [2],
    ),
    steps: [
      [
        'A second copy, always up to date',
        'The database runs on all three machines, each with its own disk. Only db-0 may write. An entry counts as saved once db-0 and one of the others have it. If any machine dies now, every single entry is still there on another one.',
        4,
        3,
      ],
      [
        'Somebody who may decide',
        'An operator is a program that knows how this database works. It keeps asking db-0 whether it’s there. After half a minute of silence, it makes sure that the old one can’t write anymore, and lets db-1 take over. The web pages keep using the same name and don’t have to know.',
        5,
        5,
      ],
      [
        'And if all of it fails?',
        'Backups go to another building every five minutes, and once a night, one of them is really restored and counted. And every hour, a printer on each ward puts out a list of the patients. It looks old-fashioned. But it’s the only thing that works without any power in the server room.',
        7,
        7,
      ],
    ],
    looks: [
      term(
        'last night, 2:51 am',
        '$ kubectl get pods -o wide\nNAME        READY  STATUS        NODE\nweb-6xk2p   1/1    Running       south\nweb-q8d4m   1/1    Running       west\ndb-0        1/1    Terminating   north',
        [4],
      ),
      code(
        'apiVersion: postgresql.cnpg.io/v1\nkind: Cluster\nmetadata: {name: db}\nspec:\n  instances: 3\n  postgresql:\n    synchronous: {method: any, number: 1}\n  storage: {size: 200Gi}',
        [4, 6],
      ),
      note(
        'The drill, once a month',
        'Unplugged: one machine|Database gone: 48 seconds|Entries lost: none|On duty: the night shift',
      ),
    ],
    twists: [
      {
        name: 'Not dead, just alone',
        ask: 'The machine isn’t broken at all. Its network cable is loose. db-0 keeps running and doesn’t know about anything.',
        weak: 'Then we just plug the cable back in.',
        strong:
          'That’s the dangerous case, because there could be two truths. But db-0 may only save something if a second one confirms it. Without its cable, nobody does, so it can’t accept anything. The other two see each other. They’re the majority, and they carry on. That’s why there are three of them and not two.',
        at: [2, 3],
        look: term(
          'on db-0',
          '2:40:12  no answer from db-1, db-2\n2:40:12  entry 88213 waits for a second copy\n2:40:43  I’m not in charge anymore',
          [1],
        ),
      },
      {
        name: 'Zero bytes',
        ask: 'You test the backups. There’s a file for every night. For six weeks, all of them have been empty.',
        weak: 'Luckily, nothing has happened so far.',
        strong:
          'Then we haven’t had a backup for six weeks, only files. From now on, a job restores the latest one every night into an empty database and counts the entries. If the number is off, somebody hears about it at breakfast and not in an emergency.',
        at: [5],
        look: term(
          'every night at 4:20',
          'restored   db-2026-12-26   in 13 min\nentries    1,204,881\nexpected   1,204,881\nresult     fine',
          [3],
        ),
      },
      {
        name: 'A helping hand',
        ask: 'It’s 2:50. A colleague wants to help from home and is about to type `kubectl delete pod db-0 --force`.',
        weak: 'Good idea. Then it starts again right away.',
        strong:
          'Please don’t. It tells the cluster to forget the pod, whether it’s still running or not. Then two of them might write to the same data. It’s only safe once the machine is off for certain. That belongs on a sheet next to the phone: first cut the power, then force it.',
        at: [2, 4],
        look: note(
          'The sheet by the phone',
          'First: wait two minutes|Then: cut the power|Only then: force it|At the end: write it down',
        ),
      },
    ],
    more: [
      [
        'Why don’t we just rent the database?',
        'I’d check that first. A rented one switches over by itself, and somebody else practices it. If the rules allow patient data there, and the line to it is good enough, it’s probably the better choice for three people in IT.',
      ],
      [
        'Couldn’t the cluster notice it faster than after 50 seconds?',
        'It could. But then it would also react to every short hiccup, and moving a database for nothing is worse than waiting for a minute. You said that five minutes are fine. So I’d leave it alone.',
      ],
      [
        'What would you do first, tomorrow morning?',
        'Restore last night’s backup, on another machine. It takes a quarter of an hour, and after that, we know where we stand. Everything else can wait until noon.',
      ],
    ],
    sheet: cheat(
      'A database that mustn’t fail',
      'Silence: Doesn’t mean off|Copies: Of the data, not just of the program|Saved: Only once it’s on two machines|Three: So that there’s always a majority|Switching: An operator, not a person at 2:40|Backup: Counts once it’s been restored|Force: Only when the power is cut',
    ),
    model: sim(
      'warmday',
      {},
      'The clinic can only afford two copies at quiet times. Lose at most 100 of all visitors in these twelve minutes.',
      'over=1 lost<=100 copies<=2',
    ),
  },
]
export const cases: Case[] = nice(all)
