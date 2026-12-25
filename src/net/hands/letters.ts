import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, shell } from '../../run/model.ts'
import { online } from '../web.ts'

export default {
  1297: [
    hands(
      'Write to a server by hand',
      'The yellow sheet is your letter. Send it, then change a line and send it again. Leave out the Host line or the empty line at the end, and see what the server makes of it.',
      sim(
        'letter',
        {},
        'A tea shop lives on the same machine. Get its page in Spanish.',
        'tea=1 spanish=1 status=200',
      ),
    ),
    hands(
      'Read a letter like a server',
      'A server does little more than cut the text into pieces: the first line, then name and value at each colon. Then it looks for the page.',
      python(
        `letter = """GET /lamps HTTP/1.1
Host: shop.example
Accept-Language: en"""

pages = {"/": "Good evening", "/lamps": "All lamps"}

first_line, *notes = letter.split("\\n")
verb, path, version = first_line.split(" ")

headers = {}
for note in notes:
    name, value = note.split(": ")
    headers[name.lower()] = value

print("They want to", verb, path, "at", headers["host"])
# A page that isn't there is an answer, too.
if path in pages:
    print("200 OK:", pages[path])
else:
    print("404 Not Found")`,
        'Ask for `/moon`, a page that doesn’t exist.',
        'GET /lamps HTTP ~> GET /moon HTTP',
        '404 Not Found',
      ),
    ),
  ],
  1298: [
    hands(
      'Let a search engine visit',
      'Choose which verb each button of this album sends. Then use it, repeat a request, and let a search engine come by. It follows every GET it can find.',
      sim(
        'verbs',
        {},
        'Like the album, repeat the request, and let the search engine visit. Lose no photo and count no like twice.',
        'lost=0 extra=0 crawls>=1 repeats>=1 liked=1',
      ),
    ),
    hands(
      'The machine that follows links',
      'The crawler reads the page and visits every link on it. It means no harm. The program shows what’s left of the album afterward.',
      js(
        `const photos = ["cat", "sea", "moon"]

function server(verb, path) {
  if (path === "/") return photos.map((p) => "/delete/" + p)
  const name = path.split("/")[2]
  // Does the server insist on the right verb?
  if (verb === "GET" || verb === "POST") {
    photos.splice(photos.indexOf(name), 1)
    return "deleted " + name
  }
  return "405 Method Not Allowed"
}

// A crawler only ever looks, so it sends GET.
for (const link of server("GET", "/"))
  console.log("GET", link, "->", server("GET", link))

console.log("left:", photos.length, "photos")`,
        'Accept only `POST` for deleting: take out `verb === "GET" ||`.',
        'verb === "GET" || verb === "POST" ~> verb === "POST"',
        'left: 3 photos',
      ),
    ),
  ],
  1299: [
    hands(
      'Collect the codes',
      'Change what you ask for and how the shop is doing. Each situation has its own three digits, and the first one says whose move it is.',
      sim('status', {}, 'Find at least 8 of the 11 codes.', 'found>=8'),
    ),
    hands(
      'Give up or try again?',
      'This program asks a shop that’s having a bad morning. It repeats only when that has a chance, and it waits a little longer each time.',
      online(
        `let asked = 0
server('shop.example', 40, (ask) => {
  if (ask.path !== '/lamps') return { status: 404, body: 'Nothing here' }
  return ++asked < 3 ? { status: 503, body: 'Too busy' } : 'Moon lamp, desk lamp'
})`,
        `async function get(address) {
  for (const pause of [1000, 2000, 4000]) {
    const answer = await fetch(address)
    console.log(answer.status, answer.statusText)
    if (answer.ok) return await answer.text()
    // A four is our own mistake. Asking again won't help.
    if (answer.status < 500) return "gave up"
    await sleep(pause)
  }
  return "still broken"
}

console.log(await get("https://shop.example/lamps"))
console.log("after", now(), "ms")`,
        'Mistype the address, `/lamb` instead of `/lamps`. How long does it take now?',
        'example/lamps ~> example/lamb',
        'gave up\nafter 40 ms',
      ),
    ),
  ],
  1300: [
    hands(
      'Settle the details',
      'The first sheet holds your browser’s wishes, and the second one says what the shop makes of them. Right now, the page comes out as raw code. Find out why.',
      sim(
        'headers',
        {},
        'Show the page as a page, in Spanish, with at most 80 KB.',
        'shown=1 spanish=1 kb<=80',
      ),
    ),
    hands(
      'Ask in another language',
      'With `curl`, you can send any note you like. `-i` shows the labels of the answer. The address stays the same both times.',
      shell(
        `# Without a wish
curl -i https://tea.example/

# With one
curl -i -H "Accept-Language: es" https://tea.example/`,
        'Ask for a small picture instead: change the second wish to `Accept: image/avif`.',
        'Accept-Language: es ~> Accept: image/avif',
        '58 KB',
        `@name tea.example A 198.51.100.7 300
@web https://tea.example/ 200 Tea from nine countries
@head https://tea.example/ Vary: Accept-Language, Accept
@vary https://tea.example/ Accept-Language: es | 200 Té de nueve países
@vary https://tea.example/ Accept: image/avif | 200 (a picture of a teapot, 58 KB)`,
      ),
    ),
  ],
  1301: [
    hands(
      'Straighten the signposts',
      'Tap an address to see where it leads. The signs were put up over the years, and one of them points backward. Change where each one sends people.',
      sim(
        'redirect',
        {},
        'Bring everybody to https://shop.example with at most one hop.',
        'worst<=1 lost=0',
      ),
    ),
    hands(
      'Follow the signs',
      'The list says what has moved where. The program walks from sign to sign, counts, and remembers where it has been, so it notices when it’s going in circles.',
      python(
        `moved = {
    "http://lamps.example": "https://lamps.example",
    "https://lamps.example": "https://www.lamps.example",
    "https://www.lamps.example": "https://shop.example",
}

def follow(address):
    seen = []
    while address in moved:
        # The same place twice means that we'll never arrive.
        if address in seen:
            return "going in circles"
        seen.append(address)
        address = moved[address]
    return f"{address} after {len(seen)} hops"

print(follow("http://lamps.example"))
print(follow("https://www.lamps.example"))`,
        'Send the first address straight to `"https://shop.example"`.',
        '"http://lamps.example": "https://lamps.example" ~> "http://lamps.example": "https://shop.example"',
        '/shop\\.example after 1 hops[\\s\\S]*after 1 hops/',
      ),
    ),
  ],
  1302: [
    hands(
      'Pack a form',
      'Type into the form and see what really travels. Try an ampersand, an accent or a moon. Then add a photo and compare the three packagings.',
      sim(
        'parcel',
        {},
        'With the one long line, make at least twice as much travel as you typed.',
        'url=1 ratio>=2',
      ),
    ),
    hands(
      'Glue it and take it apart',
      'Somebody searches for “Tom & Ann”. If a program just glues the text into the line, the other side reads something else. `URLSearchParams` does the packing for you.',
      js(
        `const typed = "Tom & Ann"

const glued = "name=" + typed + "&city=Rome"
const packed = new URLSearchParams({ name: typed, city: "Rome" })

function receive(line) {
  // The other side splits at every ampersand.
  for (const [name, value] of new URLSearchParams(line))
    console.log("  ", name, "is", JSON.stringify(value))
}

console.log("glued: ", glued)
receive(glued)
console.log("packed:", String(packed))
receive(String(packed))`,
        'Type something nastier: `"Tom&city=Oslo"`. Which city does the glued line say first?',
        '"Tom & Ann" ~> "Tom&city=Oslo"',
        'city is "Oslo"',
      ),
    ),
  ],
  1303: [
    hands(
      'Run a tea shop by letter',
      'This little API is real. Read the list, filter it, or change something, and the shop’s table follows. For changes, it wants to see your key.',
      sim(
        'api',
        {},
        'Set the price of tea 3 to $5, and leave everything else as it is.',
        'price=5 whole=1',
      ),
    ),
    hands(
      'Turn the pages',
      'The API gives out only a few teas at a time, plus a note where to continue. The program follows the notes until there are none.',
      online(
        `const teas = ['Assam', 'Darjeeling', 'Sencha', 'Matcha', 'Rooibos', 'Mint', 'Oolong', 'Chai', 'Yerba']
server('tea.example', 60, (ask) => {
  const limit = +(ask.query.get('limit') ?? 2), after = +(ask.query.get('after') ?? 0), end = after + limit
  return { teas: teas.slice(after, end), next: end < teas.length ? '/teas?limit=' + limit + '&after=' + end : null }
})`,
        `const all = []
let next = "/teas?limit=2"
let calls = 0

while (next) {
  const answer = await fetch("https://tea.example" + next)
  const page = await answer.json()
  all.push(...page.teas)
  // The server says where to go on. We don't count ourselves.
  next = page.next
  calls++
}

console.log(all.join(", "))
console.log(calls, "calls,", now(), "ms")`,
        'Ask for `5` at a time.',
        'limit=2 ~> limit=5',
        '2 calls, 120 ms',
      ),
    ),
  ],
  1304: [
    hands(
      'Order a lamp in a tunnel',
      'The answer gets lost on its way back. Decide how often the phone may try and what it sends along. Then see how many lamps are ordered.',
      sim(
        'twice',
        {},
        'The answer still gets lost, the phone finds out that it worked, and the card is charged once.',
        'answer=1 knows=1 charged=1',
      ),
    ),
    hands(
      'The same wish, twice',
      'The line drops the first answer. The phone tries again, and the shop checks whether it knows the number on the order. So why are there two lamps?',
      online(
        `const orders = [], known = {}
let drop = true
server('shop.example', 40, (ask) => {
  const key = ask.headers['idempotency-key']
  if (!known[key]) { orders.push('lamp'); known[key] = { status: 201, body: 'order ' + orders.length } }
  if (drop) { drop = false; return undefined }
  return known[key]
})`,
        `async function buy() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const number = "wish-" + attempt
    try {
      const answer = await fetch("https://shop.example/orders", {
        method: "POST",
        headers: { "Idempotency-Key": number },
      })
      return await answer.text()
    } catch {
      console.log("No answer. Trying again.")
    }
  }
}

console.log("The shop says:", await buy())
console.log("Lamps ordered:", orders.length)`,
        'The number changes with each attempt. Make it `"wish-1"` every time.',
        '"wish-" + attempt ~> "wish-1"',
        'Lamps ordered: 1',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
