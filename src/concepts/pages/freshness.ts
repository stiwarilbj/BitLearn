import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  code,
  compare,
  dial,
  flip,
  lanes,
  lengths,
  lesson,
  lines,
  links,
  machine,
  note,
  page,
  sim,
  stack,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const freshness = [
  lesson(
    [
      page(
        'Look in the fridge first',
        `Before you drive to the store, you look in the fridge. It takes five seconds. If the milk’s there, you’ve saved half an hour. If it isn’t, you’ve lost five seconds.

It’s worth it as long as the milk’s there often enough. That’s all there is to a [[cache]]. The share of lucky looks is the [[hit rate]].`,
        machine('Request', 'THE Cache', '9 of 10 stop here'),
      ),
      page(
        'From 90 to 99',
        `Your cache has a hit rate of 90%. Is it worth working toward 99?

It’s nine percentage points, and a tenth of the work. Always look at the *misses*, since they’re what the database notices.`,
        dial(
          'Hit rate',
          '50|80|*90|95|99',
          (n) => 'With {}% hits, **' + 10 * (100 - n) + '** of 1,000 requests reach the database.',
          (n) => bars('Reach the database', [10 * (100 - n)], 'Out of 1,000', '', 500),
        ),
      ),
    ],
    [
      page(
        'What belongs in there?',
        `Not everything that’s slow is suited to a cache.

Ask yourself: is it *needed often*, does it *change rarely*, and does it matter if it’s *a little old*?`,
        tiles(
          'The home page of a newspaper=**Perfect.** Everyone wants the same thing.|My account balance=**Careful.** Only I need it, and it has to be right.|A search nobody repeats=**Pointless.** It’ll never be asked again.|The list of countries=**Perfect.** It changes once every few years.',
        ),
      ),
      page(
        'A cache isn’t a repair',
        `A query takes 8 seconds. *Let’s put a cache in front of it!* Then most people get the page quickly, and every now and then, someone waits for 8 seconds.

And if the cache is ever empty, everyone does. So ask first *why* the query takes that long. Maybe an index is missing. In an interview, that’s a good order: first repair, then cache. Otherwise, you’re only hiding the problem behind a curtain.`,
        lines('Alone:8 8 8 8 8 8|Cached:8 0.1 0.1 8 0.1 0.1', 'Requests', 'Seconds'),
      ),
    ],
    [],
    [
      'A cache isn’t free. You pay for looking in it every time, even when there’s nothing there. Where does the line start at 0% hits, and where does it end at 100%?',
      'Everyone pays the first 2 ms. How many of ten may still go to the slow place, so that it averages 6?',
    ],
    [
      'Below a certain hit rate, a cache only makes things slower.',
      'Every hit saves the slow trip, and only that one.',
    ],
  ),
  lesson(
    [
      page(
        'The assistant and the archive',
        `You need a file. Your assistant looks on the shelf next to the desk. If it isn’t there, they go down to the archive, bring it, *and put a copy on the shelf*. The next time, it’s quick.

The archive doesn’t know about the shelf. And the shelf doesn’t know about the archive. Everything goes through the assistant. That’s [[cache-aside]], and it’s what most people build.`,
        links('App', 'Cache|Database', '0>0|0>1'),
      ),
      page(
        'When there’s nothing on the shelf',
        `Follow the request for a product that no one’s asked for today.

The second one gets it in a millisecond. The first one has paid for everybody.`,
        story(
          'Look=“Product 812?” The cache doesn’t have it. **1 ms**|Fetch=The database does. **20 ms**|Store=Into the cache with it, for five minutes. **1 ms**|Answer=The visitor gets their product. **22 ms altogether.**',
        ),
      ),
    ],
    [
      page(
        'What if there’s nothing to find?',
        `Somebody asks for product 999999 over and over. It doesn’t exist.

It sounds odd to store *nothing*. But otherwise, anyone can go right past your cache.`,
        python(
          `keep_empty = False  # try True
requests = 1000  # all for a page that doesn't exist

# Without a note, each one has to find that out again.
print(1 if keep_empty else requests, "reach the database")`,
          'Remember the empty answer: set `keep_empty` to `True`.',
          'keep_empty = False ~> keep_empty = True',
          '1 reach',
        ),
      ),
      page(
        'There are other ways',
        `*Read-through*: the cache fetches what’s missing on its own. *Write-through*: every change goes through the cache, so it’s always up to date. *Write-back*: it’s only written to the cache at first, and to the database later. That’s fast, and if the cache crashes, something’s missing.

You don’t have to know the names by heart. It’s enough if you can say *who writes to whom, and when*.`,
        table(
          'Way,Who fills the cache/cache-aside,the app/read-through,the cache/write-through,every write',
        ),
      ),
    ],
    [],
    [
      'With cache-aside, the application does the legwork. The cache is only a shelf. Who’s asked first, and who’s asked only if that fails?',
      'The key isn’t there. The value is needed twice now: for the shelf and for the person waiting.',
    ],
    ['The cache never fetches anything on its own.', 'First look, then fetch, then store, then answer.'],
    'It’s the quickest place to look.|Only if it wasn’t there.|So the next one has it easier.|Now the person gets their answer.',
  ),
  lesson(
    [
      page(
        'Yesterday’s newspaper',
        `The menu’s in the window, and it’s from this morning. The soup has long been sold out. Is that bad? For a menu, no. For a departure board at the airport, yes.

[[TTL]] is the question of how old something may be. It’s not a technical question at all. It’s one for the people who use it.`,
        note('How old may it be?', 'Weather: 10 minutes|List of countries: 1 day|Account balance: 0'),
      ),
      page(
        'Long or short?',
        `A page is asked for ten times per second. How often does the database have to work?

From 1 second to 10 makes a huge difference. From 5 minutes to an hour, you hardly notice. Even a *very short* TTL takes away most of the load.`,
        dial(
          'TTL in seconds',
          '1|10|60|600',
          (n) =>
            'With a TTL of {} second' +
            (n > 1 ? 's' : '') +
            ', **1 of ' +
            (10 * n).toLocaleString('en-US') +
            '** requests goes through to the database.',
        ),
      ),
    ],
    [
      page(
        'All at the same time',
        `You start the server at midnight and fill the cache. Everything gets a TTL of one hour. What happens at 1 a.m.?

That’s why you add a bit of chance: 60 minutes, plus or minus 5. It’s called *jitter*, and it’s one line of code.`,
        python(
          `spread = 0  # seconds, try 30

ends = {}
for n in range(100):
    until = 60 + (n % spread if spread else 0)
    ends[until] = ends.get(until, 0) + 1
# If everything expires together, everyone runs at once.
print("busiest second:", max(ends.values()), "at the database")`,
          'Spread them out a little: `spread = 30`.',
          'spread = 0 ~> spread = 30',
          'busiest second: 4',
        ),
      ),
      page(
        '“Is that OK for you?”',
        `You’re asked: *how long may this data be stale?* The best answer is a question back: *what happens if someone sees the old value?*

If a like count’s behind by a minute, nobody cares. If someone sees an old price and pays the new one, there’ll be trouble. That’s why shops show cached prices, but check again at the checkout. *Show it stale, decide on fresh data*. Remember that one.`,
        versus(
          'Showing: From the cache; May be a minute old',
          'Buying: From the database; Must be right',
        ),
      ),
    ],
    [],
    [
      'The price changed one second after it was stored. How much of the 60 seconds is left?',
      'The value may be wrong for five seconds. It changed at second two. When does the copy have to be gone?',
    ],
    [
      'The worst case is a change right after storing.',
      'With the TTL, you decide how long something may be wrong.',
    ],
  ),
  lesson(
    [
      page(
        'The outdated notice',
        `On the door, there’s a sign: *open until 6*. The hours change to 8. You take the sign down *before* you change the list in the office. An eager colleague sees that the sign’s missing, looks at the list, and puts up a new one: *open until 6*.

Then you change the list. The sign will stay wrong until somebody notices. To [[invalidate]] a copy is easy. Doing it at the right moment isn’t.`,
        lanes(
          'You|Door|Colleague',
          '0>1 Takes it down|2>1 Hangs up “6”|0 Changes it to 8|1 Still says 6',
        ),
      ),
      page(
        'The other way around',
        `Now you change the list first and then take down the sign.

For a moment, the old value’s visible. But then it’s gone, and nothing brings it back. *Briefly wrong* is much better than *permanently wrong*.`,
        flip(
          'Clear, then change=Someone can fill in the **old value** in between. It stays.',
          'Change, then clear=For a moment, the old one’s there. After that, everyone gets **the new one**.',
          strip('clear|old again|change', [1]),
          strip('change|clear|new', [2]),
        ),
      ),
    ],
    [
      page(
        'Delete or overwrite?',
        `Why not simply write the new value into the cache right away?

If you delete, there’s no order to get wrong. The next one fetches whatever’s true then.`,
        python(
          `how = "overwrite"  # try "delete"
database, cache = None, None

for price in (8, 9):
    database = price
for price in (9, 8):  # they reach the cache the other way around
    cache = price if how == "overwrite" else None
print("database:", database, " cache:", cache or "empty, all good")`,
          'Delete instead of writing: `how = "delete"`.',
          'how = "overwrite" ~> how = "delete"',
          'cache: empty',
        ),
      ),
      page(
        '“There are only two hard things…”',
        `*…in computer science: cache invalidation and naming things.* The saying is by Phil Karlton, and now you know why he said it.

There’s no perfect order. Even with *change, then clear*, there’s a tiny gap. That’s why a TTL belongs with it, always. It’s your safety net: whatever goes wrong, it’s fixed after a few minutes at the latest. If you mention both, the answer’s complete.`,
        stack('Change it in the database|Clear it from the cache|TTL as a safety net', 2),
      ),
    ],
    [],
    [
      'The order in which you update the database and clear the cache matters more than you’d think. Who puts something in the cache here, and how old is it?',
      'For the race, somebody has to fetch the old value exactly between two steps. Between which ones?',
    ],
    [
      'Whoever clears too early makes room for the old value.',
      'First change it, then clear it. Otherwise, the old one comes back.',
    ],
    'It’s cleared, but too early.|It’s still the old price.|There it is again, the old price.|That’s right, but it comes too late.',
  ),
  lesson(
    [
      page(
        'The empty coffee pot',
        `In the break room, the coffee’s gone. Forty people notice at the same moment, and forty people start making a new pot. There are two machines.

It sounds silly, but servers do exactly this. A popular entry expires, and thousands of requests want to fetch it *at the same time*. That’s a [[stampede]]. The database gets its worst minute because the cache was so good before.`,
        lines('Requests to the database:2 2 2 2 60 40 8 2 2 2', 'Seconds', 'per second'),
      ),
      page(
        '“I’m on it!”',
        `One person calls: *I’m making some!* The others wait. That’s all it takes.

It’s called *request coalescing* or *single flight*. With one server, it’s ten lines of code.`,
        walk(
          'Empty=A thousand requests notice: it’s gone.|First=The first one makes a note: *I’m getting it.*|Others=999 see the note and wait.|Back=The value’s there. **All thousand** get it, and the database has worked once.',
        ),
      ),
    ],
    [
      page(
        'Serve the old one in the meantime',
        `Do the others really have to wait? The old value’s still there, after all.

In HTTP, that’s built in and called *stale-while-revalidate*. For most pages, it’s the nicest solution.`,
        compare(
          'Wait=999 people look at a loading circle for a second. **Fresh.**',
          'Old one first=999 people get the version from before, right away. One fetches the new one. **A little stale, but nobody waits.**',
        ),
      ),
      page(
        'When the whole cache is gone',
        `The cache server restarts, and *everything* is gone. Now single flight doesn’t help much, because there are a hundred thousand different entries.

This is one of the hardest situations there is. Many systems couldn’t survive a single minute without a cache. So ask yourself: *does it still work without it, even if it’s slower?* Then let people back in slowly, not all at once. That’s a good topic to bring up yourself in a design interview.`,
        bars('Normal|After the restart', [2, 100], 'Percent of requests that reach the database'),
      ),
    ],
    [],
    [
      'When a popular entry expires, everybody notices at the same moment. And everybody runs to the database. In each plan, who’s allowed to go?',
      'Each server lets only one request through. So what does the number of trips depend on?',
    ],
    [
      'It’s enough if one goes and the others wait.',
      'One per server isn’t one in total. But it’s few enough.',
    ],
    'Nobody knows about the others.|Only the first one goes.|One goes for each server.',
  ),
  lesson(
    [
      page(
        '“Has anything changed?”',
        `You’ve got last year’s phone list. You could have the office print a new one, 40 pages. Or you call: *I have version 12. Is that still the latest?* *Yes.* Done.

That’s what a browser does. The label for the version is called [[ETag]].`,
        lanes('Browser|Server', '0>1 I have “v12”|1>0 304: still valid'),
      ),
      page(
        'What does it save?',
        `A photo has 2 MB. The question and the answer have half a kilobyte altogether.

The [[round trip]] remains, though. It’s only the bytes that are saved. If you want to save the trip as well, you need a longer expiry time.`,
        lengths(
          'Ask first:0.5|Download it again:2000',
          'kilobytes',
          'A question is lighter than a photo.',
        ),
      ),
    ],
    [
      page(
        'The perfect solution for files',
        `For scripts and images, there’s something even better. You put the version in the *file name*: *app.8f3a.js*.

Nearly every modern website works like this. Look at the source code of a page some time, and you’ll see names like that everywhere.`,
        python(
          `content = "color: blue"  # try "color: red"

# The name is made from the content, so it never goes stale.
name = "app." + str(sum(ord(c) for c in content)) + ".css"
print(name, "- known, keep it" if name == "app.1057.css"
      else "- new name, so it gets loaded")`,
          'Change the file: `"color: red"`.',
          'content = "color: blue" ~> content = "color: red"',
          'new name',
        ),
      ),
      page(
        'How a page is built from this',
        `The HTML itself has a fixed name, so the browser has to ask each time. It’s tiny, though. In it are the names of the files, and those may be kept for a year.

If you publish something new, only the HTML changes, and it points to new names. Everyone gets the new version right away, and still, almost nothing has to be downloaded again. It’s elegant, and you can explain it in 30 seconds.`,
        table(
          'File,Cache-Control/index.html,no-cache: always ask/app.8f3a.js,one year/logo.41bc.png,one year',
        ),
      ),
    ],
    [],
    [
      'The browser has a copy and doesn’t know whether it’s still right. Can it ask without downloading everything again?',
      'Which label do you have to send along so that the server can say “nothing’s changed”?',
    ],
    [
      '“Is mine still right?” costs nearly nothing, compared with “send it again”.',
      'If the labels match, a short “still valid” is enough.',
    ],
  ),
  lesson(
    [
      page(
        'The full closet',
        `Your closet’s full, and you’ve bought a coat. What goes? *Whatever I bought first*, says one. *Whatever I haven’t worn for the longest time*, says another.

With the first rule, your favorite jacket goes, which you’ve worn every day for ten years. That’s the whole difference between FIFO and [[LRU]]. When something has to go, it’s called [[eviction]].`,
        table('Piece,Bought,Last worn/jacket,2016,yesterday/suit,2019,last May/shirt,2024,last week'),
      ),
      page(
        'The sequence decides',
        `There's room for three, and the requests are for 1, 2 and 3, then 1 and 2 again, then 4. At this point, *oldest first* throws out page 1, although it's needed all the time. The next two requests go wrong because of that.

[[LRU]] looks at the last use, so page 3 has to go, and nobody misses it. If you get such a sequence in an interview, draw the columns like this. It takes a minute, and you won't lose track.`,
        sim(
          'paging',
          { refs: '1 2 3 1 2 4 1 2', frames: 3, policy: 'fifo' },
          'Find a rule that needs only four trips to the database for the same requests.',
          'faults<=4 asks=8 frames=3',
        ),
      ),
    ],
    [
      page(
        'Where LRU fails',
        `Somebody exports the entire database once. A million entries are read, each one a single time.

That’s why there are cleverer rules. *LFU* counts how often something’s used. And many databases put new entries only in the middle of the list at first.`,
        python(
          `only_repeats = False  # try True
cache = ["home", "login"]  # needed all the time

for page in ["archive 1", "archive 2", "archive 3"]:
    # A search engine reads everything exactly once.
    if not only_repeats:
        cache = (cache + [page])[-2:]
print("cache:", cache)`,
          'Only let in what’s been asked for twice: set it to `True`.',
          'only_repeats = False ~> only_repeats = True',
          "cache: ['home', 'login']",
        ),
      ),
      page(
        'What does Redis do?',
        `It doesn’t keep an exact LRU list, because that would take too much memory with millions of keys. Instead, it picks *a few at random* and throws out the oldest of them.

It sounds sloppy, but it’s nearly as good as the real thing. A nice example of a general rule: *approximately right and cheap often beats exactly right and expensive*. If you’re asked to improve a design, that’s a good direction to think in.`,
        strip('3 min|40 min|2 min|9 min|1 min', [1], '|out|||'),
      ),
    ],
    [],
    [
      'FIFO throws out what came first. LRU throws out what hasn’t been used for the longest time. Write down two orders: when did each one arrive, and when was it last used?',
      'A has just been used again. Which of the two rules pays attention to that?',
    ],
    [
      'Arriving first and being used last are two different things.',
      'LRU remembers what was needed. FIFO only remembers who came first.',
    ],
    'It’s been there the longest.|A was used again, and B wasn’t.|It came last of the three.',
  ),
  lesson(
    [
      page(
        'Someone else’s bill',
        `In a restaurant, you order *the check*. The waiter brings you the one that’s on the counter. It’s from table 4. It really was *a* check, just not yours.

A shared [[cache]] does just that if it only remembers the address. For */account*, Ann’s page is stored. Then Ben comes and asks for */account*.`,
        lanes('Ann|Cache|Ben', '0>1 /account|1>0 Ann’s account|2>1 /account|1>2 Ann’s account!'),
      ),
      page(
        'It really does happen',
        `On Christmas Day in 2015, customers of the game store Steam suddenly saw other people’s accounts. The reason was a mistake in the cache settings.

It’s one of the most embarrassing bugs there is, because it can’t be undone. Whoever saw it saw it.`,
        tiles(
          'What was stored?=Pages that should only have been for **one person**.|What was the key?=Only the **address**, without who was asking.|What was visible?=Names, email addresses, parts of card numbers.',
        ),
      ),
    ],
    [
      page(
        'What belongs in the key?',
        `Everything that changes the *answer*. Ask yourself: if I change this, does something different come out?

Everything that’s in the key makes the cache safer. But it also makes hits rarer. For a page that only one person sees, a shared cache isn’t worth it anyway.`,
        flip(
          'Key: /home=German visitors get the **English** page, depending on who came first.',
          'Key: /home + language=One copy for each language. **Everyone gets the right one.**',
          links('Visitor (en)|Visitor (de)', 'Page (en)', '0>0|1>0'),
          links('Visitor (en)|Visitor (de)', 'Page (en)|Page (de)', '0>0|1>1'),
        ),
      ),
      page(
        'The rule for private pages',
        `Send *Cache-Control: private, no-store* along with everything personal. Then neither a [[CDN]] nor a company network will keep it.

And check on the server each time whether this person may see it. Those are two different protections, and you need both. It’s good to say in an interview: *I only cache what I’d also hang up on a wall.* It’s easy to remember, and it’s right.`,
        code(
          'GET /account\n\nHTTP/1.1 200 OK\nCache-Control: private, no-store',
          [3],
          'For anything personal',
        ),
      ),
    ],
    [
      page(
        'Caches in one minute',
        `A cache is a trade: speed for freshness. The rest is details.

One database and one cache: we’ve got that. What if there are many computers that can’t agree with each other?`,
        tiles(
          'Is it worth it?=Look at the **misses**.|How old may it be?=Ask **what happens** if it’s wrong.|Which order?=**Change first**, then clear. And a TTL.|Private data?=**Never** in a shared cache.',
        ),
      ),
    ],
    [
      'Two people ask for the same path, and each should get something different. What does the cache go by?',
      'One of them protects the data at the source. The other makes sure that no copy is left lying around. Which two are those?',
    ],
    [
      'A cache knows only the key. If it doesn’t say who’s asking, everyone gets the same.',
      'Check at the server, and store nothing on the way.',
    ],
  ),
]
