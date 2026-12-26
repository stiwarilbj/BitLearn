import { hands, sim, type Page } from '../../read/model.ts'
import { js } from '../../run/model.ts'
import { web } from '../../ux/measure.ts'

// The pile of pages that a browser keeps. Back takes the top one away.
const pile = `const pages = ["news.example"]
const history = {
  pushState: (state, title, path) => { pages.push(path) },
  replaceState: (state, title, path) => { pages[pages.length - 1] = path },
}
const show = () => console.log("in the history:", pages.join("  >  "))
const pressBack = () => { pages.pop(); console.log("Back leads to", pages.at(-1)) }`
// Two versions of a list are laid side by side, and every row that has to change is counted.
const compare = `const update = (before, after, keyOf) => {
  const old = new Map(before.map((g, i) => [keyOf(g, i), g]))
  let rows = 0
  after.forEach((g, i) => { const was = old.get(keyOf(g, i))
    if (was === g) return
    rows++; console.log(was ? "row of " + was + " is rewritten: " + g : "new row: " + g) })
  console.log("rows touched:", rows)
}`

export default {
  1526: [
    hands(
      'An evening with three numbers',
      'Somebody joins, somebody cancels, a friend comes along. In the table, you can see which event thinks of which number. Try the events one at a time first.',
      sim(
        'derived',
        {},
        'Get through at least five events with no wrong number and not a single update to remember.',
        'wrong=0 notes=0 events>=5',
      ),
    ),
    hands(
      'The note on the fridge',
      'The number of guests is written down on its own here. When somebody cancels, one of the two gets forgotten.',
      js(
        `const guests = ["Noor", "Ben", "Mina"]
let count = 3                   // the note on the fridge

function cancel(name) {
  guests.splice(guests.indexOf(name), 1)
}

cancel("Ben")

console.log(guests.join(", "))
console.log("cook for", count)  // try guests.length`,
        'Cook for `guests.length` people, and don’t rely on the note.',
        'console.log("cook for", count) ~> console.log("cook for", guests.length)',
        'Noor, Mina\ncook for 2',
      ),
      'You could also repair `cancel`. Then the next function would have to remember it, too.',
    ),
  ],
  1527: [
    hands(
      'Four seats, no soup twice',
      'Change the text, and the page below follows with every key. What has changed lights up in yellow. You never touch the page itself.',
      sim(
        'picture',
        {},
        'Only by changing the data: fill the table, with nothing missing and no dish coming twice.',
        'full=1 twice=0 missing=0',
      ),
    ),
    hands(
      'Say it, then draw it',
      'The page has a single function that draws everything from the list. Mina has been added to the list. Why can’t you see that?',
      web(
        `<h2></h2> <ul></ul>

<script>
  const guests = ["Noor", "Ben"]

  function draw() {
    document.querySelector("h2").textContent = guests.length + " guests"
    document.querySelector("ul").innerHTML =
      guests.map((name) => "<li>" + name + "</li>").join("")
  }

  draw()
  guests.push("Mina")
  // try: draw()
</script>`,
        'Draw the page once more after the list has changed. Then add a guest of your own.',
        '// try: draw() ~> draw()',
        'Headline: 3 guests, list: 3',
        `console.log('Headline: ' + $('h2').textContent + ', list: ' + document.querySelectorAll('li').length)`,
      ),
      'Frameworks take this last step off your hands: they notice the change and draw by themselves.',
    ),
  ],
  1528: [
    hands(
      'Ada joins at the top',
      'This is a real list with real text fields. The names come from the data, and the notes belong to the fields. Let Ada join and watch where the notes end up.',
      sim(
        'spot',
        {},
        'Ada should be on the list, each note with its own person, and only a single row built anew.',
        'joined=1 mixed=0 born<=1',
      ),
    ),
    hands(
      'How many rows are touched?',
      'A small comparison, as in a library. It’s given two lists and a rule for recognizing rows. At the moment, a row is recognized by its number.',
      js(
        `const before = ["Noor", "Ben", "Mina"]
const after = ["Ada", "Noor", "Ben", "Mina"]

// How is a row recognized? Try: (guest, position) => guest
const keyOf = (guest, position) => position

update(before, after, keyOf)`,
        'Recognize each row by its `guest`. How many rows still have to be touched?',
        'const keyOf = (guest, position) => position ~> const keyOf = (guest, position) => guest',
        'new row: Ada\nrows touched: 1',
        compare,
      ),
    ),
  ],
  1529: [
    hands(
      'Find a home for five things',
      'So far, everything lives in memory. Give each thing a home, and then try it out: reload, send the link, and look through the eyes of somebody else.',
      sim(
        'home',
        {},
        'Choose the homes so that nobody complains, in any of the three tests.',
        'wrong=0',
      ),
    ),
    hands(
      'A link that knows the filter',
      'Mina has chosen a filter and sends Ben the link. On Ben’s side, the page reads everything it needs from the address.',
      js(
        `function makeLink(filter) {
  const url = new URL("https://table.example/dishes")
  // try: url.searchParams.set("show", filter)
  return url.href
}

function openLink(link) {
  const show = new URL(link).searchParams.get("show") ?? "everything"
  console.log(link)
  console.log("Ben sees:", show)
}

openLink(makeLink("vegetarian"))`,
        'Write the filter into the address before the link goes out.',
        '// try: url.searchParams.set("show", filter) ~> url.searchParams.set("show", filter)',
        'https://table.example/dishes?show=vegetarian\nBen sees: vegetarian',
      ),
    ),
  ],
  1530: [
    hands(
      'Mina presses Back',
      'Mina typed “veg”, opened a recipe and enlarged the photo. Decide what each step leaves behind in the history. Then press Back until Mina is out.',
      sim(
        'trail',
        {},
        'Three presses should lead from the photo to the recipe, to the vegetarian list and out, with no surprises.',
        'surprises=0 presses=3 out=1',
      ),
    ),
    hands(
      'Four letters, four pages?',
      'Each letter in the filter puts a new page onto the pile. After that, Back only deletes a letter.',
      js(
        `history.pushState({}, "", "/dishes")

for (const text of ["s", "so", "sou", "soup"]) {
  // change pushState to replaceState
  history.pushState({}, "", "/dishes?show=" + text)
}

history.pushState({}, "", "/dishes/12")

show()
pressBack()   // from the recipe to the list
pressBack()   // and out?`,
        'Let the letters swap the top page with `replaceState`. The second press should lead out of the app.',
        'history.pushState({}, "", "/dishes?show=" + text) ~> history.replaceState({}, "", "/dishes?show=" + text)',
        'Back leads to /dishes?show=soup\nBack leads to news.example',
        pile,
      ),
    ),
  ],
  1531: [
    hands(
      'Paint a tablecloth, then change your mind',
      'Choose a color and tap some squares. The small sheets below are the history. At first, all changes go onto one and the same sheet: try to undo something.',
      sim(
        'timetravel',
        {},
        'Paint at least four squares and undo two of them, with no more than 90 squares in memory.',
        'painted>=4 undone>=2 memory<=90',
      ),
    ),
    hands(
      'The drawer is empty',
      'Before each change, the old table goes into a drawer. At least that’s the plan.',
      js(
        `let table = ["soup", "bread"]
const drawer = []

function add(dish) {
  drawer.push(table)      // try: drawer.push([...table])
  table.push(dish)
}

add("pie")
console.log("table: ", table.join(", "))

table = drawer.pop()      // undo
console.log("undone:", table.join(", "))`,
        'Put a real copy into the drawer: `[...table]`.',
        'drawer.push(table)  ~> drawer.push([...table])  ',
        '/undone: soup, bread$/',
      ),
      'Without the dots, the drawer holds the same list a second time, with the pie already in it.',
    ),
  ],
  1532: [
    hands(
      'Drive the page into nonsense',
      'Three switches make eight screens, and the dashed ones make no sense. Search, let it fail, search again: how quickly do you get there? Then build it with one word.',
      sim(
        'ghosts',
        {},
        'Get through five events, one of them a failure, without seeing a single screen that makes no sense.',
        'events>=5 failures>=1 ghosts=0',
      ),
    ),
    hands(
      'A map of all the ways',
      'For each state, the table says which events lead where. An event that isn’t in the table does nothing. After an error, though, it’s a dead end.',
      js(
        `const map = {
  empty:   { search: "loading" },
  loading: { answer: "found", error: "failed" },
  found:   { search: "loading" },
  failed:  { },               // try: { search: "loading" }
}

let state = "empty"
for (const event of ["search", "error", "search", "answer"]) {
  state = map[state][event] ?? state
  console.log(event.padEnd(7), "->", state)
}`,
        'Add a way out of `failed`, so that people can search again.',
        'failed:  { }, ~> failed:  { search: "loading" },',
        '/answer +-> found$/',
      ),
      'The whole behavior of the page is in four lines, and you can read it aloud.',
    ),
  ],
  1533: [
    hands(
      'Five phones, five stories',
      'Below each name, you can see what that person did last. Change the app, and watch whose phone comes around to the truth.',
      sim('liar', {}, 'Make all five phones show what’s really true.', 'right>=5'),
    ),
    hands(
      'Who’s bringing the first dish?',
      'The guests are in the order in which they said yes, and the first one brings the starter. Somewhere on the page, there’s also a list in alphabetical order.',
      js(
        `const guests = ["Noor", "Ben", "Mina"]   // in order of saying yes

function alphabetical(list) {
  return list.sort()       // try [...list].sort()
}

console.log("starter:", guests[0])
console.log("A to Z: ", alphabetical(guests).join(", "))
console.log("starter:", guests[0])`,
        'Sort a copy, so that the original order stays as it was.',
        'return list.sort()  ~> return [...list].sort()  ',
        'starter: Noor\nA to Z:  Ben, Mina, Noor\nstarter: Noor',
      ),
      '`sort` changes the list itself. A page that only wanted to show something had rewritten the truth.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
