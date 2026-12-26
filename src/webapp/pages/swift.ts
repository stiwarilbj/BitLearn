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
  strip,
  mock,
  code,
  wire,
  table,
  lengths,
  lanes,
  cascade,
  waffle,
  stack,
} from '../../read/model.ts'

export default {
  1549: lesson(
    [
      page(
        'Four ways to serve soup',
        `Somebody orders a page. Where is it cooked? It can be ready in the display case: built once, handed out a thousand times. The kitchen can cook it to order, with today’s vegetables. Or the guest gets a stove, a pot and the ingredients, and cooks at the table.

That last way was in fashion for years. The server sends an almost empty page and a big program, and the program builds everything in the browser. It’s a wonderful way for apps you work in for an hour. For a recipe, people wait for a stove when all they wanted was soup.`,
        tiles(
          ':calendar: Ahead of time=Ready in the display case. The same for everybody.|:flame: To order=Cooked on the server, for this guest, right now.|:home: At the table=The browser gets the program and cooks by itself.|:swap: Mixed=The plate is there at once, and the warm part follows.',
        ),
      ),
      page(
        'What the first second looks like',
        `The same page of dishes, on the same bus, at the same moment. Only the kitchen is different, and so is what people see in the meantime.`,
        choose(
          'ahead of time|on the server|in the browser',
          [
            'If it’s cooked {}, the page comes from a computer nearby and is complete after 0.4 seconds.',
            'If it’s cooked {}, the server needs a moment for the list. After 0.8 seconds, everything is there at once.',
            'If it’s cooked {}, there’s a white page first. Then comes the program, and only then does anybody ask for the dishes.',
          ],
          (i) =>
            cascade(
              ['Page:0:400', 'Page:0:800', 'Empty page:0:400|Program:400:1200!|Dishes:1600:500'][i],
              ['complete:400', 'complete:800', 'complete:2100'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Ask the page, not the fashion',
        `Two questions decide it. How often does the content change? And is it the same for everybody?

A recipe that’s the same for a year belongs in the display case. A guest list that changes every few minutes is cooked to order. A page with your own dinners can come in two parts: the frame ahead of time, and your list a moment later. And a seating plan where people push chairs around for an hour may live in the browser. In one app, all four can exist side by side.`,
        table(
          'Content, Same for all, Cook it/Recipe, yes, ahead of time/Guest list, yes, to order/My dinners, no, in two parts/Seating plan, no, in the browser',
        ),
      ),
      page(
        'The page that looked finished',
        `A page from the server can be read at once. But the buttons only work when the program has arrived and connected itself to them. That step is called [[hydration]].`,
        walk(
          'Readable=The page is there: text, list, button. It looks finished.|Deaf=Somebody taps “Count me in”. Nothing happens. The program is still on its way.|Connected=The program has gone through the page and attached itself to every button.|Quick from here=From now on, everything reacts at once.',
          (i) =>
            mock(
              'phone Saturday',
              `h Saturday\nitem Soup\nitem Bread\n${i === 1 ? 'quiet' : 'main'} Count me in\n${['quiet Looks finished', 'alert Tap … nothing', 'tip Connected', 'ok You’re in!'][i]}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Buttons that work without a program',
        `Remember the form from unit 2? A real form with a real address works before the program is there: the browser sends it by itself. Later, the program takes over and makes it nicer. So nobody taps into the void on a slow bus.`,
        cheat(
          'Where should it be cooked?',
          'Rarely changes, same for all: Ahead of time|Changes often, same for all: On the server, with a copy kept for a minute|Different for each person: The frame at once, the rest right behind|Worked in for an hour: In the browser|In every case: Links and forms that work before the program does',
        ),
      ),
    ],
  ),
  1550: lesson(
    [
      page(
        'What does “slow” mean?',
        `“The page is slow,” says Theo. You try it, and it takes a second. You’re both right, and you’re talking about different things.

Theo might mean: I see nothing for a long time. Or: I tap, and nothing happens. Or: I wanted to read, and everything jumped. Three feelings, three numbers. The people behind the big browsers have agreed on names and limits for them, and search engines look at them, too. They’re called the [[core web vitals]].`,
        table(
          'The feeling, The number, Good up to/When can I see it?, LCP, 2.5 s/When does it react?, INP, 200 ms/Does it hold still?, CLS, 0.1',
        ),
      ),
      page(
        'When is the page there?',
        `Not with the first dot, and not with the last. [[LCP]] looks for the biggest thing on the first screen, usually a photo or a headline.`,
        walk(
          'White=The browser is still waiting for the page.|First words=Something’s there. But nobody has opened the page for the menu.|The photo=The biggest piece has appeared. This moment counts.|The rest=Comments, suggestions, small print. Nobody was waiting for them.',
          (i) =>
            mock(
              'phone table.example',
              [
                'quiet …',
                'h Pumpkin soup\np For six people',
                'h Pumpkin soup\npic Soup\np For six people',
                'h Pumpkin soup\npic Soup\np For six people\nitem 14 comments\nquiet Imprint',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The tap that got stuck',
        `Unit 2 showed that the browser does one thing after the other. While it’s calculating, it can’t draw. [[INP]] measures this: from the tap until the screen changes, for nearly the slowest tap of the whole visit.

The trick is to change the order. First show that the tap has arrived: the heart turns red. Then let the browser draw. Only then do the long work, or send it to somewhere else. The work takes just as long. The feeling is completely different.`,
        code(
          'heart.onclick = async () => {\n  heart.textContent = "♥ 13"\n  await nextPicture()   // let it draw\n  countEverythingAgain()\n}',
          [2],
        ),
      ),
      page(
        'Your phone isn’t their phone',
        `You test on a new computer with fast internet. The people who visit you have old phones and ride the bus.`,
        dial(
          'Speed',
          '1|*4|6',
          (n) =>
            `If their phone is {} times slower than yours, 80 ms of work on your desk ${n === 1 ? 'is 80 ms for them, too. That’s the exception' : `is ${80 * n} ms in their hand${n * 80 > 200 ? ', and the tap feels stuck' : ''}`}.`,
          (n) => columns(`On your desk:80|In their hand:${80 * n}`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'Ask three out of four',
        `Measure with real visitors, not only at your desk. And don’t take the average: a few very slow visits pull it up, many quick ones hide them. The usual rule is the [[75th percentile]]: three out of four visits must be at least this good.`,
        cheat(
          'From the feeling to the repair',
          'LCP too high: A smaller photo, fetched right away. Less in front of it|INP too high: Show first, then work. Work in small pieces|CLS too high: Keep space free for everything that comes late|At your desk: Slow the browser down, F12 has a switch for it|In real life: Collect the numbers of real visits|Then: Repair the worst one first',
        ),
      ),
    ],
  ),
  1551: lesson(
    [
      page(
        'Everybody carries the ski boots',
        `Somebody wants to know who’s bringing soup. For that, their phone downloads 489 kB of program: a map, a photo editor, twelve languages for the date, and snowflakes from last December.

Nobody decided that. It happened one small box at a time, and each of them was practical. Downloading is only the first half, though. The phone also has to unpack, read and start all of it, and an old phone needs longer for that than for a photo of the same size.`,
        lengths('Map:140|Photo editor:110|Dates:72|Emoji picker:60|The list itself:24', ' kB'),
      ),
      page(
        'Who packed that?',
        `A program for the web is made of your own files and of packages by other people. A tool, the [[bundler]], packs everything into one suitcase. A single line can bring a lot of luggage.`,
        flip(
          'One line=You wrote one line, and it looks light.',
          'Its luggage=The package brings friends along, and those bring friends as well.',
          code('import { niceDate } from "dates"', [0]),
          stack('dates 9 kB|time zones 31 kB|12 languages 32 kB'),
        ),
      ),
    ],
    [
      page(
        'Later is a good place',
        `The map is needed after a tap on “How do I get there?”. So load it after that tap. In the program, a plain \`import\` at the top turns into an \`import()\` in the middle. The bundler sees this and packs the map into a suitcase of its own. That’s [[code splitting]].

The same works for each page of the app: whoever reads recipes doesn’t need the seating plan. One thing remains, though: later means a short wait. For something everybody needs right away, that’s the wrong place.`,
        code(
          'mapButton.onclick = async () => {\n  const { showMap } = await import("./map.js")\n  showMap("Mill Lane 12")\n}',
          [1],
        ),
      ),
      page(
        'What the browser already has',
        `Before you pack something, check the hotel room. A lot of it is there these days, and it weighs nothing.`,
        parts(
          'grid',
          'Dates and prices=`Intl` writes “Saturday, June 6” in every language.|A window=`<dialog>` opens, holds the focus and closes with Esc.|Folding=`<details>` opens and closes without a line of program.|Loading late=`loading="lazy"` at a picture waits until somebody scrolls near it.',
        ),
      ),
    ],
    [
      page(
        'A scale at the door',
        `Unpacking once is easy. After a year, the suitcase is full again. So set a limit, for example 100 kB for the first screen, and let a program check it with every change. Whoever wants to add something has to say what stays at home.`,
        cheat(
          'A lighter suitcase',
          'Look inside: A picture of the bundle shows the big boxes|Unused: Out. It’s in the history if you miss it|Rarely used: `import()` after the tap|Built in: Take what the browser has|Smaller packages: One function instead of the whole toolbox|A limit: Checked with every change',
        ),
      ),
    ],
  ),
  1552: lesson(
    [
      page(
        'Forty pies by accident',
        `Ben wants to press Cancel. At that moment, a photo finishes loading above it, everything moves down, and the finger lands on “Order 40 pies”. Ben did nothing wrong. The page moved between looking and pressing.

That gap is about half a second. Whatever moves during that time takes people by surprise. It’s just as annoying when reading: your line is gone, and you have to look for it. [[CLS]] adds up these jumps: how much of the screen has moved, and how far?`,
        compare(
          'Ben looks=Cancel is in the middle of the screen.',
          'Ben presses=The photo is there now, and so is a different button.',
          mock('phone Order', 'h Saturday\np 40 pies?\nmain Order\nquiet Cancel'),
          mock('phone Order', 'h Saturday\npic Soup\np 40 pies?\nmain Order'),
        ),
      ),
      page(
        'Who’s pushing?',
        `Nearly always it’s one of these four. They all have in common that the browser didn’t know their size in advance.`,
        parts(
          'grid',
          'Pictures=Without a width and a height, the browser starts with zero and makes room later.|Letters=The font arrives late, and its letters are wider. A line breaks differently, and everything slides.|Notices=A hint, an ad or a cookie question squeezes in at the top.|Answers=“3 comments” turns into three comments, and pushes the button away.',
        ),
      ),
    ],
    [
      page(
        'Reserve a table',
        `The cure is the same as in a restaurant: reserve. Tell the browser the size before the picture is there. Two numbers at the image are enough. From them it works out the shape and keeps the space free, on every screen.

For an answer from the server, gray bars as tall as the real rows will do. And what rarely comes shouldn’t get an empty space. It’s better off lying at the edge, above everything else, where it doesn’t push anybody.`,
        code(
          '<img src="soup.jpg" alt="Pumpkin soup"\n     width="1200" height="800">\n\nimg { width: 100%; height: auto }',
          [1],
        ),
      ),
      page(
        'Moving is allowed, if you asked for it',
        `Tapping on “Show comments” is supposed to move something. CLS doesn’t count that, as long as it happens within half a second.`,
        flip(
          'You tapped=Below your finger, the comments unfold. You expected that.',
          'Nobody tapped=The same movement, out of nowhere. It counts.',
          mock('card', 'h Pumpkin soup\nmain Hide comments\nitem Lovely!\nitem More salt'),
          mock('card', 'alert Two seats left!\nh Pumpkin soup\nmain Show comments'),
        ),
      ),
    ],
    [
      page(
        'Watch it in slow motion',
        `At your desk, everything arrives at once, so nothing jumps. Slow the network down, load the page again and keep your eyes on one word. Does it stay where it is?`,
        cheat(
          'A page that holds still',
          'Pictures and videos: `width` and `height`, or `aspect-ratio`|Letters: A substitute with the same width, set with `size-adjust`|Answers: Gray bars as tall as the real thing|Notices: At the edge, on top, without pushing|Movements: With `transform`. Nobody else has to move|After a tap: Within half a second',
        ),
      ),
    ],
  ),
  1553: lesson(
    [
      page(
        'A wall for a keyhole',
        `In three years, 10,000 dishes have come together. The page shows them all in one long list. It opens slowly, scrolling stutters, and the phone gets warm.

Why? Each row is a small group of boxes. The browser has to build them, measure them and keep them in memory, for 10,000 rows. On the screen, there’s room for seven. You’re building a whole wall, and people look at it through a keyhole.`,
        waffle('On the screen: 7|Built anyway: 93'),
      ),
      page(
        'What does a row cost?',
        `One row costs next to nothing. That’s why nobody notices anything while building it. The trouble starts when there are many of them.`,
        dial(
          'Rows',
          '100|1000|*10000',
          (n) =>
            `With {} rows of five boxes each, an old phone builds for about ${n === 100 ? '40 ms. Nobody feels that' : n === 1000 ? '0.4 seconds. Now you feel it' : '4 seconds, and with every new filter it starts again'}.`,
          (n) => columns(`Building:${n * 0.4}|Limit for a tap:200`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'The trick with the short ladder',
        `Build only the rows that can be seen, plus a few in reserve. When somebody scrolls, the rows at the top disappear, and new ones appear at the bottom. An empty box as tall as 10,000 rows makes sure the scrollbar looks right. That’s [[virtualization]].

All it takes is a division: how far has somebody scrolled, and how tall is a row? If you’re at 64,000 pixels and each row is 32 tall, then row 2,000 is at the top. The program places the rows exactly there.`,
        code(
          'const first = Math.floor(scrolled / 32)\nconst rows = dishes.slice(first, first + 8)\n\n// and each row moves to its place:\n// top = number × 32',
          [0, 1],
        ),
      ),
      page(
        'What gets lost',
        `What isn’t built doesn’t exist for the browser. That has its price, so don’t do it with a list of fifty.`,
        parts(
          'stack',
          'Searching in the page=Ctrl+F only finds what’s built. So offer a search of your own.|Screen readers=They count the rows in the page. Tell them the true number with `aria-rowcount`.|Rows of different heights=Then dividing isn’t enough. The program has to measure and remember.|Back=Whoever comes back wants to be at the same place again.',
        ),
      ),
    ],
    [
      page(
        'Does it have to be 10,000?',
        `Before you build the trick, ask who reads 10,000 rows. Most people want one certain dish. A search, a filter or pages with 50 rows each often help them more, and they’re easier to build.`,
        cheat(
          'Long lists',
          'Up to a few hundred rows: Simply build them|Rows further down: `content-visibility: auto` lets the browser skip the painting|Thousands, scrolled through: Virtualize, with a few rows in reserve|One certain row: A search helps more than scrolling|From the server: Never fetch all of them at once, see “The next twenty, please”',
        ),
      ),
    ],
  ),
  1554: lesson(
    [
      page(
        'Kim never closes tabs',
        `On Monday, Kim opened table.example, and the tab has been open ever since. You’ve released a new version four times this week. In Kim’s tab, Monday’s is still running.

A program on a server is replaced, and the old one is gone. A program in a browser lives until somebody reloads the page. So there’s never just one version of your app out there. There are as many as there are open tabs, and all of them talk to today’s server.`,
        story(
          'Monday=Kim opens the tab: version 1.|Tuesday=Version 2 is out. Kim still has 1.|Wednesday=Version 3. Kim still has 1.|Thursday=Version 4. Kim sends a comment, written in version 1.',
        ),
      ),
      page(
        'Where it breaks',
        `As long as Kim only reads, nobody notices anything. Two moments are dangerous, and both have to do with asking the server for something.`,
        flip(
          'A file is missing=The tab wants to load the photo page, a piece called `photo-81c2.js`. With the new version, that name is gone.',
          'A form has changed=The server now expects `guests` instead of `count`. The old tab still sends `count`.',
          wire('Tab v1:0:0|Server v4:2:0', '0>1 photo-81c2.js?|1>0 not found', [0]),
          wire('Tab v1:0:0|Server v4:2:0', '0>1 count: 2|1>0 where’s guests?', [1]),
        ),
      ),
    ],
    [
      page(
        'Don’t clear the table too soon',
        `Both have the same answer: patience. Keep the old files on the server for a few days. They cost almost nothing, and each has a name of its own, so they don’t get in the way of the new ones.

And the server keeps understanding the old forms for a while, just like in “An agreement for years”. New fields may be added, and old ones stay until nobody uses them anymore. How long that takes isn’t a feeling. Let every request say its version, and count.`,
        table(
          'Files of, From, Can be deleted on/Version 1, Monday, Friday/Version 2, Tuesday, Saturday/Version 3, Wednesday, Sunday',
        ),
      ),
      page(
        'How do you tell Kim?',
        `At some point, the tab has to be renewed, because you can’t keep the old files forever. There’s a rude way and two polite ones.`,
        choose(
          'at once|with a hint|with the next page',
          [
            'If you reload {}, everything’s up to date, and the comment Kim is typing is gone.',
            'If you do it {}, Kim decides: “There’s a new version. Load it now?” That can take until Friday.',
            'If you do it {}, the link simply loads the whole page freshly. Nobody notices a thing.',
          ],
          (i) =>
            mock(
              'page table.example',
              [
                'h Welcome!\nfield Comment | \nquiet (Where’s my text?)',
                'tip There’s a new version. Load now?\nfield Comment | Dear all, on Sat …',
                'h Guest list\nitem Noor\nitem Ben\nquiet v4',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Both ways, please',
        `Sometimes it goes the other way: a new version has a mistake, and you go back to the old one. Then there are tabs with the new version, and a server with the old one. So every change needs one step in which old and new get along, in both directions.`,
        cheat(
          'Releasing with open tabs',
          'Files: A new name with every change. Old ones stay for days|Server: Understands the last few versions|Version number: Sent with every request and counted|A missing piece: Load the page freshly once, and not in a circle|New version: With the next change of page, or as a hint|Never: Reload while somebody is typing',
        ),
      ),
    ],
  ),
  1555: lesson(
    [
      page(
        'A window opens, and it stays quiet',
        `Mina can’t see the screen. A program reads the page aloud, and the Tab key leads from button to button. The one that’s next to be pressed has the [[focus]]. It’s like a finger that points to a place on the page.

Mina presses “Delete”. A window opens: “Are you sure?” But the finger still points to the old button, behind the window. The program says nothing. For Mina, the button is broken. For somebody with a mouse, everything looks perfect.`,
        compare(
          'What you see=A window with two buttons.',
          'What Mina hears=“Delete, button.” And then silence.',
          mock('card', 'h Delete bread?\nmain Yes, delete it\nquiet Keep it'),
          strip('Delete, button|…|…', [0]),
        ),
      ),
      page(
        'Four moments',
        `A window needs good manners at four moments. If they’re missing at just one of them, somebody without a mouse gets lost.`,
        walk(
          'Opening=The focus moves into the window, and the program reads its headline.|Inside=Tab goes in circles between the buttons of the window. The page behind it is out of reach.|Leaving=Esc closes it, always, without deleting anything.|Afterward=The focus goes back to the button that opened the window.',
          (i) => strip('Delete|Keep it · Yes|Esc|Delete', [i]),
        ),
      ),
    ],
    [
      page(
        'And if the button is gone?',
        `“Back to where it came from” works as long as that place still exists. Mina deletes the bread, and its row disappears, together with the button. Now the finger points to nothing. Browsers then start at the very top: menu, search, soup, everything again.

So send it to the neighbor: the next row, or the headline of the list if there’s none. And say what has happened, “Bread deleted”, in a place that the program reads aloud by itself. That’s called a [[live region]].`,
        lanes('Mina|Page', '0>1 Yes, delete it|1 Row is gone|1>0 “Bread deleted”|1>0 focus: Delete pie'),
      ),
      page(
        'The browser can do most of it',
        `Many windows on the web are homemade boxes with a dark curtain behind them. The built-in one brings all the good manners along.`,
        flip(
          'A homemade box=It looks like a window. For the keyboard, it isn’t one: all four moments have to be programmed.',
          'A real `<dialog>`=With `showModal()`, the focus moves in, the page behind is locked, Esc works, and the focus returns.',
          code('<div class="window">\n  Delete bread?\n</div>', []),
          code('<dialog id="ask">\n  Delete bread?\n</dialog>\n\nask.showModal()', [0, 4]),
        ),
      ),
    ],
    [
      page(
        'Put the mouse away',
        `It takes five minutes. Put the mouse in a drawer and use your app with Tab, Enter and Esc. Can you always see where you are? Does anything swallow you, or send you back to the start? This helps many people: those with a tremor, those with a broken arm, and those who are simply quicker that way.`,
        cheat(
          'Where should the focus go?',
          'A window opens: Into it. Best with `<dialog>`|It closes: Back to the button|The button is gone: To the neighbor, or to the headline|A new page without loading: To its headline|A mistake in a form: To the first field with a mistake|Always: The frame around it stays visible',
        ),
      ),
    ],
  ),
  1556: lesson(
    [
      page(
        'Seven o’clock',
        `In an hour, everybody will be at the door. You open the app on three phones to have one last look. Noor’s phone says “3 dishes”, and shows a single one. On Ben’s, the bread is on the list three times. And Theo is on the bus, looking at a white page.

Three mistakes, sixty minutes. You know all of them already. The stale view is from unit 3, the double entry from units 2 and 4, and the slow start from this one. The new part is that they come together, and there’s no time for everything.`,
        tiles(
          ':undo: Stale=Noor’s phone was asleep, and believes what was true an hour ago.|:copy: Double=An answer got lost, and the phone sent the bread again.|:file: Slow=The page is empty until 489 kB have arrived.',
        ),
      ),
      page(
        'Find the cause, not the spot',
        `Each of these has a quick fix that hides it, and a real one. An hour before dinner, the quick one is tempting.`,
        choose(
          'stale|double|slow',
          [
            'The view is {}. Quick: every phone asks once a second, and the server groans. Better: ask when the tab comes to the front.',
            'The entry is {}. Quick: turn the button off. But the phone sends again by itself. Better: a number, and the server counts it once.',
            'The start is {}. Quick: a prettier loading circle. Better: the list comes along with the page.',
          ],
          (i) =>
            [
              lanes('Noor|Server', '0>1 what’s new?|1>0 soup + bread + pie'),
              lanes('Ben|Server', '0>1 bread, no. 81|0>1 bread, no. 81|1 I know 81'),
              cascade('Page with the list:0:700|Program:500:900', 'can be read:700'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Sixty minutes, in the right order',
        `First what’s wrong, then what’s slow, and then what’s pretty. A wrong list sends somebody shopping for bread, although there are three loaves already. A slow page only costs patience.

And after each repair, take a look at all three phones. Repairs like to get in each other’s way. If every phone asks once a second, the list is fresh, and the server is so busy that Theo waits even longer. What helps one of them can hurt another.`,
        table(
          'Repair, Takes, Done at/Number for each entry, 10 min, 7:10/Count from the list, 5 min, 7:15/Ask when in front, 5 min, 7:20/List with the page, 15 min, 7:35/Map later, 10 min, 7:45/Small photos, 10 min, 7:55',
        ),
      ),
      page(
        'What you can explain now',
        `Each repair rests on one sentence from this course. Tap one to remember it, and think of where you’ve met it in your own apps.`,
        parts(
          'grid',
          'One truth=What can be worked out isn’t stored a second time.|Once is enough=Each action has a number, and it counts once.|Fresh enough=A copy knows how old it is, and when to ask.|Show first=What people came for comes first. The rest may follow.|The server decides=The browser may wish for something. It can’t prove anything.',
        ),
      ),
    ],
    [
      page(
        'Eight o’clock',
        `The doorbell rings. Soup, bread and pie are on the list, once each, on all the phones. Nobody talks about the app, and that’s the best thing they could say about it.

You began with a line of text that a browser turns into a picture. Now you know what happens after a tap, where the truth lives, who may be trusted and what people wait for. Take that along to your next page.`,
        cheat(
          'Web applications in ten lines',
          'Page: Text becomes boxes, and boxes become a picture|Order: What the browser finds first, it fetches first|Taps: One thing after the other. Keep it short|Forms: Real ones, and nobody’s words get lost|State: One truth, and everything else follows|Server: Answers come late, twice, or never|Strangers: Other people’s text stays text|Money: Only the bank says “paid”|Speed: What people came for, first|Everybody: Works with a keyboard, too',
        ),
      ),
    ],
  ),
}
