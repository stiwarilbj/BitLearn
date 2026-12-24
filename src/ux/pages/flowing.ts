import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  branch,
  cheat,
  links,
  strip,
  runs,
  table,
  columns,
  compare,
  lengths,
  talk,
  steps,
  mock,
} from '../../read/model.ts'

export default {
  1169: lesson(
    [
      page(
        'Dropped by parachute',
        `Hardly anybody enters a website through the front door. They come from a search or a link in a message and land in the middle of it, on a page they've never seen. It's like being dropped into a strange town by parachute.

Three questions pop up at once, usually without words. *Where am I? What's here? Where can I go?* If a page answers them within a few seconds, people stay. If it doesn't, they use the one button that always works: back.`,
        mock(
          'page garden-shop.com',
          `tabs Plants | *Tools | Seeds | Help #1
trail Tools | Pruning | Hand shears #2
h Hand shears, short
p For roses and other thin branches
row $34 | In stock
main.small Add to cart #3`,
        ),
      ),
      page(
        'The bones of a page',
        `The signs that answer those questions have names, and most sites use the same few. Tap each one to see which question it takes care of.`,
        parts(
          'stack',
          'Logo=Whose place is this? And it’s the way home, on nearly every site.|Main menu=What’s here? The big rooms, five to seven of them.|Highlighted entry=Which room am I in? Without it, the menu is a map with no “you are here”.|Breadcrumbs=How deep am I, and how do I get one level up?|Page title=Did I get what I clicked on? It should repeat the words of the link.',
        ),
      ),
    ],
    [
      page(
        'The three clicks that don’t matter',
        `“Everything has to be reachable in three clicks.” That rule is in countless presentations, and nobody ever found evidence for it. When it was tested, people were no less happy after eight clicks than after three.

What does count is whether each click feels *safe*. People follow the scent of what they're looking for, like a dog. If every link smells a little more like it, they keep going without counting. This idea is called [[information scent]], and vague words such as “Solutions” or “More” have none at all.`,
        columns(
          'Services:11|Solutions:9|Repairs:58|Bike repairs:87',
          '%',
          'Example: who would click here to get a flat tire fixed?',
        ),
      ),
      page(
        'On a phone, something has to give',
        `Seven menu entries fit across a monitor. A phone has room for four or five. There are three common ways out, and each one gives something up.`,
        choose(
          'Tabs at the bottom|A folded menu|A list as start page',
          [
            '{}: always there and easy to reach, but there’s only room for **up to five**.',
            '{}: room for everything behind one symbol. The price is that people **forget what they can’t see**.',
            '{}: the menu *is* the page. Clear, but switching rooms takes **two steps** every time.',
          ],
          (i) =>
            mock(
              i === 1 ? 'phone :menu: Garden shop' : 'phone Garden shop',
              [
                'pic\nlines 2\ntabs.low *:home: Home | :search: Find | :star: Saved | :user: Me',
                'pic\nlines 2\nmain Shop now',
                'row Plants | :more:\nrule\nrow Tools | :more:\nrule\nrow Seeds | :more:\nrule\nrow Help | :more:',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The trunk test',
        `The usability consultant Steve Krug suggests a mean little test: imagine you've been driven around in the trunk of a car and let out on some page of a site. Then answer these questions at once, without scrolling. Print out a page and hold it at arm's length if you want to do it properly.`,
        cheat(
          'Let out of the trunk',
          'Which site is this? Logo, top left|Which page? A title that’s hard to miss|What are the main rooms? The menu|Where am I in there? The highlighted entry|How can I search? A box or a magnifying glass',
        ),
      ),
    ],
  ),
  1170: lesson(
    [
      page(
        'Your drawers, my chaos',
        `You're cooking at a friend's place and need a strainer. It's not with the pots and not with the knives. It's in the drawer with the baking stuff, “obviously”. Every kitchen is in perfect order for the person who arranged it.

Websites are arranged by the people who work there, and so the menu often mirrors the company: one entry per department. Visitors don't know the departments. They only know that they'd like to renew a passport. Putting things where *visitors* look for them is called [[information architecture]].`,
        links(
          'Renew a passport|Trash pickup|Swimming lessons|Pay a fine',
          'Civil Registry|Public Works|Education Board|Treasury',
          '0>0|1>1|2>2|3>3',
          'What people want|What the menu says',
          [0, 1, 2, 3],
        ),
      ),
      page(
        'Ask with a stack of cards',
        `You can find out what people would put together. All it takes is a table and an hour. The method is called a [[card sort]], and it works like this.`,
        walk(
          'Write=One thing on each card, in plain words: “Library card”, “Report a pothole”. About 30 to 50 cards.|Sort=Somebody makes piles of what belongs together for them. There’s no wrong pile.|Name=Then they give each pile a name. These names are pure gold for your menu.|Repeat=Do it with 15 people or more, and count which cards end up together again and again.',
        ),
      ),
    ],
    [
      page(
        'Broad or deep?',
        `Forty pages have to go somewhere. You could put them all in one long menu, or into three levels with three or four entries each. Deep menus look tidy, but at every level people have to guess again, and one wrong guess leads them into a dead end.

If the words are clear, a broad menu with two levels usually wins. People are quick at scanning a sorted list. They're slow at coming back from the wrong corridor.`,
        compare(
          'Three levels=Three guesses in a row. If each one is right 80% of the time, half of the people arrive.',
          'Two levels=Two guesses, with more to read each time. About two thirds arrive.',
          branch('City{Living{Home{Trash};Family};Offices}'),
          branch('City{Trash;Passports;Pools;Fines}'),
        ),
      ),
      page(
        'One thing, two places',
        `Is a tomato a fruit or a vegetable? For a shop, that's the wrong question, because the shelf isn't made of wood. See what happens to somebody who's looking for the parking permit.`,
        flip(
          'One strict place=It’s under “Pay”, because it costs money. Half of the people look under “Home and street” first and find nothing there.',
          'Two ways in=It has one page, and two menus link to it. Nobody has to know which one is “right”.',
          mock('card', 'h Home and street\nrow Trash pickup | :more:\nrow Report a pothole | :more:'),
          mock(
            'card',
            'h Home and street\nrow Trash pickup | :more:\nrow Report a pothole | :more:\nrow *Parking permit | :more:',
          ),
        ),
      ),
    ],
    [
      page(
        'Test it without a website',
        `Once you've got a menu on paper, turn the game around. Read a task aloud, such as “You're moving and need a parking permit”, and watch which entry people pick first. Those first picks matter a lot: in a well-known set of tests, people who started out right finished about twice as often as those who didn't.

You don't need a single drawing for this, only words and indentation.`,
        table(
          'You write, A person says, You learn/Living here, My permit should be there, Good name/Mobility, Is that about wheelchairs?, Bad name/Pay, I want to apply first, Wrong place',
        ),
      ),
    ],
  ),
  1171: lesson(
    [
      page(
        'The most honest box on the page',
        `In a menu, people pick from your words. In a search box, they use their own. That makes it the best place to learn what they really call things: “sneakers”, not “athletic footwear”. It's also where a site disappoints them the most, since they told it exactly what they want.

A plain search compares letters. Whoever types “boots” with a slip of the finger gets “0 results”, and leaves with the idea that you don't sell boots.`,
        compare(
          'Letters only=“0 results” means “we don’t have it” to most people.',
          'Forgiving=It admits the correction, so nobody’s confused.',
          mock(
            'phone Shop',
            'field Search | bootts\ngap\nh.center 0 results\nquiet.center Please check your entry.',
          ),
          mock(
            'phone Shop',
            'field Search | bootts\nquiet Showing results for “boots”\nrow Rain boots | $45\nrow Winter boots | $89',
          ),
        ),
      ),
      page(
        'How far apart are two words?',
        `Forgiving search counts how many letters have to be changed, added or removed to get from one word to another. That number is called the [[edit distance]]. Change how much you allow.`,
        dial('Allowed changes', [0, 3, 0], (n) =>
          n === 0
            ? 'With {} changes, “bootts” finds **nothing**.'
            : n === 1
              ? 'With {} change, “bootts” finds **boots**. Most typos are a single slip.'
              : n === 2
                ? 'With {} changes, “bootts” finds boots, but “boats” and “books” turn up as well, because they’re **two letters away**.'
                : 'With {} changes, short words match **almost everything**. For long ones, it can still be fine.',
        ),
      ),
    ],
    [
      page(
        'Same thing, other word',
        `No spelling trick will turn “sneakers” into “running shoes”. For that, somebody has to write down which words mean the same. The list doesn't have to be long. Look at the searches that found nothing last month, and add the twenty most frequent ones.

That's one of the cheapest improvements there is. It takes an afternoon, needs no design at all, and helps the people who were already trying to buy something.`,
        links(
          'sneakers|sunnies|pullover|rucksack',
          'running shoes|sunglasses|sweater|backpack',
          '0>0|1>1|2>2|3>3',
          'They type|You sell',
        ),
      ),
      page(
        'The page with nothing on it',
        `Sometimes there really is nothing. Even then, the page shouldn't be a wall. Go through what helps, from bad to good.`,
        walk(
          '“No results”=A dead end. The only way is back.|Say what was searched=“Nothing for purple kayak.” Now people notice the typo, or that they were in the wrong shop.|Offer a way on=“Without purple, there are 12 kayaks.” The system tries what a person would try next.|Offer a person=“Tell us what you need, and we’ll write when we have it.” Some of these messages become next year’s products.',
          (i) =>
            mock(
              'card',
              [
                'h.center No results.',
                'field Search | purple kayak\nh.center Nothing for “purple kayak”',
                'h Nothing for “purple kayak”\nlink 12 kayaks in other colors\nrow Kayak, blue | $420',
                'h Nothing for “purple kayak”\nlink 12 kayaks in other colors\nfield Write to me when you have one | Email\nmain.small Send',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Filters are questions',
        `After a search come the filters, and they're often taken from the database: 40 of them, with codes. A salesperson would ask three things: *What size? What for? How much?*

Show those three, say how many things are left for each choice, and keep the chosen ones visible at the top with a cross. Then nobody wonders why there's only one lonely shoe on the page.`,
        mock(
          'page Shoes',
          `chips *Size 9 :close: | *Under $100 :close: #1
quiet 24 shoes
row Trail | 12 #2
row Road | 9
row Wide | 3
link More filters`,
        ),
      ),
    ],
  ),
  1172: lesson(
    [
      page(
        'Every field is a small toll',
        `The travel site Expedia once had a field called “Company” in its payment form. Some customers thought it meant their bank, typed the bank's name, and then the bank's *address* where their own should have been. The payment failed. Expedia deleted that one field and earned about 12 million dollars more in a year.

A field costs more than the seconds it takes to fill in. Each one can be misunderstood, mistyped, or raise the question “why do they want to know that?”`,
        mock(
          'page Payment',
          `field Name on the card | Dana Cole
field Company | First River Bank #1
field Address | 1 Bank Plaza, floor 9 #2
field Card number | 4111 1111 1111 1111
alert The address doesn’t belong to this card.`,
        ),
      ),
      page(
        'Who needs to know?',
        `For each field, ask these four questions, from top to bottom. The earlier you can stop, the fewer people you lose.`,
        parts(
          'stack',
          'Do we need it at all?=“How did you hear about us?” helps marketing. It doesn’t help anybody to get their shoes.|Do we need it now?=The date for the installation can wait until the washing machine is paid for.|Can we find it ourselves?=A ZIP code already contains the city and state.|Can we ask for less?=Not the date of birth, but “Are you over 18?”',
        ),
      ),
    ],
    [
      page(
        'The $300 million button',
        `A big retailer had a login page before the checkout: email, password, Login, Register. New customers didn't want “a relationship”, as one of them put it. Regulars had forgotten which email they'd used, and some had ten accounts.

The team led by Jared Spool replaced “Register” with “Continue”, and a sentence: you don't need an account to buy here. Purchases rose by 45 percent. In the first year, that came to about 300 million dollars. The retailer's name was never published, but the story has changed thousands of checkouts since.`,
        compare(
          'Before=A gate in front of the cash register.',
          'After=Same page, other words. The account is offered at the end.',
          mock(
            'card',
            'field Email | \nfield Password | \npair *Login | Register\nlink Forgot password',
          ),
          mock(
            'card',
            'h Checkout\nquiet You don’t need an account to buy.\nmain Continue\nlink I have an account',
          ),
        ),
      ),
      page(
        'One long page or many short ones?',
        `The same twelve fields can be a wall or a conversation. Neither is always right. Look at what each one gives people.`,
        flip(
          'All on one page=You can see how much is coming, and you can jump back and forth. Good for people who fill it in often.',
          'One question per page=Nobody’s scared off, and each question has room for an explanation. Good for something you do once, on a phone.',
          mock(
            'phone Order',
            'field.tight Name | \nfield.tight Street | \nfield.tight ZIP code | \nfield.tight Card number | \nmain.small Pay',
          ),
          mock(
            'phone Order',
            'quiet Step 2 of 4\nh Where should we send it?\nfield Street | \nfield ZIP code | \nmain Next',
          ),
        ),
      ),
    ],
    [
      page(
        'Make the rest easy',
        `What's left after the big cleanup is worth some care. These details take a developer an hour each, and they pay off with every single person who fills in the form.`,
        cheat(
          'Fields that help',
          'Label: Above the field, always visible, not inside it|Width: A ZIP code box is as wide as a ZIP code|Keyboard: Numbers for a phone number, @ for an email|Autofill: Tell the browser what each field is, and it fills in the rest|Optional: Say so in words. A lonely star explains nothing|Format: Accept 555-0142 and 5550142 alike',
        ),
      ),
    ],
  ),
  1173: lesson(
    [
      page(
        'The teacher behind your shoulder',
        `Imagine writing a letter while somebody reads along and says “that's not a word” after every second letter. You'd put the pen down. Forms that complain while you're typing do exactly that: “Invalid email” appears after the first letter, when it couldn't possibly be valid yet.

The other extreme isn't better. There, the form stays silent until you press “Send”, and then shows eleven red lines at once, for things you filled in five minutes ago.`,
        runs(
          'While typing:a n n a @ p o s t|Too early:! ! ! ! ! ! ! ! !|Just right:- - - - - - - - ?',
          [8],
          true,
        ),
      ),
      page(
        'When is somebody finished?',
        `The kindest moment to speak is when a person moves on to the next field. They're done with this one, and it's still fresh in their mind. Follow an email address through that moment.`,
        walk(
          'Typing=Not a word from the form. The person is busy.|Leaving the field=Now it checks. “ben@web” has no ending, so a sentence appears right below.|Coming back=The message stays while they repair it, because they need to read it.|Fixed=It disappears with the very letter that makes the address right. No second press needed.',
          (i) =>
            mock(
              'card',
              [
                'field.focus Email | ben@w',
                'field Email | ben@web | An ending is missing, like .com\nfield.focus Password | ',
                'field.focus Email | ben@web.d | An ending is missing, like .com',
                'field.focus Email | ben@web.de\nquiet :check: Thanks, that works',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What a small study found',
        `In 2009, Luke Wroblewski and the company Etre let 22 people sign up with several versions of the same form. The best one checked each field right after people had left it. Compared to the version that only checked at the end, 22 percent more people succeeded, and they needed 42 percent less time.

Twenty-two people isn't a lot, so don't frame these numbers. The direction has held up in practice, though: *after* the field, not during it, and not at the very end.`,
        lengths(
          'Checked at the end:100|Checked after each field:58',
          '% of the time',
          'Time to finish the form',
        ),
      ),
      page(
        'Better than any message: no mistake',
        `The best error message is the one that never appears. Pick a kind of trouble and see how a form can avoid it.`,
        choose(
          'Card number|Date|Password',
          [
            '{}: people type spaces, as on the card. **Accept them** and take them out yourself.',
            '{}: is 3/4 in March or April? **Three separate fields** with names leave no doubt.',
            '{}: say the rules **before** people type, and let them look at what they’ve typed.',
          ],
          (i) =>
            mock(
              'card',
              [
                'field Card number | 4111 1111 1111 1111\nquiet Spaces are fine',
                'label Date of birth\ncells Day | Month | Year\ncells *4 | *3 | *1998',
                'field Password | tulips-in-march :eye:\nquiet 12 characters or more. That’s all.',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What to put next to the field',
        `If something does go wrong, three things belong next to the field: what's wrong, how to fix it, and everything the person has already typed. Emptying the form after a mistake is the fastest way to lose somebody for good.`,
        table(
          'Moment, What the form does, What it never does/Typing, Keeps quiet, Shows red/Leaving a field, Checks it, Marks the empty ones below/Fixing it, Thanks at once, Waits for Send/After Send, Jumps to the first problem, Empties the form',
        ),
      ),
    ],
  ),
  1174: lesson(
    [
      page(
        'Read it aloud',
        `“An error has occurred. The operation could not be completed.” Imagine a waiter saying that. You'd ask: which operation? Is it my fault? Will I get my soup?

The words on a screen are most of what it says to people, and they're often written last, by whoever happened to build that window. There's an easy test for them. Read the screen aloud to somebody as if it were a conversation. Wherever you'd be embarrassed, rewrite it.`,
        talk(
          'app: Error 402. Transaction declined.|you: What does that mean?|app: Your card has expired. Do you want to use another one?|you: Ah. Yes.',
        ),
      ),
      page(
        'An error message in three parts',
        `Every useful error message answers the same three questions, and none of them is “what's the error code?” Put one together.`,
        walk(
          'What happened?=“Your photo wasn’t uploaded.” In the person’s words, about the person’s thing.|Why?=“It’s 24 MB, and 10 MB is the most we can take.” Only if it helps to fix it.|What now?=“Try a smaller version.” With a button that does it.',
          (i) =>
            mock(
              'card',
              [
                'alert Your photo wasn’t uploaded.',
                'alert Your photo wasn’t uploaded.\np It has 24 MB, and 10 MB is the most we can take.',
                'alert Your photo wasn’t uploaded.\np It has 24 MB, and 10 MB is the most we can take.\nmain.small Make it smaller',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Buttons that finish a sentence',
        `“OK” only says that there's something to agree with. A good button completes the sentence “I want to …”: *send the letter*, *keep the subscription*, *delete 12 photos*. Then it makes sense even to people who skipped the text above it, and that's most of them.

Watch out for “Cancel” when the topic is a cancellation. “Cancel your trip?” with the buttons “Cancel” and “OK” has cost people real vacations.`,
        compare(
          'Two riddles=Which button keeps the trip?',
          'Two sentences=Nobody has to read the question to answer it right.',
          mock('card', 'h Cancel your trip?\npair Cancel | *OK'),
          mock('card', 'h Cancel your trip to Rome?\npair *Keep my trip | !Cancel the trip'),
        ),
      ),
      page(
        'Short, but not chopped',
        `Good writing for screens is mostly crossing out. Change this sentence step by step and see how much is left.`,
        choose('First draft|Without the throat-clearing|In plain words', [
          '{}: “Please note that in order to be able to proceed with your registration, you are required to verify your email address.” **21 words**',
          '{}: “To proceed with your registration, verify your email address.” **9 words**',
          '{}: “Check your inbox and click on the link.” **8 words**, and now people know what to do.',
        ]),
      ),
    ],
    [
      page(
        'One thing, one name',
        `If it's called a “trip” in the menu, a “booking” on the next page and a “reservation” in the email, people wonder whether they have one of them or three. Pick a word, preferably the one your customers use, and stay with it everywhere.

Teams keep a small list for that. It's never finished, and it's worth more than most brand books.`,
        cheat(
          'Our words',
          'Trip: Not booking, not reservation|Delete: It’s gone. If it can come back, it’s Remove|Sign in: Not log in, not log on|You: The person who’s reading, always|Sorry: Only when it’s our fault, and then once|Oops: Never when money’s involved',
        ),
      ),
    ],
  ),
  1175: lesson(
    [
      page(
        'The screen in the presentation',
        `In every presentation, the app shows three nice trips with sunny photos. On the first day, a real person opens it and sees… nothing. No trips yet, no hint, only a white page with a plus sign somewhere.

One screen is really half a dozen screens. It has to work with nothing, with one thing, with four hundred, while it's still loading and when the connection's gone. These are its [[states]], and the pretty one in the middle is the only one that got a drawing.`,
        compare(
          'As presented=Three trips, short names, perfect connection.',
          'As it begins=The first thing that every new customer sees.',
          mock(
            'phone My trips',
            'pic.low\nrow *Rome | May 4\npic.low\nrow *Oslo | June 12\nmain Add a trip',
          ),
          mock('phone My trips', 'gap.big\ngap.big\ngap.big\nsigns.right :plus:'),
        ),
      ),
      page(
        'Empty is an invitation',
        `An empty page has one great advantage: people still have the time to read. Compare three ways to use that moment.`,
        choose(
          'Say nothing|Say that it’s empty|Say how to begin',
          [
            '{}: people think that it’s **broken** or still loading.',
            '{}: true, but it leaves them **standing there**.',
            '{}: it shows what will be here one day, and has **a button for the first step**.',
          ],
          (i) =>
            mock(
              'phone My trips',
              [
                'gap.big\ngap.big\ngap.big',
                'gap.big\nh.center No trips\ngap.big',
                'gap\nh.center Where to next?\nquiet.center Your tickets and hotels will be here, even without a connection.\ngap\nmain Plan a trip',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Too much is a state, too',
        `The opposite of empty gets forgotten just as often. What happens with 400 trips, a name with 58 letters, a price of $1,204,310.00, or a photo that's taller than wide? Real data is rude. It doesn't care about your boxes.

So try your design with the longest name you can find in the database, and not with “John Smith”. If it breaks, you've found it before your customers did.`,
        compare(
          'John Smith=Fits perfectly. It always does.',
          'A real customer=The name pushes the price off the screen.',
          mock('card', 'row *John Smith | $40\nquiet 1 ticket'),
          mock(
            'card',
            'row.cut *Maria Magdalena Oberhauser-Kallweit de la Fuente | $1,204\nquiet 1 ticket',
          ),
        ),
      ),
      page(
        'In the tunnel',
        `Trains go through tunnels, elevators have thick walls, and hotels have hotel WiFi. A lost connection isn't a disaster. It's Tuesday. Go through what a good app does.`,
        walk(
          'Keep what’s there=The ticket from this morning is still on the phone. Show it, with a note on how old it is.|Say it calmly=“No connection. Your changes are saved here.” No red, no code.|Keep working=What people write now is kept and sent later.|Catch up=The connection’s back. Send it, say so once, and get out of the way.',
          (i) =>
            mock(
              'phone My trips',
              [
                'pic.low\nrow *Rome | 9:20\nquiet From 8:41 this morning',
                'tip No connection. Your changes are saved here.\npic.low\nrow *Rome | 9:20',
                'tip No connection. Your changes are saved here.\nrow *Rome | 9:20\nfield Note | Window seat\nquiet Will be sent later',
                'row *Rome | 9:20\nrow Note | Window seat\ntoast Everything’s up to date',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Draw all of them',
        `Before you call a screen finished, go through this list. It takes ten minutes with a pencil. If you skip it, a developer will decide on each of these on a Friday afternoon, and that's hardly their fault.`,
        cheat(
          'Six states for every screen',
          'Nothing yet: An invitation, with the first step|Loading: Outlines of what’s coming|One: Does it say “1 trips”?|Too many: Groups, search, or a sensible end|Broken: What’s still there, and what to do|Odd: The longest name, the highest price, no photo',
        ),
      ),
    ],
  ),
  1176: lesson(
    [
      page(
        'Seven out of ten leave',
        `Of all the carts that people fill in online shops, about 70 percent are never paid for. That's the average across fifty studies collected by the Baymard Institute. Many of those people were only looking around. But a good part of them wanted to buy, had already decided, and gave up *in* the checkout.

A small shop for ceramic mugs asks you for help. Its checkout has three pages, eleven fields, an account and a surprise. Follow the money.`,
        strip('1000|760|560|370|330', [4], 'In the cart|Has an account|Address done|Saw the total|Paid'),
      ),
      page(
        'Sit next to a customer',
        `Numbers tell you *where* people leave. For the *why*, you have to sit next to one of them. Here's Nora, who wants a mug for her sister's birthday.`,
        walk(
          'The cart=“One mug, $18. Good.”|The account=“A password? For a mug?” She makes one up and will never remember it.|The form=“Company? Fax? I don’t have… does it need that?” There’s no hint as to what’s optional.|The total=“$31? Oh, shipping. They could’ve said so.” She checks another shop.|The birthday=Her sister gets a book.',
          (i) =>
            mock(
              'phone Checkout',
              [
                'pic.low\nrow Mug, blue | $18\nmain Checkout',
                'h Create an account\nfield Email | \nfield Password | \nmain Register',
                'field Name | Nora Lind\nfield Company | \nfield Fax | \nfield Phone | \nmain Next',
                'row Mug | $18.00\nrow Shipping | !$13.00\nrow *Total | *$31.00\nmain Pay',
                'gap.big\nquiet.center Your cart is waiting!\nquiet.center (Nora doesn’t come back.)\ngap.big',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Cut, move, tell',
        `Three kinds of repairs are in there, and they're worth keeping apart. Some things can simply be *cut*, like the fax number. Others can be *moved*: the account can wait until after the purchase, when people have a reason to want one. And some have to be *told earlier*, like the shipping.

The last kind doesn't make the checkout any shorter. It only makes it honest, and it brings back more people than most of the others.`,
        table(
          'What, Repair, When people see it/Fax and company, Cut, Never/Account, Move, After paying/Shipping, Tell, In the cart/Delivery day, Tell, In the cart/Phone, Ask why, Only if the driver needs it',
        ),
      ),
      page(
        'The page Nora should have seen',
        `It's the same shop, the same mug and the same price. Tap the parts to see which lesson each one came from.`,
        parts(
          'stack',
          'Total with shipping=Told before the checkout begins. No surprise later.|“Arrives by Friday”=The question Nora really had, since the birthday’s on Saturday.|Four fields=Name, street, ZIP code, card. The browser fills in most of them.|“Pay $31”=The button repeats the amount, so nobody hesitates.|“Save my details”=The account, offered at the end, for people who’ll come back.',
        ),
      ),
    ],
    [
      page(
        'What to promise the shop',
        `Be careful with promises. If you say “45 percent more sales”, you're quoting somebody else's shop. Say instead what you'll measure, what you expect, and when you'll look at it together. A designer who admits what they don't know yet gets asked back.`,
        steps(
          'Today: 330 of 1,000 full carts are paid|We change: account, shipping, five fields|We expect: fewer people leaving at those two pages|We watch: orders, but also calls and returns|We decide: in three weeks, with the numbers on the table',
        ),
      ),
    ],
  ),
}
