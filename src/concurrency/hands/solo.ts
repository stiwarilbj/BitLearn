import { hands, sim, type Page } from '../../read/model.ts'
import { js, threads } from '../../run/model.ts'

const minutes = `import asyncio
import time
nap = time.sleep
begin = time.perf_counter()

def minutes():
    return round(time.perf_counter() - begin)
`
// In these programs, a tenth of a second counts as one second.
const clock = `
const begin = performance.now()
const clock = () => Math.round((performance.now() - begin) / 100)
const sleep = (secs) => new Promise((done) => setTimeout(done, secs * 100))
`

export default {
  1833: [
    hands(
      'Five puppets, one Pim',
      'Every puppet needs two minutes of glue, ten minutes to dry, and three minutes of paint. Tap a puppet, and Pim does the next thing it needs.',
      sim('onepair', {}, 'Finish all *5* puppets within *27* minutes.', 'done<=27 puppets=5'),
    ),
    hands(
      'Stare at it, or let go?',
      'Three puppets, one thread. `nap(10)` holds on to the thread for ten minutes. `await asyncio.sleep(10)` says: “Wake me in ten minutes, somebody else may go on until then.”',
      threads(
        `async def puppet(name):
    print(minutes(), "glue the", name)
    nap(10)              # try: await asyncio.sleep(10)
    print(minutes(), "paint the", name)

async def main():
    jobs = [puppet("fox"), puppet("king"), puppet("owl")]
    await asyncio.gather(*jobs)
    print("Done after", minutes(), "minutes")

asyncio.run(main())`,
        'Replace `nap(10)` with `await asyncio.sleep(10)`.',
        'nap(10)              # try: await asyncio.sleep(10) ~> await asyncio.sleep(10)',
        'Done after 10 minutes',
        minutes,
      ),
      'Ten minutes instead of thirty, and there’s still only one thread. Now give the list ten more puppets. The time stays the same.',
    ),
  ],
  1834: [
    hands(
      'Spell it with three words',
      'Six lines print one letter each. Tap a line to choose when: right now, as soon as the script is done, or later. The lines themselves stay where they are.',
      sim('whatfirst', {}, 'Make the script print *STRING*.', 'right=1'),
    ),
    hands(
      'The dragon is too early',
      'This is real JavaScript in your browser. Four lines, and they don’t print from top to bottom. The dragon should only roar when the fox is already there.',
      js(
        `console.log('The king sits down')

setTimeout(() => {
  console.log('The fox comes in')
}, 0)                      // later, even with 0

Promise.resolve().then(() => {
  console.log('The dragon roars')    // next
})

console.log('The curtain opens')`,
        'Let the dragon roar after the fox, without moving any line.',
        'Promise.resolve().then(() => { ~> setTimeout(() => {',
        'The fox comes in\nThe dragon roars',
      ),
      'With the same `setTimeout`, they line up, and first come, first served. The `0` doesn’t mean “now”. It means “not before that”.',
    ),
  ],
  1835: [
    hands(
      'Four lines and three seconds',
      'A page needs four things. With `await`, the script stops at that line until the answer is here. Tap a line to take it away, or move the line up with the arrow.',
      sim(
        'together',
        {},
        'Have the page ready after *3* seconds, without asking too early.',
        'time<=3 broken=0',
      ),
    ),
    hands(
      'Start first, wait later',
      'Three real waits in your browser. For this program, a tenth of a second counts as one second. So far, each line waits for the one above.',
      js(
        `const load = async (what, secs) => {
  await sleep(secs)
  console.log('Second ' + clock() + ':', what)
}

// Each await holds up the lines below it
await load('scenery', 1)
await load('music', 2)
await load('puppets', 3)

console.log('Ready after ' + clock() + ' s')`,
        'Start all three at once: `await Promise.all([ … ])` with commas instead of three awaits.',
        "await load('scenery', 1) ~> await Promise.all([load('scenery', 1),\nawait load('music', 2) ~> load('music', 2),\nawait load('puppets', 3) ~> load('puppets', 3)])",
        'Ready after 3 s',
        clock,
      ),
      'As long as the longest one, and not as long as all of them together. Nothing got quicker. They only wait at the same time.',
    ),
  ],
  1836: [
    hands(
      'A speech with little breaks',
      'The browser has one thread for everything. While it calculates a long speech, nobody can move the dragon or answer a tap. Cut the speech into pieces and watch it in slow motion.',
      sim(
        'holdup',
        {},
        'Let no tap wait more than *50* ms, and make the speech at most *5%* longer.',
        'worst<=50 extra<=5',
      ),
    ),
    hands(
      'Does the bell get a turn?',
      'A bell rings every ten milliseconds. At the same time, twenty pieces of real work run in your browser, for ten milliseconds each. How often do you hear the bell?',
      js(
        `let rings = 0
const bell = setInterval(() => rings++, 10)

for (let piece = 0; piece < 20; piece++) {
  workHard(10)            // ten milliseconds of work
  // await breath()       // lets others have a turn
}

console.log('Rings during the work:', rings)
clearInterval(bell)`,
        'Take a breath after each piece: remove the two slashes in front of `await`.',
        '// await breath()       // lets others have a turn ~> await breath()',
        '/^Rings during the work: ([5-9]|\\d\\d)$/',
        `const breath = () => new Promise((done) => setTimeout(done, 0))
const workHard = (ms) => {
  const end = performance.now() + ms
  while (performance.now() < end);
}`,
      ),
      'Without a breath, the bell doesn’t ring even once, although it’s set to every ten milliseconds. It’s not broken. It just never gets a turn.',
    ),
  ],
  1837: [
    hands(
      'Typing “fox”',
      'Three letters, three requests. Each answer takes as long as you say. The last bar shows what the page displays, and red means that it doesn’t match the search box.',
      sim(
        'lateanswer',
        {},
        'Slow down an answer so that the *wrong* result stays. Then repair the page without changing the times.',
        'wrong=1 right=1',
      ),
    ),
    hands(
      'Take a number',
      'Every search takes a number. When the answer comes, the function can check whether its number is still the newest. The first answer takes three times as long as the last.',
      js(
        `let newest = 0

async function search(word, secs) {
  const number = ++newest
  const result = await ask(word, secs)
  // if (number !== newest) return     // too late
  console.log('Show:', result)
}

search('f', 3)       // the slowest one
search('fo', 2)
search('fox', 1)`,
        'Let old answers go: remove the slashes in front of `if`.',
        '// if (number !== newest) return     // too late ~> if (number !== newest) return',
        '/^Show: 12 puppets for fox$(?!\\n)/',
        clock +
          `const ask = async (word, secs) => {
  await sleep(secs)
  return { f: '61 puppets for f', fo: '20 puppets for fo', fox: '12 puppets for fox' }[word]
}`,
      ),
      'One line, and it only works because of the `await` above it. In between, time has passed, and the world may look different.',
    ),
  ],
  1838: [
    hands(
      'The printer has ten slots',
      'Forty posters need between one and seven seconds each. Every bar is a poster, and every row is a slot. The printer refuses everything that’s more than ten at once.',
      sim(
        'fewatatime',
        {},
        'Print all *40* within *14* seconds, without a single refusal.',
        'refused=0 time<=14',
      ),
    ),
    hands(
      'Ten helpers, one pile',
      'All helpers take from the same pile. Whoever’s done takes the next poster, until nothing’s left. That’s the whole trick. Too many helpers make the printer angry, though.',
      js(
        `const pile = range(40)
const helpers = 40              // the printer takes 10

async function help() {
  while (pile.length > 0) {
    const poster = pile.pop()
    await print(poster)         // refused if it's too full
  }
}

await Promise.all(range(helpers).map(help))
console.log('Printed:', printed, '- refused:', refused)`,
        'Work with `10` helpers.',
        'const helpers = 40 ~> const helpers = 10',
        'Printed: 40 - refused: 0',
        clock +
          `const range = (n) => Array.from({ length: n }, (_, i) => i)
let printed = 0, refused = 0, busy = 0
const print = async (poster) => {
  if (busy >= 10) return refused++
  busy++
  await sleep(0.2 + (poster % 4) / 10)
  busy--
  printed++
}`,
      ),
      'Two helpers never take the same poster, although nobody has a lock. Between `pile.length` and `pile.pop()`, there’s no `await`, so nobody can get in between.',
    ),
  ],
  1839: [
    hands(
      'Who’s still running?',
      'The show has started the music, a scene and the lights, and the scene has started two puppets. Tap somebody to let them fall over.',
      sim(
        'nostrings',
        {},
        'Get at least *3* loose ends. Then tie them up and let the same one fall over.',
        'loose>=3 tied=1 left=0 fell=1',
      ),
    ),
    hands(
      'Lights off, music still playing?',
      '`async with` is a frame: it only ends when everything that was started in it has ended. But the music isn’t started in it. It’s just thrown into the air.',
      threads(
        `async def scene():
    await asyncio.sleep(3)
    print(minutes(), "The scene is over")

async def music():
    await asyncio.sleep(5)
    print(minutes(), "The last note fades away")

async def main():
    async with asyncio.TaskGroup() as evening:
        evening.create_task(scene())
        asyncio.create_task(music())   # not in the group
    print(minutes(), "Lights off")

asyncio.run(main())`,
        'Start the music in the group too: `evening.create_task(music())`.',
        'asyncio.create_task(music())   # not in the group ~> evening.create_task(music())',
        '5 The last note fades away\n5 Lights off',
        minutes,
      ),
      'Before, the music simply broke off in the middle, without any error. Now the frame guarantees that nothing’s left when it closes.',
    ),
  ],
} as Record<number, [Page, Page]>
