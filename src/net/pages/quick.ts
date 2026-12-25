import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  race,
  versus,
  cheat,
  strip,
  columns,
  compare,
  lengths,
  tiles,
  story,
  labels,
  lanes,
  links,
  table,
  wire,
  branch,
  steps,
  letter,
  code,
  mock,
  note,
  machine,
  balance,
  nest,
  ruler,
  formula,
  term,
  atlas,
  cascade,
  slices,
  loop,
  waffle,
} from '../../read/model.ts'

export default {
  1313: lesson(
    [
      page(
        'A white screen',
        `You tap a link on your phone and get a white screen. One second, two seconds. The page is already on its way, and still there's nothing to read. What is the browser doing?

It's waiting for something. First came the page itself, a file full of text. In it, the browser found the names of a style file, a script and a picture, and each one means another request. Until the style is there, it draws *nothing*, because it would have to paint everything twice.`,
        cascade(
          'page:0:300|style:300:420|script:300:1300!|picture:1600:1000',
          'words:1600|picture:2600',
        ),
      ),
      page(
        'Four things a browser meets',
        `The page is read from top to bottom. What the browser does next depends on what it finds. Tap each one.`,
        parts(
          'stack',
          'A style file=Load it, and draw nothing before it’s here. Keep it small and put it first.|A script=Stop reading, load it, run it, go on. With `defer`, it loads on the side and runs at the end.|A picture=Load it on the side and leave a gap. Its size should be written down, or the text will jump.|A font=Found only once the style is there. That’s late, so important fonts deserve a hint at the top.',
        ),
      ),
    ],
    [
      page(
        'What people actually feel',
        `“The page takes four seconds” says very little, because nobody waits for the last tracking pixel. People notice two moments: when there's something to read, and when the main thing is there, usually the big picture or the headline.

The second moment has a clumsy name, [[Largest Contentful Paint]]. Google's rule of thumb is 2.5 seconds, for three out of four visits. Notice the second half of that sentence. Your own fast laptop in the office doesn't count for much.`,
        story(
          '0.0 s=A tap. The screen turns white.|1.2 s=The first words. People start reading.|2.3 s=The big picture is there. It feels finished.|6.0 s=The last small things arrive. Nobody notices.',
        ),
      ),
      page(
        'The picture nobody announced',
        `Sometimes, a script puts the big picture into the page. It looks the same in the end. For the browser, it makes a huge difference.`,
        flip(
          'Added by a script=First load the page, then the script, then run it. Only now does the browser learn that there’s a picture.',
          'Written in the page=The browser finds it at once and loads it together with everything else.',
          cascade('page:0:300|script:300:900!|picture:1200:700', 'picture:1900'),
          cascade('page:0:300|script:300:900|picture:300:900', 'picture:1200'),
        ),
      ),
    ],
    [
      page(
        'Chains cost, not files',
        `Ten files that load side by side cost about one round trip. Three files that each have to be *found* in the one before cost three. So don't count the files. Look for the longest chain, and cut a link out of it.

Your browser draws this chart for you. Open the developer tools, go to Network, and load the page. Every staircase you see there is a chance to save time.`,
        steps(
          'Find the longest chain|Announce its last file early|Let the rest wait|Measure on a slow phone',
        ),
      ),
    ],
  ),
  1314: lesson(
    [
      page(
        'The fastest request',
        `The fastest request is the one that's never made. If your browser still has the shop's logo from yesterday, it can show it in no time, even on a train. That store on your own device is the [[cache]].

But who decides whether yesterday's copy is still good? Your browser can't know. The shop has to say it, with a line in the answer: “good for an hour”, “good for a year”, or “ask me before you use it”.`,
        letter(
          'The logo arrives',
          'HTTP/1.1 200 OK\nContent-Type: image/svg+xml\nCache-Control: max-age=86400\nETag: "a41f"',
          'Tomorrow evening',
          'GET /logo.svg HTTP/1.1\nHost: shop.example\nIf-None-Match: "a41f"',
        ),
      ),
      page(
        'Has it changed?',
        `Every version of a file can carry a short mark, an [[ETag]]. With it, the browser can ask a very small question.`,
        walk(
          'Day one=The logo comes with a mark, a41f. It’s good for a day.|An hour later=Still good. The browser takes its own copy and asks nobody.|Day three=Too old. The browser asks: “I have a41f. Is that still right?”|No change=“304, not modified.” No picture, only a few words. The copy is good for another day.|Changed=“200, here’s c97e.” Now the new one is loaded.',
          (i) =>
            lanes(
              'Browser|Shop',
              [
                '0>1 The logo, please|1>0 Here, a41f, good for a day',
                '0 Uses its own copy',
                '0>1 I have a41f, still right?',
                '0>1 I have a41f, still right?|1>0 304, yes',
                '0>1 I have a41f, still right?|1>0 200, here’s c97e',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'You can’t call it back',
        `Suppose you tell all browsers to keep your style file for a year. The next day, you find a mistake in it and fix it. Nothing happens. Thousands of people still see the broken one, and their browsers won't even ask you for a year.

Turning it off on your own computer with a hard reload proves nothing, either. This is why caching has such a reputation. The trouble rarely shows on *your* screen.`,
        mock(
          'page shop.example',
          'tabs *Lamps | Cart\nh Moon lamp\nalert The button sits on top of the price\nquiet Only people who were here last week see this',
        ),
      ),
      page(
        'Rename instead of recall',
        `Here's the trick that nearly every modern site uses. Never change a file. Give each version a new name, and point the page to it.`,
        flip(
          'One name forever=You change style.css, and old copies with the same name live on, out of your reach.',
          'A new name each time=The page asks for style.c97e.css. Nobody has that yet, so everybody loads it. The old one is simply never asked for again.',
          links('page, Monday|page, Tuesday', 'style.css', '0>0|1>0', 'The page|Asks for'),
          links(
            'page, Monday|page, Tuesday',
            'style.a41f.css|style.c97e.css',
            '0>0|1>1',
            'The page|Asks for',
          ),
        ),
      ),
    ],
    [
      page(
        'Two rules are enough',
        `Files with a mark in their name never change, so keep them for a year. The page itself keeps its name, so let the browser ask each time. It's small, and the answer is nearly always “nothing new”.

And one warning: a page that shows somebody's account must say \`private\` or \`no-store\`. If a shared cache along the way keeps it, the next visitor sees a stranger's orders. It happened to Steam, a huge store for games, on Christmas Day 2015.`,
        cheat(
          'Cache-Control',
          'style.c97e.css: max-age=31536000, immutable|The page: no-cache, which means “ask first”|Somebody’s account: private, no-store|News, for everybody: max-age=60',
        ),
      ),
    ],
  ),
  1315: lesson(
    [
      page(
        'You can’t move Australia',
        `Your shop has one server, in Frankfurt. From Sydney, light in glass needs well over 160 milliseconds there and back, and real cables make detours. Connecting, locking and asking takes three trips. So before the first letter arrives, more than half a second is gone. No faster server will change that.

But you can put copies of your files closer to people. Companies that do this run machines in hundreds of cities. It's called a [[CDN]], and whoever is nearest answers.`,
        atlas('Frankfurt>Sydney:225 ms'),
      ),
      page(
        'What happens at the corner?',
        `The machine nearby starts out empty. Nobody sends it anything in advance. It fills up through the people who ask.`,
        walk(
          'The first person=Asks in Sydney for the logo. The machine there doesn’t have it yet.|Fetch=It gets the logo from Frankfurt, once, and keeps it.|The second person=Asks for the same thing and gets it in a few milliseconds.|Everybody else=Frankfurt doesn’t even notice them. A shop with a million visitors gets a handful of requests.',
          (i) =>
            wire(
              'People:0:0|Sydney:1:0|Frankfurt:2:0',
              ['0>1 Logo?', '0>1 Logo?|1>2 Logo?|2>1 Here', '0>1 Logo?|1>0 Here', '0>1 Logo?|1>0 Here'][
                i
              ],
              [1, 2, 1, 1][i] === undefined ? [] : [[1], [2], [1], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'How many are served nearby?',
        `The number that matters is the [[hit ratio]]: out of 100 requests, how many could the corner answer by itself? At 90, ten still travel to Frankfurt. At 99, only one does. That sounds like a small step, and it cuts the load on your server to a tenth.

What spoils it is often silly. If a newsletter adds \`?from=mail\` to every link, the cache sees a new address, and it fetches the same page again. Tell it which parts of an address matter.`,
        waffle('From the corner:97|From Frankfurt:3'),
      ),
      page(
        'And if the page is just for you?',
        `A cart can't be copied, because everybody has a different one. Does a corner still help? See what Sydney waits for.`,
        choose(
          'the logo|the product page|your cart|your payment',
          [
            'Yes, a lot. For {}, one copy serves a whole country for a year.',
            'Yes. {} may be a minute old. That’s fine for a text, and the price can be checked at the end.',
            'A little. {} comes from Frankfurt, but connecting and locking end nearby. Two of three long trips are gone.',
            'The same goes for {}. It has to reach the shop, over a line that’s already warm.',
          ],
          (i) =>
            columns(
              [
                'All from Frankfurt:675|With a corner:18',
                'All from Frankfurt:675|With a corner:18',
                'All from Frankfurt:675|With a corner:243',
                'All from Frankfurt:675|With a corner:243',
              ][i],
              'ms',
              'Until the first letter arrives in Sydney',
            ),
        ),
      ),
    ],
    [
      page(
        'One company, many sites',
        `On June 8, 2021, large parts of the web went dark at once: newspapers, shops, even a government's site. They had nothing in common, except the company that kept their copies. One customer had changed a perfectly valid setting, and that woke up a bug that had been waiting for weeks. Suddenly, 85% of that network answered with errors.

The engineers noticed within a minute, and after 49 minutes, nearly everything was back. A corner shop makes you faster. It's also one more thing that everybody leans on.`,
        links('news|shop|music|government', 'one network', '0>0|1>0|2>0|3>0', 'Sites|Their copies'),
      ),
    ],
  ),
  1316: lesson(
    [
      page(
        'Say it once',
        `A typical page for phones weighs about 2.5 megabytes and asks for some 70 files. Much of what's in there is said again and again: the same tag, the same class name, the same comma.

So the server squeezes it. It writes something down once, and from then on it only notes: “go back 42 signs, take 18.” Your browser follows the notes and gets back the exact original, down to the last letter. Text often shrinks to a quarter or less.`,
        code(
          '<li class="tea">Assam</li>\n<li class="tea">Sencha</li>\n<li class="tea">Matcha</li>',
          [1, 2],
          'Nearly everything in lines 2 and 3 has been said before',
        ),
      ),
      page(
        'What shrinks, and what doesn’t?',
        `Squeezing finds repetition. Where there's none, there's nothing to gain. Pick a kind of file and see what's left of it.`,
        choose(
          'a web page|a JSON answer|a JPEG photo|a locked file',
          [
            'With {}, tags and names repeat all the time. A fifth is often enough.',
            'With {}, every record repeats the same field names. It shrinks even more.',
            'With {}, the camera has already squeezed out everything that repeats. Trying again only costs time.',
            'With {}, a good lock leaves no pattern at all. So always squeeze first and lock afterward.',
          ],
          (i) =>
            columns(
              [
                'Before:100|After:20',
                'Before:100|After:12',
                'Before:100|After:100',
                'Before:100|After:100',
              ][i],
              'KB',
              'A typical result',
            ),
        ),
      ),
    ],
    [
      page(
        'Pictures lose on purpose',
        `Photos work differently. Your eye doesn't notice small changes in color, so a photo may *leave things out*. That's why the quality slider exists, and it's why newer formats such as WebP and AVIF can often halve a file without anybody seeing it.

The largest waste is simpler. A camera delivers a picture 4,000 dots wide, and the phone shows it 400 wide. That's a hundred times the dots anybody can see. Offer a few sizes, and let the browser choose.`,
        lengths('As the camera made it:4200|As wide as the screen:310|The same in AVIF:140', 'KB'),
      ),
      page(
        'The bytes come twice',
        `A script costs you when it travels, and again when it arrives. The phone has to unpack it, read it and run it.`,
        dial(
          'Script',
          '100|*300|1000|3000',
          (n) =>
            `{} KB of script, squeezed, unpacks to about ${(n * 3.5) / 1000} MB of code. The phone has to read all of it before anything reacts. A photo of the same size costs it next to nothing.`,
          (n) => columns(`On the way:${n}|Unpacked:${n * 3.5}`, 'KB', 'The same script, twice'),
        ),
      ),
    ],
    [
      page(
        'The cheapest kilobyte',
        `Before you squeeze something, ask whether it needs to be there at all. Whole libraries are loaded for one small function. A chat window that one person in two hundred opens is loaded by everybody.

Bytes also cost money, and not just yours. In some countries, a gigabyte is a noticeable part of a day's wage. A light page isn't a matter of taste for these people. It decides whether they can use it.`,
        steps('Leave it out|Load it only when it’s needed|Make it fit the screen|Squeeze the rest'),
      ),
    ],
  ),
  1317: lesson(
    [
      page(
        'One question at a time',
        `For its first twenty years, a connection on the web worked like a counter with one clerk. You ask for a file, you wait, you get it. Only then can you ask for the next. With seventy files and a tenth of a second per question, that adds up to seven seconds of standing in line.

So browsers opened six counters at once. And developers glued small pictures into one large one, just to save questions. For a long time, half the craft of making fast pages consisted of such tricks.`,
        lanes('Browser|Shop', '0>1 File 1|1>0 Here|0>1 File 2|1>0 Here|0>1 File 3|1>0 Here'),
      ),
      page(
        'Cut everything into slices',
        `In 2015, HTTP/2 turned this around. One connection is enough for everything, if you cut the files into slices and number each slice.`,
        flip(
          'One after another=The style has to wait until the photo is through, although it’s tiny and everybody needs it first.',
          'In slices=All questions go out at once. Slices of all answers share the line, and the numbers say what belongs together.',
          strip('photo|photo|photo|photo|photo|style', [5], '1|1|1|1|1|2'),
          strip('photo|style|photo|photo|photo|photo', [1], '1|2|1|1|1|1'),
        ),
      ),
    ],
    [
      page(
        'What does it bring?',
        `It saves *waiting*, and only waiting. If your page consists of a hundred small files and the server is far away, you'll feel it at once. If it's a single large film, nothing changes, because then the line itself is the limit.

It's worth remembering whenever somebody promises you a faster protocol. First find out what you're waiting for: for answers to come back, or for bytes to get through.`,
        versus(
          'Waiting for trips: many small files, far away; fewer trips help',
          'Waiting for bytes: one large file, thin line; fewer bytes help',
        ),
      ),
      page(
        'Who goes first?',
        `With everything on one line, somebody has to decide what comes first. Your browser knows best what the page needs, so it sends its wishes along.`,
        parts(
          'row',
          'Style=At once, all of it. Without it, nothing can be drawn.|The big picture=Early. You can mark it with `fetchpriority="high"`.|Scripts=Soon, but not before the style.|Pictures below=Last, or not at all until somebody scrolls. That’s `loading="lazy"`.',
        ),
      ),
    ],
    [
      page(
        'Old tricks that now hurt',
        `Some advice has outlived its reason. Spreading files over four host names used to give you more counters. Today, it means four times the greeting and the locking, and one line can't sort things by importance anymore.

About a quarter of all requests still use the old way, much of it from programs and old devices. Your browser and the server agree on the newest version that both of them know, all by themselves. You only have to turn it on.`,
        table(
          'Old trick, Its reason, Today/Glue pictures together, fewer questions, one change and all is loaded again/Four host names, more counters, four times the greeting/One huge script, fewer questions, everybody loads everything',
        ),
      ),
    ],
  ),
  1318: lesson(
    [
      page(
        'The server can’t call you',
        `A friend writes you a message. The server knows it within milliseconds. Your phone doesn't, because on the web, only one side may start talking, and that's you. The server can answer. It can't ring.

The simplest way out is to keep asking. “Anything new?” “No.” “Anything new?” “No.” It's called [[polling]]. It works everywhere, it's easy to understand, and with a million phones, it means a million questions every few seconds, nearly all of them for nothing.`,
        lanes(
          'Phone|Server',
          '0>1 Anything new?|1>0 No|0>1 Anything new?|1>0 No|0>1 Anything new?|1>0 Yes, a message',
        ),
      ),
      page(
        'Three ways to keep the line open',
        `If the server can only answer, it can take its *time* with the answer. Three inventions are built on this idea.`,
        walk(
          'Long polling=The phone asks, and the server says nothing until there’s news. Then the phone asks again.|Server-sent events=The server starts an answer and never finishes it. Each piece of news is one more line.|WebSocket=Both agree to turn the connection into a line that either side may use at any time.',
          (i) =>
            lanes(
              'Phone|Server',
              [
                '0>1 Tell me when there’s news|1 Waits|1>0 A message|0>1 Tell me when…',
                '0>1 I’m listening|1>0 A message|1>0 Another one|1>0 And another',
                '0>1 Shall we just talk?|1>0 Yes|1>0 A message|0>1 Mia is typing…',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Choose the smallest one that works',
        `A WebSocket sounds like the best of all worlds, and often it's more than you need. An open line has to be held by some machine, for every single person. If that machine restarts, a hundred thousand phones call back at the same moment.

Does the page only *listen*, to scores, prices or a progress bar? Then an open answer is enough. Do both sides talk all the time, as in a game or a shared drawing? Then take the two-way line. And if a minute's delay is fine, just ask once a minute.`,
        branch(
          'Is a minute late all right?{yes~Ask now and then;no~Do both sides talk?{yes~WebSocket;no~Open answer}}',
        ),
      ),
      page(
        'Is anybody still there?',
        `An open line can die without a sound. The phone enters an elevator, and nobody tells the server. Both think everything is fine, and both hear nothing.`,
        flip(
          'Just listen=Silence could mean “no news” or “no line”. You can’t tell which, and the green dot stays green.',
          'A heartbeat=Every 20 seconds, a tiny sign of life. If two are missing, the phone hangs up and calls again, and says what it heard last.',
          strip('msg 7|?|?|?|?|?', [1, 2, 3, 4, 5], '0 s|10 s|20 s|30 s|40 s|50 s'),
          strip('msg 7|beat|none|none|call|msg 8', [4, 5], '0 s|20 s|40 s|60 s|61 s|62 s'),
        ),
      ),
    ],
    [
      page(
        'Where did we stop?',
        `The hardest part comes after the line has been down. What did you miss? If the phone only says “I'm back”, the server doesn't know, and three messages are gone for good.

So number the news. The phone remembers the last number and says: “I'm back, and I've got everything up to 41.” It gets 42, 43 and 44, and then the live ones. Server-sent events even have this built in. With a WebSocket, you write it yourself, so plan it from the first day.`,
        letter(
          'The phone calls again',
          'GET /news HTTP/1.1\nHost: chat.example\nLast-Event-ID: 41',
          'The server catches up',
          'HTTP/1.1 200 OK\nContent-Type: text/event-stream\n\nid: 42\ndata: Bus is late',
        ),
      ),
    ],
  ),
  1319: lesson(
    [
      page(
        'Into the tunnel',
        `You're on a train, halfway through ordering a book. The train enters a tunnel, and your page turns into a dinosaur or a sad cloud. Your half-filled form is gone. Two minutes later, there's light again, and you start over.

It doesn't have to be like this. The line isn't something that's there or not. It comes and goes, all day long, for everybody with a phone. If you treat “offline” as a rare accident, you've built for your desk.`,
        story(
          '8:02=You choose a book.|8:04=The tunnel. You tap “Order”.|8:06=Light again. Did it work?',
        ),
      ),
      page(
        'A helper that stays home',
        `Your browser lets a site leave a small program behind. It sits between the page and the line, and it's called a [[service worker]].`,
        walk(
          'The first visit=While you read, it puts the page, the style and the icons on a shelf in your phone.|Next time=The page comes from the shelf, at once, line or no line.|In the tunnel=The news can’t be loaded, so it shows the last ones, and says how old they are.|Afterward=It quietly gets the new ones, for this visit or the next.',
          (i) =>
            wire(
              'Page:0:0|Helper:1:0|Line:2:0|Shelf:1:1',
              [
                '1>2 Get files|1>3 Keep them',
                '0>1 Page?|3>1 Here',
                '0>1 News?|3>1 From 8:02',
                '1>2 Anything new?|1>3 Keep it',
              ][i],
              [[3], [1, 3], [1, 3], [1, 2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A tray for outgoing mail',
        `Reading offline is the easy half. What about sending? Don't show an error. Put the order into a tray, and say so honestly: “Saved. It goes out as soon as there's a line.”

Then keep trying, with longer and longer pauses. And remember the lesson about ordering twice. An order may have arrived right at the mouth of the tunnel, with only the answer missing. If each one has its own number, the shop can throw away the second copy.`,
        mock(
          'phone Orders',
          'quiet No line right now\nh The Night Train\ntip Saved, goes out later\nh A Map of Rain\nok Arrived at 8:06',
        ),
      ),
      page(
        'Two people, one note',
        `You change a shared shopping list in the tunnel. At home, somebody else changes it, too. What should happen when you come out?`,
        choose(
          'the last one wins|ask you|merge the changes',
          [
            'If {}, it’s simple, and one of you silently loses something.',
            'If the app has to {}, nothing is lost, but nobody likes these questions.',
            'If the app can {}, both additions stay. It works well for lists, and it’s hard for sentences.',
          ],
          (i) =>
            table(
              'You, At home, After the tunnel/' +
                [
                  '+ milk, + bread, bread',
                  '+ milk, + bread, milk or bread?',
                  '+ milk, + bread, milk and bread',
                ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Be honest about it',
        `Three sentences cover most of it. “This is from 8:02.” “Your order is saved and not yet sent.” “Sent.” People can live with a missing line. What they can't live with is not knowing.

By the way, the page you're reading does exactly this. Turn off your Wi-Fi and open another lesson of this course. The helper has put it on your shelf, and nothing here needs a server.`,
        labels(
          'stack',
          'Keep the shell=The app opens, always|Show the old=With its age next to it|Keep what’s typed=Never throw away somebody’s work|Send it once=With a number, and with patience',
        ),
      ),
    ],
  ),
  1320: lesson(
    [
      page(
        'One last trip',
        `Somebody in Sydney opens your lamp shop in Frankfurt. They look around, order the moon lamp, and come back the next day. You've followed every step of this by now: the name, the route, the handshake, the lock, the letter and its answer, the cookie, the files.

Most of the time goes into trips. You can't shorten the way, so three things remain: make fewer trips, send less on each one, or let somebody answer who's closer.`,
        cascade(
          'name:0:25|connect:25:450!|page:475:265|style, script:740:425|big picture:1165:600',
          'done:1765',
        ),
      ),
      page(
        'Which trips can go?',
        `Take the first visit apart, trip by trip, and ask of each one whether it has to go all the way.`,
        walk(
          'As it is=Two trips to connect and lock, one for the page, one for its files. All of them to Frankfurt.|A copy nearby=The same four, but to a machine in Sydney. That’s the largest step by far.|HTTP/3=Connecting and locking happen in one trip.|The next day=The files are still on the shelf. One trip for the page, and only to ask whether it’s new.',
          (i) =>
            strip(
              ['hi|lock|page|files', 'hi|lock|page|files', 'hi+lock|page|files', 'page?'][i],
              [],
              ['225|225|225|225', '6|6|6|6', '6|6|6', '6'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The order goes all the way',
        `One thing can't be answered nearby. When somebody buys the last lamp, exactly one place must know it, and that's the shop. So the order travels to Frankfurt and back, and no trick will change that.

You can make it bearable, though. The line is already open, so it's a single trip. Show at once that the tap was noticed. And send a number along, so that a second try does no harm.`,
        lanes('Sydney|Corner|Frankfurt', '0>1 Order 41|1>2 Order 41|2>1 Done|1>0 Thank you'),
      ),
      page(
        'Where do you start?',
        `Nobody does everything at once. Look at what the visitor waits for longest, and begin there. Think of three kinds of visitors.`,
        choose(
          'far away|on a weak line|here every day',
          [
            'For people who are {}, save trips: a copy nearby, HTTP/3, fewer steps in a row.',
            'For people {}, save bytes: pictures that fit, less script, everything squeezed.',
            'For people who are {}, keep things: files with a mark in their name, and a shelf on the phone.',
          ],
          (i) =>
            columns(
              ['Trips:925|Bytes:840', 'Trips:81|Bytes:12600', 'No shelf:1700|With a shelf:675'][i],
              'ms',
              ['Sydney, a good line', 'London, a very thin line', 'Sydney, on the second day'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What’s behind a click',
        `When you started this course, a click was a click. Now you know what's behind it: names that nobody has to remember, packets that nobody guarantees, routes that nobody planned as a whole, and locks between strangers.

None of these parts is perfect, and each was built by people who expected the others to fail. That's the real lesson of the internet. It doesn't work because everything goes right. It works because nearly everything that goes wrong was somebody's plan B.`,
        loop('Ask|Travel|Answer|Remember'),
      ),
    ],
  ),
}
