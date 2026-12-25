import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  cheat,
  strip,
  columns,
  compare,
  lengths,
  tiles,
  story,
  lanes,
  links,
  table,
  wire,
  branch,
  steps,
  letter,
  anatomy,
  code,
  mock,
  note,
  machine,
  runs,
  balance,
} from '../../read/model.ts'

export default {
  1297: lesson(
    [
      page(
        'You could have typed it yourself',
        `Behind every page you open stands a short letter in plain English. Your browser writes it, the server reads it and writes back. The rules for these letters are called [[HTTP]], and for decades you could follow them with nothing but a keyboard.

The first line says what you want: a verb, a path, and which version of the rules you follow. Below it come notes, one on each line. Then an empty line, and that's it.`,
        letter(
          'You ask',
          'GET /lamps HTTP/1.1\nHost: shop.example\nAccept-Language: en',
          'The shop answers',
          'HTTP/1.1 200 OK\nContent-Type: text/html\nContent-Length: 18\n\n<h1>All lamps</h1>',
        ),
      ),
      page(
        'What each piece is for',
        `Nothing in there is decoration. If you leave a piece out, something specific goes wrong. Tap through them to see who needs what.`,
        parts(
          'stack',
          'GET /lamps HTTP/1.1=The wish. The server decides by verb and path what to do.|Host: shop.example=Which site you mean. One machine often hosts hundreds of them behind the same number.|Accept-Language: en=A wish the server may ignore. You’d still get a page, perhaps in another language.|(empty line)=“That was all.” Without it, the server would politely wait for more.',
        ),
      ),
    ],
    [
      page(
        'The answer has the same shape',
        `A first line, notes, an empty line, and then the actual thing. The first line now carries a number that says how it went. The notes say what kind of thing follows and how long it is.

That length matters more than it seems. The connection stays open for the next question, so there's no hanging up to mark the end. The browser counts bytes. If the number is too large, it waits for something that will never come.`,
        anatomy('HTTP/1.1:which rules|200:how it went|OK:the same for people'),
      ),
      page(
        'Many letters, one connection',
        `In the early days, each letter needed its own connection, with a new greeting every time. A page with 30 pictures shook hands 31 times.`,
        flip(
          'A new connection each time=Greet, ask, hang up. Most of the time goes into being polite.',
          'One that stays open=Greet once, then ask as often as you like. This became normal in 1997.',
          runs('Line:greet ask greet ask greet ask', [], true),
          runs('Line:greet ask ask ask ask ask', [], true),
        ),
      ),
    ],
    [
      page(
        'Today it’s packed tighter',
        `Newer versions of HTTP don't send these lines as text anymore. They squeeze them into a compact form that no person could type. Repeated notes shrink to a single byte, because both sides remember what was said before.

What it *means* hasn't changed. Verb, path, notes, number, contents. Every tool still shows you the old spelling, and if you can read that, you can read the web.`,
        compare(
          'As text=Easy to read, and the same 600 bytes with every request.',
          'Packed=Both sides keep a list. “The same as last time” takes one byte.',
          code('GET /lamps HTTP/1.1\nHost: shop.example\nUser-Agent: Mozilla/5.0 …'),
          strip('82|04|86|be|bf', [], 'GET|path|host|as before|as before'),
        ),
      ),
    ],
  ),
  1298: lesson(
    [
      page(
        'Looking is free',
        `You can walk through a store all day, and nothing happens until you go to the register. The web draws the same line. \`GET\` means looking. \`POST\` means: now it counts.

It's a promise by whoever builds the site: a GET changes nothing. And because of that promise, others help themselves. Search engines follow every link they find. Browsers load pages before you click. Mail programs open links to check them for viruses.`,
        versus(
          'Looking: GET /lamps; GET /search?q=moon; HEAD /photo.jpg',
          'Doing: POST /orders; PUT /me/address; DELETE /photos/6',
        ),
      ),
      page(
        'Two promises, not one',
        `There's a second question, and it's just as useful: what happens if the same request arrives twice? Four examples show the difference.`,
        choose(
          'GET a page|PUT my address|DELETE photo 6|POST an order',
          [
            '{}, and nothing changes, no matter how often. It’s [[safe]].',
            '{} twice, and it’s the same address. The second time changes nothing more. That’s called [[idempotent]].',
            '{} twice, and it’s gone either way. The second answer may be “not found”, and that’s fine.',
            '{} twice, and you have two orders. Nobody may repeat this one on their own.',
          ],
          (i) =>
            table(
              'Sent, Changes something, Twice is worse than once/' +
                ['GET, no, no', 'PUT, yes, no', 'DELETE, yes, no', 'POST, yes, yes'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The polite machine that emptied a wiki',
        `It has happened many times, in many companies. Someone builds an internal site and puts a small “delete” link next to each entry. It works. Then a colleague installs a tool that loads links in advance to save time, and by the evening every entry is gone.

The tool had done nothing wrong. It only read pages and followed links, because a link is a GET, and a GET is harmless. The link had broken the promise.`,
        story(
          'A link=“Delete” is an ordinary link.|A helper=Some program reads the page and tries every link.|An empty page=Each visit deleted something, exactly as built.',
        ),
      ),
      page(
        'Who repeats without asking?',
        `Lines fail, so somebody has to try again. Browsers and libraries do this on their own, but only for verbs where it can't hurt. You've seen the exception yourself.`,
        walk(
          'You press “Buy”=The browser sends a POST and shows you a page with “Thank you”.|You reload=That page came from a POST. Loading it again would mean ordering again.|The browser asks=“Send the form again?” It can’t know whether that’s harmless, so it leaves the decision to you.|The better way=After the order, the shop sends you on to an ordinary page. You can reload that one all day.',
          (i) =>
            [
              letter('You', 'POST /orders HTTP/1.1\nHost: shop.example'),
              letter('Again?', 'POST /orders HTTP/1.1\nHost: shop.example'),
              mock(
                'card',
                'h Send the form again?\np What you did may happen a second time.\npair Cancel | Send',
              ),
              letter('The shop', 'HTTP/1.1 303 See Other\nLocation: /orders/41'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Choose the verb like a lock',
        `When you build something, the verb isn't a matter of taste. It decides who may press the button: caches, crawlers, impatient browsers, and people whose train just entered a tunnel.

Ask two questions. Does it change anything? Then it's never a GET, and never a plain link. Would doing it twice do harm? If you can turn “add one more” into “set it to this”, the danger is gone. \`PUT /likes/you\` can be sent a hundred times, and you still like it only once.`,
        branch(
          'Does it change something?{no~GET;yes~Is twice worse than once?{no~PUT or DELETE;yes~POST}}',
        ),
      ),
    ],
  ),
  1299: lesson(
    [
      page(
        'The first digit says whose move it is',
        `Every answer starts with three digits. You know at least one of them from a dead link. There are about sixty in use, and nobody knows them all by heart. It isn't necessary, because the first digit already says who has to do something.

2 means done. With 3, there's one more step to go. 4 means that you made a mistake, and 5 that the server did.`,
        table(
          'Starts with, In a word, Next move/2, done, nobody/3, elsewhere, your browser/4, your mistake, you/5, my mistake, the server',
        ),
      ),
      page(
        'Should I ask again?',
        `This is the question every program has to answer when something fails. The first digit nearly settles it, and sometimes a note helps.`,
        choose(
          '404 Not Found|429 Too Many Requests|500 Internal Server Error|503 Service Unavailable',
          [
            '{} will be the same in a second and in an hour. Asking again is a waste.',
            '{} is the exception among the fours. Wait as long as it says, and then you’re welcome.',
            '{} may work the next time. Try it once or twice, with a break in between.',
            '{} means “not now”. Often the answer says how many seconds to wait.',
          ],
          (i) =>
            letter(
              'The server',
              [
                'HTTP/1.1 404 Not Found',
                'HTTP/1.1 429 Too Many Requests\nRetry-After: 30',
                'HTTP/1.1 500 Internal Server Error',
                'HTTP/1.1 503 Service Unavailable\nRetry-After: 120',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        '401 and 403 are not the same',
        `Two of them get mixed up all the time, even by professionals. 401 means: I don't know who you are. Show me something, and we'll see. 403 means: I know exactly who you are, and the answer is no.

Logging in helps with the first and never with the second. Some sites answer 404 instead of 403 when the mere existence of a page is a secret. That's allowed, and it's rather clever.`,
        branch(
          'Who’s asking?{nobody I know~401: log in;somebody I know~May they see it?{yes~200: here;no~403: no}}',
        ),
      ),
      page(
        'The lie that hides outages',
        `Some sites answer everything with 200 and write “Something went wrong” into the page. People see the error. Machines don't.`,
        flip(
          'An honest answer=The watchdog sees the 500 and wakes somebody up. The search engine comes back later.',
          'A friendly lie=The watchdog sees 200 and stays quiet. The search engine lists your error page, and caches keep it.',
          letter('The shop', 'HTTP/1.1 500 Internal Server Error\n\nSorry, we broke something.'),
          letter('The shop', 'HTTP/1.1 200 OK\n\nSorry, we broke something.'),
        ),
      ),
    ],
    [
      page(
        'A good error helps twice',
        `The digits are for machines, and the text below them is for people. Both deserve some care. “400 Bad Request” leaves everybody puzzled. “400, and *the postal code is missing*” gets fixed in ten seconds.

Just don't say too much. An error that shows the inside of your program, with file names and database queries, helps exactly one visitor, and it isn't the one you want to help.`,
        cheat(
          'Codes worth knowing',
          '200, 201: Here it is · I’ve made it|301, 304: It moved · Your copy is fine|400, 422: I can’t read it · It makes no sense|401, 403, 404: Who are you? · No · Nothing here|429: Slow down|500, 503: I broke · Too busy',
        ),
      ),
    ],
  ),
  1300: lesson(
    [
      page(
        'A conversation in the margins',
        `The same address can give you a page in Spanish and somebody else one in English. Neither of you chose anything. Your browser mentioned a few things in passing, and the server took the hint.

These notes are called [[headers|header]]. Each has a name, a colon and a value. The ones going out say what you can handle and what you'd like. The ones coming back say what you got.`,
        links(
          'Accept-Language: es|Accept-Encoding: br|Accept: image/avif',
          'Content-Language: es|Content-Encoding: br|Content-Type: image/avif',
          '0>0|1>1|2>2',
          'I’d like|You got',
        ),
      ),
      page(
        'It’s a wish, not an order',
        `A server may ignore any of these notes, as long as it says honestly what it's sending instead. Here's how that goes.`,
        walk(
          'The wish=You prefer French, and English will do.|The shelf=The shop looks. It has English and Spanish.|The answer=It sends English and writes that on the label.|The memory=It adds “Vary: Accept-Language”, so that no cache hands this English page to somebody who’d get Spanish.',
          (i) =>
            letter(
              i ? 'The shop' : 'You',
              [
                'GET / HTTP/1.1\nAccept-Language: fr, en;q=0.5',
                '(looking for French …)',
                'HTTP/1.1 200 OK\nContent-Language: en',
                'HTTP/1.1 200 OK\nContent-Language: en\nVary: Accept-Language',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The label decides, not the contents',
        `A browser receives bytes. Is it a page, a picture, a program? It doesn't guess from the file's ending. It believes the label called \`Content-Type\`.

If the label says “plain text”, you see raw code instead of a page. Say “zip”, and it's saved to your disk. When a style sheet mysteriously has no effect, look here first. Usually, the server labeled it as something else, and the browser refused it.`,
        tiles(
          ':letters: text/html=Drawn as a page|:list: text/plain=Shown letter by letter|:folder: application/zip=Saved to your downloads',
        ),
      ),
      page(
        'Which note does what?',
        `There are over a hundred headers, and you'll meet the same dozen again and again. Here are six that explain a lot of strange behavior.`,
        parts(
          'grid',
          'User-Agent=Which browser this is. Every one of them also claims to be Mozilla, for reasons from the nineties.|Referer=The page you came from. The missing r is a typo from 1996 that nobody could correct anymore.|Content-Disposition=“Keep this as a file, and call it invoice.pdf.”|Retry-After=How many seconds you should wait before you ask again.|Cache-Control=Who may keep a copy, and for how long.|Vary=Which wishes made a difference to this answer.',
        ),
      ),
    ],
    [
      page(
        'Notes that give you away',
        `Your language, your time zone, your browser, the fonts it has. Each of these is harmless. Together, they're often unique, like a fingerprint made of small habits.

That's why browsers have begun to say less. Many now report a rounded version number instead of the exact one, and only the site you came from instead of the full address. A good server asks for little, too. What you never receive, you can't lose.`,
        columns(
          'Language:100|+ time zone:22|+ screen:4|+ fonts:1',
          '',
          'People in a crowd of 100 who still look like you',
        ),
      ),
    ],
  ),
  1301: lesson(
    [
      page(
        'A note on the door',
        `The bakery has moved, and there's a note on the door with the new address. You walk there, mildly annoyed, and you still get your bread. On the web, this note is an answer that starts with a 3 and has a \`Location\` in it.

It's called a [[redirect]]. Your browser follows it without a word, so you barely notice. The way is still real, though. It's one more round trip, and if the note leads to another house, it's a new name and a new greeting as well.`,
        letter(
          'You',
          'GET /lamps HTTP/1.1\nHost: old-shop.example',
          'The old shop',
          'HTTP/1.1 301 Moved Permanently\nLocation: https://shop.example/lamps',
        ),
      ),
      page(
        'Forever, or just for today?',
        `There are two kinds of notes, and the difference is what your browser remembers. Look at the second visit in each case.`,
        flip(
          'Moved for good (301)=Your browser writes it down and doesn’t even visit the old place anymore. Search engines move the entry.',
          'Just for now (302)=Your browser follows and forgets. Tomorrow, it asks at the old door again.',
          lanes('You|Old|New', '0>1 First visit|1>0 Moved for good|0>2 Hello|0>2 Next visit, directly'),
          lanes('You|Old|New', '0>1 First visit|1>0 Just for now|0>2 Hello|0>1 Next visit'),
        ),
      ),
    ],
    [
      page(
        'How chains grow',
        `Nobody plans a chain of three redirects. It grows. In 2015, somebody sent \`http\` to \`https\`. In 2018, somebody else dropped the \`www\`. In 2021, the shop changed its name. Each rule was sensible, and each was added at the end.

So an old link now goes through all three, like a letter forwarded from one former apartment to the next. On a phone, each hop costs a tenth of a second or more. When you add a rule, send the *old* ones straight to the new goal as well.`,
        wire('http:0:0|https www:1:0|https:2:0|new name:2:1', '0>1 2015|1>2 2018|2>3 2021', [3]),
      ),
      page(
        'Round in circles',
        `One rule adds the www. Another one, written by somebody else, takes it away. Both are reasonable. Follow what happens.`,
        walk(
          'Hop 1=“Without www? Please go to www.shop.example.”|Hop 2=“With www? Please go to shop.example.”|Hop 3=“Without www? Please go to www.shop.example.”|The end=After about twenty hops, the browser gives up: “redirected you too many times”.',
          (i) =>
            strip(
              'no www|with www|no www|with www|no www|gives up',
              [[0], [1], [2], [5]][i],
              'add it|drop it|add it|drop it|add it|20 hops',
            ),
        ),
      ),
    ],
    [
      page(
        'Careful with “forever”',
        `A 301 is hard to take back. Once a browser has written it down, it won't ask you again. If the note led to the wrong place, those visitors are stuck, and you can't reach them, because they never come by.

So try every new signpost with a 302 first. Give it a week. If nobody complains, make it permanent. The same goes for anything on the web that others remember for you.`,
        note(
          'Before you put up a sign',
          'Test it: 302|Send old signs: straight to the goal|Keep path: /lamps stays /lamps|Then: 301',
        ),
      ),
    ],
  ),
  1302: lesson(
    [
      page(
        'Fields in a box',
        `You fill in a form and press “Send”. Your browser now has a few names and values, such as *name: Mia* and *text: Hello*. Before they can travel, they have to become one single row of bytes that the other side can take apart again.

There are three common ways to pack them. All of them carry the same fields, and each is good at something else.`,
        letter(
          'One long line',
          'name=Mia&text=Hello',
          'JSON',
          '{ "name": "Mia",\n  "text": "Hello" }',
          'Separate parts',
          '--7f3a\nname="name"\n\nMia\n--7f3a …',
        ),
      ),
      page(
        'The packing rules',
        `The oldest way is a single line: name, equals sign, value, ampersand, next name. It's the same as after the question mark in an address. So what if somebody types an ampersand?`,
        choose(
          'Tom & Ann|2+2=4|Zoé|🌙',
          [
            '{} becomes Tom+%26+Ann. The sign gets a disguise, or it would start a new field.',
            '{} becomes 2%2B2%3D4. A plus would mean a space, so it has to dress up, too.',
            '{} becomes Zo%C3%A9. The é is two bytes, and each byte takes three characters.',
            '{} becomes %F0%9F%8C%99. One moon, four bytes, twelve characters.',
          ],
          (i) =>
            machine(
              ['Tom & Ann', '2+2=4', 'Zoé', '🌙'][i],
              'pack',
              ['Tom+%26+Ann', '2%2B2%3D4', 'Zo%C3%A9', '%F0%9F%8C%99'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'When a photo comes along',
        `A photo is millions of arbitrary bytes. In a single line, most of them would need three characters, so the photo would grow to two and a half times its size. JSON can only hold text, so the photo is rewritten in letters and grows by a third.

For files, there's the third way. The browser invents a line that doesn't appear anywhere in the contents and puts it between the parts, like a divider in a folder. Each part gets its own small label, and the bytes go in untouched.`,
        lengths('Separate parts:3|JSON:4|One long line:7.5', 'MB', 'A photo of 3 MB on its way'),
      ),
      page(
        'What one part looks like',
        `If you ever see an upload in raw form, it's less scary than it seems. Walk through it once, line by line.`,
        walk(
          'The divider=The label on the outside announces it. It’s random, so that it can’t show up in your text.|The name=Which field of the form this is.|An empty line=As always: here, the notes end and the contents begin.|A file=This part also says what the file is called and what kind it is.|The end=Two more dashes, and the box is closed.',
          (i) =>
            code(
              '--7f3a\nContent-Disposition: form-data; name="text"\n\nIs it blue?\n--7f3a\nContent-Disposition: form-data; name="photo"; filename="a.jpg"\n\n(48,000 bytes)\n--7f3a--',
              [[0], [1], [2], [5], [8]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Never believe a form',
        `Your form has a field for the quantity, and it only accepts numbers from 1 to 10. Your server may still receive “-5”. Nobody has to use your form. You've seen how easily such a letter is written by hand.

So the check in the browser is a courtesy for people who mistype. The check on the server is the real one. The same goes for the price in a hidden field, for the file name of an upload, and for anything else that arrives from outside.`,
        table(
          'Arrives, Could the form send it?, The server says/10 lamps, yes, 201 thank you/-5 lamps, no, 400 and a reason/price 0, no, 201 at the real price/a photo of 9 GB, no, 400 and a reason',
        ),
      ),
    ],
  ),
  1303: lesson(
    [
      page(
        'A counter for programs',
        `A weather app has no forecast of its own. It asks a server and gets back a few numbers without colors, menus or pictures. That kind of entrance for programs is called an [[API]].

The letters are the same as before. Only the contents differ, and they're usually in [[JSON]], which is names and values in curly brackets. Addresses name *things*, and the verb says what to do with them.`,
        letter(
          'The app asks',
          'GET /teas/3 HTTP/1.1\nHost: tea.example',
          'The shop answers',
          'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 3, "name": "Sencha", "price": 6 }',
        ),
      ),
      page(
        'One address, five verbs',
        `Once you know the pattern, you can guess how a new API works before you've read a word about it.`,
        parts(
          'row',
          'GET=Read it. /teas gives you the list, /teas/3 a single one.|POST=Add one to the list. The answer says which number it got.|PATCH=Change some of it. Send only what’s different.|PUT=Replace all of it. Whatever you leave out is gone, and that surprises people.|DELETE=Take it away.',
        ),
      ),
    ],
    [
      page(
        'Ten thousand teas at once?',
        `A list that has 5 entries today may have 50,000 next year. If you always send all of it, the phone will choke one day, and nobody will have changed a thing.

So a careful API gives out pages: twenty entries and a note where to continue. That note is best treated like a bookmark. If you count “entries 21 to 40” instead and somebody adds one at the top meanwhile, you'll see one tea twice.`,
        lanes(
          'App|API',
          '0>1 Two teas, please|1>0 Two, and go on at a7|0>1 Two more, after a7|1>0 Here, that’s all',
        ),
      ),
      page(
        'Manners on both sides',
        `An API without limits belongs to whoever shouts loudest. How should a good program react when it's told to slow down?`,
        dial(
          'Tries so far',
          '1|*2|3|4',
          (n) =>
            `After try {}, ${n < 4 ? `it waits ${['', 'one second', 'two seconds', 'four seconds'][n]}` : 'it gives up and tells somebody'}. ${['', 'Perhaps it was just a hiccup.', 'That’s twice as long, plus a random bit, so that a thousand programs don’t all come back in the same instant.', 'The longer the trouble lasts, the less it helps to knock.', 'Endless knocking would only keep a struggling server down.'][n]}`,
          (n) =>
            runs(
              'Seconds:' +
                ['1 - - - - - - -', '1 2 - - - - - -', '1 2 - 3 - - - -', '1 2 - 3 - - - 4'][n - 1],
            ),
        ),
      ),
    ],
    [
      page(
        'You can’t call it back',
        `As soon as somebody uses your API, you've made a promise. If you rename \`price\` to \`cost\`, your own page still works, and an app you've never heard of breaks at a stranger's place.

Adding a new field is nearly always fine. Removing or renaming one isn't. If it has to be, offer the new form next to the old one, tell people, and give them a year. A good API is boring in the best sense: it does tomorrow what it did today.`,
        balance('Add a field', 'Rename a field', 2),
      ),
    ],
  ),
  1304: lesson(
    [
      page(
        'The train enters a tunnel',
        `Somebody orders a lamp on the train. They press “Buy”, and the train enters a tunnel. The phone shows a spinner, then: “Something went wrong. Try again?” They do. Three days later, two lamps arrive.

What happened? The order had come through just fine. Only the *answer* got lost. To the phone, both cases look exactly the same: silence. And that's the heart of the problem.`,
        lanes('Phone|Shop', '0>1 One lamp|1 Saves the order|1>0x Done|0>1 One lamp|1 Saves another'),
      ),
      page(
        'Three bad ideas',
        `Before you look at the solution, try the ones that come to mind first. All of them have been built, and all of them fail in their own way.`,
        choose(
          'Never try again|Gray out the button|Refuse equal orders within an hour',
          [
            '{}, and people who lost their connection don’t know if they have a lamp. They call you, or they order again on their own.',
            '{}, and double clicks are gone. The tunnel isn’t. After a reload, the button is back.',
            '{}, and somebody who wants a second lamp for their sister is turned away without a reason.',
          ],
          (i) =>
            balance(
              ['no double order', 'no double click', 'no double order'][i],
              ['nobody knows', 'the tunnel stays', 'real wishes refused'][i],
              [1, 1, 1][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A number for the wish, not for the letter',
        `The phone makes up a random number *before* the first try and sends it along with each one. It belongs to this one wish for a lamp. The shop keeps a list: this number, this answer.

When the same number arrives a second time, the shop orders nothing. It looks at the list and repeats what it said before. The phone can now ask as often as it likes. Such a number is called an [[idempotency key]], and every payment service has one.`,
        letter(
          'Every try',
          'POST /orders HTTP/1.1\nHost: shop.example\nIdempotency-Key: 5e8b41\n\n{ "item": "lamp", "count": 1 }',
          'Every answer',
          'HTTP/1.1 201 Created\nLocation: /orders/41',
        ),
      ),
      page(
        'Where it goes wrong anyway',
        `The idea is simple, and there are a few classic ways to spoil it. Step through them before you build your own.`,
        walk(
          'A new number each time=If the program makes up the number inside its retry loop, each try looks like a new wish. Nothing is gained.|Too late=The shop orders first and then writes down the number. If it crashes in between, the second try orders again.|Together=The number and the order go into the database in one step. Either both are there or neither is.|Two at the same time=If the second one arrives while the first is still being worked on, the database lets only one of them in.',
          (i) =>
            steps(
              [
                'Try 1: 5e8b|Try 2: 91c0|Two lamps',
                'Order|Crash|No number',
                'Order and number|Crash|Still fine',
                'First one works|Second one waits|One lamp',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The whole letter at a glance',
        `You can now read and write what browsers and servers say to each other. The verb says whether something may change. Three digits say whose move it is. The notes settle the details, and a small number keeps a tunnel from costing somebody $39.

One thing should have bothered you by now. All of it was plain text, and everybody along the way could read it. The next unit closes the envelope.`,
        cheat(
          'Before you build something with HTTP',
          'Verb: Does it change anything?|Code: Whose move is it now?|Label: Does Content-Type say the truth?|Signpost: One hop at most|Form: Checked again on the server|Twice: Same number, same answer',
        ),
      ),
    ],
  ),
}
