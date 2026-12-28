import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  ladder,
  lengths,
  lesson,
  logs,
  page,
  parts,
  race,
  shifts,
  steps,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  2086: lesson(
    [
      page(
        'Four people, one table',
        `Night Watch stores the flashes in the order in which they come in. That’s perfect for writing. Then four people show up. Elin wants all the flashes of Mira. Kai wants a number for each night. A magazine asks for the hundred brightest of the year. And Pilar wants to know what happened last night at 22:14.

Only Pilar is lucky. For the others, you have to read through ten years, every time.`,
        table(
          'Question|Has to read|Takes\nLast night, 22:14|one page|6 ms\nAll flashes of Mira|everything|40 s!!\nHow many per night?|everything|95 s!!\nThe 100 brightest|everything|95 s!!',
        ),
      ),
      page(
        'Store it once more',
        `Paper has only one order, but a computer may keep as many as you like. So store the flashes a second time, sorted by star. And a small table with one row per night. And a list with the hundred brightest.

These are called [[read models|read model]]: tables that look exactly like the answer to one question. When somebody asks, there’s nothing left to compute. You just hand it over.`,
        choose(
          'All flashes of Mira|How many per night?|The 100 brightest',
          [
            'For {}, a copy **sorted by star**. Mira’s lie next to each other.',
            'For {}, **one row per night**, with a number that goes up.',
            'For {}, a list of 100. A new one pushes the **weakest** one out.',
          ],
          (i) =>
            logs(
              [
                'By star:algol#b algol#b mira#a mira#a mira#a vega#c',
                'Nights:Dec_26=941 Dec_27=870 Dec_28=512#a',
                'Top 100:9.9 9.8 9.8 9.7 9.7#a',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Who keeps the copies up to date?',
        `If the camera has to write into four tables, it can be interrupted after the second one. Then they contradict each other, and nobody notices.

You already have the solution. The camera writes into the log, once. And everyone who builds a view reads this log, at their own pace. If one of them breaks down, it goes on from its bookmark later. The log is the truth, and the views are only opinions about it.`,
        topo(
          'telescope Camera:0:1|log Log:1.2:1*|database By star:2.6:0|database Per night:2.6:1|database Top 100:2.6:2',
          'Camera>Log|Log>By star|Log>Per night|Log>Top 100',
        ),
      ),
      page(
        'And if the old database can’t write a log?',
        `Often, there’s already a database, and it’s been running for years. It keeps a log of its own, for its own copies. A small program can read along there and pass on every change: “row 88 is new, row 12 is gone.”

This is called [[change data capture]]. The old system doesn’t have to be touched, and it doesn’t even know that somebody’s listening.`,
        walk(
          ':database: Change=Someone changes row 88 in the old database.|:list: Its log=The database notes that for its own copies, as it always has.|:eye: Read along=A small program reads the note and puts it into your log.|:copy: Everyone=The search, the cache and the statistics hear about it within a second.',
        ),
      ),
    ],
    [
      page(
        'The price of a view',
        `Each view makes one question quick and every write a little more expensive. It needs space, and it lags behind by a second or so. And somebody has to know that it exists.

So don’t begin with ten of them. Begin with the questions that people really ask, and look at which ones are slow. A view that nobody reads is just a disk that gets warm.`,
        compare(
          ':check: Worth it=Asked a thousand times a day, computed from millions of rows.',
          ':x: Not worth it=Asked once a month by Kai. Kai can wait for 40 seconds.',
        ),
      ),
    ],
  ),
  2087: lesson(
    [
      page(
        'Forty servers, one question',
        `The catalog is spread over forty servers, by star. Whoever asks for “Mira” goes straight to the right one. Now Elin asks: “Which entries belong to my team?” The team isn’t in the key. Its entries are everywhere.

An index would help, a list of entries for each team. But where do you put this list, if the entries are on forty servers?`,
        topo(
          'user Elin:0:0.8|server A to F:2:0|server G to M:2:0.8|server N to Z:2:1.6',
          'Elin>A to F:team?|Elin>G to M:team?|Elin>N to Z:team?',
        ),
      ),
      page(
        'Next to the rows',
        `First way: each server keeps an index of *its own* rows. When a new entry arrives, everything happens in one place, in one step. That’s quick, and it’s always right.

But each question has to go to all forty. Nobody knows who has something for Elin’s team, so you ask everyone. Thirty-seven of them say “nothing here”. This is called a [[local index]].`,
        flip(
          'Write=One server. Row and index entry together.',
          'Ask=All forty, and you wait for the slowest one.',
          columns('Servers with work:1', ''),
          columns('Servers with work:40', ''),
        ),
      ),
    ],
    [
      page(
        'A table of its own',
        `Second way: the index is itself a table, sorted by team and spread over the servers like any other. Elin’s team has one place in it. One question, one server, all the answers. That’s a [[global index]].

Now the writing gets harder. The row belongs on server 12, its index entry on server 3. Either you change both in one transaction, or the index lags behind, and Elin doesn’t see a new entry until a second later.`,
        flip(
          'Ask=One server for the list, and one for each row you’d like to see.',
          'Write=Two servers, and one of them could be missing right now.',
          topo(
            'user Elin:0:0.5|index Index, team E:1.6:0.5*|server Server 12:3.2:0.5',
            'Elin>Index, team E|Index, team E>Server 12',
          ),
          topo(
            'user Kai:0:0.5|server Server 12:1.8:0|index Index, team E:1.8:1',
            'Kai>Server 12:row|Kai>Index, team E:entry',
          ),
        ),
      ),
      page(
        'Do the sums for your own case',
        `Which one’s better? That depends on just two numbers: how many servers there are, and how often somebody asks compared with how often somebody writes.

If there are five servers, asking all of them is no trouble. With forty, it’s a different story. Move both numbers and see where it tips over.`,
        js(
          `const servers = 40                 // try 4
const questions = 30               // of 100 requests
const writes = 100 - questions

const nextToRows = questions * servers + writes * 1
const ownTable = questions * 2 + writes * 2.6

console.log("index next to the rows:", nextToRows)
console.log("index as its own table:", ownTable)
console.log(nextToRows < ownTable
  ? "keep it next to the rows"
  : "give it a table of its own")`,
          'A small system has only four servers. Set `servers` to `4`.',
          'const servers = 40                 // try 4 ~> const servers = 4 ',
          'keep it next to the rows',
        ),
      ),
    ],
    [
      page(
        'What the systems you know do',
        `Search engines such as Elasticsearch keep the index next to the rows, and they ask everybody. They have to: a search for words can’t be narrowed down to a single server anyway. DynamoDB offers both, and its global index lags behind a little.

So when you choose a database, look for this word in the manual: *global* or *local*. It decides what will be slow in two years.`,
        table(
          '|Next to the rows|Table of its own\nWriting|one server|two servers!!\nAsking|everyone!!|one server\nAlways up to date|yes|only with a transaction\nGood for|search, few servers|many questions by one key',
        ),
      ),
    ],
  ),
  2088: lesson(
    [
      page(
        'The hundred best of all',
        `“Show me the hundred brightest flashes of this year.” They’re spread over forty machines. No machine knows whether its brightest one is among them.

So each one sends its *own* hundred best. That’s four thousand, and from those, you pick the hundred brightest. Nobody can be missing: whoever is among the best of all is certainly among the best of their own machine. This is called [[scatter-gather]].`,
        logs(
          'Machine 1:9.9#a 9.1 8.0|Machine 2:9.7#a 9.6#a 7.2|Machine 3:8.8 8.1 7.9|Best three:9.9#a 9.7#a 9.6#a',
          'Three from each are enough to find the best three of all',
        ),
      ),
      page(
        'You always wait for the slowest',
        `Each machine usually answers within 30 ms. Twice in a hundred times, it’s busy with something else, and it takes half a second. That sounds excellent.

But you’re asking forty of them, and you need *all* the answers. The chance that none of them is having a bad moment is 0.98 to the power of 40, and that’s 45 percent. So more than half of your visitors wait for half a second, although every machine is almost always quick.`,
        dial(
          'Machines',
          '1|10|*40|100',
          (n) =>
            `If you ask {} ${n === 1 ? 'machine' : 'machines'}, **${Math.round((1 - 0.98 ** n) * 100)} of 100** visitors have to wait for a slow one.`,
          (n) => columns(`Visitors who wait:${Math.round((1 - 0.98 ** n) * 100)}`, '%'),
        ),
      ),
    ],
    [
      page(
        'Ask somebody else, too',
        `Each piece of data exists three times. So if a machine hasn’t answered after 45 ms, send the same question to one of its copies, and take whichever answer comes first. You’ve done this before, with the store in unit 3: a [[hedged request]].

It sounds like twice the work, but it isn’t: only the few slow ones are asked again. In a test at Google with 100 servers, the slowest one of a thousand questions went from 1,800 ms to 74 ms, with only 2 percent more requests.`,
        ladder(
          'You|Machine 7|Its copy',
          '0>1:0:20:top 100?|0>2:45:60:top 100?|2>0:75:90:here!|1>0:130:150:here, too',
          '0:45:silence',
        ),
      ),
      page(
        'Or go without the last one',
        `Second possibility: after 100 ms, you’re done. If thirty-eight of forty have answered by then, you show what you have. For a search or a list of the brightest, hardly anyone will notice. For an account balance, it’s out of the question.

But tell the truth. Put a small sentence below the list: “38 of 40 parts”. And count how often it happens, or nobody will notice when it’s suddenly twenty.`,
        shifts(
          '38 machines:0-38 answer|Machine 12:0-61 answers late|Machine 31:0-100! no answer|You:0-100 wait;100-112* show the list',
          'ms',
          '100 enough',
          'The answer is there at a fixed time, whatever happens',
        ),
      ),
    ],
    [
      page(
        'Fewer is better still',
        `The best remedy is not to ask forty machines in the first place. If each month has its own machines, a question about December only needs three of them. If a machine knows that its brightest flash has 7.1, and you already have a hundred above 8, you can skip it.

In an interview, draw the arrows from one question to all machines. Then say: “This is my slowest place.” That’s a good sentence.`,
        tiles(
          ':calendar: Cut by time=December asks only December’s machines.|:filter: Skip=“My best is 7.1.” Then we don’t need you.|:copy: Hedge=After 45 ms, ask a copy as well.|:clock: Stop=After 100 ms, show what’s there, and say so.',
        ),
      ),
    ],
  ),
  2089: lesson(
    [
      page(
        'Two lines of code, one trap',
        `The simplest cache in the world: look into it. If it’s empty, read from the database and put the value in. And whoever changes something throws the old value out of the cache. That’s in every textbook, and nearly every website does it this way.

It’s right almost always. And then, once in a while, there’s a value in the cache that’s wrong, for hours, and nobody can explain why.`,
        code(
          `read:   value = cache.get(star)
        if nothing: value = database.get(star)
                    cache.set(star, value)

write:  database.set(star, new)
        cache.delete(star)`,
          [2, 5],
          'What can go wrong between the two marked lines?',
        ),
      ),
      page(
        'The order in which it goes wrong',
        `Kai finds an empty cache and reads 6.2 from the database. Then the computer stutters for a moment. Meanwhile, Elin changes the value to 9.1 and throws the old one out of the cache, as is proper. There was nothing in it, but never mind.

Then Kai’s computer wakes up and puts its 6.2 into the cache. Elin’s already gone. Nobody will throw this copy out anymore.`,
        ladder(
          'Kai|Cache|Database|Elin',
          '2>0:0:18:6.2|3>2:26:38:9.1|3>1:46:58:throw it out!|0>1:66:80:keep 6.2 for me',
          '0:40:stutters|1:92:6.2, forever',
        ),
      ),
    ],
    [
      page(
        'An expiry date is a safety net',
        `First, each value in the cache should have an expiry date, even if you think you throw everything out properly. Then a wrong value lives for five minutes at most, not for a month. It doesn’t prevent the mistake, but it limits the damage.

And it covers all the other cases that you haven’t thought of. There are always some.`,
        dial(
          'Minutes',
          '1|*5|60|1440',
          (n) =>
            `If each value expires after {} ${n === 1 ? 'minute' : 'minutes'}, a wrong one lives for **${n < 60 ? `${n} ${n === 1 ? 'minute' : 'minutes'}` : n === 60 ? 'an hour' : 'a whole day'}** at most, and each value is read from the database **${1440 / n} ${1440 / n === 1 ? 'time' : 'times'} a day**.`,
          (n) => columns(`Reads per day:${1440 / n}`, ''),
        ),
      ),
      page(
        'A ticket for whoever fills it',
        `The real solution: whoever finds an empty cache gets a *ticket* with a number. With this ticket, a value may be put in. If somebody deletes the value in the meantime, all the tickets for it become invalid. Kai arrives with 6.2 and an invalid ticket, and the cache says: no, thank you.

Facebook did it like this and called the tickets leases. You know the idea from the motor in unit 5: a number that shows whether somebody’s too late.`,
        cluster(
          `use_tickets = False                 # try True

class Cache(Node):
    def on_look(self, sender):
        self.ticket += 1
        self.send(sender, "empty", self.ticket)

    def on_delete(self, sender):
        self.value = None
        self.ticket += 1                # old ones are void

    def on_put(self, sender, value, ticket):
        if use_tickets and ticket != self.ticket:
            print("too late, no thanks")
            return
        self.value = value`,
          'Refuse values with an old ticket. Set `use_tickets` to `True`.',
          'use_tickets = False  ~> use_tickets = True ',
          'cache: None, database: 9.1',
          `class Base(Node):
    def on_get(self, sender, ticket):
        self.send(sender, "value", self.value, ticket)
    def on_set(self, sender, value):
        self.value = value
class Person(Node):
    def look(self):
        self.send("Cache", "look")
    def on_empty(self, sender, ticket):
        self.send("Database", "get", ticket)
    def on_value(self, sender, value, ticket):
        self.after(150, "send", "Cache", "put", value, ticket)
    def change(self):
        self.send("Database", "set", 9.1)
        self.after(20, "send", "Cache", "delete")
def scene():
    Cache.start = lambda self: (setattr(self, "value", None), setattr(self, "ticket", 0))
    Base.start = lambda self: setattr(self, "value", 6.2)
    machines(Person, "Kai Elin")
    machines(Cache, "Cache")
    machines(Base, "Database")
    delay(10)
    at(0, "Kai", "look")
    at(60, "Elin", "change")
    watch("value")
    stop(400)
def end():
    return f"cache: {node('Cache').value}, database: {node('Database').value}"`,
        ),
      ),
    ],
    [
      page(
        'Throw out, or write the new one in?',
        `Why does Elin throw the value out, and doesn’t simply write 9.1 into the cache? Because two people could change it shortly after one another. In the database, Elin’s value is the last one. In the cache, the messages could arrive the other way around, and then the wrong one stays.

Throwing out twice does no harm. Writing twice, in the wrong order, does. So when in doubt: delete, and let the next reader fetch it.`,
        compare(
          ':trash: Throw it out=Can happen twice, in any order. The next reader pays for one trip.',
          ':x: Write it in=Quicker for the next reader, and wrong if two messages overtake each other.',
        ),
      ),
    ],
  ),
  2090: lesson(
    [
      page(
        'My stars, on one page',
        `Visitors can follow stars. Whoever opens the page sees the latest flashes of all of their thirty stars, the newest first. Simple to describe, and one of the most famous interview questions there is, usually with friends and photos in place of stars.

There are two ways. You can put the page together when somebody opens it. Or you can keep it ready for everybody, all the time.`,
        compare(
          ':search: When somebody asks=Ask thirty stars for their latest flashes, mix them, and sort them.',
          ':mail: Right away=Each new flash is put into the mailbox of every fan. Opening is just reading.',
        ),
      ),
      page(
        'Fetch or deliver?',
        `Fetching makes writing cheap and reading expensive. Each visit asks thirty times. Delivering makes reading cheap and writing expensive: if a star has ninety fans, one flash becomes ninety notes.

People look at pages far more often than stars flash. So delivering is usually the better choice, and it’s called [[fan-out on write|fan-out]]. Until Mira comes along.`,
        flip(
          'Fetch=One flash, one note. But each visit asks thirty stars.',
          'Deliver=One flash, ninety notes. But each visit reads one mailbox.',
          topo('telescope Izar:0:0|telescope Naos:0:1|user Kai:2:0.5*', 'Kai>Izar:new?|Kai>Naos:new?'),
          topo(
            'telescope Izar:0:0|telescope Naos:0:1|user Kai:2:0.5*',
            'Izar>Kai:a note|Naos>Kai:a note',
          ),
        ),
      ),
    ],
    [
      page(
        'The star with 900,000 fans',
        `Mira flashes, and 900,000 mailboxes have to get a note. At 50,000 notes a second, that takes 18 seconds. The last fan hears about it when the first one has already told everybody. And Mira flashes forty times a day.

Most of these people won’t even look today. You’re working hard for mailboxes that nobody opens.`,
        lengths('A small star:90|Izar:4000|Vega:210000|Mira:900000', 'notes', 'For one single flash'),
      ),
      page(
        'Both, with a line in between',
        `So treat them differently. Small stars are delivered, and there are thousands of them. The few famous ones are fetched: whoever opens the page reads their own mailbox and asks two or three famous stars in addition.

That’s a small number of extra questions, and the big flood is gone. Social networks do it the same way with their celebrities.`,
        walk(
          ':mail: Mailbox=28 small stars have already put their notes in.|:star: Famous ones=Kai follows Mira and Vega. Two questions, both from a cache.|:filter: Mix=Sort all of it by time. That takes a millisecond.|:check: Done=14 ms, and Mira didn’t have to write to anybody.',
        ),
      ),
    ],
    [
      page(
        'Small things that save a lot',
        `Don’t deliver to people who haven’t been here for a month. If they come back, put their page together by hand, once. Keep only the latest few hundred notes in each mailbox, because nobody scrolls further. And put only the *number* of the flash into it, not the whole picture.

Each of these three sentences halves something. Together, they’re often worth more than a clever algorithm.`,
        columns(
          'Deliver to everyone:100|Only active ones:35|Only numbers:4',
          '%',
          'What has to be written and stored',
        ),
      ),
    ],
  ),
  2091: lesson(
    [
      page(
        'Light isn’t fast enough',
        `The sky map is stored in Palma. A child in Tokyo opens it. The question travels there and back, and that’s about 220 ms, for *one* picture. The map has twenty of them, and the first connection needs several trips as well.

You can’t make light any faster. You can only make the way shorter. So the pictures have to be in Tokyo before the child asks.`,
        lengths(
          'From its own memory:0.1|From the same city:10|From the same continent:45|From Palma:220',
          'ms',
          'One picture for a child in Tokyo',
        ),
      ),
      page(
        'Three layers',
        `First, the *browser* remembers what it has already seen. That costs nothing at all. Second, there’s the *edge*: small data centers in hundreds of cities, run by companies like Cloudflare or Akamai. They remember what somebody in the region has seen. This is called a [[CDN|cdn]].

And third, there’s your own store at home, with a cache in front of the database. Each layer only gets the questions that the one before couldn’t answer.`,
        topo(
          'laptop Browser:0:0.5*|satellite Edge, Tokyo:1.5:0.5*|database Store, Palma:3.2:0.5',
          'Browser>Edge, Tokyo:65%|Edge, Tokyo>Store, Palma:1 of 6',
        ),
      ),
    ],
    [
      page(
        'The layers are different',
        `The browser helps only one person, and only the second time. The edge helps everyone in a region. If a thousand people in Tokyo look at the same tile, it’s fetched from Palma *once*.

But you can clear the edge yourself, within a second. You can’t get into the browser. If you’ve told it “keep this for a year”, it will. So be careful with what you say to a browser.`,
        table(
          '|Browser|Edge|Store\nHelps|one person|a region|everyone\nIs away by|0 ms|10 ms|220 ms\nCan you clear it?|no!!|yes|yes\nHow long?|short|longer|as you like',
        ),
      ),
      page(
        'A new name instead of a new content',
        `There’s a trick with which you may say “keep it for a year” after all. If a tile changes, it gets a *new name*, with a fingerprint of its content: tile-88-a1f3.png. The page contains the names, and the page itself is only kept for a few seconds.

The old tile can stay wherever it likes. Nobody asks for it anymore. It’s the turning sign once again, from the store for large pictures.`,
        walk(
          ':home: Page=“Show tile-88-a1f3.” Kept for ten seconds.|:camera: Tile=Kept for a year. It never changes, so that’s safe.|:wrench: New picture=The new tile is called tile-88-77c0.|:check: Turn the sign=The page now contains the new name. Ten seconds later, everybody has it.',
        ),
      ),
    ],
    [
      page(
        'What about things that are different for everyone?',
        `“My stars” looks different for each visitor. It can’t be kept at the edge for everyone, and it *mustn’t* be: there have been websites where strangers suddenly saw someone else’s page, because a cache hadn’t been told whose it was.

So separate the two. The frame, the map and the pictures are the same for all, and they come from the edge. Only the small personal list comes from home, a few kilobytes.`,
        parts(
          'grid',
          ':globe: Star map=The same for everyone. Edge, a minute.|:camera: Tiles=The same for everyone, never changed. Edge and browser, a year.|:user: My stars=Personal. Never at the edge without a key that says whose it is.|:lock: Account=Personal and secret. Don’t keep it anywhere.',
        ),
      ),
    ],
  ),
  2092: lesson(
    [
      page(
        'The view is wrong. And now?',
        `Kai finds a mistake: in the view “flashes per night”, satellites are counted as well. For three years already. In an ordinary database, you’d now have a problem. You could try to repair a thousand rows by hand, and hope.

But a view is only computed from the log. So throw it away and build a new one, with the corrected rule. That’s the greatest gift of a log: *mistakes can be undone*.`,
        flip(
          'Repair it=Which rows are wrong? By how much? What about the ones that were already repaired?',
          'Build it again=Read the log from the beginning, with the new rule. Done.',
          logs('Nights:941 870! 512 655! 720|Fix:_ ? _ ? _'),
          logs('Log:f f s f f s f f|New:1#c 2#c _ 3#c 4#c _ 5#c 6#c'),
        ),
      ),
      page(
        'Side by side, please',
        `Don’t throw the old one away first. Building takes thirteen hours, and nobody wants to see an empty page for that long. So the new view is built *next to* the old one. Visitors still see the old one, with its mistake, just like yesterday.

When the new one has caught up with the present, you compare the two for a while. Then you turn the sign. And the old one stays for another week.`,
        shifts(
          'Old view:0-15 in use;15-30? just in case|New view:0-13 catches up;13-15 compare;15-30* in use|Log:0-30 carries on',
          'h',
          '15 switch',
          'The visitors only notice that the numbers are right now',
        ),
      ),
    ],
    [
      page(
        'How long does it take to read ten years?',
        `Ten years are thirty billion flashes. One helper reads 40,000 a second and needs nine days for that. Sixteen helpers need thirteen hours, because the log has many lanes, and each helper takes a few of them.

But be careful: these sixteen helpers read from the same disks as the live finder. If they take everything they can get, the alarms will be late tonight. Give them a speed limit.`,
        dial(
          'Helpers',
          '1|4|*16|64',
          (n) =>
            `With {} ${n === 1 ? 'helper' : 'helpers'}, ten years take **${n === 1 ? '9 days' : n === 4 ? '2 days' : n === 16 ? '13 hours' : '3 hours'}**.${n === 64 ? ' But the live finder will feel it.' : ''}`,
          (n) => columns(`Hours:${n === 1 ? 210 : n === 4 ? 52 : n === 16 ? 13 : 3}`, ''),
        ),
      ),
      page(
        'What if the log doesn’t go back that far?',
        `Many logs only keep a week. Then you need something else as a beginning. Usually, that’s a photo: the whole table as it was on Monday at noon, together with the bookmark for exactly this moment. The new view loads the photo and reads the log from this bookmark on.

Photo and bookmark, once again. If you’ve understood this pair, you’ve understood half of this course.`,
        steps(
          'Photo of the table, Monday noon|Its bookmark: log entry 41,000|Load the photo into the new view|Read the log from 41,001 on|Caught up? Turn the sign',
        ),
      ),
    ],
    [
      page(
        'Only possible if nothing goes out',
        `If you read ten years again, *everything* happens again. If the view also sends emails, ten years of emails are sent. That really has happened, and the people involved still talk about it.

So separate what computes from what acts. A view may be rebuilt as often as you like. A program that sends mail must know: “that’s a rehearsal, I stay quiet.”`,
        python(
          `log = [("mira", "2017"), ("vega", "2019"),
       ("algol", "2021"), ("izar", "today")]
rehearsal = False                # try True

view, letters = {}, []

def handle(star, when, quiet):
    view[star] = view.get(star, 0) + 1
    if not quiet:
        letters.append(f"Dear Elin, {star} flashed!")

for star, when in log:           # build it again
    old = when != "today"
    handle(star, when, quiet=rehearsal and old)

print("view:", view)
print(len(letters), "letters sent")
for text in letters:
    print("  ", text)`,
          'Stay quiet for everything that’s old news. Set `rehearsal` to `True`.',
          'rehearsal = False  ~> rehearsal = True ',
          '1 letters sent\n   Dear Elin, izar flashed!',
        ),
      ),
    ],
  ),
  2093: lesson(
    [
      page(
        'A million people look up',
        `Tonight, a new supernova can be seen, and the news shows the address of your sky map. Within a minute, a million people open it. Each one needs twenty tiles. That’s 330,000 questions a second, and usually there are fifty.

You can’t order servers now. What isn’t ready by the evening won’t be ready at all. But you do have an advantage: they all want to see *the same thing*.`,
        columns('An ordinary evening:50|Tonight:333000', '/s', 'Questions for tiles'),
      ),
      page(
        'Compute before anybody asks',
        `To draw a tile, a program reads the catalog, picks out the stars, and paints them. That takes 40 ms. For 330,000 a second, you’d need more than six hundred servers.

But the sky only has a limited number of tiles, and they change once a minute at most. So draw them once and store them as finished files. From now on, a question costs one millisecond. Nobody waits for a brush anymore.`,
        race('Draw it when asked:40|Hand it over:1', 'ms', 'Work at home for one tile'),
      ),
    ],
    [
      page(
        'The moment when everything expires',
        `The tiles are kept at the edge for a minute. Then they expire, and all at the same time. In this second, a hundred people in Tokyo ask for the same tile, none of them finds it, and all hundred questions go to Palma. In two hundred cities.

This is called a [[stampede]]. The remedy: the first one fetches it, and the ninety-nine others wait for the same answer. Or even better, they get the old tile until the new one is there.`,
        flip(
          'Everyone for themselves=A hundred trips to Palma for one tile.',
          'Together=One trip. Ninety-nine people wait for 200 ms, or see the old tile.',
          topo(
            'user 100 people:0:0.5|satellite Edge, Tokyo:1.5:0.5|database Palma:3:0.5x',
            '100 people>Edge, Tokyo:100|Edge, Tokyo>Palma:100x',
          ),
          topo(
            'user 100 people:0:0.5|satellite Edge, Tokyo:1.5:0.5*|database Palma:3:0.5',
            '100 people>Edge, Tokyo:100|Edge, Tokyo>Palma:1',
          ),
        ),
      ),
      page(
        'What you leave out tonight',
        `A plan for such an evening also says what you’ll do without. “My stars” can be missing for an hour. The search can show results from yesterday. The map updates once a minute and not once a second.

Write down the order in which you switch things off, *before* the evening. At 22:40, nobody has time to discuss whether the comments are more important than the search.`,
        parts(
          'stack',
          ':globe: Map and tiles=Stay on until the very end.|:search: Search=First from the cache, then only for the best-known stars.|:user: My stars=Off when it gets tight. “Back in an hour.”|:list: Comments=Off first. Nobody will miss them tonight.',
        ),
      ),
    ],
    [
      page(
        'What goes with you from the map',
        `Store it as it’s read. Think about where the index lives. Don’t wait for the slowest one. Be suspicious of copies. And bring things close to people before they ask.

Everything so far was over in seconds. But in the background, Night Watch also has work of quite a different kind: an observation that takes three weeks, needs a clear sky, and waits for a person to say yes. How do you program something like that?`,
        cheat(
          'Close to the reader',
          'Read model: A table that looks like the answer|Index: Next to the rows, or a table of its own|Forty machines: Hedge, stop, or ask fewer|Cache: Expiry date, tickets, and delete instead of write|Fans: Deliver the small ones, fetch the famous ones|Layers: Browser, edge, store, and new names|Again: Rebuild next to the old one, then turn the sign',
        ),
      ),
    ],
  ),
}
