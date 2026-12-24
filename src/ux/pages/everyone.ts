import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  branch,
  cheat,
  links,
  strip,
  table,
  waffle,
  compare,
  story,
  lengths,
  talk,
  steps,
  ruler,
  mock,
} from '../../read/model.ts'

export default {
  1177: lesson(
    [
      page(
        'Gray on gray in the meeting room',
        `The design looks elegant on the big monitor in the meeting room: pale gray letters on a slightly less pale background. Two weeks later, somebody opens it on an old laptop by a window and sees a blank page.

What decides whether you can read something isn't the color. It's the difference in *brightness* between the letters and what's behind them, the [[contrast]]. Yellow on white has almost none, although the two colors couldn't be more different.`,
        compare(
          'Pale gray=1.8 to 1. Fine for the designer, gone by the window.',
          'Nearly black=18 to 1. The same words, and everybody can read them.',
          mock(
            'card',
            'p.faint Your train leaves from platform 4.\nquiet.faint Doors close one minute before.\nquiet.faint Change in Salem.',
          ),
          mock(
            'card',
            'p Your train leaves from platform 4.\np Doors close one minute before.\np Change in Salem.',
          ),
        ),
      ),
      page(
        'How contrast is counted',
        `Contrast is a ratio. Take the light of the brighter color, add a little for the glare that every screen has, and divide it by the same thing for the darker one. The result goes from 1 to 21. Move through a few gray tones on white.`,
        dial('Gray', '*204|153|118|85|0', (n) => {
          const v = n / 255,
            l = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
            r = 1.05 / (l + 0.05)
          return `A gray of {} on white (0 is black, 255 is white) has a contrast of **${r.toFixed(1)} to 1**.${r < 3 ? ' That’s too little for anything people should read.' : r < 4.5 ? ' Enough for large headlines, not for text.' : r < 5 ? ' That’s the lightest gray that’s allowed for text.' : r > 20 ? ' More isn’t possible.' : ' Comfortable.'}`
        }),
      ),
    ],
    [
      page(
        'Three numbers to know',
        `The international guidelines for accessible websites, called [[WCAG]], put numbers on it. Text needs 4.5 to 1. Large text gets by with 3 to 1, because thick letters are easier to make out, and so do symbols and the edges of input fields. For the strictest level, it's 7 to 1.

These aren't matters of taste. In many countries, public offices and larger companies have to meet them by law.`,
        ruler('1:invisible|3:large text|4.5:text|7:strict|21:black on white', 'to 1'),
      ),
      page(
        'Who needs contrast?',
        `“That's only for a few people with bad eyes.” Tap through who it's really for, and see whether you find yourself.`,
        parts(
          'grid',
          'Somebody born with weak eyesight=Contrast decides whether they can use the site at all.|Everybody over 60=The lens in the eye turns cloudy with age, and less light gets through.|You, on the beach=Sunlight on the screen washes out dark and light alike.|You, at 5% battery=The screen is turned down as far as it goes.|A cheap projector=And there goes the chart in your presentation.',
        ),
      ),
    ],
    [
      page(
        'The most common mistake on the web',
        `Every year, the organization WebAIM checks the home pages of the million most visited websites with a program. In 2026, it found text with too little contrast on about 84 percent of them. No other mistake is so frequent, and hardly any is so easy to fix: a color in one place, one afternoon.

So measure it instead of discussing it. Every browser shows the ratio if you inspect a text.`,
        waffle('Text that’s too pale:84|Fine:16'),
      ),
    ],
  ),
  1178: lesson(
    [
      page(
        'Put the mouse in a drawer',
        `Try it for five minutes, on any website. Tab moves you forward, Shift and Tab go back, and Enter presses. On some pages, you'll fly along. On others, you'll sit there after ten seconds wondering where you are.

Many people work like this all the time: because their hands shake, because their arm's in a cast, or because it's simply faster. Tools for people who can't use their hands at all, controlled by breath or by eye, mostly send the same keys.`,
        cheat(
          'Your new mouse',
          'Tab: On to the next thing that can be pressed|Shift + Tab: One back|Enter: Open a link or press a button|Space: Press a button, check a box|Arrow keys: Choose inside a list or a group|Escape: Close whatever just opened',
        ),
      ),
      page(
        'You are here',
        `The spot where the next key will have an effect is called the [[focus]]. Browsers draw a ring around it, and some designers remove that ring because they find it ugly. See what's left.`,
        flip(
          'With the ring=You see at once that Enter would now press “Size”.',
          'Without it=The focus is still somewhere. Press Enter and find out what you’ve bought.',
          mock('card', 'row *Trail shoe | $80\nbutton.focus Size\nbutton Amount\nmain Buy now'),
          mock('card', 'row *Trail shoe | $80\nbutton Size\nbutton Amount\nmain Buy now'),
        ),
      ),
    ],
    [
      page(
        'A real button or a costume',
        `In a web page, almost anything can be dressed up as a button. A plain box with a color and a click handler looks perfect, and with the mouse it works, too. But the Tab key walks right past it, Enter does nothing, and a screen reader never mentions that it can be pressed.

A real \`<button>\` brings all of that along for free. That's the shortest advice in this whole unit: use the element that was made for it.`,
        table(
          'Can it…, A box in a costume, A real button/be clicked, yes, yes/be reached with Tab, no, yes/be pressed with Enter, no, yes/say what it is, no, yes/be switched off, no, yes',
        ),
      ),
      page(
        'The order of the stops',
        `Tab follows the order in the *code*, not the order on the screen. If the two differ, the focus hops across the page like a flea. Walk through four stops of a page like that.`,
        walk(
          'Stop 1=The logo. So far, so good.|Stop 2=“Buy now”, at the very bottom, because somebody moved it there with a line of CSS.|Stop 3=Back up to “Size”. You’ve passed the button before you could choose anything.|Stop 4=“Amount”. And now you need four more presses to get to the button again.',
          (i) =>
            mock(
              'page Trail shoe',
              ['Shop', 'Size', 'Amount', 'Buy now']
                .map((name, k) => `button${[0, 3, 1, 2][i] === k ? '.focus' : ''} ${name}`)
                .join('\n'),
            ),
        ),
      ),
    ],
    [
      page(
        'Traps and shortcuts',
        `Two things decide whether a long page is bearable. A link at the very top that jumps over the menu, usually invisible until you press Tab, saves dozens of presses on every single page. And whatever opens must close again with Escape and put you back where you were. A window you can't leave is called a [[focus trap]], and the only way out of it is to close the browser.`,
        lengths(
          'Through the menu:14|With a skip link:3',
          'presses',
          'To the first line of an article. An example with a menu of twelve entries',
        ),
      ),
    ],
  ),
  1179: lesson(
    [
      page(
        'A website over the phone',
        `Imagine calling a friend and having to describe a web page to them. You'd say: “There's a headline, then a picture of pancakes, then a list.” You wouldn't say “IMG underscore 4077 dot jpeg”.

A [[screen reader]] does this job for blind people. It's a program that reads the page aloud, one thing after another, at a speed that sounds like rattling to beginners. But it can only read what's in the code. If nobody wrote down what the picture shows, it reads the file name.`,
        talk(
          'reader: Heading level 1, Pancakes|reader: Image, IMG underscore 4 0 7 7 dot jpeg|you: What’s on it?|reader: Button|you: A button for what?|reader: Edit text, blank|you: What am I supposed to type?',
        ),
      ),
      page(
        'What to write for a picture',
        `The hidden text of a picture is called [[alt text]]. What belongs into it depends on what the picture is *for*, not on what can be seen in it. Choose a case.`,
        choose(
          'A photo in a recipe|A picture that’s a link|A curly line',
          [
            '{}: “Stack of pancakes with blueberries, golden at the edges.” It tells people **how it should look**.',
            '{}: “Back to all recipes.” What counts is **where it leads**, not that it shows a whisk.',
            '{}: leave the text **empty**. Then the reader skips it, and nobody has to hear “decorative swirl”.',
          ],
          (i) =>
            mock(
              'card',
              [
                'h Pancakes\npic.low Blueberries, golden edges',
                'pic.low All recipes\nlink Back to all recipes',
                'h Pancakes\nrule\np For four people',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Skimming with your ears',
        `Sighted people jump from headline to headline. Blind people do exactly the same: one key takes them to the next heading, and most of them explore a new page this way. It only works if the headings are *marked* as headings, and not simply set in bold.

So the outline of a page has to make sense by itself. Read only the headings from top to bottom. Would you know what's on the page?`,
        branch('Pancakes{Ingredients{For the batter;For the sauce};Steps;Reviews}'),
      ),
      page(
        'Labels that a reader can say',
        `Everything that can be pressed needs a name. Tap four things and compare what you see with what's said if somebody forgot it.`,
        parts(
          'grid',
          'A heart=“Button.” Better: “Save this recipe, button.”|A link “here”=“Link, here.” In a list of all links, there are now nine of them that say “here”.|A field=“Edit text.” Better: “Your email, edit text.” The label has to be tied to the field in the code.|A red frame=Nothing at all. The error has to be a sentence that’s read out.',
        ),
      ),
    ],
    [
      page(
        'Listen to it yourself',
        `Every phone and computer has a screen reader built in. It's called VoiceOver on Apple devices, TalkBack on Android and Narrator on Windows. Turn it on, close your eyes and try to order something from your own shop. Look up how to turn it *off* first.

You won't be as quick as somebody who does it every day. But you'll never forget an unnamed button again.`,
        steps(
          'Learn how to turn it off|Turn it on and go to your start page|Jump from heading to heading|Go through the page with Tab|Fill in one form|Write down each moment you were lost',
        ),
      ),
    ],
  ),
  1180: lesson(
    [
      page(
        'One hand, for one reason or another',
        `Some people have one arm. Some have two, and one of them is in a cast for six weeks. Others are holding a baby. All three open your app with one hand.

Microsoft's design team made this idea popular: a limitation can be permanent, temporary or simply part of the situation. If you design for the first person, you help the other two as well, and there are a lot more of them. Sloped curbs were built for wheelchairs. Just watch who uses them.`,
        table(
          'Sense, Always, For a while, Right now/Touch, One arm, A broken wrist, A baby on the arm/Sight, Blind, Eye drops, Bright sun/Hearing, Deaf, An ear infection, A loud bar/Speech, Can’t speak, A lost voice, A library',
        ),
      ),
      page(
        'Let them turn it up',
        `Many people set their text larger, on the phone as a whole or in the browser. Your boxes have to grow along. Turn up the text and see what happens to a button with a fixed height.`,
        dial(
          'Text size in percent',
          '*100|150|200',
          (n) =>
            n === 100
              ? 'At {}%, the words fit into the box **exactly**. That’s all that was tested.'
              : n === 150
                ? 'At {}%, the text wraps, and the box **cuts off** the second line.'
                : 'At {}%, half of the sentence is missing. The guidelines ask for **200%** without losing anything.',
          (n) =>
            mock(
              'card',
              n === 100
                ? 'button.short Send me a reminder'
                : n === 150
                  ? 'h Send me a rem\nquiet inder (cut off)'
                  : 'big Send me\nquiet a reminder (cut off)',
            ),
        ),
      ),
    ],
    [
      page(
        'Time is a barrier, too',
        `“Your session has expired.” You'd nearly finished. Maybe you were looking for your glasses, maybe you read slowly, or the doorbell rang. For somebody who types with a stick in their mouth, a form with a 5-minute limit simply can't be done.

If there's no good reason for a limit, leave it out. If there is one, as with a bank, warn people early and let them have more time with a single press.`,
        mock(
          'phone Transfer',
          `field To | Ines Roy
field Amount | $250.00
box
h Still there?
quiet For your safety, we’ll sign you out in 2 minutes.
main I need more time
end`,
        ),
      ),
      page(
        'Quiet, please',
        `Some settings are made once, for the whole device, and every page can ask for them. Tap each one to see whom it helps.`,
        parts(
          'grid',
          'Less motion=For people who get dizzy from things sliding around.|Dark mode=For tired eyes, migraines, and whoever’s in bed next to you.|More contrast=For weak eyesight. Pale lines become solid ones.|No sound=For the deaf, for the bus, and for everybody at work. Captions carry the words.',
        ),
      ),
    ],
    [
      page(
        'Not an extra round at the end',
        `Accessibility added at the very end is expensive and looks like it, like a ramp bolted onto the stairs. If you think of it while sketching, it costs next to nothing. It's five questions, and you can ask them about a napkin.`,
        cheat(
          'Five questions while sketching',
          'Can I read it? In the sun, at twice the size|Can I reach it? With the keyboard, with one thumb|Can I hear it? Every picture and button has a name|Can I take my time? No clock without a good reason|Can I turn it off? Motion, sound, anything that blinks',
        ),
      ),
    ],
  ),
  1181: lesson(
    [
      page(
        'There is no “desktop version”',
        `Websites used to come in two editions, one for computers and one for phones. Then came tablets, folding phones, car displays, TVs, and people who put two windows next to each other. Nobody can draw a layout for each of them.

So today, one page adapts to whatever room it gets, like water in a glass. That's called [[responsive design]]. You don't decide on pixels anymore. You decide on *rules*: this may shrink, that wraps, and here a column is added.`,
        story(
          'Phone=One column. What matters most comes first.|Tablet=Two columns. The menu becomes visible.|Monitor=Four columns, but the text doesn’t get any wider.',
          (i) =>
            mock(
              i === 0 ? 'phone Shop' : 'page Shop',
              [
                'pic.low\npic.low\nlines 2',
                'tabs *New | Sale | Help\ntiles A | B\ntiles C | D',
                'tabs *New | Sale | Shoes | Bags | Help\ntiles A | B | C | D\ntiles E | F | G | H',
              ][i],
            ),
        ),
      ),
      page(
        'Where the layout jumps',
        `A width at which the layout changes is called a [[breakpoint]]. People often take the sizes of popular phones for this. It's better to look at your own content. Change the window and see how many cards fit, if none of them may be narrower than 240 pixels.`,
        dial(
          'Window in pixels',
          '*320|480|760|1000|1280',
          (n) => {
            const k = Math.max(1, Math.floor((n + 16) / 256))
            return `A window of {} pixels has room for **${k} card${k > 1 ? 's' : ''}** side by side, each about ${Math.round((n - 16 * (k - 1)) / k)} pixels wide.`
          },
          (n) => {
            const k = Math.max(1, Math.floor((n + 16) / 256))
            return strip(Array.from({ length: k }, (_, i) => 'Card ' + (i + 1)).join('|'))
          },
        ),
      ),
    ],
    [
      page(
        'Begin with the small screen',
        `On a big monitor, there's room for everything, and so everything ends up there. A phone forces you to decide: what do people see first, if they only see one thing at a time?

That's why many teams draw the narrow version first. Growing is easy. You add columns and air. Shrinking a crowded page, on the other hand, means a fight about every single box.`,
        versus(
          'Large first: Everything finds a place; Later, something has to go; The phone gets the leftovers',
          'Small first: One thing at a time; Later, there’s room to add; The monitor gets more air',
        ),
      ),
      page(
        'What happens to a wide table?',
        `Cards wrap, but a table with seven columns doesn't. There's no perfect answer here, only different prices to pay. Choose one.`,
        choose(
          'Scroll sideways|Turn rows into cards|Show fewer columns',
          [
            '{}: everything stays comparable. Keep the **first column in place**, or people lose track of whose numbers they’re reading.',
            '{}: each row is easy to read, but you **can’t compare** them anymore.',
            '{}: only what matters most is left, and a tap shows **the rest**.',
          ],
          (i) =>
            mock(
              'phone Orders',
              [
                'row.tight.cut *Order | Date | Total\nrow.tight.cut *2041 | May 4 | $84\nrow.tight.cut *2042 | May 5 | $17\nquiet.right more to the right :next:',
                'box\np.bold Order 2041\nrow May 4 | $84\nend\nbox\np.bold Order 2042\nrow May 5 | $17\nend',
                'row *2041 | $84 | :more:\nrule\nrow *2042 | $17 | :more:\nrule\nrow *2043 | $430 | :more:',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Break it on purpose',
        `Take the corner of your browser window and pull it slowly to the left. Watch the page and stop at every width where it looks bad. Those are your breakpoints, and no list of phone models can tell you where they are.`,
        cheat(
          'Pull the corner',
          '320 pixels: Everything can still be read, with nothing to scroll sideways|In between: The ugly widths are the ones nobody drew|Very wide: Lines of text stop growing at about 75 characters|Zoom: At 400%, a monitor of 1,280 pixels is a phone of 320|Turned: A phone on its side is wide, but hardly 380 pixels high',
        ),
      ),
    ],
  ),
  1182: lesson(
    [
      page(
        'A thumb with a phone attached',
        `In 2013, the researcher Steven Hoober watched more than 1,300 people use their phones in the street, on trains and in cafés. About half of them held it in one hand and did everything with the thumb. And they changed their grip all the time, sometimes within seconds.

A thumb is short and fixed at one end. It draws an arc across the glass. What lies on that arc is easy, and the opposite upper corner is a stretch, with the phone wobbling in your palm.`,
        waffle('One hand:49|One hand holds, one taps:36|Two thumbs:15'),
      ),
      page(
        'The map of the thumb',
        `Not every spot on the screen is worth the same. Tap the zones and see what fits into each one.`,
        parts(
          'stack',
          'Top=Hard to reach. Good for things you read, and for buttons nobody should press by accident.|Middle=Easy to see, and reachable with a little stretch. This is where the content goes.|Bottom=The thumb rests here. The main action and the menu belong here.|The very edge=Careful: this is where the phone itself listens for swipes.',
        ),
      ),
    ],
    [
      page(
        'Gestures are invisible',
        `Swipe a letter to the left, and it's gone. That's quick and feels great, once you know it. But nothing on the screen says so. A gesture is a shortcut without a sign.

That's why the rule goes: never hide something behind a gesture that can't be done in another way, too. The swipe is for the regulars, and the visible button is for everybody else. That includes people who can't swipe at all.`,
        compare(
          'Only a gesture=You find it by chance, or never.',
          'Gesture and button=The swipe is quicker, and the button can be found.',
          mock('phone Inbox', 'row *Ines | 9:41\nrule\nrow Tom | 9:20\nrule\nrow Dad | 8:55'),
          mock(
            'phone Inbox',
            'row *Ines | :trash:\nrule\nrow Tom | :trash:\nrule\nrow Dad | :trash:\nquiet Or swipe to the left',
          ),
        ),
      ),
      page(
        'What the phone already knows',
        `On a phone, typing is slow and annoying. The best fields are those that nobody has to type into. Go through some typing that a phone can save.`,
        walk(
          'Address=“Use my location” fills in the street. People only correct the house number.|Card=The camera reads the number, and the phone remembers it for next time.|Code=The code from the text message appears right above the keyboard. One tap.|Numbers=For an amount of money, open the big number keys and not the alphabet.',
          (i) =>
            mock(
              'phone',
              [
                'field Street | 12 Harbor Rd\nlink :pin: Use my location',
                'field Card number | \nlink :camera: Scan the card',
                'field Code | 4 8 1 5 | \ntip From Messages: 4815',
                'field Amount | $25\ncells 1 | 2 | 3\ncells 4 | 5 | 6\ncells 7 | 8 | 9',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'On the move',
        `Phones are used while walking, in the rain, with a dog on the leash and the bus coming. Nobody gives a screen their full attention there. So build in pieces that can be interrupted: save every step without being asked, and pick up where people left off, even three hours later on another device.`,
        cheat(
          'Made for the street',
          'Main action: Within reach of the thumb|Targets: 44 pixels or more, with space around them|Typing: As little as possible|Gestures: Always with a visible way as well|Interruptions: Nothing is lost when a call comes in|No signal: The ticket still opens',
        ),
      ),
    ],
  ),
  1183: lesson(
    [
      page(
        'The button that burst',
        `“Views” is a short word. In German, the same thing is “-mal angesehen”. A button drawn around the English word bursts, or it swallows half of the letters.

Short words grow the most. Texts of up to ten characters may need two to three times the room, while whole paragraphs only get about a third longer. So plan boxes that grow, and never put text *into* a picture, where nobody can translate it.`,
        lengths(
          'A button:300|A short label:200|A longer label:180|A paragraph:130',
          '% of the English',
          'Room to plan for a translation, by a widely used table from IBM',
        ),
      ),
      page(
        'A page in a mirror',
        `Arabic and Hebrew are written from right to left, and for their readers, the whole screen flips along with it: the menu sits on the right, and “back” points to the right. Not everything turns, though. Tap the parts.`,
        parts(
          'grid',
          'Text and menu=They start on the right. The most important corner is the upper right one.|Back arrow=It flips, because “back” is where you came from.|Numbers=They stay as they are. A phone number is read from left to right in Arabic, too.|Play button=It stays. It stands for a tape running, and tape runs the same way everywhere.|A clock=It stays, of course. Clocks turn clockwise in Cairo as well.',
        ),
      ),
    ],
    [
      page(
        'When is 3/4?',
        `In the United States, it's March 4. In most other countries, it's April 3. In Japan or Hungary, the year comes first anyway. If you write “4 Mar 2027”, nobody needs to think about it.

Numbers have the same trap. 1.299 is a little more than one in New York, and more than a thousand in Berlin. Programming languages know these rules for hundreds of regions. Your job is to use them, instead of putting the pieces together yourself.`,
        cheat(
          'March 4, 2027',
          'New York: 3/4/2027 and 1,299.50|London: 04/03/2027 and 1,299.50|Berlin: 4.3.2027 and 1.299,50|Tokyo: 2027/3/4 and 1,299.50|In a code: 2027-03-04 sorts correctly everywhere',
        ),
      ),
      page(
        'What’s your last name?',
        `A harmless question, unless you're from Iceland, Indonesia or Myanmar. Pick a person and see where the usual form fails.`,
        choose('Björk Guðmundsdóttir|Suharto|José Luis García Moreno|Li Wei', [
          '{}: the second part means “Guðmundur’s daughter”. It **isn’t a family name**, and in Iceland, even the phone book goes by first names.',
          '{}: the former president of Indonesia had **one name**. “Last name is required.”',
          '{}: **two first and two last names**. Which of them goes on the ticket?',
          '{}: the family name **comes first**. “Hello Li!” sounds as if you said “Hello Smith!”',
        ]),
      ),
    ],
    [
      page(
        'One field is enough',
        `Mostly, you don't need first and last names separately at all. A single field called “Name” works for everybody on earth. If you'd like to greet people personally, ask what you may call them, and leave it to them.`,
        compare(
          'Two required fields=It turns away people because of their name.',
          'One field and a question=It fits everybody and is quicker to fill in.',
          mock(
            'card',
            'field First name | Suharto\nfield Last name |  | This field is required\nmain Next',
          ),
          mock('card', 'field Full name | Suharto\nfield What should we call you? | Suharto\nmain Next'),
        ),
      ),
    ],
  ),
  1184: lesson(
    [
      page(
        'Noon at the bus stop',
        `Ade is 61 and waits for the 12 at a stop without any shade. The phone is in the left hand, a shopping bag in the right one. The sun stands high, and on the screen, there's mostly the reflection of Ade's own face.

The question is simple: is the bus coming, or is it faster to walk? The app knows the answer. It shows it in a pale gray, 11 pixels high, below an advertisement. The company has asked you to “make the app more modern”.`,
        mock(
          'phone City Bus',
          `pic.low Advertisement
quiet.faint Line 12 · Harbor · 12:07 +4
quiet.faint Line 15 · Hills · 12:11
quiet.faint Line 40 · Airport · 12:19
tabs.low :menu: | :search: | :star: | :gear:`,
        ),
      ),
      page(
        'Five people at one stop',
        `Ade isn't alone there. Tap the others. Each of them has a different problem, and the repairs overlap more than you'd think.`,
        parts(
          'grid',
          'Ade, 61=Sun, reading glasses at home, one free hand.|Noor, 16=Blind. Has the app read to her with one earbud in.|Sam, 34=A stroller in one hand. The search is at the top left.|Yuki, 27=Here for three days. Doesn’t read English well.|Lou, 45=Color-blind. Late buses are red, and the others are green.',
        ),
      ),
    ],
    [
      page(
        'Minutes, not times',
        `The biggest step isn't about accessibility at all. Nobody at a bus stop wants to know that it's 12:07 plus 4. They want to know *how many minutes*. So the app does the calculation and writes the answer as large as the screen allows.

A big number in black on white survives the sun. It can be read aloud in one second. And it needs no English. One decision, five people helped.`,
        mock(
          'phone City Bus',
          `quiet Line 12 to Harbor
big 6 min #1
quiet :warn: 4 minutes late #2
rule
row Line 15, Hills | 10 min
row Line 40, Airport | 18 min
main.small :pin: Another stop #3`,
        ),
      ),
      page(
        'Try it on all five',
        `Go through the people at the stop once more, and check whether the new screen really works for each of them.`,
        walk(
          'Ade=The number is 40 pixels high and black. It can be read in the sun, without glasses.|Noor=“Line 12 to Harbor, 6 minutes, 4 minutes late.” One sentence, in the right order.|Sam=“Another stop” is at the bottom, right under the thumb.|Yuki=A number and a bus symbol. The rest follows the language of the phone.|Lou=“Late” is a word with a warning sign. The color is a bonus.',
        ),
      ),
    ],
    [
      page(
        'The edges pull the middle along',
        `Nobody would have drawn this screen for “the average rider”. That rider doesn't exist. It came from the person in the sun, the person with the earbud and the person with the stroller, and in the end, it's better for everyone.

Keep that sentence for interviews. If somebody asks whether accessibility is worth it for so few people, you have five of them at one bus stop.`,
        links(
          'Ade in the sun|Noor with an earbud|Sam with a stroller|Yuki on vacation|Lou, color-blind',
          'One big number|A clear order|Buttons at the bottom|Words with symbols',
          '0>0|1>1|2>2|3>0|4>3',
          'Who|What it changed',
        ),
      ),
    ],
  ),
}
