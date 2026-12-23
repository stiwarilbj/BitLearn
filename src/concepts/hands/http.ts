import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  745: [
    hands(
      'What may a visit change?',
      'Reading should change nothing, so that you can repeat it without fear. Search engines and browsers rely on that and simply follow every link.',
      python(
        `method = "GET"  # used for the delete link, try "POST"
photos = ["cat", "sea", "Ann"]

links = [("GET", "show cat"), (method, "delete cat"),
         (method, "delete sea"), ("GET", "show Ann")]

# A search engine comes by. It only follows what's safe to read.
for verb, link in links:
    if verb != "GET":
        print("skips", link)
        continue
    print("visits", link)
    if link.startswith("delete"):
        photos.remove(link.split()[1])

print("photos left:", len(photos))`,
        'Do it properly: delete with `"POST"`.',
        'method = "GET" ~> method = "POST"',
        'photos left: 3',
      ),
    ),
    hands(
      'Which verb does what?',
      'A tiny server with one shelf. Each verb does something else with it, and only GET leaves everything as it is.',
      js(
        `const shelf = {}

function ask(method, name, body) {
  if (method === 'GET') return shelf[name] ? '200 ' + shelf[name] : 404
  if (method === 'PUT') {
    const isNew = !(name in shelf)
    shelf[name] = body // put it there, whatever was there before
    return isNew ? 201 : 200
  }
  if (method === 'DELETE') return delete shelf[name] && 204
  return 405 // I don't know that verb
}

console.log('PUT', ask('PUT', 'tea', 'black'))
console.log('PUT', ask('PUT', 'tea', 'green'))
console.log('last', ask('DELETE', 'tea')) // try 'GET'
console.log('on the shelf:', Object.keys(shelf).length)`,
        "Read it instead of deleting it: use `'GET'` at the end.",
        "ask('DELETE', 'tea') ~> ask('GET', 'tea')",
        '200 green',
      ),
    ),
  ],
  746: [
    hands(
      'Charged only once',
      'The server can’t know whether a request is new or repeated, unless it carries a number. With the same number, the second attempt should return the first result instead of doing the work again.',
      js(
        `const useKey = false // try true
let charged = 0
const done = new Map()

function pay(amount, key) {
  if (useKey && done.has(key)) return done.get(key)
  charged += amount
  const answer = 'paid ' + amount
  done.set(key, answer)
  return answer
}

// the first answer never arrives, so the app tries again
pay(30, 'order-7')
console.log('answer:', pay(30, 'order-7'))
console.log('charged in total:', charged)`,
        'Turn on `useKey`.',
        'useKey = false // try true ~> useKey = true',
        'charged in total: 30',
      ),
    ),
    hands(
      'Add or set?',
      '“Add 2” and “set it to 2” look alike. If a request arrives several times, they’re worlds apart.',
      lab('Repeat them until adding has reached six.'),
    ),
  ],
  747: [
    hands(
      'The number says what to do next',
      'The first digit already tells you a lot. 2 means it worked, 4 means it’s your fault, and 5 means it’s the server’s.',
      python(
        `signed_in = True  # try False
wanted = "export"
exists, is_mine = ["export", "invoice"], ["export"]

if not signed_in:
    code, meaning = 401, "tell me who you are"
elif wanted not in exists:
    code, meaning = 404, "there's nothing here"
elif wanted not in is_mine:
    code, meaning = 403, "I know you, but you may not"
else:
    # It takes a while, so for now it's just a receipt.
    code, meaning = 202, "accepted, come back later"

print(code, "-", meaning)`,
        'Ask for something without signing in: `signed_in = False`.',
        'signed_in = True ~> signed_in = False',
        '401',
      ),
    ),
    hands(
      'Come back and ask',
      'An export takes a while. You get a receipt right away, and you keep asking with it until the file is ready.',
      js(
        `const needs = 2 // questions until it's done, try 5
let asked = 0
const server = {
  start: () => ({ code: 202, look: '/exports/7' }),
  look: () => (++asked < needs ? { say: 'working' } : { file: 'a.csv' }),
}

const receipt = server.start()
console.log(receipt.code, 'look here:', receipt.look)

let answer
do {
  answer = server.look()
  console.log(answer.say ?? 'ready: ' + answer.file)
} while (!answer.file) // normally with a pause in between
console.log('questions:', asked)`,
        'Let it take longer: `needs = 5`.',
        'const needs = 2 ~> const needs = 5',
        'questions: 5',
      ),
    ),
  ],
  748: [
    hands(
      'The browser reads the note first',
      'A script asks another website for data. The answer does arrive, but the browser only hands it over if that site has allowed it.',
      python(
        `page = "https://shop.com"
allowed = "https://partner.com"  # try "https://shop.com"

answer = {"body": "42 in stock",
          "Access-Control-Allow-Origin": allowed}
print("the server has answered")  # so the request got there

note = answer["Access-Control-Allow-Origin"]
if note in ("*", page):
    print("script gets:", answer["body"])
else:
    # The browser protects the visitor, not the server.
    print("browser: this isn't for", page)
    print("script gets: an error")`,
        'Allow this page: `"https://shop.com"`.',
        'allowed = "https://partner.com" ~> allowed = "https://shop.com"',
        'script gets: 42 in stock',
      ),
    ),
    hands(
      'Do they belong together?',
      'Protocol, host and port have to match, and the path doesn’t matter. The browser itself takes the address apart here.',
      js(
        `const here = new URL('https://shop.com/start')
const others = [
  'https://shop.com:8443/cart', // try it without the port
  'http://shop.com/start',
  'https://api.shop.com/start',
  'https://shop.com/help?page=2',
]

let same = 0
for (const text of others) {
  const url = new URL(text)
  // protocol + host + port, all in one
  const ok = url.origin === here.origin
  if (ok) same++
  console.log(ok ? 'same ' : 'other', url.origin)
}
console.log('same origin:', same)`,
        "Take the port off: use `'https://shop.com/cart'`.",
        "'https://shop.com:8443/cart' ~> 'https://shop.com/cart'",
        'same origin: 2',
      ),
    ),
  ],
  749: [
    hands(
      'Everyone gets a turn',
      'A long video and a tiny icon share one wire. If they take turns in small pieces, the icon doesn’t have to wait for the whole video.',
      python(
        `in_turn = False  # try True
left = {"video": 100, "icon": 5}  # ms of sending

time, wire = 0, []
while any(left.values()):
    for name in left:
        if not left[name]:
            continue
        # A small piece, or everything at once
        piece = min(5, left[name]) if in_turn else left[name]
        left[name] -= piece
        time += piece
        wire += ["blue" if name == "video" else "orange"] * (piece // 5)
        if not left[name]:
            print(name, "done after", time, "ms")

grid([wire], "Blue is the video, orange the icon")`,
        'Let them take turns: set `in_turn` to `True`.',
        'in_turn = False ~> in_turn = True',
        'icon done after 10 ms',
      ),
    ),
    hands(
      'Out after two milliseconds',
      'Two answers use the same connection. The order of the pieces decides when each one is complete.',
      lab('Finish B after 2 ms, without a second connection.'),
    ),
  ],
  750: [
    hands(
      'Nobody twice, nobody skipped',
      'Pages of three posts each, with the newest first. “Skip the first three” counts from the top. If something new comes in up there, everything moves down by one place.',
      js(
        `const useCursor = false // try true
let posts = [9, 8, 7, 6, 5, 4, 3, 2, 1] // newest first

const page1 = posts.slice(0, 3)
posts = [10, ...posts] // someone writes a new post

const last = page1.at(-1)
const page2 = useCursor
  ? posts.filter((id) => id < last).slice(0, 3)
  : posts.slice(3, 6)

console.log('page 1:', page1.join(' '))
console.log('page 2:', page2.join(' '))
const twice = page2.filter((id) => page1.includes(id))
console.log(twice.length ? 'shown twice: ' + twice : 'no doubles')`,
        'Turn on `useCursor`. It asks for “everything older than the last post I saw”.',
        'useCursor = false // try true ~> useCursor = true',
        'no doubles',
      ),
    ),
    hands(
      'The next two, please',
      'You’ve read up to number 8. In the meantime, new posts came in at the top.',
      lab('Fetch the next two older ones, without seeing 8 again.'),
    ),
  ],
  751: [
    hands(
      'Old apps are still out there',
      'Not everybody updates their app. A new answer from the server also has to work for those who still have the old one.',
      python(
        `answer = {"full_name": "Ann"}  # renamed, try only adding "nick"

def old_app(data):
    # Written two years ago and still on many phones
    if not isinstance(data.get("name"), str):
        return "crash: no name"
    return "Hello, " + data["name"]

def new_app(data):
    return "Hello, " + (data.get("nick") or data.get("full_name"))

print("new app:", new_app(answer))
print("old app:", old_app(answer))`,
        'Only add something: `{"name": "Ann", "nick": "A"}`.',
        '{"full_name": "Ann"} ~> {"name": "Ann", "nick": "A"}',
        'old app: Hello, Ann',
      ),
    ),
    hands(
      'Check before you publish',
      'A small test can say if a change breaks old apps. It compares what they need with what they’d get.',
      js(
        `const oldNeeds = { id: 'number', name: 'string' }
const newAnswer = {
  id: 7,
  name: { first: 'Ann' }, // try 'Ann'
  photo: 'ann.jpg', // new, and nobody has to know about it
}

const problems = []
for (const [field, type] of Object.entries(oldNeeds)) {
  const now = typeof newAnswer[field]
  // Missing or suddenly something else: both break old apps.
  if (now !== type) problems.push(field + ' was ' + type + ', now ' + now)
}
console.log(problems.join('\\n') || 'safe to publish')`,
        "Keep the name a text: `name: 'Ann'`.",
        "name: { first: 'Ann' } ~> name: 'Ann'",
        'safe to publish',
      ),
    ),
  ],
  752: [
    hands(
      'Who holds up the page?',
      'The browser needs the HTML, and then the styles, before it shows anything. A picture can come later.',
      python(
        `ms = {"html": 120, "styles": 400, "photo": 700}  # try 40
draw = 20

# The styles only start once the HTML has named them.
styles_done = ms["html"] + ms["styles"]
photo_done = ms["html"] + ms["photo"]
first = styles_done + draw  # nothing is shown before that

chart({"html": ms["html"], "styles": styles_done,
       "first thing you see": first, "photo": photo_done},
      "Ready after ms")
print("first thing you see:", first, "ms")`,
        'Make the styles smaller: `"styles": 40`.',
        '"styles": 400 ~> "styles": 40',
        'first thing you see: 180 ms',
      ),
    ),
    hands(
      'A tenth of a second',
      'The page should show something within 100 ms. The styles hold everything up.',
      lab('Find the longest wait for the styles that still works.'),
    ),
  ],
} as Record<number, [Page, Page]>
