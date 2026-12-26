import { hands, sim, type Page } from '../../read/model.ts'
import { docker, shell, yaml } from '../../run/model.ts'

// The programs that the examples run. They're listed next to the editor.
const scale = `server.js=page('/', () => 'Hive 4 weighs 31 kg')\\nlisten(3000)\\nconsole.log('Ready on port 3000')`

export default {
  1633: [
    hands(
      'Three boxes from one image',
      'This laptop has nothing on it but Docker. Start a container, look at its page, and start a few more from the same image. All commands are real, and you can type your own.',
      sim(
        'dockdesk',
        {},
        'Get three containers running from the one image. Then clean up until only the image is left.',
        'most>=3 left=0 images>=1',
      ),
    ),
    hands(
      'Both want the same door',
      'Two containers from one image, side by side. Inside, both listen on port 3000, and that’s no problem, because each has its own world. On your computer, though, a port can only be given away once.',
      shell(
        `docker run -d --name web -p 8080:3000 bees/hives:1

# A second box from the same image. Change its door to 8081.
docker run -d --name spare -p 8080:3000 bees/hives:1

sleep 1
curl localhost:8080
curl localhost:8081
docker ps --format "{{.Names}}  {{.Ports}}"`,
        'Read the error, then give `spare` the port `8081` on the outside.',
        '--name spare -p 8080 ~> --name spare -p 8081',
        '/spare +0\\.0\\.0\\.0:8081->3000/',
        `${scale}\n@docker local\n@image bees/hives:1 server.js`,
      ),
      'The error comes from your computer and not from the container, which never even started. That’s why `docker logs` stays empty here.',
    ),
  ],
  1634: [
    hands(
      'What does each line cost?',
      'Build this image once and look at the prices next to the lines. Then change one word in `server.js` and build again. You can rewrite the Dockerfile as you like.',
      sim(
        'bench',
        {},
        'Rearrange the lines so that a change in server.js is built again in under five seconds.',
        'quick<=5',
      ),
    ),
    hands(
      'It builds, and still it doesn’t run',
      'Docker checks `RUN` while building. Nobody checks `CMD` until a container starts. Here, the last line names a file that doesn’t exist.',
      docker(
        `FROM node:24-alpine
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
# Change app.js to the name of the file that's really there.
CMD ["node", "app.js"]`,
        'The build succeeds, and the box dies at once. Start `server.js` instead.',
        '"app.js" ~> "server.js"',
        'Hive 4 weighs 31 kg',
        `${scale}
package.json={"dependencies":{"express":"5"}}
@docker
> docker build -q -t hives .
> docker run -d --name web -p 8080:3000 hives
> sleep 1
> docker logs web
> curl localhost:8080`,
      ),
      'So a green build says little about whether the program works. Start the image once before you hand it to anybody.',
    ),
  ],
  1635: [
    hands(
      'What’s taking up the space?',
      'The area shows how much each part of the image weighs. Green is needed, yellow only comes along, and there’s something red in a corner. Change the recipe and watch it shrink.',
      sim('xray', {}, 'Get the image below 250 MB, without the password in it.', 'mb<=250 secret=0'),
    ),
    hands(
      'Who are you in there?',
      'Without a word about it, everything in a container runs as root. Somebody who takes over the program can then rewrite it. One line changes that.',
      docker(
        `FROM node:24-alpine
WORKDIR /app
COPY . .
# Whoever breaks in gets the rights of this user. Try node.
USER root
CMD ["node", "server.js"]`,
        'An intruder overwrites `server.js`. Let the program run as `node`, a user without special rights.',
        'USER root ~> USER node',
        'Permission denied',
        `${scale}
@docker
> docker build -q -t hives .
> docker run -d --name web hives
> docker exec web whoami
> docker exec web sh -c 'echo "gotcha" > server.js'
> docker exec web head -n 1 server.js`,
      ),
      'The files belong to root, and `node` may only read them. The program doesn’t need more than that.',
    ),
  ],
  1636: [
    hands(
      'Look through the sheets',
      'An image is a pile of glass sheets, and the container adds an empty one on top. The program looks through all of them from above. Save notes, change files, and then throw the container away.',
      sim('glass', {}, 'Save two notes in such a way that the next box still finds them.', 'old>=2'),
    ),
    hands(
      'The new version finds the old notes',
      'Version 1 writes a note, is thrown away, and version 2 takes over. Whether the note survives is decided by a single option.',
      shell(
        `docker run -d --name web -v notes:/data bees/hives:1
docker exec web sh -c "echo 'Hive 4 swarmed' > /data/may.txt"

docker rm -f web

# Try the same option here: -v notes:/data
docker run -d --name web bees/hives:2
docker exec web cat /data/may.txt

docker volume ls`,
        'The new container has no volume. Give it the same one, with `-v notes:/data`.',
        '--name web bees/hives:2 ~> --name web -v notes:/data bees/hives:2',
        'Hive 4 swarmed',
        `${scale}\n@docker local\n@image bees/hives:1 server.js\n@image bees/hives:2 server.js`,
      ),
      'The volume was there the whole time, as the last line shows. The new box simply hadn’t been connected to it.',
    ),
  ],
  1637: [
    hands(
      'Plug them together',
      'Three containers, two networks, and a page that doesn’t load. Tap the sockets to plug a container in or out, and the doors at the top to open or close them.',
      sim(
        'switchboard',
        {},
        'Make the page work, and leave no door or connection that nobody needs.',
        'page=1 open=0',
      ),
    ),
    hands(
      'On the same network',
      'Web asks for `http://api:3000` and gets no answer. The error in its log already says why: nobody there knows that name.',
      shell(
        `docker network create apiary
docker run -d --name api --network apiary bees/api:1

# Change this line: web has to join --network apiary, too.
docker run -d --name web -p 8080:3000 bees/web:1

sleep 1
curl localhost:8080
docker logs web`,
        'Put web on the same network: add `--network apiary` before `-p`.',
        '--name web -p ~> --name web --network apiary -p',
        'Hive 4 weighs 31 kg',
        `web.js=page('/', () => get('http://api:3000/'))\\nlisten(3000)
api.js=page('/', () => 'Hive 4 weighs 31 kg')\\nlisten(3000)
@docker local
@image bees/web:1 web.js
@image bees/api:1 api.js`,
      ),
      'Without the option, a container lands on the default network. There, containers only reach each other by address, not by name.',
    ),
  ],
  1638: [
    hands(
      'The first 14 seconds',
      'Three parts in one file. Start them and watch who answers when. You can edit the file yourself, or let the buttons do it.',
      sim(
        'composer',
        {},
        'Get the page to work without the API crashing even once.',
        'crashes=0 ready=1',
      ),
    ),
    hands(
      'Down, up, and still there?',
      'This program keeps its notes in `/data`. The commands start it, save one note, take everything down and start again.',
      yaml(
        `services:
  api:
    image: bees/notes:1
    ports: ["8080:3000"]
    # Change the empty list to ["notes:/data"].
    volumes: []

volumes:
  notes: {}`,
        'The note is gone after the restart. Connect the volume `notes` to the folder `/data`.',
        'volumes: [] ~> volumes: ["notes:/data"]',
        'Note: Hive 4 swarmed',
        `server.js=const file = '/data/notes.txt'\\npage('/add', () => { append(file, 'Hive 4 swarmed'); return 'Saved' })\\npage('/', () => has(file) ? 'Note: ' + read(file) : 'No notes')\\nlisten(3000)
@docker local
@image bees/notes:1 server.js
@save compose.yaml
> docker compose up -d && sleep 1
> curl localhost:8080/add
> docker compose down
> docker compose up -d && sleep 1
> curl localhost:8080`,
      ),
      'The volume was declared at the bottom from the beginning. That alone does nothing. It has to be connected to a folder as well.',
    ),
  ],
} as Record<number, [Page, Page]>
