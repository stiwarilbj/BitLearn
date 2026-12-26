import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  compare,
  columns,
  tiles,
  story,
  labels,
  strip,
  lengths,
  mock,
  branch,
  code,
  ruler,
  note,
  steps,
  runs,
  talk,
  versus,
} from '../../read/model.ts'

const room = (n: number) => Math.round(160 + 2 * n)
export default {
  1510: lesson(
    [
      page(
        'You send text, it sees a tree',
        `Six friends plan a dinner, and somebody builds a small web page for it. It starts as a plain text file: words for people, with signs for the browser in between, such as \`<ul>\` for a list. That mix is called [[markup]].

A browser can’t do much with a long row of letters. So it reads them once, from front to back, and builds a tree. The page holds a list, the list holds entries, an entry holds a word. This tree is the [[DOM]], and from now on everything happens to the tree. The text has done its job.`,
        branch('body{h2{Saturday};ul{li{Soup};li{Bread}}}'),
      ),
      page(
        'It starts before the text is complete',
        `The file arrives in pieces, and the browser doesn’t wait for the end. It works through the letters as they come in.`,
        walk(
          'Letters=The first piece has arrived. So far it’s only a row of characters.|Signs=The browser cuts it up: here’s a tag, here’s a word, here’s another tag.|Branches=Every opening tag grows a new branch. A closing tag goes back down to where it came from.|First picture=The upper half of the tree is enough for a first picture, while the rest is still on its way.',
          (i) =>
            [
              code('<h2>Saturday</h2><ul><li>So'),
              strip('<h2>|Saturday|</h2>|<ul>|<li>', [0, 2, 3, 4]),
              branch('body{h2{Saturday};ul{li}}'),
              mock('page table.example', 'h Saturday\np • Soup\nquiet …'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Good manners toward bad text',
        `Leave out a bracket in a program, and nothing runs at all. A web page is different. From the first days on, pages were written by people who weren’t programmers, and a browser that refused them would have been thrown out.

So browsers repair. For a long time each one did it in its own way, and the same page looked different everywhere. Today the repairs are part of the HTML standard, step by step, down to the strangest cases. Every browser grows the same tree from the same bad text.`,
        compare(
          'A program=One bracket is missing. It stops and points at a line.',
          'A web page=Half of the tags are missing. It grows the tree that you probably meant.',
        ),
      ),
      page(
        'Two views of one page',
        `Your browser can show you the page in two ways, and people mix them up all the time. One is a letter, the other is a living thing.`,
        flip(
          'View source=This is the text that the server sent. It never changes, whatever happens on the screen.',
          'Inspector=This is the tree as it is right now: repaired, and with everything that a program has added since.',
          code('<ul id="dishes">\n</ul>\n<script src="app.js"></script>', [0, 1], 'an empty list'),
          code(
            '<ul id="dishes">\n  <li>Soup</li>\n  <li>Bread</li>\n</ul>',
            [1, 2],
            'filled in by app.js',
          ),
        ),
      ),
    ],
    [
      page(
        'The tree is the page',
        `Rules for colors look for branches of this tree. A click lands on one of its leaves. A screen reader walks along it from top to bottom. Whenever something looks odd, the first question is therefore simple: is the tree what you think it is?`,
        cheat(
          'What to remember about the tree',
          'Text or tree?: The source is the text. The inspector shows the tree|Missing endings: The browser closes them for you, by fixed rules|Not every place is allowed: A paragraph can’t hold another paragraph|Extra guests: `html`, `head`, `body` and `tbody` appear even if you never wrote them',
        ),
      ),
    ],
  ),
  1511: lesson(
    [
      page(
        'Three rules, one button',
        `A rule in [[CSS]] has two halves. The front half says whom it speaks to, the back half says what they should look like. Nothing keeps two rules from speaking to the same button, and on a real page a dozen of them often do.

They can’t all win. The procedure that settles the matter is the C in CSS, the [[cascade]]. It doesn’t ask who wrote their rule first, or who needs it more. Mostly, it asks who described the button more exactly.`,
        code(
          'button {background: gray}\n.card button {background: blue}\n.join {background: green}',
          [1],
          'All three fit. The button turns blue.',
        ),
      ),
      page(
        'Three numbers decide',
        `Count what a rule names: first the IDs, then the classes, then the tags. These three numbers are its [[specificity]]. Browsers compare them from left to right, like the digits of a house number.`,
        choose(
          'button|.join|.card .join|#join',
          [
            'The rule {} names one tag. Almost anything beats that.',
            'The rule {} names one class, and wins against any number of tags.',
            'The rule {} names two classes. That’s more exact than one.',
            'The rule {} names an ID. No number of classes gets past it, which makes it hard to change later.',
          ],
          (i) =>
            strip(['0|0|1', '0|1|0', '0|2|0', '1|0|0'][i], [[2], [1], [1], [0]][i], 'IDs|classes|tags'),
        ),
      ),
    ],
    [
      page(
        'How shouting spreads',
        `There’s an emergency exit. A rule with \`!important\` wins against every normal rule, and it’s tempting on a Friday afternoon.`,
        story(
          'March=A button won’t turn green. Somebody adds `!important`, and it works.|May=The dark theme needs another color. It has to shout as well.|July=A holiday banner comes along. Two rules shout now, so it needs an ID and a shout.|October=Nobody knows anymore why a color is what it is. Every change breaks another page.',
        ),
      ),
      page(
        'Some things are handed down',
        `What if no rule fits at all? Then a few properties look to the parent for an answer. This is [[inheritance]], and it’s why you set the font once and not two hundred times.`,
        parts(
          'nest',
          'body=`font` and `color` are set here. Everything inside gets them, unless it says something else.|.card=Has a border and some padding. Those stay here. A child with a copy of every border would look terrible.|p=Says nothing about its color, so it takes the one from `body`.|button=Form controls are stubborn. They bring their own font, until you write `font: inherit`.',
        ),
      ),
    ],
    [
      page(
        'Rules that stay calm',
        `The aim isn’t to win every argument. It’s to have so few of them that the last line in the file simply counts. Large projects keep nearly all rules at a single class, and put them into layers with a fixed order.`,
        cheat(
          'Who wins?',
          'Shouting: `!important` beats everything normal. Keep it for real emergencies|In the tag itself: `style="…"` beats all rules in files|Weight: IDs, then classes, then tags. The first difference decides|A tie: The later rule wins|Layers: With `@layer`, the order of the layers counts first, and weight only within one',
        ),
      ),
    ],
  ),
  1512: lesson(
    [
      page(
        'Four boxes in one',
        `Look at any page and forget the words. What’s left are boxes: the page, the card on it, the button in the card. Each of them is really four boxes, one inside the other. Together they’re the [[box model]].

The names are worth learning once, because half of all layout trouble is a mix-up between two of them. Padding is inside the border and gets the color of the box. Margin is outside, belongs to nobody, and is always see-through.`,
        labels(
          'nest',
          'Margin=Distance to the neighbors. See-through.|Border=The line around it.|Padding=Air between the line and the words, in the color of the box.|Content=The words themselves.',
        ),
      ),
      page(
        'When is half more than half?',
        `Two cards should stand side by side in a row of 320 pixels. So each gets a width of 50%. Then you add some air inside.`,
        dial(
          'Padding',
          '0|8|*16|24',
          (n) =>
            n
              ? `With {} pixels of padding on each side, a card is ${room(n)} pixels wide, and two of them need ${2 * room(n)}. The second one drops down.`
              : 'With {} pixels of padding, both fit exactly: 160 and 160. The words stick to the edge, though.',
          (n) => columns(`Room:320|Two cards:${2 * room(n)}`, ' px'),
        ),
      ),
    ],
    [
      page(
        'Width of what, exactly?',
        `In the original rules of CSS, \`width\` means the content alone. Padding and border come on top. That’s logical and nearly always inconvenient, since you measure a cupboard on the outside and not by the space for the shirts.

One property changes the meaning. With [[box-sizing]] set to \`border-box\`, the width is the whole box, and the content gets what’s left. Almost every project now starts with this line, for all elements at once.`,
        compare(
          'content-box=160 for the content, 32 for padding, 4 for the border. All in all, 196.',
          'border-box=160 all in all. The content gets the 124 that remain.',
          strip('pad|content 160|pad', [1]),
          strip('pad|content 124|pad', [0, 1, 2]),
        ),
      ),
      page(
        'Margins that swallow each other',
        `One more surprise is waiting between two paragraphs. The upper one asks for 30 pixels of distance below, the lower one for 20 pixels above.`,
        flip(
          'What you’d expect=30 and 20 make 50 pixels of empty space.',
          'What you get=The larger one wins, and the gap is 30. Vertical margins of neighbors fold into one.',
          columns('Upper:30|Lower:20|Gap:50', ' px'),
          columns('Upper:30|Lower:20|Gap:30', ' px'),
        ),
      ),
    ],
    [
      page(
        'Let the parent keep the distance',
        `Folding margins once made sense for long texts. For a row of cards, they’re one more thing to remember. Today the usual answer is \`gap\`: the parent says how far apart its children stand, and the children don’t need to know about each other.`,
        cheat(
          'Boxes without surprises',
          'First line: `* { box-sizing: border-box }`|Air inside: `padding`, in the color of the box|Air between neighbors: `gap` on the parent|Percent: Always of the parent’s content, never of the screen|Something sticks out?: Add up all four boxes before you hide the edge',
        ),
      ),
    ],
  ),
  1513: lesson(
    [
      page(
        'A row is a negotiation',
        `The bar at the top of the dinner page has three parts: a logo, a search field and a button. On a wide screen there’s too much room, on a phone too little. Someone has to stretch, and someone has to give way.

With [[flexbox]], the parts negotiate. Each one names three things: how wide it would like to be, how much of the leftover space it wants, and how willing it is to give some up. The browser does the arithmetic again each time the width changes.`,
        tiles(
          ':ruler: basis=“I’d like to be 120 pixels wide.”|grow=“If there’s room left, I’ll take two shares of it.”|shrink=“If it gets tight, I’ll give way first.”',
        ),
      ),
      page(
        'Dealing out the rest',
        `Here’s a row of 500 pixels. The logo wants 60, the search field 120 and the button 90, and there are no gaps. How does the browser divide it?`,
        walk(
          'Wishes=First, everybody gets what they asked for. That’s 270 pixels.|Leftovers=500 minus 270 leaves 230 pixels. Without `grow`, they stay empty at the end of the row.|Shares=The search field has `grow: 1`, the others 0. So one single share is dealt out, and it’s worth 230.|Result=The search field ends up at 120 + 230 = 350. Logo and button haven’t moved a pixel.',
          (i) =>
            columns(
              [
                'Logo:60|Search:120|Join:90',
                'Logo:60|Search:120|Join:90|Empty:230',
                'Logo:0|Search:230|Join:0',
                'Logo:60|Search:350|Join:90',
              ][i],
              ' px',
            ),
        ),
      ),
    ],
    [
      page(
        'Nobody gets smaller than their longest word',
        `A row overflows although everybody is willing to shrink. This bug has cost many people an afternoon. The reason is a hidden floor: a part of a flex row never gets smaller than its content, and a long name without spaces counts as one piece.

The way out is to lower the floor yourself, with \`min-width: 0\`. Then the name can be cut with three dots, and the button next to it stays on the screen.`,
        compare(
          'min-width: auto=The name keeps its full length and pushes the button out.',
          'min-width: 0=The name gives way. The button stays where fingers expect it.',
          mock('card', 'row Maximiliana-Alexandrina | +'),
          mock('card', 'row Maximiliana-A… | :check:'),
        ),
      ),
      page(
        'Along the row, and across it',
        `Two properties place things in a row, and their names are easy to mix up. One works along the direction of the row, the other across it.`,
        choose(
          'justify-content: center|justify-content: space-between|align-items: center|align-items: stretch',
          [
            'With {}, the parts gather in the middle of the row.',
            'With {}, the first part goes to the left edge, the last one to the right, and the space lies in between.',
            'With {}, a small icon and a tall field share one middle line.',
            'With {}, all parts become as tall as the tallest one. That’s the starting value.',
          ],
          (i) =>
            [
              strip('-|logo|field|join|-', [1, 2, 3]),
              strip('logo|-|field|-|join', [0, 2, 4]),
              versus('Along: left as it was', 'Across: icon in the middle; field in the middle'),
              versus('Along: left as it was', 'Across: icon stretched; field as it was'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'One row, any width',
        `With these three numbers, a bar works on every screen without a single special case. The only thing left to decide is what matters to people. A button that they came for shouldn’t shrink, and a search field is happy with whatever is left.`,
        cheat(
          'Flex, in short',
          'Takes the rest: `flex: 1`|Never changes: `flex: none`|Cut a long text: `min-width: 0` on the part that holds it|Start a second row: `flex-wrap: wrap`|Push to the far end: `margin-left: auto`',
        ),
      ),
    ],
  ),
  1514: lesson(
    [
      page(
        'The screen that nobody planned for',
        `Once, a designer drew a page for a phone and another one for a computer. Then tablets came, foldable phones, a browser window that takes a third of a wide screen, and a TV in a community kitchen.

You can write a special rule for each width. The list gets longer every year, and it’s always one device behind. It’s better to describe what a card needs, and to let the browser work out how many fit.`,
        ruler('360:phone|800:tablet|1280:laptop|1920:TV', 'px'),
      ),
      page(
        'Counting columns',
        `[[Grid]] divides an area into columns and rows. You don’t have to say how many. It’s enough to name the smallest width at which a card still makes sense.`,
        dial(
          'At least',
          '150|200|*250|400',
          (n) => {
            const c = Math.floor((800 + 16) / (n + 16))
            return `If a card needs at least {} pixels, a tablet with 800 pixels gets ${c === 1 ? 'one column' : c + ' columns'}, and each is ${Math.round((800 - 16 * (c - 1)) / c)} pixels wide.`
          },
          (n) => strip(Array.from({ length: Math.floor(816 / (n + 16)) }, () => 'dish').join('|')),
        ),
      ),
    ],
    [
      page(
        'A share of what’s left',
        `The unit \`fr\` is short for fraction. It isn’t a length but a share: first all fixed widths are taken off, and then the rest is divided. In \`200px 1fr 2fr\`, a row of 800 pixels leaves 600, so one share is 200 pixels and two are 400.

That’s the difference from percent. Three columns of 33% plus two gaps are too wide. Three columns of \`1fr\` always fit, because the gaps have been taken off before anybody shares.`,
        lengths(
          '200px, fixed:200|1fr, one share:200|2fr, two shares:400',
          'px',
          'A row of 800 pixels, without gaps',
        ),
      ),
      page(
        'Three dishes on a very wide wall',
        `Early in the week, only three dishes are on the list. The wall has room for seven. What happens to the four empty places?`,
        flip(
          'auto-fit=The empty places are closed. Three cards stretch across the whole wall, and a photo of bread becomes a mural.',
          'auto-fill=The empty places stay. Three cards of a normal size stand on the left, and the next dish will simply join them.',
          strip('soup|bread|pie', [0, 1, 2]),
          strip('soup|bread|pie|-|-|-|-', [0, 1, 2]),
        ),
      ),
    ],
    [
      page(
        'Ask the box, not the screen',
        `The same card may stand in a wide list and in a narrow side column, on one and the same screen. A rule about the screen can’t tell the two apart. A [[container query]] can: it asks how wide the box is in which the card has landed.`,
        cheat(
          'Layouts that look after themselves',
          'A list of cards: `repeat(auto-fill, minmax(160px, 1fr))`|Shares: `1fr` divides what’s left after gaps and fixed widths|One row, different parts: Flexbox. Rows and columns that line up: Grid|Depends on its place?: `@container` instead of `@media`|Zoom to 200%: A quick test for everything above',
        ),
      ),
    ],
  ),
  1515: lesson(
    [
      page(
        'Four stations to a picture',
        `Between the tree and the screen lie four stations. When you change something, the browser goes back to the first station that’s affected, and does everything after it again. Some changes send it back a long way.`,
        story(
          'Style=Which rules count for each element?|Layout=How wide and how tall is each box, and where does it stand?|Paint=Fill in the pixels: letters, borders, shadows, pictures.|Assemble=Some parts are painted on sheets of their own. The graphics chip lays the sheets on top of each other.',
        ),
      ),
      page(
        'Who has to move when you do?',
        `Make one box wider, and its neighbor has to move, and the row below it, and the footer. That’s [[layout]], and it can touch everything. A new color bothers nobody else.`,
        choose(
          'left|background|transform',
          [
            'If {} changes, positions have to be worked out again. All four stations have work to do.',
            'If {} changes, every box stays where it is. Only the pixels are painted again.',
            'If {} changes, the sheet with the finished picture is moved. Nothing is measured and nothing is painted.',
          ],
          (i) =>
            strip(
              'Style|Layout|Paint|Assemble',
              [
                [0, 1, 2, 3],
                [0, 2, 3],
                [0, 3],
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Sixteen milliseconds',
        `A screen shows 60 new pictures a second, and many phones show 120. For a smooth movement, each [[frame]] has to be ready on time. At 60 a second, that leaves 16.7 milliseconds for everything: your program, the four stations and the browser’s own work.

Being a little late doesn’t mean a little delay. The screen shows the old picture once more, and you wait for the next turn. With 17 milliseconds of work, half of all pictures are gone.`,
        lengths(
          'Time for one picture:16.7|With transform:2.4|With left, full page:33',
          'ms',
          'An example with 2,000 elements on an old phone',
        ),
      ),
      page(
        'Cheating with a sheet of paper',
        `A dish moves from place 5 to place 1, and it should glide there. That changes the order, so there’s no way around layout. But once is enough. The trick is known as [[FLIP]], and it’s how most libraries do it.`,
        walk(
          'First=Remember where the card is now.|Last=Put it in its new place at once. That’s one layout, and nobody has seen anything yet.|Invert=Use `transform` to push it back to where it was. For the eye, nothing has happened.|Play=Let go of the `transform`. The card glides home, and not a single box is measured on the way.',
          (i) =>
            strip(
              ['-|-|-|-|pie', 'pie|-|-|-|-', '(home)|-|-|-|pie', '(home)|-|pie|-|-'][i],
              [[4], [0], [4], [2]][i],
              '1|2|3|4|5',
            ),
        ),
      ),
    ],
    [
      page(
        'Two properties for everything that moves',
        `Sliding, growing, turning and fading can all be done with \`transform\` and \`opacity\`. That covers nearly every movement a page needs. Some people get dizzy from it, though, and have said so in their phone’s settings. Ask for that wish and respect it.`,
        cheat(
          'Before something moves',
          'Moves, grows or turns: `transform`|Fades: `opacity`|Changes `left`, `top`, `width` or `height`?: Expect a layout in every picture|Many small shadows: Painting costs time, too|Respect wishes: `@media (prefers-reduced-motion: reduce)`',
        ),
      ),
    ],
  ),
  1516: lesson(
    [
      page(
        'The browser puts things off',
        `Set the width of a box, and nothing happens at first. The browser makes a note and carries on. You might change ten more things, and it would be silly to work out the whole page after each one. When your program is done, it works through all notes in one go.

It’s like a waiter who writes down the whole table’s order before going to the kitchen. The habit saves an enormous amount of work, and there’s exactly one way to spoil it.`,
        note(
          'Noted for later',
          'Soup card: 180 px tall|Bread card: 220 px tall|Title: a new text|Menu: closed',
        ),
      ),
      page(
        'The question in between',
        `You change a box, and right away you ask how tall another one is. The old answer may be wrong now. So the browser has to stop, work out the whole page, and only then can it answer. That’s a [[forced layout]].`,
        flip(
          'Turn by turn=Ask, set, ask, set. After each change comes a question, and each question costs a layout.',
          'Sorted=All questions first, then all changes. The page is worked out once, at the end.',
          runs('Program:ask set ask set ask set|Measures:- - all - all -', [2, 4], true),
          runs('Program:ask ask ask set set set|Measures:- - - - - all', [5], true),
        ),
      ),
    ],
    [
      page(
        'Innocent questions',
        `None of these lines looks expensive. They only want to know something. After a change, each one makes the browser drop everything and measure.`,
        tiles(
          ':ruler: How tall?=`offsetHeight` and `offsetWidth`|Where is it?=`getBoundingClientRect()`|How far scrolled?=`scrollTop`|What does it look like?=`getComputedStyle(…)`, as soon as you read a size from it',
        ),
      ),
      page(
        'Why it hides so well',
        `On your own computer, with your three test photos, everything is instant. The trouble grows on two sides at once: each additional photo adds another layout, and each layout has more photos to deal with.`,
        dial(
          'Photos',
          '3|30|*100|300',
          (n) =>
            `With {} photos, a loop that asks and sets by turns needs ${n - 1} extra layouts, and about ${(((n - 1) * n) / 1000).toLocaleString('en-US')} thousand boxes are measured again.`,
          (n) => columns(`Sorted:${n}|By turns:${n * n}`, ' boxes'),
        ),
      ),
    ],
    [
      page(
        'A fixed place for each kind of work',
        `In a larger app, one part doesn’t know what the other one has just changed. It helps to agree on a moment: read at the start of a frame, write at its end. The browser offers \`requestAnimationFrame\` for this. It calls you just before the next picture is due.`,
        cheat(
          'Measuring without a traffic jam',
          'Order: First all questions, then all changes|In a loop: Two loops are faster than one|Remember: Keep a size that you’ve asked for once|Do without: Often CSS can level things out by itself, for example with Grid|How to spot it: “Forced reflow” in the browser’s performance panel',
        ),
      ),
    ],
  ),
  1517: lesson(
    [
      page(
        'A message at ten in the evening',
        `The invitation went out an hour ago, and the first answers aren’t about the food. On the screen where it was made, it looked perfect. That screen was 27 inches wide, though, and the guests are holding phones.

Before you change anything, sort the complaints. Each one belongs to a different station on the way from text to picture, and each station has its own tools.`,
        talk(
          'Ben: The card is cut off on the right.|Mina: Is the button supposed to be gray?|Theo: I can’t read who’s coming. The names are on top of each other.|Ada: The little flag makes me dizzy, it stutters so much.',
        ),
      ),
      page(
        'Which station is to blame?',
        `Walk along the line, and ask one question at each stop. The first “no” is where you look closer. Everything after it can wait.`,
        parts(
          'row',
          'Tree=Is the element there at all, and inside the right parent? Look at it in the inspector.|Style=Is your rule crossed out? Then a stronger one has won.|Layout=Is the box bigger than you think? The inspector draws all four boxes in color.|Paint=Is it there, and only hidden behind something else, or white on white?',
        ),
      ),
    ],
    [
      page(
        'Don’t treat the symptom',
        `Each fault had a quick way out that looks fine on one phone. Hiding the edge also hides the text. A smaller width fits this screen and no other. Shouting works until the next theme.

A good repair has a sign: you can say in one sentence *why* it was broken. “The padding came on top of the 100%” is a reason. “It works now” isn’t one.`,
        compare(
          'Symptom=`overflow: hidden`. The edge is gone, and nobody sees the end of the sentence anymore.',
          'Cause=`box-sizing: border-box`. The box is as wide as you said, on every screen.',
        ),
      ),
      page(
        'Make it small on purpose',
        `You don’t need ten phones. Drag the edge of the browser window slowly to the left and watch for the moment at which something gives. That’s often far away from the widths people plan for.`,
        dial(
          'Window',
          '320|360|*430|700',
          (n) =>
            n >= 430
              ? 'At {} pixels, everything has its place. That’s where most people stop looking.'
              : n === 360
                ? 'At {} pixels, the five names start a second row. Still fine.'
                : 'At {} pixels, the title needs two lines and pushes the button below the edge. Better to know that today.',
          (n) =>
            mock(
              'phone Saturday',
              n >= 430
                ? 'h Dinner on Saturday\nchips Noor | Ben | Mina | Theo | Ada\nmain Count me in'
                : n === 360
                  ? 'h Dinner on Saturday\nchips Noor | Ben | Mina\nchips Theo | Ada\nmain Count me in'
                  : 'h Dinner on\nh Saturday\nchips Noor | Ben\nchips Mina | Theo\nchips Ada\nmain Count …',
            ),
        ),
      ),
    ],
    [
      page(
        'What the browser has told you',
        `Text becomes a tree, rules pick out branches, boxes find their place, pixels get painted. That’s the whole way, and you’ve now been to each station. So far, the page only gets looked at. In the next unit, somebody presses the button.`,
        steps('Text|Tree|Style|Layout|Paint|Assemble'),
      ),
    ],
  ),
}
