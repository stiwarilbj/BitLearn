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
  wire,
  table,
  waffle,
  lanes,
  nest,
  letter,
} from '../../read/model.ts'

export default {
  1542: lesson(
    [
      page(
        'Forty minutes of writing, and then a sign-in form',
        `At the library, Ada writes a long letter for Saturday. After 40 minutes comes a click on Send, and the page says: “Please sign in.” The letter is gone.

What happened? A sign-in doesn’t last forever. The server ends it if it hasn’t heard anything for a while, for example after 30 minutes. That time from sign-in to sign-out is called a [[session]]. Ada was typing the whole time. But typing happens in the browser, and the server didn’t hear a thing.`,
        story(
          '6:00=Ada signs in and starts to write.|6:30=The server hasn’t heard anything for 30 minutes. It ends the session.|6:40=Ada presses Send.|6:41=“Please sign in.” An empty page.',
        ),
      ),
      page(
        'Why end it at all?',
        `It would be more convenient to stay signed in for good. Then somebody forgets to sign out at the library.`,
        dial(
          'Minutes',
          '5|*30|120|480',
          (n) =>
            `If a session ends after {} minutes without a sign of life, a forgotten computer stands open for ${n < 60 ? n + ' minutes' : n / 60 + ' hours'}, and ${n < 20 ? 'you’re asked for your password after every phone call' : n < 60 ? 'a long call can cost you the session' : 'that’s plenty of time for the next guest'}.`,
          (n) => columns(`Open for strangers:${n}|A longer phone call:20`, ' min'),
        ),
      ),
    ],
    [
      page(
        'Two clocks',
        `Most services use two clocks. The short one measures silence: if nobody has touched anything for 15 minutes, the session ends. Each key and each click winds it up again, as long as the page tells the server about it.

The long clock measures everything: after a day or a month, you have to sign in again, however busy you are. A bank sets both of them tight. For a list of dishes, they can be generous. The question is what a stranger could do with the session.`,
        table(
          'Service, Silence, At the latest/Bank, 5 minutes, 1 day/Work mail, 1 hour, 1 week/Dinner list, 30 days, 1 year',
        ),
      ),
      page(
        'Knock, don’t throw out',
        `Even with good clocks, a session will run out in the middle of something. What happens then makes all the difference.`,
        flip(
          'Thrown out=The page goes to the sign-in form. What was typed was in the page, and that’s gone now.',
          'Asked=A small window opens above the letter. After the password, the same click goes through.',
          mock('page Sign in', 'h Please sign in\nfield Email | \nfield Password | '),
          mock(
            'page New letter',
            'p Dear Noor, on Saturday I’d like …\ntip Is it still you?\nfield Password | ••••\nmain Continue',
          ),
        ),
      ),
    ],
    [
      page(
        'The answer has a number',
        `When the session is over, the server answers with \`401\`. For your page, that isn’t an error. It’s a question: who are you? Hold on to the request, ask the person, and send it again. For somebody who’s still here and has only been quiet for a while, the page can even get a new session by itself.`,
        cheat(
          'Sessions that don’t hurt',
          'Signs of life: Tell the server now and then that somebody is typing|`401`: Ask, and then repeat the same request|Before it runs out: “Two more minutes. Are you still there?”|Drafts: Save them, as in unit 2. They’re the safety net|Signing out: On the server as well, not only in the browser',
        ),
      ),
    ],
  ),
  1543: lesson(
    [
      page(
        'An order nobody has placed',
        `You’re looking at pictures of kittens. In another tab, you’re signed in at table.example. The next day, a mail says: “Thank you for your order of 40 pies.”

The kitten page had a second form, an invisible one. It didn’t go to the kittens. It went to table.example, and it was sent as soon as the page had loaded. The browser helpfully sent your cookie along, as it does with every request to that site. The server saw your cookie and believed it was you. That’s [[CSRF|cross-site request forgery]].`,
        lanes('Kittens|Your browser|Table', '0>1 a hidden form|1>2 order + your cookie|2>1 Thank you!'),
      ),
      page(
        'The browser is too polite',
        `The cookie is like a coat-check tag with your name on it. The browser shows it whenever somebody asks for your coat, no matter who sent them.`,
        walk(
          'You sign in=table.example gives your browser a cookie.|You go on=Another tab, another site. The cookie stays in the browser.|The other site asks=It can’t read the cookie. But it can cause a request to table.example.|The browser helps=It attaches the cookie. From the outside, it looks as if you had pressed the button.',
          (i) =>
            wire(
              'You:0:0|Kittens:1:1|Table:2:0',
              '0>2 sign in|1>0 page|1>2 hidden order',
              i < 2 ? [i * 2] : [i === 2 ? 1 : 2],
            ),
        ),
      ),
    ],
    [
      page(
        'One word at the cookie',
        `When a server hands out a cookie, it can say when the browser may show it. The word is \`SameSite\`. With \`Lax\`, the cookie comes along if you go to the site yourself, for example over a link. It doesn’t come along if another page sends a form there. Some browsers do it that way by themselves, others don’t. So say it.

\`Strict\` is even tighter: no cookie if you come from somewhere else. That’s safe, and a bit unfriendly. You follow a link in a mail and look like a stranger.`,
        letter(
          'The server’s answer',
          'HTTP/1.1 200 OK\nSet-Cookie: session=81f3…;\n  SameSite=Lax; HttpOnly; Secure',
        ),
      ),
      page(
        'Looking must not change anything',
        `\`Lax\` has a condition. It lets links through, because links are for looking. What if a link orders a pie?`,
        flip(
          'A link that acts=`/order?dish=pie` places an order as soon as somebody opens it. Or a program that fetches a preview.',
          'A link that shows=`/order?dish=pie` opens the form. Only the button in it sends the order, as a `POST`.',
          code('GET /order?dish=pie\n→ ordered!', [1]),
          code('GET  /order?dish=pie   → a form\nPOST /order            → ordered', [1]),
        ),
      ),
    ],
    [
      page(
        'A second lock',
        `Many apps add a secret number. The server writes it into each of its own forms and expects it back. The kitten page can send a form, but it can’t read yours, so it doesn’t know the number. The server can also look at the \`Origin\` line, in which the browser says which page a request comes from.`,
        cheat(
          'Orders only from my own forms',
          'Cookie: `SameSite=Lax`, or `Strict` for the really dangerous things|`GET`: Shows, and never changes|`POST`: Check the `Origin`, or a secret number in the form|Frameworks: Most bring this along. Leave it on|Big steps: For a new password, ask for the old one',
        ),
      ),
    ],
  ),
  1544: lesson(
    [
      page(
        'A comment becomes a headline',
        `Somebody writes a comment: “<h1>Hi</h1>”. Suddenly the page has a new headline. The browser saw a bracket with a word in it and thought: that’s a tag.

That’s funny once. But if a bracket from a comment can start a tag, somebody else’s comment can bring along a headline, a form or even a program, and it runs for everybody who reads it. That’s called [[XSS|cross-site scripting]]. The cause is always the same: a text was mixed into the page without being packed first.`,
        compare(
          'What somebody wrote=“<h1>Hi</h1>”',
          'What everybody sees=A new headline, right in the middle of the comments.',
          mock('card', 'h Comments\np Lovely soup!\np <h1>Hi</h1>'),
          mock('card', 'h Comments\np Lovely soup!\nbig Hi'),
        ),
      ),
      page(
        'Packed for the trip',
        `Certain characters have a special meaning. Before a text goes into the page, they’re swapped for a description of themselves. That’s called [[escaping]].`,
        walk(
          'The text=I <3 soup & bread. Two characters in there mean something to the browser.|Pack=`<` turns into `&lt;`, and `&` turns into `&amp;`.|In the page=I &lt;3 soup &amp; bread. Nothing in there looks like a tag.|On the screen=The browser unpacks it again, and people read: I <3 soup & bread.',
          (i) =>
            strip(
              [
                'I <3 soup & bread',
                '< → &lt;|& → &amp;',
                'I &lt;3 soup &amp; bread',
                'I <3 soup & bread',
              ][i],
              [],
            ),
        ),
      ),
    ],
    [
      page(
        'Every place has its own rules',
        `Packing once isn’t enough, because it depends on where the text goes. Between two tags, the bracket is dangerous. In a label such as \`alt="…"\`, it’s the quote: it ends the label, and what follows counts as the next instruction.

In a link, there may be an address that isn’t one, but a small program that starts with \`javascript:\`. No packing helps there. You have to look at how it begins. And inside a program, different rules apply once more.`,
        table(
          'Place, Dangerous, What helps/In the text, <, &lt;/In a label, quotes, &quot;/As a link, javascript:, only http(s)/In a program, quotes and <, JSON',
        ),
      ),
      page(
        'Let the framework do the packing',
        `React, Vue and the others pack every text by themselves. That takes care of nearly all cases. Three doors stay open.`,
        parts(
          'stack',
          '`innerHTML`=And its relatives, such as `dangerouslySetInnerHTML`. The name is meant as a warning.|Addresses=A link that people can type themselves. Check that it starts with http or https.|Text with bold and italics=If people may format their text, a well-known cleaner such as DOMPurify removes everything that isn’t allowed.',
        ),
      ),
    ],
    [
      page(
        'Store it plain, pack it late',
        `It’s tempting to clean a comment as it comes in, and to store it packed. Then it shows up in a mail with \`&lt;\` in it, or gets packed twice. Store what people have written, letter by letter. Pack it at the last moment, when you know where it’s going.`,
        cheat(
          'Other people’s text',
          'In the text: `textContent`, or `{comment}` in React|In a label: Always in quotes, and packed|In a link: Only `http:` and `https:`|In a program: `JSON.stringify`, with `<` replaced. Better: not at all|Second net: A Content-Security-Policy that forbids unknown programs',
        ),
      ),
    ],
  ),
  1545: lesson(
    [
      page(
        'The keys to the whole house',
        `You’d like a small map on the page. The company that makes it writes: “Just add this one line.” It’s a \`script\` tag. The map appears, and it’s pretty.

What have you done? A script in your page is your page. The browser doesn’t distinguish between yours and theirs. The map may read the password as it’s typed, see all the guests and change every button. It surely won’t. But that depends on everybody who works there, and on everybody who breaks in there.`,
        nest(
          'Your page:with everything in it|Password field:readable|Guest list:readable|A script for a map:from somebody else',
          3,
        ),
      ),
      page(
        'A guest who behaves until tomorrow',
        `The line in your page never changes. What it fetches can be a different program every morning, and nobody asks you first.`,
        walk(
          'January=You add the map. You’ve looked at the script, and it’s fine.|March=The company is sold. You read about it somewhere and forget it again.|June=The new owner adds something. Your page fetches it at once, on every phone.|July=Somebody notices. You haven’t changed a single letter since January.',
          (i) =>
            wire(
              `Your page:0:0|map.js:1:0|${i ? 'New owner' : 'Map maker'}:2:0`,
              `1>0 every morning|2>1 ${i > 1 ? 'something new' : 'writes'}`,
              i > 1 ? [0, 1] : [0],
            ),
        ),
      ),
    ],
    [
      page(
        'A room of its own',
        `There’s a better way to host a guest: a page within the page, an [[iframe]]. It’s fetched from the guest’s own address, and the browser keeps the two apart like two tabs. The map can’t see your fields, and you can’t see into the map.

With the word \`sandbox\`, the frame gets a lock as well. At first, nothing’s allowed in there, not even programs. Then you hand out keys one by one: \`allow-scripts\` so that the map runs. More isn’t needed.`,
        code(
          '<iframe\n  src="https://maps.example/embed?place=12"\n  sandbox="allow-scripts"\n  title="The way to the dinner"\n></iframe>',
          [2],
        ),
      ),
      page(
        'House rules for the page',
        `If it has to be a script, the page can at least say who may do what. That’s the [[Content-Security-Policy]], a list the server sends along.`,
        parts(
          'grid',
          '`script-src`=From which addresses may programs come? Everything else isn’t even started.|`connect-src`=Where may the page send something? A stranger’s address isn’t on the list.|`frame-src`=Which pages may live in a frame?|`integrity`=A fingerprint at the script tag. If the file changes by one letter, it isn’t run.',
        ),
      ),
    ],
    [
      page(
        'Ask before you invite somebody',
        `Every guest costs something: loading time, privacy, one more company you depend on. Sometimes a picture of the map and a link are enough. And sometimes you find three guests in an old page whom nobody remembers inviting.`,
        cheat(
          'Before a script moves in',
          'Do I need it?: Or will a picture and a link do?|Frame: For everything with its own look: map, video, payment|Script: Only from people you’d give your keys to|Fixed version: With `integrity`, or a copy on your own server|Once a year: Go through the list, and say goodbye to some',
        ),
      ),
    ],
  ),
  1546: lesson(
    [
      page(
        'What you’ve sent, you’ve given away',
        `A web app sends its page, its program and its data to people’s computers. From then on, it all belongs to them. They can read it, change it and run it differently. The browser even brings the tools for that: press F12.

That isn’t a break-in. It’s how the web works. A hidden button isn’t locked, it’s only invisible. A price in a hidden field is a suggestion. The question is never “can they see it on the screen?” but “has it left my server?”`,
        labels(
          'row',
          'Server=yours, and locked|Network panel=open to its owner|Browser=theirs, to do as they like',
        ),
      ),
      page(
        'Four hiding places that aren’t',
        `They’re all popular, and each of them lasts until somebody is curious. Tap one to see how long that takes.`,
        parts(
          'grid',
          'Hidden with CSS=`display: none` is one click away from being visible again.|Hidden in the program=The key for the mail service is in line 4,012. The search finds it in a second.|Hidden in the answer=The page only shows the name. The answer also has the phone number.|Unreadable text=Shortened names make it harder to read, and not impossible. Many tools tidy it up again.',
        ),
      ),
    ],
    [
      page(
        'The server asks every time',
        `“Only the host can see the button Delete dinner.” Good for the overview, and no protection. The request that the button sends can also be sent without the button.

So the server checks each request on its own: who is this, and may they do that? Not once at sign-in and not in the menu, but at every single door. The role is in the server’s own book. What the browser says about itself is a claim.`,
        lanes('Browser|Server', '0>1 Delete dinner 7|1 Who is this? Ben|1 Host of 7? No|1>0 403'),
      ),
      page(
        'Which keys may be public?',
        `“You need a key for the map, and it has to go into the page.” Then it isn’t a secret. There are two kinds of keys, and they’re easily confused.`,
        flip(
          'A name tag=It says which app is asking, and it only works from your address. It may be in the page.',
          'A house key=It can send mail, book payments and read data. It stays on the server, and the server does the asking.',
          strip('map key|works only on table.example'),
          wire(
            'Browser:0:0|Server, with key:1:0|Mail service:2:0',
            '0>1 please send|1>2 with the key',
            [1],
          ),
        ),
      ),
    ],
    [
      page(
        'Look at your own page',
        `Open your own app, press F12 and take ten minutes. What does the server send that nobody ever sees? Search the program for “key”, “secret” and “password”. Turn a hidden button on and press it. You’ll find something, everybody does.`,
        cheat(
          'What may go into the browser?',
          'Yes: What people see anyway. Public keys with a limit|No: Keys that can do something, other people’s data, “hidden for now”|Answers: Only the fields that the screen needs|Rights: Checked on the server, with every request|It’s already out?: Then replace the key. Deleting it from the page isn’t enough',
        ),
      ),
    ],
  ),
  1547: lesson(
    [
      page(
        '“I’ve already paid”',
        `For the big dinner, each seat costs 12 dollars. Paying happens on the page of a bank. After that, the bank sends people back to you: \`/thanks?paid=yes\`. So your page says “Thank you!” and hands out a ticket.

It works in every test. But who’s talking here? Not the bank. It’s the browser of the person who’s supposed to pay. Anybody can type that address. And whoever loses the signal after paying never comes back, and has paid for nothing.`,
        lanes('Browser|You|Bank', '0>2 pays 12 dollars|2>0 back to the shop|0>1 I’ve paid!|1 Really?'),
      ),
      page(
        'Wait for the bank to call',
        `That’s why the bank sends a second message. It goes straight from its server to yours, without a detour through the browser. It’s called a [[webhook]].`,
        flip(
          'Through the browser=May get lost, and may be made up.',
          'From server to server=The bank tries again until you say “got it”. The browser has no part in it.',
          wire('Bank:0:0|Browser:1:0|You:2:0', '0>1 go back|1>2 paid=yes', [1]),
          wire('Bank:0:0|Browser:1:1|You:2:0', '0>2 paid, number 81|0>1 go back', [0]),
        ),
      ),
    ],
    [
      page(
        'Is it really the bank?',
        `Your address for messages from the bank is on the internet, too. Anybody can write to it: “Hello, this is the bank. Number 82 has been paid.” So each message carries a seal.

You and the bank share a secret. From the secret and the text, the bank works out a number and sends it along. You do the same sum. If the numbers match, the message comes from somebody who knows the secret, and nobody has changed a letter. That’s a [[signature]].`,
        letter(
          'From the bank',
          'POST /from-the-bank HTTP/1.1\nSignature: 5f0c91ab…\n\n{ "payment": 81, "paid": 12 }',
        ),
      ),
      page(
        'Once, twice, or later',
        `The bank would rather say it twice than not at all. So be prepared for three things that never happen in a test and happen every week in real life.`,
        choose(
          'twice|late|in the wrong order',
          [
            'If a message comes {}, the payment number helps. Number 81 already has a ticket, so there’s no second one.',
            'If a message comes {}, the page says honestly: “We’re waiting for the bank.” And it looks again after a few seconds.',
            'If messages come {}, don’t rely on the message. Ask the bank how things stand with number 81 right now.',
          ],
          (i) =>
            lanes(
              'Bank|You',
              [
                '0>1 81 is paid|1>0 Got it|0>1 81 is paid|1 I know',
                '1 Waiting …|0>1 81 is paid|1 Ticket!',
                '0>1 81 refunded|0>1 81 is paid|1>0 What’s true?',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Who said that?',
        `It isn’t only about money. “My role is host.” “The total is 12.” “The file is safe.” With everything that comes in, ask who’s speaking and whether they’d benefit from lying. The browser is a good messenger for wishes, and a bad witness for facts.`,
        cheat(
          'Getting paid',
          'What the browser says: “I’d like to pay.” Never “I have paid”|What counts: The message from the bank, with a seal|Answer quickly: “Got it”, then do the work|Each payment once: Remember its number|The thank-you page: Shows how things stand, and decides nothing|Once a night: Compare your book with the bank’s',
        ),
      ),
    ],
  ),
  1548: lesson(
    [
      page(
        'Fifty minutes before the guests',
        `The app is finished. In fifty minutes, the link goes out to all six of you, and from there who knows where. Somebody will pass it on. Somebody will try what happens if they change the 7 in the address to an 8.

You can do that yourself first. Go through the app as somebody who’s curious and has no plan to be polite. You don’t need special tools for that. A browser, the address bar and an odd comment will take you surprisingly far.`,
        mock(
          'page table.example/dinners/7',
          'h Saturday at eight\np 5 of 8 seats\nfield Comment | \nmain Count me in\nquiet What if this were an 8?',
        ),
      ),
      page(
        'Five knocks',
        `Each knock belongs to one of the lessons in this unit, and none of them takes longer than five minutes.`,
        walk(
          'Address=Change a number. Do you see something that doesn’t belong to you?|Text=Write a comment with a tag. Does it stay a text?|Numbers=Change a price or a total in the developer tools. Does the server do its own sums?|Guests=Which scripts from other companies run here, and what could they read?|Time=Close the lid and come back tomorrow. Who’s signed in?',
          (i) => strip('/dinners/8|<h1>|12 → 1|map.js|tomorrow', [i]),
        ),
      ),
    ],
    [
      page(
        'You can’t fix everything today',
        `After five knocks, you have a list, and it’s longer than your fifty minutes. What comes first? Not what’s most embarrassing, and not what’s easiest either.

Ask two questions about each point: how likely is it that somebody will find it, and how bad would it be? A changed number in the address is found by everybody, and shows other people’s homes. That goes to the top. A sign-in that lasts too long can wait until tomorrow, if somebody writes it down.`,
        waffle('Fixed today: 95|Written down for tomorrow: 5'),
      ),
      page(
        'What only looks like protection',
        `Some measures feel good and do nothing. You can tell them apart by asking who’s kept out: a stranger, or the people you’ve invited?`,
        parts(
          'grid',
          'No right click=It annoys people who want to copy an address. F12 still works.|Unreadable program=Keeps nobody out. The requests can still be seen.|Secret address=“Nobody knows /admin.” Until it turns up in a log, a link or a history.',
        ),
      ),
    ],
    [
      page(
        'All the doors at a glance',
        `Browsers belong to the people who use them, and servers belong to you. Most of this unit follows from that one sentence. Once the doors are closed, one question remains: does the app also open quickly, on an old phone, on a bus?`,
        cheat(
          'Before the link goes out',
          'Every request: Who is it, and may they?|Every text: Packed for the place where it stands|Every number: Worked out on the server|Every guest script: In a frame, or not at all|Every payment: Confirmed by the bank|Every gap you leave: Written down, with a date',
        ),
      ),
    ],
  ),
}
