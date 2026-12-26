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
  story,
  labels,
  strip,
  mock,
  code,
  runs,
  wire,
  table,
  stack,
  talk,
  lengths,
  versus,
  waffle,
  lanes,
  cascade,
} from '../../read/model.ts'

export default {
  1534: lesson(
    [
      page(
        'A letter to an app from last year',
        `Your server used to say how many guests are coming: 3. Now the app should show names, so you turn the number into a list. You adjust the app, test it, and it works. An hour later, the first complaints come in.

Out there, thousands of phones still have the app from last year. Nobody has updated it, and it still expects a number. The shape of the questions and answers is a promise to every app that has ever used it. That promise is called an [[API]].`,
        compare(
          'Today’s app=Asks for names, gets names.',
          'Last year’s app=Asks for a number, gets a list, and shows nonsense.',
          mock('phone Saturday', 'p Coming:\nitem Noor\nitem Ben\nitem Mina'),
          mock('phone Saturday', 'p Coming:\nbig Noor,Ben,Mina\np guests\nalert ??? seats free'),
        ),
      ),
      page(
        'Adding is safe, changing is not',
        `Old apps read what they know and ignore the rest. That gives you a simple rule for what you may do without asking anybody.`,
        parts(
          'grid',
          'Add a field=Safe. Old apps don’t even notice it.|Rename a field=Breaks everything that reads the old name.|Change the kind=A number becomes a list. The name still fits, and the content doesn’t.|Remove a field=Only when nobody reads it anymore. Do you know that for sure?|Demand something new=“The day is required now.” Old apps don’t send it, and get an error.',
        ),
      ),
    ],
    [
      page(
        'Grow first, shrink later',
        `So how do you ever get rid of the number? In three calm steps. First, you add the list next to it, and the server sends both. Then you wait until the new app has spread. In the end, you take the number away.

In between, there may be weeks or months. It looks a bit untidy, and that’s the price for the fact that nothing breaks in anybody’s hands. This way of changing things is called [[expand and contract]].`,
        story(
          'March=The server sends `guests` and also `names`.|April=The new app reads `names`. The old one still reads `guests`.|September=One in ten still uses the old app. So you wait.|Next year=`guests` is gone. The last few get a friendly note to update.',
        ),
      ),
      page(
        'How long do old apps live?',
        `On the web, people get the new version with the next visit. In an app store, it takes longer than most would think.`,
        dial(
          'Months',
          '0|1|*3|6|12',
          (n) =>
            `{} months after the release, about ${Math.round(29 * Math.exp(-n / 6))} in 100 people still use an older app.`,
          (n) =>
            waffle(
              `New app: ${100 - Math.round(29 * Math.exp(-n / 6))}|Older: ${Math.round(29 * Math.exp(-n / 6))}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Write down what you promise',
        `Which fields are there, what kind are they, and may one be missing? If that’s written in a file that programs can read, a test can compare each change with it and warn you before anybody notices. For big changes, there’s a second way: a new address such as \`/v2/dinner\`, with the old one running alongside.`,
        cheat(
          'Changing an API',
          'Always fine: New fields, new addresses|Never on the quiet: Rename, remove, change the kind|New question fields: Optional, with a sensible default|Count: Who still reads the old field? Look before you remove it|In the app: Expect the unknown. Ignore new fields, and don’t crash on missing ones',
        ),
      ),
    ],
  ),
  1535: lesson(
    [
      page(
        'Eleven walks to the kitchen',
        `A waiter wants to serve ten people. One goes to the kitchen, brings back the list of orders, and then fetches the plates, one at a time: ten more walks. The plates aren’t heavy. The way is long.

Apps do that all the time without noticing. They fetch a list of ten dishes and then ask for the cook of each. Ten more requests, and each one has to wait for the one before. It’s known as the [[N+1 problem]]: one trip for the list, and N for what’s in it.`,
        cascade(
          'The list:0:200!|Cook of dish 1:200:200|Cook of dish 2:400:200|Cook of dish 3:600:200|… and seven more:800:1400',
          'everything’s here:2200',
        ),
      ),
      page(
        'The distance decides',
        `On your own computer, the server is a millisecond away, and eleven trips don’t matter. On a phone in the countryside, it looks different.`,
        dial(
          'There and back',
          '1|40|*200|600',
          (n) =>
            `With {} milliseconds there and back, eleven trips take ${n * 11 >= 1000 ? (n * 11) / 1000 + ' seconds' : n * 11 + ' milliseconds'}, and a single one takes ${n}.`,
          (n) => columns(`Eleven trips:${n * 11}|One trip:${n}`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'Too little, too much',
        `There are two ways to get it wrong. Bring too little, and the app has to run again. That’s [[underfetching]]. Bring too much, and the phone downloads ten complete recipes to show ten names. That’s overfetching.

Too much isn’t only slow. Sometimes there’s something in it that shouldn’t leave the house, such as the cook’s home address. The app doesn’t show it. But everybody can look at the answer.`,
        labels(
          'row',
          ':file: Too little=dish 1, dish 2, …|:equal: Just right=dish, photo, cook|:folder: Too much=recipe, comments, address',
        ),
      ),
      page(
        'Three ways to order a full tray',
        `All of them solve the same problem: a screen should get what it needs in one trip, and nothing it doesn’t need.`,
        choose(
          'a wish list in the address|an address for the screen|a query language',
          [
            'With {}, the app adds what it wants to the usual address. It’s simple, and it’s enough for most.',
            'With {}, the server prepares exactly one tray for each screen. It’s fast, and one more thing to maintain.',
            'With {} such as GraphQL, the app describes the whole tree. Many apps with different wishes can share a server.',
          ],
          (i) =>
            code(
              [
                'GET /dishes?with=cook,photo',
                'GET /screens/saturday',
                '{ dishes { name photo cook { name } } }',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Look at the staircase',
        `You can spot the problem without reading any code. Open the network panel and load the page. If the bars form a staircase, one request is waiting for another. Ask at each step: why couldn’t that have come along the first time?`,
        cheat(
          'A full tray',
          'Staircase in the network panel: Requests are waiting for each other|Ten alike in a row: N+1. Ask for all of them at once|A long answer for a small screen: Leave fields out|On the server, too: A loop with a query inside is the same mistake|Not everything at once: Comments far below may come later',
        ),
      ),
    ],
  ),
  1536: lesson(
    [
      page(
        'The page moves while you turn it',
        `You read the comments for the dinner, ten at a time. On page 2, there’s one that you’ve just read. Did somebody write it twice?

No. While you were reading, somebody added a comment at the top. All the others moved down by one, and the last one from page 1 became the first one on page 2. The server did as it was told: skip ten, give me the next ten. Only the ten weren’t the same ten anymore.`,
        runs('Before:9 8 7 6 5 4|Page 1:9 8 7 - - -|Later:10 9 8 7 6 5|Page 2:- - - 7 6 5', [3], true),
      ),
      page(
        'Skip ten, or go on after number 7?',
        `There are two ways to tell the server where you’ve stopped reading. They sound alike, and only one of them holds when something’s added.`,
        flip(
          'By counting=“Skip three.” Depends on what’s above. If something comes in there, you read one twice. If something’s deleted, you miss one.',
          'With a bookmark=“Go on after number 7.” It doesn’t matter what happens above.',
          runs('List:10 9 8 7 6 5 4|Skip 3:- - - 7 6 5 -', [3], true),
          runs('List:10 9 8 7 6 5 4|After 7:- - - - 6 5 4', [4], true),
        ),
      ),
    ],
    [
      page(
        'The bookmark is quicker, too',
        `With counting, the database has to walk past all the rows that it’s supposed to skip. For page 2, that’s nothing. For page 5,000, it reads fifty thousand rows and throws them away.

With a bookmark, it jumps to the spot, like you with the index of a book. Page 5,000 takes as long as page 1. This kind of paging is called [[cursor pagination|cursor]], and the bookmark is the cursor.`,
        lengths(
          'Page 5,000 by counting:50010|Page 5,000 with a bookmark:10',
          'rows read',
          'With ten rows on a page and an index',
        ),
      ),
      page(
        'What makes a good bookmark',
        `“After 8:15 pm” sounds good, until two comments come in at 8:15 pm. A bookmark has to point at exactly one place.`,
        walk(
          'By time=`after=20:15`. Two comments have the same time, and one of them gets lost at the edge.|By number=`after=1007`. Each comment has its own. It works, as long as you sort by number.|By both=`after=20:15,1007`. Sort by time, and let the number decide between equals.|Sealed=`after=eyJ0Ijoi…`. The same in a wrapper. Nobody builds on what’s inside, so you can change it later.',
          (i) => strip('20:15|1007|20:15 + 1007|eyJ0Ijoi…', [i]),
        ),
      ),
    ],
    [
      page(
        'Counting has its place',
        `“Go to page 37” doesn’t work with a bookmark. For a table in an office, where people jump around and little changes, page numbers are fine. For everything that keeps growing at the top, such as comments, messages and news, take the bookmark.`,
        cheat(
          'Page by page',
          'A list that grows at the top: Bookmark|A table with page numbers: Counting, for the first few hundred pages|The order: Has to be unique. Add the number at the end|How do I know that it’s over?: Ask for one more than you show|New ones at the top: “3 new comments”, and don’t push them in while somebody reads',
        ),
      ),
    ],
  ),
  1537: lesson(
    [
      page(
        'Three questions on their way',
        `Mina types “so”, “sou”, “soup”. Three questions go out, one after the other. The one for “so” finds a thousand dishes and takes long. The one for “soup” finds six and is quick.

So “soup” arrives first, and the page shows six soups. Wonderful. Half a second later, the answer for “so” comes in, and the page shows that. The field says “soup”, and below it are soy sauce and sorbet. When the order of arrival decides, it’s called a [[race condition]].`,
        lanes('Page|Server', '0>1 so|0>1 soup|1>0 6 soups|1>0 1,000 for “so”'),
      ),
      page(
        'You never see it at home',
        `On your own computer, all answers take about the same time, and they come back in order. You need a slow or an uneven connection to see it.`,
        flip(
          'At your desk=Three answers, 5 milliseconds each. The last question also gets the last answer.',
          'On the train=1,200, 600 and 300 milliseconds. The first question gets the last word.',
          cascade('so:0:5|sou:250:5|soup:500:5!', 'done:505'),
          cascade('so:0:1200!|sou:250:600|soup:500:300', '“soup” is there:800|“so” is on top:1200'),
        ),
      ),
    ],
    [
      page(
        'Is it still the question?',
        `The simplest repair is a look back. When an answer comes in, the page asks: is this still what’s in the field? If not, it throws the answer away, however nice it is.

One line is enough. It needs to remember which question the answer belongs to. That’s why the comparison goes with the text that was sent, and not with a counter of open requests.`,
        code(
          'const answer = await ask(text)\nif (text !== field.value) return\nshow(answer)',
          [1],
          'What was the question, and what is it now?',
        ),
      ),
      page(
        'Or call it off',
        `The page can also tell the browser that it’s no longer interested. Then the connection is free for the new question, and a good server stops working on the old one.`,
        walk(
          'Ask=The page starts a request and keeps a string tied to it, an `AbortController`.|Type on=A new letter. The page pulls the string, and the old request ends.|Ask again=The new request gets a new string.|Answer=Only one answer ever arrives. There’s nothing left to compare.',
          (i) =>
            lanes(
              'Page|Server',
              ['0>1 so', '0>1 so|0>1 never mind', '0>1 never mind|0>1 soup', '0>1 soup|1>0 6 soups'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'It isn’t only about searching',
        `Click quickly from dinner to dinner, and the same thing happens: the page of the first one shows up last. It happens with tabs, with filters and with every switch that’s pressed twice. Whenever an answer changes what’s on the screen, ask which question it belongs to.`,
        cheat(
          'Answers out of order',
          'Notice it: Set “Slow 3G”, and click fast|Throw away: Compare the question with what’s wanted now|Call off: `AbortController`, and `signal` in `fetch`|Reading only: Call off as much as you like|Saving: Calling off doesn’t undo anything. The order may have gone through',
        ),
      ),
    ],
  ),
  1538: lesson(
    [
      page(
        'The heart that takes a second',
        `You press a heart below Mina’s pie. Nothing happens. After a second it turns red. That isn’t long, and still it feels as if you’d pressed on cardboard.

The server says yes in 99 of 100 cases. So why wait for it? The page can show the red heart at once and ask in the meantime. That’s an [[optimistic update]]: act as if it had worked.`,
        lengths('Wait for the answer:1000|Show it at once:16', 'ms', 'Until the heart turns red'),
      ),
      page(
        'What about the hundredth time?',
        `Somewhere, a train drives into a tunnel. Now the heart is red, and the server has never heard of it.`,
        walk(
          'Remember=Before anything changes, the page notes how it was: 12 hearts, mine not among them.|Show=It shows 13 and a red heart.|Ask=The message goes to the server, and doesn’t get through.|Take back=The page goes back to what it noted, and says so: “That didn’t work. Try again?”',
          (i) =>
            mock(
              'phone Mina’s pie',
              ['big ♡ 12', 'big ♥ 13', 'big ♥ 13\np sending …', 'big ♡ 12\nalert That didn’t work'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Not for everything',
        `Think about what happens if you have to take it back. With a heart, it’s a shrug. With “Your payment went through”, it’s a phone call and lost trust.

A good candidate is small, nearly always works and is easy to undo. For money, for the last seat and for sending a message that can’t be called back, a short wait is the honest way. A button that says “Paying …” isn’t a failure.`,
        versus(
          'As if it had worked: hearts; done, not done; changing the order; hiding a hint',
          'Better to wait: paying; the last seat; sending; deleting for good',
        ),
      ),
      page(
        'Which of the two is right?',
        `While a message is on its way, there are two truths: the one on the server, and the one you’re showing. Mixing them up causes flicker.`,
        choose(
          'overwrite the list|put the change on top',
          [
            'If you {}, and a fresh list comes in at that moment, your heart disappears for a second and then comes back.',
            'If you {} of whatever the server says last, the heart stays. Once the answer is in, the slip on top is thrown away.',
          ],
          (i) =>
            stack(i ? 'My change: ♥|Server: 12 hearts' : 'Page: 13 hearts|Server: 12 hearts', i ? 0 : 1),
        ),
      ),
    ],
    [
      page(
        'Courage with a way back',
        `The way back isn’t an extra. Without it, the page shows something that isn’t true, and people only find out tomorrow. Build the way back first, then the shortcut, and test it with the network turned off.`,
        cheat(
          'As if it had worked',
          'Before: Note how it was|At once: Show how it will be|Yes: Take over what the server says. It may know more|No: Go back, say why, offer another try|Pressed twice quickly: The last wish counts, and only that one is sent|Never: For money, and for the last of anything',
        ),
      ),
    ],
  ),
  1539: lesson(
    [
      page(
        'What’s in the fridge?',
        `You want a glass of milk. You could go to the shop each time, and it would always be fresh. Or you drink what’s in the fridge and buy a new bottle when it’s getting old. Nearly everybody has a fridge.

A list that the page has fetched before is milk in the fridge: here at once, and perhaps not up to date. Such a copy is called a [[cache]]. It needs two numbers that people like to mix up: how long is it fresh, and when does it go into the bin?`,
        table(
          'Age of the copy, What the page does/Under 1 minute, Show it and don’t ask/Up to an hour, Show it and ask meanwhile/Older, Throw it away and wait for a new one',
        ),
      ),
      page(
        'Show the old one, fetch the new one',
        `There’s a way between “always wait” and “maybe wrong”. Its name is a mouthful, and the idea is simple: [[stale-while-revalidate]].`,
        flip(
          'Always wait=The page is empty until the answer’s there. Right, and slow, every time.',
          'Old one first=The list from before stands there at once. A blink later, it’s replaced if anything has changed.',
          runs('Screen:- - - new new new', [3], true),
          runs('Screen:old old old new new new|Behind:ask ask ask - - -', [0, 3], true),
        ),
      ),
    ],
    [
      page(
        'Your own change is special',
        `If somebody else adds a pie, a minute’s delay is fine. If you add a pie yourself and it isn’t in the list, you’ll add it again. Nobody accepts that their own change is missing.

So after each change, the page marks its copy as old and asks again. That’s called [[invalidation]]. It’s one line, and it’s forgotten more often than anything else: “It’s saved, you just have to reload.”`,
        talk(
          'Theo: I’ve added my pie.|Theo: It isn’t there. I’ll add it again.|Mina: Theo, why are you bringing two pies?',
        ),
      ),
      page(
        'When is a good time to ask?',
        `Asking every second is a waste. It’s better to choose the moments when people are really looking, and there aren’t many of those.`,
        parts(
          'grid',
          'On coming back=Somebody switches from the mail to your page. Ask now.|On getting a signal=The train is out of the tunnel.|After saving=Your own change has to be in it.|On opening=The copy is older than it should be.|Every minute=Only for things that change without anybody doing something, such as a countdown.',
        ),
      ),
    ],
    [
      page(
        'How old may it be?',
        `There’s no right answer for all data, and it isn’t a technical question. Ask: what happens if somebody sees this five minutes late? For the recipe of the soup, nothing. For the number of free seats, there’s an argument at the door.`,
        cheat(
          'Copies with a date',
          'Fresh: Show it, don’t ask|Old: Show it, and ask at the same time|Too old: Throw it away|After my own change: Always ask again|Name the copy: By everything that goes into it: page, filter, language, person|On signing out: Empty the fridge',
        ),
      ),
    ],
  ),
  1540: lesson(
    [
      page(
        'An hour of work, gone without a sound',
        `Noor and Ben both open the recipe for the soup. Noor writes “3 onions” and saves. Ben spends an hour on the text and saves as well. Both read “Saved”. The next day, it says 2 onions again.

Ben’s phone sent the whole recipe, the way it had looked an hour ago, with the two onions. It overwrote Noor’s change, and nobody noticed. This is a [[lost update]], and it’s nasty, because everything seems to have worked.`,
        lanes('Noor|Server|Ben', '1>0 version 3|1>2 version 3|0>1 3 onions|2>1 cream, 2 onions'),
      ),
      page(
        'Three answers to the same question',
        `Two people have changed the same thing, and both want to save. What should happen? There are three usual answers.`,
        choose(
          'the last one wins|one after the other|check first',
          [
            'With “{}”, it’s the simplest solution. For a color setting, that’s fine. For texts, it eats work.',
            'With “{}”, the recipe is locked while Noor has it open. And Noor has just gone on vacation.',
            'With “{}”, both can write. Whoever is second gets told that something has changed.',
          ],
          (i) =>
            mock(
              'card',
              [
                'ok Saved\np 2 onions, cream',
                'alert Noor is editing\nquiet since Tuesday',
                'tip Changed 5 minutes ago\nmain Show both',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A number on every version',
        `For checking, a small number is enough. The recipe says “version 3”. Whoever saves sends the number along: this change belongs to version 3. If the server is still at 3, all’s well, and it becomes 4.

If it’s already at 4, somebody was faster. The server doesn’t take the change and says so, with the code \`409\`. Everybody may write, and the check comes at the end. That’s [[optimistic locking]]: hope for the best, and look before you leap.`,
        code(
          "UPDATE recipes\nSET    text = '…', version = 4\nWHERE  id = 12\nAND    version = 3   -- still?",
          [3],
          'If somebody was faster, this changes no row at all.',
        ),
      ),
      page(
        'And then? Put it together',
        `“Somebody has changed this. Please start over.” That’s honest, and it’s unkind. In most cases, the two didn’t even touch the same line.`,
        walk(
          'Three texts=What both started from, what Noor made of it, and what Ben made of it.|Only one changed it=Line 2 is new with Noor, and the same as before with Ben. So Noor’s counts.|Only one added it=The cream is only with Ben. It’s added.|Both changed it=Then a program can’t decide. Show both versions, and let a person choose.',
          (i) =>
            table(
              [
                'Before, Noor, Ben/2 onions, 3 onions, 2 onions/salt, salt, salt',
                'Before, Noor, Ben, Together/2 onions, 3 onions, 2 onions, 3 onions/salt, salt, salt, salt',
                'Before, Noor, Ben, Together/2 onions, 3 onions, 2 onions, 3 onions/–, –, cream, cream',
                'Before, Noor, Ben, Together/2 onions, 3 onions, 5 onions, ?/–, –, cream, cream',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Send less, clash less',
        `The best clash is the one that never happens. If Ben’s phone had only sent “add cream” and not the whole recipe, there’d have been nothing to overwrite. Small changes in place of whole texts, separate fields in place of one big one: that removes most of these cases before they start.`,
        cheat(
          'Two people save',
          'Settings: The last one wins. Nobody minds|Texts and forms: Send the version along, and check|Refused: Keep what was typed, always|Different lines: Put them together|The same line: Show both, let people decide|Counting: Send “one more”, and not “it’s 13 now”',
        ),
      ),
    ],
  ),
  1541: lesson(
    [
      page(
        'Five phones on a Friday evening',
        `It’s seven o’clock. Everybody adds what they’re bringing: on the sofa, on the bus, in a tunnel. For an hour, the list lives on five phones and a server, and none of them ever sees the whole.

A request gets there, and its answer doesn’t. A phone sleeps for ten minutes. Somebody writes without a signal. All of that is normal. At eight o’clock, the same four dishes should be on all five phones.`,
        wire(
          'Noor:0:0|Ben, in a tunnel:0:1|Server:1:0|Mina:2:0|Ada, asleep:2:1',
          '0<>2 soup|1>2x bread|3<>2 pie, twice|2>4x news',
          [2],
        ),
      ),
      page(
        'Writing without a signal',
        `A good app takes the action and puts it into an outbox. The outbox is on the device, so it even survives a restart.`,
        walk(
          'No signal=Ben adds bread. It shows up in the list, in gray: “will be sent later”.|Outbox=The action waits on the device, with the time and a number of its own.|Signal=The outbox is sent, in the right order.|Done=The server says yes. The entry turns black, and the outbox is empty.',
          (i) =>
            mock(
              'phone Potluck',
              [
                'item Soup, Noor\nquiet Bread, you · later',
                'item Soup, Noor\nquiet Bread, you · later\ntip 1 in the outbox',
                'item Soup, Noor\nquiet Bread, you · sending …',
                'item Soup, Noor\nitem Bread, you\nok All sent',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Did it arrive or not?',
        `Mina’s app sends the pie and gets no answer. Two things may have happened: the message got lost, or the answer did. From the outside, they look the same.

Not trying again could mean no pie. Trying again could mean two. The way out is a number that the app gives to the action, and that stays the same on every attempt. The server remembers it: “I’ve got number 81 already. Yes, all’s well.” Such an action is called [[idempotent]].`,
        compare(
          'Without a number=“Add a pie.” “Add a pie.” The server hears two wishes.',
          'With a number=“Number 81: add a pie.” “Number 81: add a pie.” It’s one wish, said twice.',
          runs('List:soup pie pie', [2]),
          runs('List:soup pie', []),
        ),
      ),
      page(
        'How the others find out',
        `Mina’s pie is on the server. Four other phones should show it, too, and they don’t know that anything has happened. How do they find out?`,
        choose(
          'asking every second|an open line|asking after a gap',
          [
            'By {}, all of them know it soon. For that, five phones ask 18,000 times an hour, and hear “nothing new” nearly every time.',
            'With {}, the server speaks up by itself when something happens. That’s quick and cheap, for as long as the line holds.',
            'By {}, a phone gets the whole list again once it was asleep or in a tunnel. It’s the safety net for the open line.',
          ],
          (i) =>
            lanes(
              'Phone|Server',
              [
                '0>1 New?|1>0 No|0>1 New?|1>0 No',
                '0>1 I’m listening|1>0 pie|1>0 salad',
                '0 Awake again|0>1 The whole list?|1>0 4 dishes',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The server has the last word',
        `The list is on the server, and the phones have pictures of it. Some are fresh, some are old, and some have a wish on top that’s still on its way. As long as everybody finds a way back to the server’s list, they can be as creative as they like in the meantime. Next, people come to the table whom nobody has invited.`,
        cheat(
          'An app on five phones',
          'Without a signal: Outbox on the device|Every action: Its own number, the same on each attempt|News: An open line (WebSocket or server-sent events)|After a gap: Fetch the whole list once|Changes to the same thing: A version, and a check|Say it: “Will be sent later” is better than silence',
        ),
      ),
    ],
  ),
}
