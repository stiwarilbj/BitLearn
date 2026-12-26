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
  lengths,
  mock,
  code,
  runs,
  lanes,
  loop,
  nest,
  cascade,
  versus,
  waffle,
  stack,
  talk,
} from '../../read/model.ts'

export default {
  1518: lesson(
    [
      page(
        'A cook with two hands',
        `A page can play a video, scroll and check a form, and it all seems to happen at once. In truth, a single worker does nearly everything: your program, the clicks, layout and paint. This worker is the [[main thread]], and it does one thing at a time.

Picture a small kitchen with one cook. There’s no second pair of hands. What there is, is a row of notes on the wall. When the cook is done with something, the next note comes down. That endless circle is the [[event loop]].`,
        loop('Take a note|Do it to the end|Draw a picture|Look for the next note'),
      ),
      page(
        'Three kinds of “later”',
        `Not all notes hang on the same wall. A promise is urgent, a [[microtask]], and gets its turn right after the program that’s running. A timer or a click waits in the normal line.`,
        walk(
          'Now=`console.log("A")` runs on the spot, in the order of the lines.|Right after=`promise.then(…)` leaves a note on the urgent wall. It’s emptied before anything else happens.|Picture=If it’s time for a new picture, it’s drawn now.|Next in line=`setTimeout(…, 0)` was waiting in the normal line. Zero means “as soon as it’s my turn”, and not “now”.',
          (i) => strip('Now|Promises|Picture|Timers, clicks', [i]),
        ),
      ),
    ],
    [
      page(
        'Nobody gets interrupted',
        `A click can’t break into a running program. That sounds like a weakness, and it’s also a gift. While your lines run, no other line changes the list of guests behind your back. What you’ve read in line 1 is still true in line 5.

The price shows up with every \`await\`. At that word, your program steps aside and lets others work. When it comes back, the world may have moved on, and it pays to look again.`,
        code(
          'const free = seats.left        // 1\nawait askServer()              // others work here\nif (free > 0) seats.left--     // still 1?',
          [1],
          'Between the first and the last line, somebody else may have taken the seat.',
        ),
      ),
      page(
        'A note that never ends',
        `Promises have the right of way, and that can go wrong. Suppose each one leaves another urgent note behind. When does the browser get to draw?`,
        flip(
          'With promises=The urgent wall never gets empty. No picture, no click, no scrolling. The page looks dead.',
          'With timers=Each round goes back to the end of the normal line. Between two rounds, there’s time for a click and a picture.',
          runs('Cook:P P P P P P P P|Screen:- - - - - - - -', [], true),
          runs('Cook:T draw T draw click T draw T|Screen:- new - new - - new -', [1, 3, 6], true),
        ),
      ),
    ],
    [
      page(
        'Reading the order',
        `You rarely need to work out the exact order of twenty notes. It’s enough to know which wall something hangs on, and that nothing starts before the running program is over.`,
        cheat(
          'Who’s next?',
          'First: The program that’s running, down to its last line|Then: All promises, including the ones that they create|Then: A picture, if one is due|Then: One timer, click or message. And back to the promises|After `await`: The world may have changed. Check again',
        ),
      ),
    ],
  ),
  1519: lesson(
    [
      page(
        'The click makes a journey',
        `Somebody taps the trash next to a dish. You’d think that only the trash hears about it. But the trash is in the dish, the dish in the list, and the list on the page. Whoever touches the trash has touched them all.

So the browser sends every [[event]] on a trip. It goes down from the page to the innermost box, and then back up, stopping at each one. The way up is called [[bubbling]], and it’s where nearly everybody listens.`,
        nest(
          'Page:closes the menu|List:isn’t listening|Dish:opens the recipe|Trash:throws the dish away',
          3,
        ),
      ),
      page(
        'Down, there, and up again',
        `Each box may have somebody who’s waiting for a click. Follow one through the page and see who gets to speak, and when.`,
        walk(
          'Down=The click starts at the page and dives toward the trash. This half is called capture, and hardly anyone uses it.|There=It arrives. The trash does its job: the dish is thrown away.|Up=The dish is next. It doesn’t know what was hit inside, only that there was a click. So it opens the recipe.|Up=At the top, the page hears it, too. It closes a menu that was still open.',
          (i) => strip('Page|List|Dish|Trash', [[0, 1, 2], [3], [2], [0]][i]),
        ),
      ),
    ],
    [
      page(
        'Why “stop here” causes trouble',
        `A box can end the journey with \`stopPropagation\`. It’s the first thing that comes up when you search for this problem, and it works at once.

A few weeks later, somebody else adds a menu that closes on any click outside. Only on the trash it stays open, and nobody can explain it. The click never arrived. If a box doesn’t want to react, it’s better for that box to look at \`event.target\` and decide for itself.`,
        story(
          'Monday=The trash stops the click. The recipe stays shut, and everybody’s happy.|Thursday=A menu is added. It closes when somebody clicks anywhere else.|Friday=“The menu won’t close!” It only happens near the trash.|Monday=Three people search for two hours, in the wrong place.',
        ),
      ),
      page(
        'One listener for a hundred dishes',
        `Since every click passes by the list anyway, the list can listen for all of its entries. That’s called [[delegation]].`,
        flip(
          'One each=A hundred dishes, a hundred listeners. A dish that’s added later has none, and doesn’t react.',
          'One for all=The list listens once, and asks which entry was hit. New dishes work from the first second.',
          columns('Dishes:100|Listeners:100'),
          columns('Dishes:100|Listeners:1'),
        ),
      ),
    ],
    [
      page(
        'Listening without shouting',
        `Clicks are only one kind of event. Keys, forms and pointers travel the same way. A few don’t go up, such as the one for the keyboard focus. It has a twin that does, called \`focusin\`.`,
        cheat(
          'Events on their way',
          'What was hit: `event.target`|Who’s listening: `event.currentTarget`|Is it inside an entry?: `event.target.closest("li")`|No page change, no form sent: `event.preventDefault()`. The journey goes on|End the journey: `event.stopPropagation()`. Almost never the right repair',
        ),
      ),
    ],
  ),
  1520: lesson(
    [
      page(
        'Everybody waits for the photos',
        `Mina has added 600 photos of last year’s dinner, and the page makes a small preview of each. A millisecond per photo is fast. Six hundred of them in one go keep the cook busy for more than half a second.

During that time, the page is a photograph of itself. Buttons don’t react, nothing scrolls, and even the little spinner stands still, because somebody would have to draw it. Everything over 50 milliseconds in one piece counts as a [[long task]].`,
        cascade(
          '600 previews:0:600!|Click arrives:150:12|Click is answered:600:12',
          'the click:150|the answer:600',
        ),
      ),
      page(
        'Cut it into pieces',
        `The amount of work stays the same. What changes is how often the cook looks up to see if somebody’s calling.`,
        dial(
          'One piece',
          '600|200|*50|5',
          (n) =>
            `With pieces of {} milliseconds, a click waits at most ${n} milliseconds, and the whole job takes ${600 + (600 / n - 1) * 2}. ${n > 100 ? 'People notice that.' : n < 10 ? 'Much of it is now stopping and starting.' : 'Nobody notices either one.'}`,
          (n) => columns(`Longest wait:${n}|Extra time:${(600 / n - 1) * 2}`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'Cut by time, not by number',
        `“Ten photos at a time” sounds sensible. On your computer, ten photos take 5 milliseconds. On an old phone, it’s 60, and there you are again.

A better rule looks at the clock: carry on until 50 milliseconds are over, then let others have a turn. Fast devices do a lot in one piece, slow ones less, and the click never waits longer than the limit.`,
        code(
          'let start = performance.now()\nfor (const photo of photos) {\n  makePreview(photo)\n  if (performance.now() - start > 50) {\n    await pause()\n    start = performance.now()\n  }\n}',
          [3, 4, 5],
          'The pause lets the browser handle clicks and draw a picture.',
        ),
      ),
      page(
        'Hire a second cook',
        `Some work can’t be cut well, such as reading a huge file. A [[web worker]] is a second cook in a room next door.`,
        parts(
          'row',
          'Page=Hands over the data through a hatch, and goes on listening for clicks.|Worker=Works in peace, for as long as it takes. It can’t see the page and can’t change it.|Back=The result comes back through the hatch as a message.|Price=Everything that goes through the hatch is copied. For small jobs, that takes longer than the job.',
        ),
      ),
    ],
    [
      page(
        'Do you need it at all?',
        `Before you cut or hire, ask the cheapest question of all. Only twelve of the 600 photos are visible. If previews are made when somebody scrolls to them, the long job never comes up.`,
        cheat(
          'When a page freezes',
          'Find it: The performance panel marks long tasks in red|Leave it out: Only do what’s visible now|Cut it: Pieces of up to 50 ms, with a pause in between|Move it: Pure calculation goes to a web worker|Test it: On a cheap phone, or with “CPU slowdown” switched on',
        ),
      ),
    ],
  ),
  1521: lesson(
    [
      page(
        'Eleven letters, eleven questions',
        `Mina looks for “tomato soup” in a recipe collection, and results appear with every letter. That’s pleasant. Behind the scenes, though, the server has looked for “t”, “to”, “tom” and eight more, and nobody wanted to know any of that.

It’s like a waiter who runs to the kitchen after every word of your order. A good one waits until you’ve stopped talking. How long is that? Between two letters, people take about 100 to 300 milliseconds.`,
        waffle('Wanted: 2|For nothing: 9'),
      ),
      page(
        'Start the clock again',
        `A [[debounce]] is an alarm clock that’s wound up again with every letter. It only rings when nobody touches it for a while.`,
        walk(
          't=A letter. The clock is set to 300 milliseconds.|o=Another letter after 150. The old clock is thrown away and a new one is started.|m=And again. So far, nobody has asked the server anything.|A pause=300 milliseconds without a letter. The clock rings, and one question goes out: “tomato”.',
          (i) =>
            strip(
              ['t|-|-|-|-|-|-', 't|-|o|-|-|-|-', 't|-|o|-|m|-|-', 'tomato|-|-|-|-|-|search'][i],
              [[0], [2], [4], [6]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Too short, too long',
        `With a pause of 100 milliseconds, slow typists still send every single letter. With a full second, people wonder if the page has understood them. Values of around 250 to 300 are a good start for a search field.

There’s a second case, in which waiting for the end is wrong. Think of a map that somebody drags for ten seconds: it should keep up. There you want a steady pace, at most ten times a second. That’s called [[throttling|throttle]].`,
        compare(
          'Debounce=Waits until it’s quiet. For search fields, drafts, and checks while typing.',
          'Throttle=Keeps a steady pace. For scrolling, dragging and the pointer.',
          runs('Keys:x x x - - x - -|Goes out:- - - - x - - x', [4, 7], true),
          runs('Moves:x x x x x x x x|Goes out:x - - x - - x -', [0, 3, 6], true),
        ),
      ),
      page(
        'What a pause is worth',
        `The pause also decides how much the server has to do. Suppose a thousand people search at the same time, and each types eleven letters in two seconds.`,
        choose(
          'every letter|a pause of 300 ms|a pause of one second',
          [
            'With {}, about 5,500 questions a second reach the server.',
            'With {}, it’s about 1,000 a second, and the results come just as people look up.',
            'With {}, it’s 500 a second. But everybody looks at an old list for a full second.',
          ],
          (i) => columns(`Letters:5500|Searches:${[5500, 1000, 500][i]}`, ' a second'),
        ),
      ),
    ],
    [
      page(
        'The pause isn’t the end of the story',
        `Fewer questions are good, but two can still be on their way at once, and nobody promises that they come back in order. That’s a problem of its own, and it gets its own lesson in unit 4.`,
        cheat(
          'Waiting well',
          'Search field: Debounce, about 300 ms|Less than two letters: Don’t ask at all|Enter: Ask at once, and drop the clock|Scrolling and dragging: Throttle, or once per picture with `requestAnimationFrame`|Sending an order: Neither. That’s a job for another tool',
        ),
      ),
    ],
  ),
  1522: lesson(
    [
      page(
        'It only looks like one',
        `A colored box with rounded corners, a pointer that turns into a hand, a function that runs on a click. Done, a button. In the browser it looks perfect.

Then Ben comes along, whose trackpad is broken. So Ben tries the Tab key, and nothing happens: the box isn’t a stop on that route. What Ben is missing are all the things that nobody ever sees, because every real button has always had them.`,
        compare(
          'Painted=`<div class="btn">` knows one thing: it can be clicked.',
          'Real=`<button>` can be reached, pressed, heard and switched off.',
          mock('card', 'p Saturday, 8 pm\nmain Count me in'),
          mock('card', 'p Saturday, 8 pm\nmain Count me in'),
        ),
      ),
      page(
        'What the box doesn’t know',
        `Here’s what comes with the word \`button\`, and what you’d have to add to a painted box by hand. Six things, and most people know two of them.`,
        parts(
          'grid',
          'Tab=The keyboard stops here. A box needs `tabindex="0"` for that.|Enter=Presses the button when the key goes down.|Space bar=Presses it when the key is let go, so that you can still change your mind.|Ring=Shows where you are, as long as nobody removes it.|Role=A screen reader says “Count me in, button”. That one word tells people what they can do.|disabled=One word, and nobody can press it twice.',
        ),
      ),
    ],
    [
      page(
        'Built in means tested',
        `It isn’t only about buttons. A real checkbox reacts when somebody taps its label. A real link can be opened in a new tab and copied. A real field for a date brings the calendar that people know from their own phone.

Each of these has been tried out by billions of people over thirty years, on every device there is. A copy from last Tuesday can’t keep up with that. Tools for people with disabilities know the real ones as well, and guess with the copies.`,
        lengths(
          'With a button:2|With a div, all by hand:18',
          'lines',
          'Code for the same behavior, not counting the looks',
        ),
      ),
      page(
        'Button or link?',
        `Two words look alike on many pages and do different things. The question is simple: do I go somewhere, or does something happen?`,
        choose(
          'goes to the recipe|deletes the dish|opens a menu',
          [
            'Something that {} is a link. People expect a new address, and the Back button brings them home.',
            'Something that {} is a button. There’s no address for it, and nobody wants to open it in a new tab.',
            'Something that {} is a button as well. The page stays where it is, and only a part of it changes.',
          ],
          (i) =>
            code(
              [
                '<a href="/recipes/12">Pie</a>',
                '<button>Delete</button>',
                '<button aria-expanded="false">Menu</button>',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Take the real one and dress it up',
        `Everything about the looks can be changed. A real button can look like a cloud, if it has to. Start with the right word, then paint. The other way around, you never get finished.`,
        cheat(
          'Which element?',
          'Something happens: `<button type="button">`|Sends a form: `<button>` inside the form. Enter works, too|Goes somewhere: `<a href="…">`|Yes or no: `<input type="checkbox">` with a `<label>`|Folds out: `<details>` and `<summary>`, without a line of program|A window on top: `<dialog>`',
        ),
      ),
    ],
  ),
  1523: lesson(
    [
      page(
        'The friendly one and the strict one',
        `At the entrance of a theater, somebody glances at your ticket and says: “That’s for tomorrow.” It’s friendly and saves you the walk to your seat. Inside, a second person scans the ticket. That one is strict, and nobody gets past.

A form needs both. The check in the browser is quick and kind, and points at the field while you’re still there. The check on the server protects the list. Neither can replace the other.`,
        versus(
          'In the browser: answers at once; helps with typos; can be skipped',
          'On the server: takes a trip; protects the data; nobody gets past',
        ),
      ),
      page(
        'Your form isn’t the only door',
        `It’s easy to think that everything on the server came through your page. But the server only sees a message. It can’t tell who wrote it, or with what.`,
        flip(
          'Through the form=The browser checks, and the message says 2 seats.',
          'Past the form=Anybody can write such a message by hand. It says 300 seats, and no check has ever seen it.',
          lanes('Form|Server', '0 Check: 2 is fine|0>1 seats: 2|1 On the list'),
          lanes('Script|Server', '0>1 seats: 300|1 On the list?!'),
        ),
      ),
    ],
    [
      page(
        'Three ways around your check',
        `None of this takes a criminal. The first case happens every day, in a tunnel, to somebody who only wants to come to dinner.`,
        tiles(
          ':file: Script missing=The page has loaded, and the file with the checks hasn’t.|:key: Developer tools=Every browser lets people edit the page in front of them. That’s a feature.|:copy: Another program=A colleague’s script, an old version of the app, or an import of 300 rows.',
        ),
      ),
      page(
        'Some things only the server can know',
        `“Is there a seat left?” The browser can ask in advance, and that’s nice for people. But between the answer and the order lies a moment, and in that moment somebody else can be faster.`,
        walk(
          'Look=Noor and Ben both see: one seat left.|Press=Both press the button within the same second.|First=Noor’s order arrives first. The server checks and writes it down.|Second=Ben’s order arrives. The server checks again, at the moment of writing, and says no.',
          (i) =>
            lanes(
              'Noor|Ben|Server',
              [
                '2>0 One left|2>1 One left',
                '0>2 I’ll take it|1>2 I’ll take it',
                '2>0 It’s yours',
                '2>1 Sorry, taken',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Write the rules once',
        `Two checks can drift apart: the form allows 8 seats, the server 10. If both sides speak the same language, they can share one description of the rules. If not, let the server’s answer say which field is wrong, and show that next to the field.`,
        cheat(
          'Checks on both sides',
          'Simple rules: `required`, `type="email"`, `min` and `max`. The browser brings the messages|When to speak: After leaving the field, not after the first letter|The server: Checks everything, always, as if there were no form|The answer: `422` with the name of the field and a sentence for people|Never: Trust a price, a role or a sum that comes from the browser',
        ),
      ),
    ],
  ),
  1524: lesson(
    [
      page(
        'Where a text lives while you type',
        `Ada writes a long note for Saturday: allergies, a story about the grandmother’s pie, directions for the bus. Twenty minutes, 600 words. Where are these words now?

In the memory of the page, and nowhere else. There isn’t a file, there isn’t a copy. The page can go at any time: a reload, a dead battery, a phone that needs room for the camera. And with it goes everything that nobody has put somewhere safe.`,
        nest(
          'Phone:battery at 3%|Browser:20 open tabs|Tab:may be closed at any time|600 words:only here',
          3,
        ),
      ),
      page(
        'Three places to put it',
        `The browser offers two small boxes, and the server is the third. They differ in how far they reach and how long they last.`,
        parts(
          'stack',
          '`sessionStorage`=Lives as long as this tab, and survives a reload. Another tab can’t see it.|`localStorage`=Stays on this device until somebody deletes it. All tabs of the same site share it.|Server=Reachable from every device. But it needs a connection and a signed-in person.',
        ),
      ),
    ],
    [
      page(
        'Leaving is too late',
        `The obvious idea is to save when somebody leaves. Unfortunately, not everybody who leaves says goodbye. A battery doesn’t send an event, and phones close pages in the background without asking.

So you save while the person is writing: after each short pause, a few times a minute. You already know the tool for that. It’s the debounce from the search field.`,
        story(
          '7:40=Ada writes. After each pause, the page saves.|7:58=The battery dies in the middle of a sentence.|8:15=The phone has power again. Ada opens the page.|8:16=“We’ve kept your draft from 7:58.” Four words are missing.',
        ),
      ),
      page(
        'The draft at the library',
        `A device that remembers is a blessing at home. In other places it’s a leak, and nobody sees it dripping.`,
        choose(
          'at home|on a shared computer|after sending',
          [
            'The draft on the device {} is a help. Only Ada opens that page.',
            'The draft on the device {} greets the next guest with Ada’s allergies. It has to go when somebody signs out.',
            'The draft on the device {} is confusing. The note is sent, and the form is full again. Delete it once the server has said yes.',
          ],
          (i) =>
            mock(
              'phone A note for Saturday',
              [
                'tip Your draft from 7:58\nfield Note | No nuts, please …',
                'alert Whose draft is this?\nfield Note | No nuts, please …',
                'ok Sent\nfield Note | ',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A small promise with a big effect',
        `People forgive a slow page. They don’t forgive one that has eaten their text. A draft costs a dozen lines, and it’s one of those things nobody ever praises and everybody would miss.`,
        cheat(
          'Drafts',
          'When: After each short pause, not on leaving|Where: On the device first, on the server as well if people switch devices|Say so: “Draft saved, 7:58”, small and without a pop-up|Which one counts?: Keep the time with it, and show both if they differ|Clean up: After sending, and when signing out|Never: Passwords or card numbers',
        ),
      ),
    ],
  ),
  1525: lesson(
    [
      page(
        'One form, six kinds of bad luck',
        `The invitation is out, and tonight six people will fill in the same form. On paper, it has four fields and a button. What could go wrong?

Everything you’ve seen in this unit. A click that comes twice, a box that isn’t a button, a check that comes too late, a text that’s gone. None of the six will write to you about it. They’ll simply not be on the list, and you’ll cook for the wrong number of people.`,
        talk(
          'Noor: The train’s in a tunnel. Did it go through? I’ll press again.|Theo: My mouse is broken, but I’ve got a keyboard.|Kim: Battery at 2%. That should be enough.',
        ),
      ),
      page(
        'Let the phone do the typing',
        `Phones know the name, the address and the number of their owner. They’ll fill everything in within a second, if the form says what each field is for.`,
        flip(
          'Fields without names=The phone has to guess. The street lands in the field for the email.',
          'Fields that say what they are=Name, email and number are filled in, and the keyboard has the right keys.',
          mock('phone Join', 'field Field 1 | Noor\nalert Field 2: 12 Mill Lane\nfield Field 3 | '),
          mock(
            'phone Join',
            'field Name | Noor\nfield Email | noor@mail.example\nfield Phone | 555 0142\nmain Count me in',
          ),
        ),
      ),
    ],
    [
      page(
        'Good intentions that hurt',
        `Two settings in this form came from people who wanted to be careful. “Empty the form after a mistake, then they’ll look more closely.” “No pasting, then they’ll type the address properly.”

Both do the opposite. An empty form gets closed. And whoever has to type a long address by hand makes more mistakes than whoever pastes it. Besides, it locks out password managers, which would have been the safest choice.`,
        compare(
          'Meant well=“Please type it again, so that we can be sure.”',
          'Done well=“We’ve kept everything. Only the number of seats needs another look.”',
          mock('card', 'alert Something is wrong\nfield Name | \nfield Email | '),
          mock('card', 'field Name | Ada\nfield Seats | 80\nalert Up to 8, please'),
        ),
      ),
      page(
        'Try it like a stranger',
        `You know your form too well to see its faults. Each of these takes a minute and finds more than an hour of staring at the code.`,
        walk(
          'Without a mouse=Put it away. Can you reach every field and the button, and do you always see where you are?|With one thumb=On a phone, standing up. Which keyboard comes up for which field?|With bad luck=Switch on “Slow 3G” in the developer tools and press the button three times.|With a reload=Fill in half of it, then reload. What’s left?',
          (i) => strip('Keyboard|Thumb|Slow net|Reload', [i]),
        ),
      ),
    ],
    [
      page(
        'The page can listen now',
        `It hears a click where it matters, stays awake during long jobs, waits for a pause, and keeps what people have written. So far, though, every part of the page has minded its own business. What if two of them need to know the same thing? That’s where the next unit begins.`,
        stack('Events: what happened?|State: what’s true now?|Page: what do people see?', 0),
      ),
    ],
  ),
}
