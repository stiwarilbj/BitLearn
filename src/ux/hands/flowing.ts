import { hands, sim, type Page } from '../../read/model.ts'
import { web } from '../measure.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1169: [
    hands(
      'Put the “you are here” on the map',
      'The menu of this shop is drawn by a short program. It never says which room you’re in, and neither does the title. One variable takes care of both.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px }
  nav span { padding: 6px 10px; color: gray }
  .here { color: black; font-weight: bold;
          border-bottom: 3px solid orangered }
</style>
<nav id="menu"></nav>
<h2 id="title"></h2>

<script>
  const here = ""  // Plants, Tools, Seeds or Help

  for (const room of ["Plants", "Tools", "Seeds", "Help"]) {
    const look = room === here ? "here" : ""
    menu.innerHTML += \`<span class="\${look}">\${room}</span>\`
  }
  title.textContent = here
</script>`,
        'You came to the shop to buy a rake. Write `Tools` between the quotes.',
        'const here = "" ~> const here = "Tools"',
        'You are in: Tools',
        `const lit = document.querySelectorAll('.here')
console.log(lit.length === 1 ? 'You are in: ' + lit[0].textContent : 'You could be anywhere')`,
      ),
    ),
    hands(
      'Six good clicks beat three vague ones',
      'At every step, people pick the right link with a certain chance. The program multiplies those chances. So what matters more, the number of clicks or how clear they are?',
      python(
        `# How sure is each click? 1.0 means everybody gets it right.
vague = 0.70
clear = 0.75

def arrive(clicks, chance):
    return round(100 * chance ** clicks)

print("3 vague clicks:", arrive(3, vague), "of 100 arrive")
print("6 clear clicks:", arrive(6, clear), "of 100 arrive")

if arrive(6, clear) > arrive(3, vague):
    print("The longer way wins.")
else:
    print("The shorter way wins.")`,
        'Write better link texts: set `clear` to `0.97`.',
        'clear = 0.75 ~> clear = 0.97',
        '6 clear clicks: 83 of 100 arrive',
      ),
    ),
  ],
  1170: [
    hands(
      'Let people sort the cards',
      'Each number says how many of 100 people put two cards on the same pile. With three people, it’s mostly chance. Invite more, and look at what stays together.',
      sim(
        'cards',
        { people: 3, cut: 60 },
        'Invite at least 20 people, and set the agreement so that exactly four groups are left.',
        'people>=20 groups=4',
      ),
    ),
    hands(
      'A menu for the city',
      'Now build it. Tap a page to put it into another menu. The colored line below each one shows how many people look there first.',
      sim(
        'sitemap',
        { words: false },
        'Get at least 85 of 100 people to the right menu on their first try.',
        'found>=85',
      ),
    ),
  ],
  1171: [
    hands(
      'Ten people at the search box',
      'All ten want something the shop really sells. Tap their words, or type your own. Then make the search a little more forgiving.',
      sim('seek', { query: 'sneakers' }, 'Help all ten of them find their things.', 'found=10'),
    ),
    hands(
      'Teach the shop a new word',
      'This is the heart of a small shop search. Before it looks through the goods, it checks a short list of words that mean the same. “Sunnies” isn’t on it yet.',
      js(
        `const goods = ["running shoes", "rain boots",
               "sunglasses, black", "sunglasses for kids"]

// What people type on the left, what we call it on the right
const alsoCalled = {
  sneakers: "running shoes",
}

const typed = "sunnies"
const word = alsoCalled[typed] ?? typed
const found = goods.filter((name) => name.includes(word))

console.log("typed:", typed)
console.log("looked for:", word)
console.log("found:", found.length ? found.join(" | ") : "nothing")`,
        'Add a line below “sneakers” for “sunnies”.',
        '  sneakers: "running shoes", ~>   sneakers: "running shoes", sunnies: "sunglasses",',
        'found: sunglasses, black | sunglasses for kids',
      ),
    ),
  ],
  1172: [
    hands(
      'A thousand full carts',
      'Every field and every page costs a few buyers. The two largest losses don’t come from typing, though. Look for them first.',
      sim(
        'funnel',
        { surprise: true, stages: 4 },
        'Get at least 700 of the 1,000 people to pay.',
        'paid>=700',
      ),
    ),
    hands(
      'Don’t ask for what you know',
      'A ZIP code already contains the town. Somebody types one as soon as the page has loaded, and the program counts how many keys the whole address takes.',
      web(
        `<label>ZIP code <input id="zip" size="6"></label>
<label>Town <input id="town" size="14"></label>

<script>
  const towns = {
    "02139": "Cambridge, MA",
    "01970": "Salem, MA",
    "02108": "Boston, MA",
  }

  zip.oninput = () => {
    const found = towns[zip.value]
    // Fill in the town here.
  }
</script>`,
        'Replace the comment with `if (found) town.value = found`. Then type `01970` yourself.',
        '// Fill in the town here. ~> if (found) town.value = found',
        'Keys pressed: 5',
        `for (const k of '02139') { zip.value += k; zip.dispatchEvent(new Event('input')) }
console.log('Keys pressed: ' + (town.value ? 5 : 5 + 'Cambridge, MA'.length) + (town.value ? ' for the whole address' : ', since the town has to be typed, too'))`,
      ),
    ),
  ],
  1173: [
    hands(
      'When does the form speak up?',
      'Three people type their email, letter by letter. Orange letters are the moments in which a message is on the screen. Ben is the only one who really makes a mistake.',
      sim(
        'nag',
        { when: 'key' },
        'Find the version that scolds nobody who’s still typing and doesn’t keep quiet for too long, either.',
        'sum=0',
      ),
    ),
    hands(
      'One word decides how polite it is',
      'A web page can listen for different moments. `input` fires with every letter, and `blur` fires when somebody leaves the field. A visitor types their address, and the program counts.',
      web(
        `<label>Email <input id="email"></label>
<p id="hint" style="color: firebrick; min-height: 20px"></p>

<script>
  const moment = "input"  // or "blur"

  // At least something, an @, something, a dot, two letters
  const works = /^.+@.+\\..{2,}$/

  email.addEventListener(moment, () => {
    hint.textContent = works.test(email.value)
      ? ""
      : "An address looks like ana@web.de"
  })
</script>`,
        'Listen for `blur` instead, and then try the field yourself.',
        'const moment = "input" ~> const moment = "blur"',
        'Complaints while typing: 0',
        `let bad = 0
for (const k of 'ana@web.de') { email.value += k; email.dispatchEvent(new Event('input')); if (hint.textContent) bad++ }
email.dispatchEvent(new Event('blur'))
console.log('Complaints while typing: ' + bad + (bad ? ', although the address is fine in the end' : ''))
setTimeout(() => { email.value = '' }, 1200)`,
      ),
    ),
  ],
  1174: [
    hands(
      'Weigh your words',
      'The program counts what a sentence costs the reader. It assumes 4 words per second, which is an ordinary reading speed. The message comes from a real sign-up page, more or less.',
      python(
        `message = ("To proceed with your registration, "
           "verification of your email is required.")

words = message.split()
letters = sum(len(word) for word in words)

print(len(words), "words")
print("average length:", round(letters / len(words), 1), "letters")

# Long words often hide a verb that could do the work.
heavy = [word.strip(",.") for word in words if len(word) > 9]
print("heavy words:", ", ".join(heavy) or "none")
print("reading time:", round(len(words) / 4, 1), "seconds")`,
        'Replace the message with “Check your inbox and click on the link.”',
        '"To proceed with your registration, " ~> "Check your inbox "\n"verification of your email is required." ~> "and click on the link."',
        'heavy words: none',
      ),
    ),
    hands(
      'Finish the message',
      'The first two sentences are there, but the person is left standing with a photo that’s too big. If `next` has a text, the program turns it into a button.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px }
  .bad { border-left: 5px solid firebrick; padding-left: 12px }
</style>
<div class="bad" id="box"></div>

<script>
  const what = "Your photo wasn’t uploaded."
  const why  = "It has 24 MB, and we can take up to 10."
  const next = ""  // what can they do now?

  box.innerHTML = \`<b>\${what}</b><p>\${why}</p>\`
  if (next) box.innerHTML += \`<button>\${next}</button>\`
</script>`,
        'Give them a way on, such as “Make it smaller”.',
        'const next = "" ~> const next = "Make it smaller"',
        '3 of 3',
        `const n = [what, why, next].filter((s) => s.trim().length > 2).length
console.log('Answers ' + n + ' of 3 questions: what happened, why, and what now')`,
      ),
    ),
  ],
  1175: [
    hands(
      'Draw the forgotten six',
      'All six frames belong to the same page of the app. Tap one to give it a proper design, and see how many visitors no longer get stuck.',
      sim(
        'moods',
        {},
        'Get it down to 5 stuck visitors of 100 with as few drawings as you can.',
        'stuck<=5',
      ),
    ),
    hands(
      'Feed the page with other data',
      'A screen is a program that has to cope with any list. This one treats an empty list as nothing special, and so a new customer sees a blank page.',
      web(
        `<h3 style="font-family: sans-serif">My trips</h3>
<div id="list" style="font-family: sans-serif"></div>

<script>
  const trips = []  // also try ["Rome"], ["Rome", "Oslo"]

  if (trips.length === 0) {
    list.textContent = ""  // the first thing people see
  } else {
    const word = trips.length === 1 ? "trip" : "trips"
    list.textContent =
      \`\${trips.length} \${word}: \${trips.join(", ")}\`
  }
</script>`,
        'Greet a new customer with “No trips yet. Where to next?” Then put a few towns into the list.',
        'list.textContent = "" ~> list.textContent = "No trips yet. Where to next?"',
        'On the first day, people see: No trips yet',
        `console.log(trips.length ? 'With this list, people see: ' + list.textContent : 'On the first day, people see: ' + (list.textContent || 'a blank page'))`,
      ),
    ),
  ],
  1176: [
    hands(
      'Nine hours for the mug shop',
      'You can’t repair everything. One of these ideas even makes it worse, although it’s in many shops. Try them, and watch both numbers.',
      sim(
        'repairs',
        { scene: 'checkout', budget: 9 },
        'Get below 20 of 100 people who give up, within your nine hours.',
        'wrong<20 hours<=9',
      ),
    ),
    hands(
      'Ask the database where they left',
      'Each row is a visit to the checkout, with the page on which it ended. The query counts them, so that you know where to look first. Right now, it counts everybody together.',
      sql(
        `-- On which page do visits end, by device?
SELECT last_page,
       COUNT(*) AS visits
FROM visits
WHERE last_page <> 'paid'
GROUP BY last_page
ORDER BY visits DESC`,
        "Only look at phones: add `AND device = 'phone'` to the `WHERE` line.",
        "WHERE last_page <> 'paid' ~> WHERE last_page <> 'paid' AND device = 'phone'",
        'account | 4',
        'visits(id, device, last_page): 1, phone, account; 2, phone, account; 3, laptop, total; 4, phone, paid; 5, laptop, paid; 6, phone, account; 7, laptop, total; 8, phone, address; 9, laptop, total; 10, phone, account; 11, laptop, paid; 12, laptop, total; 13, phone, total; 14, laptop, account; 15, laptop, total; 16, phone, paid',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
