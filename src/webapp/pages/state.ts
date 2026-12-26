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
} from '../../read/model.ts'

export default {
  1526: lesson(
    [
      page(
        'Two notes on the fridge',
        `On the fridge, a note says “5 guests”. On the table lies a list with six names. Which one do you cook for? Whoever added the sixth name forgot the note, and that’s nobody’s fault. Two notes about the same thing drift apart, because one day only one of them gets changed.

A page has plenty of such notes: a number at the top, a badge, a shopping list. Everything a page knows at the moment is called its [[state]]. The question of this unit is how to keep it from contradicting itself.`,
        mock(
          'page Saturday',
          'h Dinner\nbig 5 guests\np Noor · Ben · Mina · Theo · Ada · Kim\nalert Who counted this?',
        ),
      ),
      page(
        'What you can work out, you don’t write down',
        `The number of guests isn’t news. It’s already in the list, and anyone who wants to know can count. Values like that are called [[derived|derived value]].`,
        flip(
          'Stored=Two places. Each function that touches the list has to remember the number, too.',
          'Worked out=One place. The number is counted when somebody looks at it, so it’s always right.',
          code(
            'let guests = ["Noor", "Ben"]\nlet count = 2\n\nguests.push("Mina")\ncount++          // don’t forget!',
            [1, 4],
          ),
          code(
            'let guests = ["Noor", "Ben"]\nconst count = () => guests.length\n\nguests.push("Mina")',
            [1],
          ),
        ),
      ),
    ],
    [
      page(
        'How many ways to forget',
        `With one number and one function, forgetting is unlikely. But apps grow. Somebody joins, cancels, brings a friend, gets merged with a double entry, or comes in through an import. Each of these has to update each stored number.

Four events and three numbers make twelve updates, and it takes just one to be missing. With derived values it’s none, today and after the next feature.`,
        table(
          'Event, Guests, Free, Bread/Joins, update, update, update/Cancels, update, update, update/Brings a friend, stays, update, forgotten!',
        ),
      ),
      page(
        'Isn’t counting slow?',
        `A fair question. Every picture counts again, and that sounds wasteful. How long does it take on an ordinary phone?`,
        dial(
          'Guests',
          '100|1000|*10000|1000000',
          (n) =>
            `Adding up the seats of {} guests takes about ${n < 1000 ? 'a thousandth of a millisecond' : n < 10000 ? 'a hundredth of a millisecond' : n < 100000 ? 'a tenth of a millisecond' : '10 milliseconds. Now it’s worth remembering the result'}.`,
          (n) => columns(`Time for one picture:16.7|Counting:${Math.max(0.1, n / 100000)}`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'One place for each fact',
        `Before you add something to the state, ask three questions. A “yes” to any of them means it doesn’t belong there. What’s left is surprisingly little, and it’s the part that really matters.`,
        cheat(
          'Does it belong in the state?',
          'Can I work it out from something else?: Then do that|Does it never change?: Then it’s a constant|Is it already in the state of a part above?: Then pass it down|Slow to work out?: Remember the result, together with what it was made from|Still here?: Good. Exactly one place, and everybody asks there',
        ),
      ),
    ],
  ),
  1527: lesson(
    [
      page(
        'Two ways to change a room',
        `You could change a page by hand. Somebody joins: add a line, raise the number, take the soup off the list of missing dishes, and turn the button gray if the table is full. Four places, and each has to be found first.

Or you describe once what the page looks like for any list, whatever’s in it. After that you only change the list and say: draw. The first way tells the page what to do. The second one tells it what’s true. That’s called [[declarative]].`,
        compare(
          'By hand=“Find the number. Raise it by one. Now find the button …”',
          'As a picture=“Here’s the new list. Make the page look like this.”',
          code('n.textContent = 4\nul.append(li)\nif (n > 3) b.disabled = 1', []),
          code('guests.push("Theo")\ndraw(guests)', [1]),
        ),
      ),
      page(
        'A machine with a slot at the top',
        `Think of the page as a machine. Data goes in at the top, and a picture comes out at the bottom. The same data always gives the same picture, whatever was there before.`,
        walk(
          'Data=Three guests and four seats. That’s all the machine gets to see.|Rules=For each guest a line. If no seat is free, the button turns gray.|Picture=The page as it should be, written as a tree.|Page=The browser is changed until it looks like that.',
          (i) => wire('Data:0:0|Rules:1:0|Tree:2:0|Page:3:0', '0>1 in|1>2 out|2>3 compare', [i]),
        ),
      ),
    ],
    [
      page(
        'Why this is so calming',
        `With changes by hand, the page depends on everything that has ever happened to it. To find a mistake, you’d have to repeat the whole evening, click by click.

If the page is a picture of the data, only one question is left: is the data wrong, or the rule? You can write down the data of a broken page, send it to a colleague, and they’ll see exactly the same. Tests get easy as well: put data in and look at what comes out.`,
        labels('row', 'Data=3 guests, 4 seats|Rule=draw(data)|Page=“1 seat left”'),
      ),
      page(
        'What the page may keep to itself',
        `Not everything belongs in the data. A few things live in the page, and it’s fine that way, as long as you know about them.`,
        parts(
          'grid',
          'Scrolling=How far down somebody is. The browser takes care of it.|Focus=Which field is active. It gets lost if that field is built anew.|Text in a field=Belongs to the browser at first. If other parts need it, copy it into the state with each key.|Video=Where it’s playing right now. Nobody wants to draw that sixty times a second.',
        ),
      ),
    ],
    [
      page(
        'Data down, events up',
        `In a larger app, the machine is made of many small ones. Each part gets data from above and draws its bit. If somebody clicks, it doesn’t change the data on its own. It reports upward, and the place that owns the list changes it. Then everything’s drawn again, from top to bottom.`,
        cheat(
          'A page as a picture',
          'In: The state, and nothing else|Out: The same picture every time|Change something: Change the data, then draw|Never: Change the page behind the back of the drawing. The next picture wipes it away|Known as: React, Vue, Svelte. The idea is the same everywhere',
        ),
      ),
    ],
  ),
  1528: lesson(
    [
      page(
        'Drawing without tearing down',
        `If the page is drawn anew with every key, does it all get thrown away each time? It would work, but the text field would lose its cursor, and a playing video would start over.

So a library such as React compares two trees: the one that’s there and the one that’s wanted. Then it changes only what differs. One tick, one line, one word. This comparison is called [[reconciliation]], and usually you never notice it.`,
        code(
          '  <ul>\n    <li>Noor</li>\n-   <li>Ben</li>\n+   <li>Ben, brings bread</li>\n    <li>Mina</li>\n  </ul>',
          [2, 3],
          'Out of six lines, one has to be changed.',
        ),
      ),
      page(
        'Which row is which?',
        `In lists, comparing gets tricky. Somebody joins at the top, and all the others move down by one. Without further help, the library compares row 1 with row 1.`,
        flip(
          'By position=Row 1 was Noor and is Ada now. Row 2 was Ben and is Noor now. Everything has changed, it seems.',
          'By name=Noor is still there, and so are Ben and Mina. Only Ada is new.',
          runs('Before:Noor Ben Mina -|After:Ada Noor Ben Mina', [0, 1, 2, 3], true),
          runs('Before:- Noor Ben Mina|After:Ada Noor Ben Mina', [0], true),
        ),
      ),
    ],
    [
      page(
        'What sticks to a row',
        `Compared by position, it only looks like extra work. The real trouble is everything that isn’t part of your data: the text in a field, the cursor, an opened menu, a running video. All of that stays with the row on the page.

So the names move down by one, and the notes stay where they are. “No nuts” now stands next to Ada, who loves nuts, and Noor, who can’t have any, has an empty field. Nobody gets an error message.`,
        table(
          'Row, Before, After, The note that stayed/1, Noor, Ada, no nuts/2, Ben, Noor, leaves at ten/3, Mina, Ben, vegetarian/4, –, Mina, (empty)',
        ),
      ),
      page(
        'Choosing a good key',
        `The help you can give is a [[key|list key]]: a name tag for each row. How good is each of these?`,
        choose(
          'the position|the first name|a random number|the guest’s id',
          [
            'With {}, everything’s fine until somebody joins at the top or the list is sorted.',
            'With {}, it works until the second Ben comes to dinner.',
            'With {}, every row is a stranger each time. All of them are built anew, and typed text is lost.',
            'With {}, the row stays with its person, whatever happens to the list.',
          ],
          (i) =>
            code(
              [
                'guests.map((g, i) => <li key={i}>',
                'guests.map((g) => <li key={g.name}>',
                'guests.map((g) => <li key={Math.random()}>',
                'guests.map((g) => <li key={g.id}>',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A key that works on purpose',
        `Knowing this, you can also use it the other way around. A form for editing guests should be empty when you switch from Noor to Ben. Give the whole form Ben’s id as its key. The library sees a stranger and builds a fresh form, without a single line for cleaning up.`,
        cheat(
          'Keys',
          'Good: An id that comes with the data|Fine: The position, if the list never changes its order|Bad: A random number. Everything’s new with every picture|Where: Unique among siblings. Two lists may use the same ones|Start over: Change the key, and the part begins from scratch',
        ),
      ),
    ],
  ),
  1529: lesson(
    [
      page(
        'Send me the link',
        `Mina sets the filter to “vegetarian”, finds four dishes and sends Ben the link. Ben opens it and sees forty dishes, with a big roast at the top. The link is right. The filter just wasn’t in it.

Every piece of state lives somewhere, and that place decides who can see it and what it survives. Many bugs in web apps are only this: a good thing in the wrong place.`,
        talk(
          'Mina: Look, four dishes without meat! table.example/dishes|Ben: I see a roast.|Mina: That’s strange. I don’t.',
        ),
      ),
      page(
        'Four homes',
        `There are four places where a web app can keep something. Tap each one to see what it’s good at.`,
        parts(
          'row',
          'Memory=Quick and gone with the next reload. For an open menu, or for what’s being typed right now.|Address=Survives a reload, travels with every link and works with the Back button. For filters, tabs, search text.|Device=Stays in this browser until it’s deleted. For dark colors and drafts.|Server=The same for everybody and on every device. For everything that several people share.',
        ),
      ),
    ],
    [
      page(
        'Three questions find the home',
        `You don’t have to weigh all this up each time. Three questions are enough. Should it still be there after a reload? Should it be in the link when I send it to somebody? Should others see it without my doing anything?

No, no, no: memory. Yes and yes: the address. Only the first one: the device. And if others should see it on their own, there’s only the server.`,
        table(
          'What, After a reload, In the link, For others/Open menu, no, no, no/Filter, yes, yes, no/Dark colors, yes, no, no/Guest list, yes, yes, yes',
        ),
      ),
      page(
        'What doesn’t belong in the address',
        `The address is the most forgotten home, and it’s also the most talkative. Links are passed on, stored in the history and written into the logs of servers.`,
        walk(
          'Good=`/dishes?show=vegetarian&page=2`. Anyone who opens it sees the same thing.|Too much=`/dishes?menu=open&scroll=312`. Nobody needs that, and it makes links ugly.|Private=`/notes?text=Dear+Ben…`. Unfinished sentences don’t belong in a link.|Dangerous=`/reset?password=…`. A secret in the address is no longer a secret.',
          (i) => strip('?show=veg|?menu=open|?text=Dear…|?password=…', [i]),
        ),
      ),
    ],
    [
      page(
        'One home, not two',
        `If a filter is in the address and in memory as well, you’re back at the two notes on the fridge. Pick one place and read from there. The address is a fine place for that: the page asks it what to show, and a click only changes the address.`,
        cheat(
          'Where does it live?',
          'Memory: Open menu, hover, text in progress|Address: Filter, sorting, page, chosen tab, search text|Device: Dark colors, language, drafts|Server: Guests, dishes, orders, everything shared|A copy of server data: Is a cache. It has its own rules, in unit 4',
        ),
      ),
    ],
  ),
  1530: lesson(
    [
      page(
        'The most used button of all',
        `It’s at the top left, it isn’t yours, and people press it without thinking. Back means: undo that, I want to be where I was a moment ago. Even small children understand it.

In the old web, every step was a new page, and the browser kept a pile of them. In a web app, you often never leave the page. Then the browser can’t know what counts as a step. You have to tell it, through the [[History API]].`,
        stack('/dishes/12|/dishes?show=veg|/dishes|news.example', 0),
      ),
      page(
        'Three ways to move on',
        `At every step, you decide what happens to the pile. That choice sets what the Back button will do later.`,
        choose(
          'puts a new page on top|swaps the top page|leaves the pile alone',
          [
            '`pushState` {}. Back leads to where people came from. Right for opening a recipe.'.replaceAll(
              '`',
              '',
            ),
            '`replaceState` {}. The address is up to date, and there’s no extra step. Right for typing in a filter.'.replaceAll(
              '`',
              '',
            ),
            'Doing nothing {}. The address stays as it was, and Back skips this step. Right for a small hint.',
          ],
          (i) =>
            runs(
              [
                'Before:list - -|After:list recipe -',
                'Before:list ve -|After:list veg -',
                'Before:list - -|After:list - -',
              ][i],
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'One letter back',
        `A filter that writes every letter into the history is well meant. Now somebody types “vegetarian”, opens a dish and wants to go back to the overview, and then out. That takes twelve presses, ten of which only delete a letter.

The opposite is no better. A large photo fills the whole screen, somebody presses Back to close it, and lands on another site. If something looks like a new page, it needs to be one for the Back button, too.`,
        lengths(
          'A step per letter:12|One step for the filter:2',
          'presses',
          'Until somebody who typed “vegetarian” is out again',
        ),
      ),
      page(
        'What was there when I left?',
        `Back should bring a place back, and not just an address. That includes how far somebody had scrolled and which filter was on.`,
        flip(
          'Only the address=The list loads from the top. Dish number 34 has to be found all over again.',
          'The whole place=The list stands where it was. Dish 34 is still in the middle of the screen.',
          mock('phone Dishes', 'field Filter | \nitem 1 Roast\nitem 2 Soup\nitem 3 Stew'),
          mock('phone Dishes', 'field Filter | veg\nitem 33 Salad\nitem 34 Lentil pie\nitem 35 Rice'),
        ),
      ),
    ],
    [
      page(
        'Listen to the button',
        `When somebody presses Back, the page isn’t loaded again. The address changes, and the browser sends an event called \`popstate\`. An app that draws itself from the address has nothing else to do: read the address, draw. Routers in frameworks do exactly that.`,
        cheat(
          'Push or replace?',
          'A new place (recipe, photo, step 2): push|A correction (letter in a filter, sorting): replace|After sending a form: replace, so that Back doesn’t send it again|A dialog that fills the phone: push, and Back closes it|Test: Click your way in, then press Back until you’re out',
        ),
      ),
    ],
  ),
  1531: lesson(
    [
      page(
        'Scribbling on the only copy',
        `Theo designs a tablecloth, paints a square and doesn’t like it. Undo! That’s only possible if the old picture still exists somewhere. If you’ve painted over the only copy, there’s nothing left to go back to.

The careful way: leave the old sheet alone, take a new one, and draw the changed version on that. The old one goes into a drawer. Data that’s never changed, only replaced, is called [[immutable|immutability]].`,
        story(
          'Sheet 1=An empty cloth. It goes into the drawer.|Sheet 2=The same, with one yellow square.|Sheet 3=One more square, in red. Hm, no.|Undo=Take sheet 2 out of the drawer. Done.',
        ),
      ),
      page(
        'The copy that isn’t one',
        `It’s easy to believe that you’ve kept the old version. In JavaScript, \`=\` doesn’t copy a list. It only hands out a second name for it.`,
        flip(
          'Two names=`old` and `cloth` are the same list. Whoever changes one has changed the other.',
          'Two lists=The three dots take out all entries and put them into a new list.',
          code('const old = cloth\ncloth[3] = "red"\n\nold[3]   // "red"', [0, 3]),
          code('const old = [...cloth]\ncloth[3] = "red"\n\nold[3]   // still "white"', [0, 3]),
        ),
      ),
    ],
    [
      page(
        'The screen that doesn’t change',
        `There’s a second reason. Libraries like React want to know quickly if something has changed, so they compare the list with the one from before. They don’t look into it. They only ask: is it the same list?

If you’ve written into the old one, the answer is yes. The new guest is in the data, and the screen stays as it was. Only when something else is redrawn does the guest pop up, five minutes later, by accident.`,
        versus(
          'Changed in place: same list; nothing to draw; guest is missing',
          'A new list: different list; draw again; guest is there',
        ),
      ),
      page(
        'Doesn’t that take a lot of memory?',
        `A tablecloth with a thousand rows, and a full copy for each square? Nobody does it like that. You copy only what’s on the way to the change, and the rest is shared.`,
        walk(
          'Before=A sheet points at four rows.|One square=A square in row 2 changes. So row 2 is copied, with the new color.|New sheet=The new sheet points at the new row 2, and at the same rows 1, 3 and 4 as before.|Both live=Old and new exist side by side. Together, they take up five rows and not eight.',
          (i) =>
            runs(
              [
                'Sheet 1:row1 row2 row3 row4',
                'Sheet 1:row1 row2 row3 row4|New:- row2* - -',
                'Sheet 1:row1 row2 row3 row4|Sheet 2:same row2* same same',
                'Sheet 1:row1 row2 row3 row4|Sheet 2:same row2* same same',
              ][i],
              i ? [1] : [],
            ),
        ),
      ),
    ],
    [
      page(
        'Copy, change, hand over',
        `Most changes come down to three patterns. Once they’re in your fingers, you won’t miss the old way. And undo, redo and “what did it look like an hour ago?” come nearly for free.`,
        cheat(
          'Changing without changing',
          'Add: `[...guests, ada]`|Remove: `guests.filter((g) => g.id !== 5)`|Change one: `guests.map((g) => g.id === 5 ? { ...g, seats: 2 } : g)`|Sort: `guests.toSorted()`. Plain `sort()` changes the original|Deep inside: Copy every level on the way down, or let a library do it',
        ),
      ),
    ],
  ),
  1532: lesson(
    [
      page(
        'A spinner over an error over a list',
        `You’ve surely seen this: “Something went wrong”, and right below it the results, and over all of it a spinner that never stops. No designer has ever drawn that screen. So where does it come from?

It comes from three switches: \`loading\`, \`failed\`, \`found\`. Each one makes sense. But three switches have eight combinations, and only four of them mean anything. The other four are waiting for a bad day.`,
        waffle('Makes sense: 4|Nonsense: 4'),
      ),
      page(
        'How the switches get out of step',
        `Nobody turns on nonsense on purpose. It takes three small functions, each of them correct on its own, and one bad connection.`,
        walk(
          'Search=`loading = true`. Correct.|It fails=`failed = true`. Correct as well. But nobody has turned off `loading`.|Search again=`loading = true`. The old error is still there.|An answer=`found = true` and `loading = false`. Now results and an error stand on the same page.',
          (i) =>
            runs(
              [
                'loading:yes|failed:no|found:no',
                'loading:yes|failed:yes|found:no',
                'loading:yes|failed:yes|found:no',
                'loading:no|failed:yes|found:yes',
              ][i],
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'One word in place of three switches',
        `The page is always in exactly one situation: empty, loading, failed or found. So store that one word. There’s no word for “failed and loading at the same time”, and then nobody can end up there.

Such a list of states with arrows between them is called a [[state machine]]. The arrows matter as much as the words. From “empty” you can’t get to “failed” without having searched, so that arrow doesn’t exist.`,
        wire(
          'Empty:0:0|Loading:1:0|Found:2:0|Failed:1:1',
          '0>1 search|1>2 answer|1<>3 error, again',
          [1],
        ),
      ),
      page(
        'What comes along with the word',
        `Each state can bring what belongs to it. The results only exist when something was found, and the reason only when it failed.`,
        choose(
          'loading|failed|found',
          [
            'In the state {}, there’s only the search text. Nobody can accidentally show old results.',
            'In the state {}, there’s a reason and a button for trying again.',
            'In the state {}, there’s the list. It may be empty, and that’s a screen of its own.',
          ],
          (i) =>
            mock(
              'phone Dishes',
              [
                'p Looking for “soup” …\nblank\nblank',
                'alert No connection\nmain Try again',
                'item Pumpkin soup\nitem Tomato soup\nitem Lentil soup',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Count the screens',
        `It pays to list the states before you build a page. There are nearly always more than the one in the draft, and fewer than the switches allow. Show the list to whoever is designing it: “What does it look like when nothing was found?”`,
        cheat(
          'States of nearly every page',
          'Empty: Nothing has been asked yet. What can I do here?|Loading: Show the shape of what’s coming|Found: The one from the draft|Found nothing: Say so, and offer a way on|Failed: Why, and a button to try again|Loading more: A state of its own: the list stays where it is',
        ),
      ),
    ],
  ),
  1533: lesson(
    [
      page(
        'Five people, one dinner, five truths',
        `It’s Friday evening. Five guests open the same page, and each writes to you with a different problem. Six guests or five? Why does Mina get a note about a chair? Where’s the vegetarian list?

On the server, everything’s in order. There’s one list, and it’s right. The five truths were made on the way, in the browser, and each has a different cause. You already know all of them.`,
        talk(
          'Noor: It says 6 guests, and I count 5 names.|Mina: Why do I have a chair to bring?|Theo: I pressed the button. Nothing happened.',
        ),
      ),
      page(
        'Ask what happened right before',
        `“It’s broken” doesn’t get you far. The last thing somebody did before it broke nearly always points at the cause.`,
        parts(
          'stack',
          'Something was removed=A number that’s stored on its own wasn’t updated.|Something moved=Rows are recognized by their position, and their contents stayed behind.|A link was sent=The filter lives in memory and not in the address.|Pressed, and nothing=The old list was changed, and nobody noticed that it’s different.|A second attempt=Two switches are on that exclude each other.',
        ),
      ),
    ],
    [
      page(
        'Repairs that only look like it',
        `“Just reload the page every ten seconds.” It does make Theo appear. It also throws away what Ben is typing, and Mina’s filter with it. The cause is still there, and now it has a nice hiding place.

Or this one: “Everybody gets a copy of the list, so it’s quicker.” That makes six truths out of five. A repair is only one if afterward there are fewer places that can disagree.`,
        story(
          '0 s=Ben types “no nuts”.|4 s=“… and please no …”|8 s=“… celery either.”|10 s=The page reloads. The field is empty.',
        ),
      ),
      page(
        'From the symptom to the place',
        `State has a natural flow: from the server into memory, and from there into the picture. Check each stop, and the mistake has nowhere left to hide.`,
        walk(
          'Server=Look at the answer in the network panel. Are five guests in it? Then the server is fine.|Memory=Look at the state, for example with the React developer tools. Five guests, but `count` is 6? There it is.|Picture=The state is right and the page is wrong? Then it’s the drawing: a wrong key, or a list changed in place.|Address=Everything’s right for you and wrong for others? Compare the two links.',
          (i) =>
            wire('Server:0:0|Memory:1:0|Picture:2:0|Address:1:1', '0>1 answer|1>2 draw|3>1 filter', [i]),
        ),
      ),
    ],
    [
      page(
        'One truth, and many pictures of it',
        `That was the heart of every web app. Keep each fact in one place, and work out the rest. Replace data, and don’t scribble in it. Give each row its name, each state its word and each thing its home. Next comes the server, and with it a truth that’s far away and changes without asking you.`,
        stack('Server: the truth|State: a copy, with a date|Page: a picture of it', 0),
      ),
    ],
  ),
}
