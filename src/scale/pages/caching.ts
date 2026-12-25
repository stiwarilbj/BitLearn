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
  lines,
  runs,
  lengths,
  formula,
  tiles,
  story,
  note,
  wire,
  labels,
  ladder,
  letter,
  strip,
  waffle,
  stack,
  table,
  race,
} from '../../read/model.ts'

export default {
  1409: lesson(
    [
      page(
        'Your phone number, please',
        `Someone asks for your phone number, and you say it without thinking. If you had to look it up in a drawer every time, you'd be a lot slower. You remember it because it's asked for often.

Programs do that as well. The first time, they fetch the answer from the database, which takes 40 milliseconds. Then they put it somewhere close, and the next person gets it in one. This place is called a [[cache]], and it works for one simple reason: people keep asking for the same things.`,
        lengths('From the cache:1|From the database:40', ' ms', 'The same answer, twice'),
      ),
      page(
        'The last few percent are the best',
        `How good a cache is depends on how often the answer is already there. That's the [[hit rate]]. Going from 90 to 99 percent sounds like polishing. Look at it from the database's side.`,
        dial(
          'Hit rate in percent',
          '0|50|90|95|99',
          (n) =>
            `At {} percent, ${100 - n} of 100 questions still reach the database. ${n === 0 ? 'No cache, no help.' : n === 50 ? 'That’s half the work, which is nice, but not a different world.' : n === 90 ? 'A tenth. You can grow ten times without touching the database.' : n === 95 ? 'Half as many as at 90%.' : 'Ten times fewer than at 90%. Those last nine percent did more than the first ninety.'}`,
          (n) => columns(`From the cache:${n}|From the database:${100 - n}`, '%'),
        ),
      ),
    ],
    [
      page(
        'A few things are asked for all the time',
        `A bookshop sells a million titles, and on any given day, most people want the same few hundred. It's the same with songs, news and products. A handful are huge, and then there's a long, flat rest that hardly anyone ever looks at.

That's good news, because the cache doesn't have to hold everything. A shelf with a tenth of all products can answer three quarters of the questions. It also means that the second tenth brings you much less than the first. At some point, more memory is just more expensive.`,
        columns(
          'Top 100:100|Next 100:22|Next 100:13|Next 100:10|Next 100:8',
          '',
          'How often they’re asked for, if people mostly want the hits',
        ),
      ),
      page(
        'What’s worth remembering?',
        `Not everything belongs in a cache. Two questions decide: is it asked for often, and does it stay the same for a while?`,
        parts(
          'grid',
          'The front page=Asked for constantly, and the same for everybody. Perfect, even for ten seconds.|A product page=Asked for often, changes twice a day. Very good.|My order history=Only I look at it, once a month. Not worth it.|Seats left=Asked for constantly, and wrong after a second. Show it from the cache, but check before selling.',
        ),
      ),
    ],
    [
      page(
        'A cache is a promise',
        `It looks like a free lunch, and there's a catch. From now on, the truth is in two places. If the price changes in the database, the copy doesn't know about it. For the rest of this unit, you'll deal with the consequences.

And don't use a cache to hide a slow query that you could simply fix. If something takes four seconds because an index is missing, the cache makes it fast for 99 people. The hundredth still waits four seconds, and it'll be the one who writes to you.`,
        compare(
          'Good reasons=It’s asked for all the time, and it’s fine to be a moment behind',
          'Bad reasons=The query is slow, and nobody has looked at why',
        ),
      ),
    ],
  ),
  1410: lesson(
    [
      page(
        'The shelf is full',
        `Memory is expensive, so a cache is small. After a while, every place is taken, and the next answer comes in. Something has to go. But what?

The best choice is easy to describe: throw out whatever won't be needed for the longest time. László Bélády wrote that down in 1966, and it's a rule that nobody can follow, because you'd have to know the future. All real rules are guesses, and they guess from the past.`,
        strip(
          'Hits|News|Weather|Old recipe|?',
          [3],
          'asked for now|a minute ago|an hour ago|last week|the new one',
        ),
      ),
      page(
        'Three ways to guess',
        `The three classic rules each believe something different about people, and so each of them would throw out something else here.`,
        choose(
          'First in, first out|Least recently used|Least often used',
          [
            '{}: whoever has been here longest must leave. Simple, but it also throws out the favorite that’s asked for every second.',
            '{}: whoever hasn’t been asked for the longest time must leave. “What I just needed, I’ll need again.” That’s right surprisingly often.',
            '{}: whoever is asked for least must leave. Good for true favorites. But last year’s hit keeps its place, because it once was so popular.',
          ],
          (i) =>
            columns(
              ['Hits:60|News:45|Recipe:10', 'Hits:1|News:5|Recipe:200', 'Hits:900|News:120|Recipe:2'][i],
              '',
              [
                'Minutes on the shelf: the hits must go',
                'Minutes since the last question: the recipe must go',
                'Times asked for: the recipe must go',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Then a robot came by',
        `Most caches use the second rule, which is known as [[LRU]]. It works well with people. Then, at three in the morning, a search engine's robot looks at every single page of your site, exactly once.

For LRU, each of these pages is the most recent thing in the world. So it throws out the favorites, one after the other, and fills the shelf with pages that nobody will ask for again. When the people wake up, nothing they want is there. The same happens with reports that read the whole table.`,
        runs('Before:Hits News Tea Map|Robot:p1 p2 p3 p4|After:p1 p2 p3 p4', [], true),
      ),
      page(
        'Earn your place',
        `Good caches make it harder for strangers. The trick is a trial period, just like in a new job. Follow one page through it.`,
        walk(
          'Newcomer=A page is asked for the first time. It gets a place, but only in the small part for newcomers.|Nobody asks again=It’s the first to leave when space is needed. That’s where the robot’s pages end up.|Somebody asks again=Now it’s a regular, and moves to the large part of the shelf.|A robot comes=It pushes out other newcomers. The regulars don’t even notice.',
          (i) =>
            runs(
              [
                'New ones:p1 - -|Regulars:Hits News Tea',
                'New ones:p3 p2 p1|Regulars:Hits News Tea',
                'New ones:p3 p2 -|Regulars:p1 Hits News',
                'New ones:r9 r8 r7|Regulars:p1 Hits News',
              ][i],
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'Do you have to choose?',
        `Rarely. The cache you're using probably has a sensible rule, and the difference between a good one and the best one is a few percent. A different question matters more: what are you putting in there? A single report of 40 megabytes takes the place of ten thousand small answers.

So look at two numbers before anything else. How often is something found, and how many things are thrown out per minute? If a lot is thrown out and little is found, your shelf is too small, or it's full of things that don't belong there.`,
        cheat(
          'When the shelf is full',
          'Usual rule: Out goes what wasn’t used the longest|Robots and reports: Newcomers have to prove themselves first|Large things: One can push out thousands of small ones|Watch: How much is found, and how much is thrown out',
        ),
      ),
    ],
  ),
  1411: lesson(
    [
      page(
        'Two hard things',
        `There's a famous line by Phil Karlton, a programmer at Netscape: "There are only two hard things in Computer Science: cache invalidation and naming things."

What's hard about it? You've copied a price. The real one changes, and your copy doesn't. From this moment on, you're telling people something wrong, quickly and reliably. The question isn't whether that happens. It's how long it lasts, and if anybody minds.`,
        ladder(
          'Boss|Database|Cache',
          '0>1:0:8:Now $8|1>2x:20:44:Nobody says so',
          '2:14:has $9|2:58:still $9',
        ),
      ),
      page(
        'Best before',
        `The easiest way is a date on the lid. Each copy gets a time limit, the [[TTL]], short for time to live. When it's over, the next visitor gets a fresh one.`,
        dial(
          'Minutes until it expires',
          '1|5|15|60',
          (n) =>
            `A copy lives for {} ${n === 1 ? 'minute' : 'minutes'}. In the worst case, a wrong price stays that long. The database is asked ${60 / n} ${60 / n === 1 ? 'time' : 'times'} per hour, whether 10 people look or 10 million.`,
          (n) =>
            columns(`Wrong for at most:${n}|Questions per hour:${60 / n}`, '', 'minutes, and questions'),
        ),
      ),
    ],
    [
      page(
        'Or somebody calls',
        `A date on the lid is a guess. It's better if the one who changes the price also clears the copy. Then the next visitor gets the new one at once, and as long as nothing changes, nobody asks the database at all.

It has one weak point: the call can get lost. The program crashes after changing the price and before making the call, or somebody corrects a price directly in the database and doesn't even know that there's a cache. So do both. Call, *and* put a date on the lid. The call makes it fast, and the date makes sure that every mistake ends someday.`,
        labels(
          'row',
          'The call=“The price of the lamp has changed.” Works within milliseconds, if it arrives.|The date=“Throw this away after an hour.” Slow, but it never forgets.',
        ),
      ),
      page(
        'How old may it be?',
        `Don't answer that with technology. Ask what happens to a person who sees an old value, and how much harm it does.`,
        choose(
          'Likes on a photo|A price|A blocked card',
          [
            '{}: 1,041 instead of 1,043. Nobody will ever know. Keep it for a minute, or for ten.',
            '{}: somebody sees $9 and pays $8, or the other way around. Keep it for a minute, and check again at checkout.',
            '{}: a thief goes on shopping. Not a single second. Ask the source every time.',
          ],
          (i) => columns(['Seconds:600', 'Seconds:60', 'Seconds:0'][i] + '|Harm:' + [1, 60, 600][i]),
        ),
      ),
    ],
    [
      page(
        'Or never change it',
        `The most elegant way out is to avoid the question. If a file called \`logo.png\` changes, you have to hunt down all copies. If each version has its own name, such as \`logo.7f3a.png\`, there's nothing to hunt. The new page points to the new name, and the old one simply isn't asked for anymore.

Things that never change can be kept forever. That's how your browser treats the code and pictures of most big sites. Only the small page that lists the names has to be fresh.`,
        compare(
          'One name=`logo.png` is somewhere in a million browsers, and you can’t reach any of them',
          'A new name each time=`logo.7f3a.png` is right forever. The next one is `logo.b21c.png`',
        ),
      ),
    ],
  ),
  1412: lesson(
    [
      page(
        'One second past midnight',
        `The front page of a newspaper is calculated once and kept for 60 seconds. Calculating it takes two seconds. A thousand people look at it every second, and all goes well.

Then the 60 seconds are over. The next visitor finds nothing and starts calculating. So does the one after that, because nothing's there yet. Within two seconds, two thousand people have asked the database for the same page. It gets slower with every one of them, so even more arrive before the first answer is done. This is a [[cache stampede]].`,
        lines('Questions to the database:0 0 0 0 9 10 7 0 0 0', 'time', 'at once'),
      ),
      page(
        'How a small mistake became a big one',
        `On September 23, 2010, Facebook was down for about two and a half hours. In its own report, it described a stampede with an extra twist.`,
        walk(
          'A bad value=Somebody changes a setting that thousands of servers keep in their cache. The new one looks invalid.|Everybody asks=Each server throws out its copy and asks the database for a better one.|The database chokes=Hundreds of thousands of questions a second arrive. It answers with errors.|It feeds itself=An error looks like an invalid value as well. So each server throws out its copy again, and asks again.|The way out=They had to turn off the traffic, let the database recover, and let people back in slowly.',
          (i) => columns(`Questions:${[1, 40, 100, 100, 5][i]}|Answers:${[1, 20, 3, 1, 5][i]}`),
        ),
      ),
    ],
    [
      page(
        'Only one goes',
        `The first remedy is what a well-behaved office does. One person goes to the coffee machine for everybody. In a program: whoever finds an empty place leaves a note, "I'm on it", and fetches the answer. All others see the note and wait.

Two thousand questions turn into one. The others still wait two seconds, but they'd have waited longer in the stampede. The pattern goes by names like request coalescing or single flight.`,
        wire(
          'All visitors:0:0|Cache, with a note:1:0|Database:2:0',
          '0>1 Where’s the page?|1>2 One question|2>1 One answer|1>0 For everyone',
          [1],
        ),
      ),
      page(
        'Nobody has to wait',
        `Can you spare them those two seconds as well? You can, with either of two more ideas. They also go well together.`,
        flip(
          'Show the old one=The page is 61 seconds old. Show it anyway, and fetch a new one in the background. The next visitor gets it.',
          'Go a bit early=Shortly before the end, a few visitors are picked at random to fetch a new one. When the time’s up, it’s already there.',
          ladder(
            'Visitor|Cache|Database',
            '0>1:0:6:Page?|1>0:8:14:The old one|1>2:16:24:A new one, please|2>1:52:60:Here',
            '',
          ),
          ladder(
            'Visitor|Cache|Database',
            '1>2:4:12:A new one, early|2>1:38:46:Here|0>1:52:58:Page?|1>0:60:66:The new one',
            '1:49:time’s up',
          ),
        ),
      ),
    ],
    [
      page(
        'And don’t let everything expire at once',
        `Here's a stampede that people build themselves. After a restart, the program loads 50,000 products into the cache, each with a limit of one hour. It works great, for one hour. Then 50,000 copies expire in the same second.

The cure costs one line: add a bit of chance. Not 60 minutes for all, but something between 50 and 70. Now they expire one by one, and nobody notices. You'll meet this little trick again in this course, because machines that do things at the same moment cause trouble wherever they are.`,
        cheat(
          'Against a stampede',
          'One goes for all: The others wait for that answer|Old is better than nothing: Show it, and fetch a new one behind the scenes|A bit early: Before the time is up|A bit of chance: Never let everything expire together|An error isn’t an answer: Don’t throw out the old copy because of it',
        ),
      ),
    ],
  ),
  1413: lesson(
    [
      page(
        'Two steps, one at a time',
        `The boss lowers a price from $9 to $8. The program has two places to change: the database and the cache. It can't do both in the same instant, so one of them comes first.

That sounds like a detail, and most of the time, it is. But meanwhile, other programs are running. They read and write in between, in any order they like. Now and then, the steps fall into place in just the wrong way, and an old price moves in and stays.`,
        ladder(
          'Boss|Database|Cache',
          '0>1:0:12:$8|0>2:26:38:Clear it',
          '1:6:$9|1:16:$8|2:20:$9|2:44:empty',
        ),
      ),
      page(
        'Clear first, then write?',
        `It sounds careful to clear the cache before changing anything. Follow what an innocent reader can do in the gap between the two steps.`,
        walk(
          'The boss clears=The cache is empty now. The database still says $9.|A reader comes=Nothing in the cache. So it asks the database, and gets $9.|The reader helps=It puts the $9 into the cache, for the next one. That’s its job.|The boss writes=Now the database says $8. And the cache says $9, until it expires.',
          (i) =>
            table(
              [
                'Database,Cache/$9,empty',
                'Database,Cache/$9,empty',
                'Database,Cache/$9,$9',
                'Database,Cache/$8,$9',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Write first, then clear',
        `The other way around is much better. Now a reader in the gap finds the old price in the cache, shows it, and that's all. A moment later, the cache is cleared, and the next one gets the new price.

It isn't perfect. A reader could fetch the old price, then fall asleep, wake up *after* the boss has cleared the cache, and put it in. That needs quite a coincidence. With a million changes a day, though, a coincidence is just something that happens every afternoon.`,
        waffle('End well:9|End badly:1'),
      ),
      page(
        'Why not write the new price into the cache?',
        `Instead of clearing, you could store the $8 right away. It looks faster. What if two people change the same thing?`,
        flip(
          'Write it into the cache=Ana sets $8, then Ben sets $7. In the database, Ben is last. But Ana’s message to the cache takes a detour and arrives last. Now it says $8.',
          'Clear it=Both only say “throw it out”. It doesn’t matter who’s last. The next reader fetches whatever the database says.',
          table('Database,Cache/$7,$8'),
          table('Database,Cache/$7,empty'),
        ),
      ),
    ],
    [
      page(
        'A ticket for the way back',
        `Facebook described a neat way to close the last gap. If a reader finds nothing, the cache hands out a ticket, called a [[lease]]: "Fetch it, and show me this when you're back." If somebody clears the price in the meantime, all open tickets lose their value. The sleepy reader wakes up, wants to store the old price, and is turned away.

The same ticket also helps against the stampede from the last lesson. There's only one per price. Whoever comes second is told to wait a moment.`,
        cheat(
          'Changing something that’s cached',
          'Order: First the database, then clear the cache|Clear, don’t write: Then it doesn’t matter who’s last|Last gap: A ticket, or a version number|Always: A time limit, for everything you haven’t thought of',
        ),
      ),
    ],
  ),
  1414: lesson(
    [
      page(
        'Five places between you and the truth',
        `You open a product page. Your browser may still have it from this morning. If not, there's a server near your city that keeps copies. Behind it, the shop's own program remembers things in its memory, and next to it stands a shared cache for all servers. Only then comes the database. And even that has a cache of its own.

Each layer takes work off the ones behind it. By the time a crowd has gone through all of them, just a trickle is left.`,
        stack('Your browser|A server near your city|The shop’s memory|A shared cache|The database', 0),
      ),
      page(
        'Who sees how much?',
        `Of 2,000 requests per second, each layer answers a part and lets the rest through. Go down, one layer at a time.`,
        walk(
          'Browser=A third of all requests never leave the visitor’s computer.|Near your city=A server at the edge knows the popular pages. It answers four out of five.|The shop’s memory=Settings, menus and the top ten are in the memory of each server.|Shared cache=Nine out of ten remaining questions end here.|Database=Of 2,000, about ten are left. It’s having a quiet day.',
          (i) =>
            columns(
              [
                'Arrive:2000|Go on:1300',
                'Arrive:1300|Go on:260',
                'Arrive:260|Go on:104',
                'Arrive:104|Go on:10',
                'Arrive:10|Go on:0',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Old plus old plus old',
        `Each layer has its own time limit, and they add up. Suppose all are set to one minute. The shared cache fetches a price just before it changes, and keeps it for a minute. In the last second, the shop's memory copies it and keeps it for another. Then the edge server, then the browser. In the worst case, somebody sees a price that's four minutes old, although "it's only cached for a minute".

That's why a colleague tells you it's fixed, and you still see the old page. Nobody's lying. You're just looking at different layers.`,
        formula('60 s:shared cache|+|60 s:memory|+|60 s:edge|+|60 s:browser|=|240 s:in the worst case'),
      ),
      page(
        'Tell each layer what it may do',
        `A web page can say how long it may be kept, and by whom. It's one line in the answer. Tap a piece to see what it means.`,
        parts(
          'row',
          'public=Everybody may keep this, also servers on the way.|max-age 30=Browsers may keep it for 30 seconds. Short, because you can’t reach them.|s-maxage 600=Servers on the way may keep it for 10 minutes. You can clear those.|no-store=Nobody may keep it. For bank statements and medical results.',
        ),
      ),
    ],
    [
      page(
        'What must never be shared',
        `The worst accident with layers has nothing to do with old prices. Page "My account" is stored at the edge, by mistake, under the address \`/account\`. Ana opens it first. For the next ten minutes, everybody who opens *their* account sees Ana's name, address and orders.

It has happened to well-known companies, usually on a hectic day, when somebody quickly turned on more caching. So decide the other way around: nothing is shared unless you've said so. And test it with two accounts, not with one.`,
        letter('For everybody', 'HTTP/1.1 200 OK\nCache-Control: public, s-maxage=600\n\nThe lamp, $8'),
      ),
    ],
  ),
  1415: lesson(
    [
      page(
        'Fifty servers and a star',
        `Your cache is spread over many servers. Each piece of data lives on one of them, and a calculation says which. That works beautifully as long as interest is spread out, too.

Then a singer with 100 million fans posts a photo. It's a single entry, so it lives on a single server, and all the fans go there. You have fifty servers, and forty-nine are bored. Engineers at Instagram had their own name for this: the Justin Bieber problem. Everyone else says [[hot key]].`,
        columns(
          'Server 1:96|Server 2:4|Server 3:5|Server 4:3|Server 5:4',
          '',
          'How busy they are, in percent',
        ),
      ),
      page(
        'More servers don’t help',
        `It's the first thing everyone tries when a server is overloaded. See what it does for the one that suffers.`,
        dial(
          'Cache servers',
          '5|10|20|50',
          (n) =>
            `With {} servers, the ordinary traffic is spread more thinly: ${Math.round(4000 / n)} requests a second for each. The star’s 6,000 still go to one. It has to deal with ${(6000 + Math.round(4000 / n)).toLocaleString('en-US')}.`,
          (n) =>
            columns(
              `The star’s server:${6000 + Math.round(4000 / n)}|All the others:${Math.round(4000 / n)}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Print more copies',
        `A bestseller doesn't have a single copy in a single library either. So store the star's entry several times, under slightly different names: \`star#1\`, \`star#2\`, up to \`star#5\`. Each reader picks a number by chance. The fans are now spread over five servers.

There's a price. If the star edits the photo, all five copies have to change, and for a moment they don't agree. That's fine for a photo with many viewers and few changes. For ordinary entries it would be a waste, so do it only for the few that need it.`,
        wire('Fans:1:0|star#1:0:1|star#2:1:1|star#3:2:1', '0>1 A third|0>2 A third|0>3 A third'),
      ),
      page(
        'Or stop them earlier',
        `There's an even simpler way for the very big ones. Let each web server remember the star itself, for just two seconds.`,
        flip(
          'Without=30 web servers pass on every single question. 6,000 a second go to the same place.',
          'With two seconds of memory=Each web server asks once every two seconds. That’s 15 questions a second, for any number of fans.',
          columns('Questions:6000'),
          columns('Questions before:6000|Questions now:15'),
        ),
      ),
    ],
    [
      page(
        'Find the star before the fans do',
        `You can't know tomorrow's stars. You can notice them quickly. Take a small sample, such as one in a thousand requests, and count which names come up most. If one of them is suddenly everywhere, treat it as a star: copies, or two seconds of memory. When the fuss is over, it goes back to normal.

The same thing happens to databases, queues and disks. Wherever you divide work by a name, one name can be bigger than everyone else together. An online shop's largest customer, for example, or everyone who left the field "country" empty.`,
        tiles(
          'A photo=One post, 100 million fans.|A customer=One company with half of all the orders.|An empty field=All entries without a country land in the same place.|Right now=Everything that’s sorted by time goes to the newest place.',
        ),
      ),
    ],
  ),
  1416: lesson(
    [
      page(
        'Everything is running, nothing works',
        `It's Tuesday, 2 pm. The team restarts Curtain's cache for an update. It takes eight seconds. After that, all lights are green, and the site is down.

The cache is running fine. It's just empty. Normally, it answers 96 of 100 questions, and the database is built for the remaining four. Now all hundred arrive there at once. You didn't lose a cache for eight seconds. You lost the thing that was carrying 96% of your site.`,
        columns('On a normal day:4|After the restart:100', '%', 'Questions that reach the database'),
      ),
      page(
        'The trap',
        `You'd expect the cache to fill up again on its own within a few minutes. Follow what really happens, second by second.`,
        walk(
          'Everybody asks=5,000 questions a second go to the database. It can do 500.|It gets slow=Answers take ten seconds. Programs give up after five.|Nothing is saved=The answer arrives, but nobody’s waiting for it anymore. So nobody puts it into the cache.|People reload=Now it’s 8,000 a second. The cache is still nearly empty.',
          (i) =>
            columns(
              `Asked:${[5000, 5000, 5000, 8000][i]}|Saved:${[500, 250, 60, 40][i]}`,
              '',
              'per second',
            ),
        ),
      ),
    ],
    [
      page(
        'Let them in one by one',
        `There's a way out, and it feels wrong: send most visitors away for a few minutes. Let in 20 percent. The database can cope with that, so its answers arrive in time and end up in the cache. Now more answers are there, so you can let in 30 percent, then 40.

After ten minutes, everybody's back. If you'd let in everyone from the start, you'd still be down. A system that needs help to get back on its feet, although the cause is long gone, is in a [[metastable failure]]. The help is nearly always the same: take off load.`,
        lines('Let in:2 3 4 5 6 7 8 9 10|Known:1 3 5 7 8 8.6 9 9.4 9.6', 'minutes', ''),
      ),
      page(
        'Don’t start with nothing',
        `It's even nicer if the cache isn't empty when the doors open. There are three common ways to get there, and they cost different amounts.`,
        choose(
          'Load the favorites|Take turns|Keep a spare',
          [
            '{}: before anybody gets in, a small program asks for the 500 most popular pages. A minute of patience, and more than half of the questions are covered.',
            '{}: you have ten cache servers, so restart one at a time. At any moment, only a tenth is missing.',
            '{}: a second cache is kept up to date in the background. If one goes, the other one takes over, already warm.',
          ],
          (i) => columns(`Known at the start:${[62, 86, 96][i]}|Needed to survive:80`, '%'),
        ),
      ),
    ],
    [
      page(
        'Ask yourself this today',
        `Try one question on your own system: *what happens if the cache is gone?* If the answer is "it gets a bit slower", all is well. If the answer is "everything collapses", then it isn't a cache anymore. It's a part you can't live without, and you have to treat it like that: with spares, with alarms, and with a rehearsal.

Try it on a quiet morning, with 5% of the visitors. It's much better to learn the answer there than on a Tuesday at two.`,
        cheat(
          'After a restart',
          'First: Load the favorites|Then: Let in only as many as the database can take|Watch: If more and more is found, let in more|One by one: Never restart all caches together|Ask today: What if it’s gone?',
        ),
      ),
    ],
  ),
}
