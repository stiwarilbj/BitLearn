import {
  page,
  lesson,
  walk,
  choose,
  flip,
  parts,
  cheat,
  compare,
  lengths,
  code,
  stack,
  strip,
  nest,
  term,
  anatomy,
  branch,
  wire,
  ladder,
  folders,
} from '../../read/model.ts'

const recipe = `FROM node:24-slim
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
CMD ["node", "server.js"]`
const workshop = `FROM node:24 AS build
WORKDIR /app
COPY . .
RUN npm install && npm run build

FROM node:24-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
CMD ["node", "dist/server.js"]`
const composed = `services:
  web:
    build: ./web
    ports: ["8080:3000"]
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: honey
    volumes: ["hives:/var/lib/postgresql"]
volumes:
  hives: {}`

export default {
  1633: lesson(
    [
      page(
        'A guest who leaves nothing behind',
        `Alma looks after the website of a beekeeping club. Every hive stands on a scale, and the site shows what it weighs. The program needs Node 24. Alma’s laptop has version 20, for another project, and the last upgrade broke that one.

So nothing gets installed anymore. One command fetches a finished package, with the program and its own Node inside, and runs it next to everything else. An hour later, a second command removes it, and the laptop is as it was before.`,
        term(
          'alma@laptop',
          `$ docker run -d --name web -p 8080:3000 bees/hives:1
5eef6422a72fb4f0…
$ curl localhost:8080
Hive 4 weighs 31 kg
$ docker rm -f web
web`,
          [3],
        ),
      ),
      page(
        'What this one command does',
        `The package is called an [[image]]. It’s a file with everything in it, and it never changes. What runs is a [[container]]. You can start as many of them from one image as you like, just as one recipe is enough for many cakes.`,
        walk(
          'Look on the shelf=Is the image on this computer already? If so, the next step is skipped.|Fetch it=Otherwise it’s downloaded from a [[registry]], a big public shelf of images.|Add an empty sheet=The container gets a thin layer of its own on top, for everything it writes.|Give it a small world=It sees its own files, its own programs and its own network, and nothing of yours.|Start one program=Here that’s `node server.js`. When this program ends, the container ends.',
          (i) =>
            [
              strip('nginx|postgres|?', [2]),
              strip('nginx|postgres|bees/hives', [2]),
              stack('Your own sheet|Program|Node|System', 0),
              nest('Your laptop:files, programs, network|The container:only its own', 1),
              term('inside', '$ node server.js\nReady on port 3000', [0]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'A program with blinders on',
        `A container isn’t a small computer inside the computer. There’s no second operating system in there. It’s an ordinary program of yours, and Linux has put blinders on it.

Ask inside which programs are running, and there’s exactly one, with the number 1. Ask outside, and you’ll find the very same program between your browser and your music, with a much higher number. That’s why containers start in a fraction of a second. On a Mac or on Windows, Docker quietly runs one small Linux machine for all of them.`,
        compare(
          'Asked inside=It seems to be alone in the world.',
          'Asked outside=It’s one program among many.',
          term('container', 'PID  COMMAND\n1    node server.js', [1]),
          term('laptop', 'PID    COMMAND\n2210   browser\n48213  node server.js\n51007  music', [2]),
        ),
      ),
      page(
        'The number it leaves behind',
        `A container lives exactly as long as its first program. Once that ends, \`docker ps -a\` still shows it, together with a number. The number is short, and it saves a lot of guessing.`,
        choose(
          'Exited (0)|Exited (1)|Exited (127)|Exited (137)',
          [
            '{} means: finished, and all went well. That’s normal for a job, but strange for a website.',
            '{} means: the program gave up by itself. `docker logs` shows its last words.',
            '{} means: there’s no program with that name in the image. Look for a typo.',
            '{} means: somebody pulled the plug. Either it used more memory than allowed, or it didn’t react to `docker stop` for ten seconds.',
          ],
          (i) =>
            term(
              'alma@laptop',
              `$ docker ps -a
NAMES   STATUS
web     ${['Exited (0)', 'Exited (1)', 'Exited (127)', 'Exited (137)'][i]} 4 minutes ago
$ docker logs web
${['Report sent', 'Error: DB_HOST is missing', 'sh: line 0: nodee: not found', 'Ready on port 3000'][i]}`,
              [2],
            ),
        ),
      ),
    ],
    [
      page(
        'For five minutes, or for good',
        `You don’t need a server for this to be useful. Try out a database without installing one. Check whether your program still runs with last year’s Node. Give a new colleague one command instead of a page of instructions.

Only tidy up now and then. Stopped containers and old images stay on the disk until you remove them, and after a year that’s often 60 GB nobody thinks of.`,
        cheat(
          'The commands for every day',
          'Start: `docker run -d --name web -p 8080:3000 bees/hives:1`|Look: `docker ps`, and `docker ps -a` for the stopped ones|Listen: `docker logs -f web`|Step inside: `docker exec -it web sh`|Remove: `docker rm -f web`|Tidy up: `docker system prune`, and read the question it asks',
        ),
      ),
    ],
  ),
  1634: lesson(
    [
      page(
        'Nobody knows how the old server was built',
        `The club’s first server ran for six years. It had been set up by somebody who has since moved away. When it died, there was a backup of the program, but not of the forty small steps that had made it run. Alma needed a weekend, and guessed a lot.

A [[Dockerfile]] is these steps, written down as a text file next to the code. Whoever has the project can build the same image again with \`docker build\`. And if someone changes a step, it shows up in the history like any other change.`,
        folders(`hives/
  Dockerfile * how it’s built
  .dockerignore # what stays out
  package.json # which libraries
  server.js # the program
  page.html`),
      ),
      page(
        'Six lines, from top to bottom',
        `Here’s the whole file for the hive scales. Each line begins with a word in capitals and does one thing to the image that has been built so far.`,
        parts(
          'stack',
          '`FROM node:24-slim`=Start with an image that somebody else has already built. Here it brings a small Linux and Node 24.|`WORKDIR /app`=From now on, work in this folder. It’s created if it isn’t there.|`COPY package.json .`=Bring the list of libraries from your project into the image. Only the list, for now.|`RUN npm install`=Run a command while building. Whatever it leaves on the disk becomes part of the image.|`COPY . .`=Now bring everything else, your own code included.|`CMD ["node", "server.js"]`=Remember what to start when somebody runs the image. Nothing is started yet.',
        ),
      ),
    ],
    [
      page(
        'How a line decides whether it’s needed',
        `Nobody wants to install the same libraries forty times a day. So Docker keeps the result of each line as a [[layer]], and asks three questions before doing any work.

It doesn’t ask how old a layer is. That’s a trap: a line like \`RUN apt-get update\` looks the same as last year, so you get the package list of last year. The cure is to fetch the list and install in the same line, and to build without the cache once a week.`,
        branch(
          'Did the line change?{yes~Do it again;no~Did a copied file change?{yes~Do it again;no~Is a layer below new?{yes~Do it again;no~Keep it}}}',
        ),
      ),
      page(
        'Now or later?',
        `Two lines look almost alike, and people mix them up for years. Both run a command. The difference is when.`,
        flip(
          '`RUN`=It happens while you build, once. The result is frozen into the image. If you write `RUN node server.js`, the build waits for a server that never ends.',
          '`CMD`=It happens when a container starts, every time. If you write `npm install` here, each start takes half a minute and fails as soon as the internet is down.',
          strip('RUN|image|start|start|start', [0]),
          strip('build|image|CMD|CMD|CMD', [2, 3, 4]),
        ),
      ),
    ],
    [
      page(
        'Write it for the next person',
        `A Dockerfile gets read far more often than it’s written, mostly by somebody in a hurry. So put a comment above each line that looks odd, and say why it’s there. Comments need a line of their own, starting with \`#\`. Behind a command, the same sign would be treated as part of the command.`,
        code(
          `FROM node:24-slim
WORKDIR /app
# Libraries first: they change once a month, the code every hour.
COPY package.json .
RUN npm install
COPY . .
# The list form starts node itself, without a shell around it.
CMD ["node", "server.js"]`,
          [2, 6],
          'The same file, for people who weren’t there',
        ),
      ),
    ],
  ),
  1635: lesson(
    [
      page(
        'Why does a scale need a compiler?',
        `Alma’s program has 40 lines. The image around it takes up 1.65 GB, because the standard version of Node brings along everything one might need to build software: compilers, Python, Git, hundreds of tools.

At home that doesn’t matter much. But the shed next to the hives has a mobile connection, and every new version has to go through it. There’s a second reason to leave things out. A tool that isn’t there never needs a security update, and nobody can misuse it.`,
        lengths(
          'Standard:1650|Slim:333|Alpine:244|Distroless:215',
          ' MB',
          'Four ways to get Node 24, as `docker image ls` shows them. Nothing of your own is in there yet.',
        ),
      ),
      page(
        'Built in the workshop, delivered without it',
        `A carpenter doesn’t deliver the sawdust along with the chair. A Dockerfile can do the same, with two beginnings in one file. That’s called a [[multi-stage build]].`,
        walk(
          'The workshop=The first part starts from the large image and gets a name, `build`. It may be as big as it likes.|The work=Install everything, translate, bundle. The finished program ends up in the folder `dist`.|A clean room=The second `FROM` begins again with a small, empty image. Nothing from the workshop is in there.|The delivery=Only this one folder is carried over. The image consists of the second part, and the workshop stays behind.',
          (i) => code(workshop, [[0], [1, 2, 3], [5, 6], [7, 8]][i]),
        ),
      ),
    ],
    [
      page(
        'Deleting comes too late',
        `Each line of a Dockerfile puts a new layer on top, and no layer can change the ones below it. So if one line copies the password file in and the next one deletes it, both layers travel to everyone who gets the image. The file is covered, not gone, and digging it out takes a minute.

The same goes for size. Whatever is fetched and thrown away again has to happen in one line, joined with \`&&\`. And passwords never belong in a \`COPY\` in the first place. For the few that a build needs, there’s \`RUN --mount=type=secret\`, which leaves no trace.`,
        compare(
          'Two lines=The first layer keeps all of it.',
          'One line=Only what’s left at the end becomes a layer.',
          code('RUN apt-get update\nRUN rm -rf /var/lib/apt/lists', [0]),
          code('RUN apt-get update &&\n  apt-get install -y git &&\n  rm -rf /var/lib/apt/lists', [2]),
        ),
      ),
      page(
        'A name can move, a fingerprint can’t',
        `The part behind the colon is a [[tag]], such as \`24-alpine\`. It works like a label that can be taken off and stuck onto another image. Behind the scenes, each image also has a long fingerprint of its content.`,
        flip(
          'The tag=`node:24-alpine` is whatever its makers call that today. Next month, it’s a newer build with the latest repairs. That’s handy, but two builds on two days can differ.',
          'The fingerprint=It’s calculated from the content. If a single byte were different, it would be another number. With it, you get exactly the same image in three years, holes included.',
          code('FROM node:24-alpine', [0]),
          code('FROM node:24-alpine@sha256:deb5d667…', [0]),
        ),
      ),
    ],
    [
      page(
        'What goes into the suitcase?',
        `Don’t start with the smallest image just because it’s small. Alpine uses another version of the C library, and now and then a package behaves differently there or has to be compiled for minutes. Distroless has no shell, so you can’t step inside and look around. Slim is a calm beginning, and you can still shrink later.`,
        cheat(
          'Before you close the lid',
          'Beginning: Slim first, Alpine or distroless once it runs|Two parts: Build in one, run in the other|Keep out: `.git`, `.env`, photos and `node_modules`, all in `.dockerignore`|Same line: Fetch, use and delete|User: `USER node` instead of root|Name: Your own images get the number of the commit',
        ),
      ),
    ],
  ),
  1636: lesson(
    [
      page(
        'The notes from May',
        `Beekeepers write things down: “Hive 4 swarmed on May 3.” Alma’s program saves these notes in a file, and for weeks everything is fine. Then a new version comes out. The old container is replaced by a new one, and all notes are gone. No error, no warning, simply an empty page.

It wasn’t a fault. A container writes on a thin sheet of its own, and this sheet is thrown away together with the container. Stopping and starting it does no harm. Replacing it does, and that’s exactly what happens with each new version.`,
        term(
          'alma@laptop',
          `$ docker exec web cat /data/notes.txt
Hive 4 swarmed on May 3
$ docker rm -f web
$ docker run -d --name web bees/hives:2
$ docker exec web cat /data/notes.txt
! cat: can't open '/data/notes.txt': No such file or directory`,
          [5],
        ),
      ),
      page(
        'Three places outside the box',
        `So whatever should stay has to live somewhere else. With \`-v\`, a folder inside the container leads to a place that outlives it.`,
        choose(
          'volume|folder of your own|bit of memory',
          [
            'A {} belongs to Docker. You only give it a name, and don’t care where it is. It’s the right choice for databases and for everything on a server.',
            'A {} appears inside the container, live. Save a file in your editor, and the program sees it at once. That’s ideal while you’re programming.',
            'A {} never touches the disk and is empty again after a stop. Use it for things that shouldn’t be left lying around.',
          ],
          (i) =>
            [
              anatomy('-v:connect|notes::a name|/data:the place inside'),
              anatomy('-v:connect|./site::your folder|/app:the place inside'),
              anatomy('--tmpfs:only memory|/scratch:the place inside'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'How do you change what can’t be changed?',
        `The layers of an image are read-only. Still, a program can open \`page.html\` and save it with a new heading. How does that work?

As long as it only reads, it looks through the empty sheet at the original. On the first change, the whole file is copied up onto the sheet, and from then on the copy hides the original. This is called [[copy-on-write]]. It’s clever, since a hundred containers can share one image. But it has a price: change one letter in a file of 2 GB, and all 2 GB get copied. That’s one more reason to put databases on a volume.`,
        wire(
          'Program:0:0|Own sheet:1:0|Image:1:1|Volume:2:0',
          '0>1 changes page.html|2>1 one copy moves up|0>3 writes a note, without a copy',
          [1],
        ),
      ),
      page(
        'Four ways to lose it anyway',
        `A volume solves the big problem and brings a few small ones. People run into these four again and again.`,
        parts(
          'grid',
          'The wrong path=The volume is at `/data`, but the program writes to `/app/data`. Everything seems fine until the next version. Look into the volume once, early on.|The wrong owner=Inside, only numbers count, not names. A folder that belongs to root can’t be written by user 1000.|One flag too many=`docker compose down` keeps the volumes. With `-v` at the end, it deletes them.|Two at once=Two databases on the same volume will ruin it. A volume isn’t a way to share live data.',
        ),
      ),
    ],
    [
      page(
        'A volume isn’t a backup',
        `It outlives the container, but not the computer. A volume is a folder on one disk, and if that disk dies or someone types the wrong command, it’s gone like anything else. So a copy has to go somewhere else regularly. A container can help with that, too: it borrows the volume for a moment, packs the content into one file, and disappears.`,
        term(
          'alma@laptop',
          `# One box, two places: the volume and this folder
$ docker run --rm -v notes:/from -v .:/to alpine:3 \\
    tar czf /to/notes.tgz -C /from .
$ ls
notes.tgz`,
          [1, 2],
        ),
      ),
    ],
  ),
  1637: lesson(
    [
      page(
        'Two boxes and a phone book',
        `The site has grown. One container, \`web\`, builds the pages. Another one, \`api\`, talks to the scales. So web has to call api, but where? Each container gets an address such as 172.18.0.3, and after the next restart it may be a different one.

Docker solves this with a private network. You create one, give it a name, and put both containers on it. From then on, they find each other by name, because the network keeps its own phone book. \`http://api:3000\` is all that web needs to know.`,
        term(
          'alma@laptop',
          `$ docker network create apiary
$ docker run -d --name api --network apiary bees/api:1
$ docker run -d --name web --network apiary -p 8080:3000 bees/web:1
$ docker exec web wget -qO- http://api:3000
31`,
          [3],
        ),
      ),
      page(
        'Localhost is whoever says it',
        `This mistake costs everyone an evening, once. On your laptop, the API answers at \`localhost:3000\`. You put both parts into containers, and suddenly nobody answers there.`,
        choose(
          'your browser|the web container|the api container',
          [
            'For {}, localhost is the laptop. It finds what’s been published there with `-p`.',
            'For {}, localhost is that container itself. The API isn’t in there, so nobody answers.',
            'For {}, localhost is that one box. It can call itself, and nothing else.',
          ],
          (i) =>
            wire(
              'Laptop:0:0|web:1:0|api:2:0',
              ['0>1 localhost:8080', '1>1 localhost:3000', '2>2 localhost:3000'][i],
              [i],
            ),
        ),
      ),
    ],
    [
      page(
        'Two numbers for one door',
        `Between containers on the same network, all ports are open. Nothing has to be published there. The option \`-p\` is only for the outside: it cuts a door from your computer into the box.

The first number is the door on your computer, and the second one is where the program listens inside. Without an address in front, the door is open to everyone who can reach the computer, and Docker even goes around some firewalls to do so. For a database on a server, that has ended badly many times. Put \`127.0.0.1\` in front, or don’t publish it at all.`,
        anatomy('-p:publish|127.0.0.1::who may knock|8080::door outside|3000:door inside'),
      ),
      page(
        'Unknown, refused or silent',
        `If a call fails, read the error slowly. The three usual ones sound alike, but they lead to three different places.`,
        parts(
          'stack',
          '`ENOTFOUND api`=Nobody knows this name. Either the two aren’t on the same network, or it’s spelled differently.|`ECONNREFUSED`=The box was found, but nobody listens at that door. It’s the wrong port, the program hasn’t started, or it only listens on 127.0.0.1.|`ETIMEDOUT`=No answer at all. Something in between swallows the call, usually a firewall.',
        ),
      ),
    ],
    [
      page(
        'As few doors as possible',
        `Draw your boxes on paper and ask about each pair: does this one have to talk to that one? Web needs the API. The API needs the database. Nobody else needs the database, and certainly not the internet. Two networks are enough to say that, and then a break-in at the front doesn’t lead straight to the data.`,
        cheat(
          'Who reaches whom',
          'Same network: By name, on every port|Other network: Not at all|From your computer: Only through `-p`|localhost: Always the box that’s asking|Listen on: `0.0.0.0` inside a container, never `127.0.0.1`|`EXPOSE`: Only a note in the image. It opens nothing',
        ),
      ),
    ],
  ),
  1638: lesson(
    [
      page(
        'Nine commands that nobody remembers',
        `A page, an API, a database, a network, a volume, two passwords. By now, Alma types nine commands to start the site, in the right order, with options that are 80 letters long. They’re in a note called “start NEW 2”.

[[Compose]] turns this around. You write down what should be there, in one file in the project. Then a single command brings it about, and another one takes it away again. A new colleague needs two minutes instead of an afternoon.`,
        compare(
          'Commands=You say what to do, step by step.',
          'One file=You say what should be there.',
          code(
            'docker network create …\ndocker volume create …\ndocker run -d --name db …\ndocker run -d --name api …',
          ),
          code('services:\n  web: …\n  api: …\n  db: …', [0]),
        ),
      ),
      page(
        'Read it from the edge inward',
        `The file is written in YAML. Indentation is everything there: whatever is further in belongs to the line above it. Use spaces, because a single tab is an error.`,
        walk(
          'The parts=Each name below `services` becomes a container. It’s also the name under which the others find it.|Build or fetch=`build` points to a folder with a Dockerfile. `image` takes a finished one.|Doors=The same two numbers as before. Only web gets a door to the outside.|Settings=Whatever a program should know when it starts. Real passwords go into a file that isn’t shared.|What stays=A named volume, so that the weights survive the next version. A network is created without being asked.',
          (i) => code(composed, [[0, 1, 4], [2, 5], [3], [6, 7], [8, 9, 10]][i]),
        ),
      ),
    ],
    [
      page(
        'Started doesn’t mean ready',
        `With \`depends_on\`, you say what comes first. But “first” only means that the database has been started before the API. A database needs a few seconds before it answers, and the API calls after a tenth of one.

There are two cures. The database can get a [[health check]], a small question that’s asked every few seconds, and the API waits for the first “yes”. And the API itself should try again if a call fails. You need the second one anyway, since a database can also be gone for a moment at noon, and nobody waits for it then.`,
        ladder(
          'api|db',
          '0>1:4:12:Are you there?|1>0:12:20:refused|0>1:60:68:Are you there?|1>0:68:76:yes!',
          '1:44:ready',
        ),
      ),
      page(
        'What happens the second time?',
        `You change something in the file and type \`docker compose up -d\` again. It doesn’t start from scratch. It compares what’s running with what’s written there, and only touches what’s different.`,
        choose(
          'nothing|the image of api|a new part, mail|the password of db',
          [
            'You’ve changed {}. All of them keep running, and the command is done after a second.',
            'You’ve changed {}. Only this container is replaced. The others don’t notice.',
            'You’ve added {}. It’s started next to the others.',
            'You’ve changed {}. The container is replaced, but the volume still has the old password in it. This one surprises everybody once.',
          ],
          (i) =>
            strip(
              ['web|api|db', 'web|api, new|db', 'web|api|db|mail', 'web|api|db, new'][i],
              [[], [1], [3], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'When one computer is enough',
        `The beekeeping club has 300 visitors on a good day. One small server and this file are all it takes, and that may stay true for years. Don’t let anybody talk you out of it.

It’s different once the site has to stay up while a computer dies at night, or once one computer isn’t enough anymore. Then somebody has to decide what runs where, and notice when something is missing. That’s what the next unit is about.`,
        cheat(
          'Compose every day',
          'Start: `docker compose up -d`|See: `docker compose ps`|Listen: `docker compose logs -f api`|Code has changed: `docker compose up -d --build`|Stop: `docker compose down`. The volumes stay|Careful: `docker compose down -v` deletes them as well',
        ),
      ),
    ],
  ),
}
