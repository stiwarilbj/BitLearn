import { hands, sim, type Page } from '../../read/model.ts'
import { web } from '../measure.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1185: [
    hands(
      'Eight hours to find the truth',
      'A bus company wants a new app. You have eight hours for research, and each method uncovers different cards. Some of the first answers turn out to be wrong later.',
      sim(
        'said',
        { hours: 8 },
        'Find out seven true things in eight hours, and be left with no false one.',
        'real>=7 wrong=0 hours<=8',
      ),
    ),
    hands(
      'Said and done, side by side',
      'One table holds the answers to a survey, and the other one shows how many hours before the ride people really bought. The query puts them next to each other.',
      sql(
        `-- Who said they'd plan ahead, and who did?
SELECT a.would_plan,
       COUNT(*) AS riders,
       SUM(t.hours_before >= 1) AS planned_ahead
FROM answers a
JOIN tickets t ON t.rider = a.rider
GROUP BY a.would_plan`,
        'An hour isn’t much of a plan. Count tickets bought at least `24` hours before.',
        'hours_before >= 1 ~> hours_before >= 24',
        'yes | 6 | 1',
        `answers(rider, would_plan): Ana, yes; Ben, yes; Cy, no; Dee, yes; Eli, yes; Fay, no; Gus, yes; Hal, yes
tickets(rider, hours_before): Ana, 0; Ben, 2; Cy, 0; Dee, 30; Eli, 0; Fay, 1; Gus, 3; Hal, 0`,
      ),
    ),
  ],
  1186: [
    hands(
      'Four sheets of paper',
      'Every dashed spot on the sheets can be tapped, and most of them lead nowhere yet. Connect them, and then let somebody try to buy a ticket.',
      sim(
        'paper',
        { ways: [1, -1, -1, 0, -1, -1, -1] },
        'Leave no spot without a way on, and get the person all the way to “Done”.',
        'dead=0 done=1',
      ),
    ),
    hands(
      'A prototype in fifteen lines',
      'Every screen is a name with a few taps, and each tap leads to another screen. That’s enough to try out a flow. The test person taps on Help first, as people do.',
      js(
        `const screens = {
  start: { buy: "choose", help: "help" },
  choose: { salem: "pay", back: "start" },
  pay: { pay: "done", back: "choose" },
  help: {},
  done: { again: "start" },
}

// Somebody taps these words, one after the other.
let here = "start"
for (const tap of ["help", "back", "buy", "salem", "pay"]) {
  const next = screens[here][tap]
  console.log(here, "+", tap, "=", next ?? "nothing happens")
  here = next ?? here
}
console.log("The person ends up on:", here)`,
        'Give the help page a way back: `{ back: "start" }`.',
        'help: {}, ~> help: { back: "start" },',
        'The person ends up on: done',
      ),
    ),
  ],
  1187: [
    hands(
      'Watch five people, repair, repeat',
      'There are 20 problems in this app. The bars on top show how likely each one is to be noticed. Watch a group, repair what they found, and invite the next one.',
      sim(
        'testers',
        { n: 5, rate: 31 },
        'Get down to one problem or none, with no more than 15 people in all.',
        'left<=1 people<=15',
      ),
    ),
    hands(
      'The formula behind the five',
      'If one person notices a problem with a chance of 31%, they miss it with 69%. Two people both miss it with 69% of 69%. What everybody misses stays hidden.',
      python(
        `notices = 0.31   # the chance that one person hits a problem
misses = 1 - notices

for people in [1, 2, 5, 10, 15]:
    all_miss = misses ** people
    found = round(100 * (1 - all_miss))
    bar = "#" * (found // 5)
    print(f"{people:2} people find {found:3} of 100 {bar}")

# A problem that few people have is noticed less often.`,
        'What about problems that only one person in ten runs into? Set `notices` to `0.10`.',
        'notices = 0.31 ~> notices = 0.10',
        ' 5 people find  41 of 100',
      ),
    ),
  ],
  1188: [
    hands(
      'Three rules, one small window',
      'This message breaks three of the ten rules: it speaks in codes, it’s hard to read, and it leaves only one way out. The page checks itself while you repair it.',
      web(
        `<style>
  body { font-family: sans-serif; margin: 16px }
  .why { color: #c9c9c9 }  /* can you read this? */
</style>

<!-- Use people's words, and offer a way back. -->
<h3>Error 0x41</h3>
<p class="why">Your card wasn’t charged.</p>
<button>OK</button>`,
        'Write what happened, darken the gray to `#444444`, and offer “Try again” and “Back”.',
        'Error 0x41 ~> We couldn’t reach your bank\n#c9c9c9 ~> #444444\n<button>OK</button> ~> <button>Try again</button> <button>Back</button>',
        'Rules kept: 3 of 3',
        `const ok = { 'real words': !/error|0x|\\d{2}/i.test($('h3').textContent), 'readable text': ratio('.why') >= 4.5, 'a way back': document.querySelectorAll('button').length > 1 }
const kept = Object.keys(ok).filter((k) => ok[k])
console.log('Rules kept: ' + kept.length + ' of 3' + (kept.length ? ' (' + kept.join(', ') + ')' : ''))`,
      ),
    ),
    hands(
      'Ten sentences, one number',
      'The System Usability Scale has been around since 1986. After a test, people rate ten sentences from 1 to 5, and good and bad sentences take turns. The average of all products is about 68.',
      python(
        `# Answers to ten sentences, 1 = no, 5 = yes
before = [3, 3, 3, 2, 3, 3, 3, 3, 3, 3]
after = [4, 2, 4, 1, 4, 2, 4, 2, 4, 2]
answers = before

points = 0
for number, answer in enumerate(answers, start=1):
    if number % 2 == 1:   # good: "It was easy to use"
        points += answer - 1
    else:                 # bad: "It was too complicated"
        points += 5 - answer

score = points * 2.5
print("score:", score, "of 100")
print("better than most" if score > 68 else "below average")`,
        'Look at the answers from `after` the repair.',
        'answers = before ~> answers = after',
        'score: 77.5 of 100',
      ),
    ),
  ],
  1189: [
    hands(
      'Get fooled a hundred times',
      'Both buttons are exactly the same here: 5 of 100 people buy with either. Run the test and watch the lines wobble. Then run it a hundred times.',
      sim(
        'versions',
        { lift: 0, visitors: 500, peek: false },
        'Find the habit that lets equal buttons produce a “winner” in at least 15 of 100 tests.',
        'fooled>=15 lift=0',
      ),
    ),
    hands(
      'How many visitors do you need?',
      'The smaller the difference you’re looking for, the more visitors it takes, and it grows with the square. The program uses a rule of thumb that many teams work with.',
      python(
        `buys_now = 5.0    # of 100 visitors
hoped_for = 5.5   # of 100 visitors
visitors_a_day = 800

rate = buys_now / 100
step = (hoped_for - buys_now) / 100

# Half the step takes four times as many people.
needed = 16 * rate * (1 - rate) / step ** 2
days = 2 * needed / visitors_a_day

print(round(needed), "visitors for each version")
print("That takes", round(days), "days.")`,
        'You’ve got a bolder idea, and hope for `7.5` buyers of 100.',
        'hoped_for = 5.5 ~> hoped_for = 7.5',
        '1216 visitors for each version',
      ),
    ),
  ],
  1190: [
    hands(
      'Six screens, one button',
      'Four of the six screens have a copy of their own. Tap a screen to link it to the shared button, and then change that one with the sliders.',
      sim(
        'tokens',
        { linked: [0, 2] },
        'Turn every button green, all of them the same, with a contrast of at least 4.5 to 1.',
        'kinds=1 hue>=110 hue<=170 ratio>=4.5',
      ),
    ),
    hands(
      'A function that draws buttons',
      'In code, a shared part is often a function: text goes in, and a finished button comes out. One of the three buttons was copied by hand, and it looks a bit off.',
      web(
        `<div id="app" style="font-family: sans-serif"></div>

<script>
  // Every button in the app comes from here.
  const button = (text) => \`<button style="border: 0;
    background: royalblue; color: white; padding: 10px;
    border-radius: 4px">\${text}</button>\`

  const copied = \`<button style="border: 0;
    background: slateblue; color: white; padding: 7px"
    >Send</button>\`

  app.innerHTML = \`
    <p>Login \${button("Sign in")}</p>
    <p>Cart \${button("Pay")}</p>
    <p>Help \${copied}</p>\`
</script>`,
        'Use `button("Send")` on the help page. Then change the corners in the function.',
        '<p>Help ${copied}</p> ~> <p>Help ${button("Send")}</p>',
        '3 buttons, 1 kind',
        `const all = [...document.querySelectorAll('button')], kinds = new Set(all.map((b) => { const c = getComputedStyle(b); return c.backgroundColor + c.paddingTop + c.borderTopLeftRadius })).size
console.log(all.length + ' buttons, ' + kinds + (kinds === 1 ? ' kind' : ' kinds'))`,
      ),
    ),
  ],
  1191: [
    hands(
      'Take the tricks out',
      'A thousand people want to cancel. Five tricks hold most of them back, and this month’s number looks great. Watch the number for the whole year while you take them away.',
      sim(
        'tricks',
        {},
        'Make leaving as easy as joining: two steps, and a year that ends in the black.',
        'steps<=2 year>0',
      ),
    ),
    hands(
      'What does a tired person pay?',
      'It’s late, and somebody presses “Continue” without reading a word. The page tries that out after each change. One small word in the code adds 24 dollars to the bill.',
      web(
        `<p>Flight to Oslo: $89</p>
<!-- "checked" means that it is chosen already. -->
<label>
  <input type="checkbox" id="extra" checked>
  Travel insurance: $24
</label>
<p><button id="go">Continue</button></p>
<b id="bill"></b>

<script>
  go.onclick = () => {
    const price = 89 + (extra.checked ? 24 : 0)
    bill.textContent = "You pay $" + price
  }
</script>`,
        'Delete the word `checked` in the tag. People can still choose the insurance.',
        'id="extra" checked> ~> id="extra">',
        'pays $89',
        `document.body.style.font = '16px sans-serif'
go.click()
console.log('Whoever doesn’t read pays ' + bill.textContent.match(/\\$\\d+/)[0] + (extra.checked ? ', with insurance nobody asked for' : ', for the flight they wanted'))`,
      ),
    ),
  ],
  1192: [
    hands(
      'Nine hours for the parking app',
      'You know the cause: six seconds of silence at the edge of the network. Now choose the repairs. The new logo that the boss would like is on the list as well.',
      sim(
        'repairs',
        { scene: 'parking', budget: 9 },
        'Get down to 4 double payments in 100, within nine hours.',
        'wrong<=4 hours<=9',
      ),
    ),
    hands(
      'Find the people who paid twice',
      'Before the app gets better, 41 people should get their money back. Each row is one payment, with the second at which it arrived. Somebody who parks again later isn’t a mistake.',
      sql(
        `-- Several payments for the same car
SELECT plate,
       COUNT(*) AS payments,
       MAX(at_second) - MIN(at_second) AS seconds_apart
FROM payments
GROUP BY plate
HAVING COUNT(*) >= 1
ORDER BY seconds_apart`,
        'Keep only cars with more than one payment: `> 1`. Which of them get a refund?',
        'HAVING COUNT(*) >= 1 ~> HAVING COUNT(*) > 1',
        '/seconds_apart\\s+KLM/',
        'payments(plate, at_second): BLN 512, 100; KLM 77, 130; BLN 512, 108; XYZ 9, 200; KLM 77, 136; ROM 41, 300; XYZ 9, 7500; OSL 3, 410; TKY 88, 505',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
