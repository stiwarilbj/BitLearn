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
  runs,
  wire,
  table,
  tiles,
  story,
  code,
  note,
  letter,
  labels,
  waffle,
  lanes,
  strip,
  versus,
  venn,
  term,
} from '../../read/model.ts'

export default {
  1674: lesson(
    [
      page(
        'Everybody has a key to the pantry',
        `When Posy was young, all programs used the same database. It was wonderfully simple: whoever needed the price of a rose just looked it up. New program? Here’s the password.

Today, five teams read the table with the flowers, and nobody knows exactly who reads what. The Stock team would like to store prices in cents. It’s a change of ten minutes. It’s been on the list for two years, because every time somebody asks: “Does anything break if we do that?”`,
        wire(
          'Shop:0:0|Search:0:2|Flowers:1:1|Invoices:2:0|Florists:2:2|Statistics:1:2',
          '0>2 price|1>2 name|3>2 price|4>2 place|5>2 stems',
          [2],
        ),
      ),
      page(
        'Two walls that look the same',
        `Five programs, one database. From the outside, the two pictures are hard to tell apart. The difference is who may open the door.`,
        flip(
          'Everybody’s table=Whoever has the password may read each column. So each column is a promise, even those that were never meant to be one.',
          'Stock’s table=Only Stock may read it. The others ask Stock, and get what was agreed on. Behind that, everything may change, any day.',
          wire('Shop:0:0|Invoices:0:1|Flowers:2:0', '0>2 reads|1>2 reads'),
          wire('Shop:0:0|Invoices:0:1|Stock:1:0|Flowers:2:0', '0>2 asks|1>2 asks|2>3 reads', [2]),
        ),
      ),
    ],
    [
      page(
        'What else travels through the wall',
        `A broken column is the kind of trouble you notice at once. Others are quieter. On Monday morning, Statistics adds up the whole year, and the shop becomes slow. Search has locked a row and died, and now nobody can sell tulips. The database needs a new version, and five teams have to find a common date.

They look independent, with five repositories and five deployments. But they breathe through the same straw. This is called a [[shared database]], and it’s the most common reason why a set of microservices behaves like a single program.`,
        tiles(
          ':wipe: Shape=One team changes a column, five break.|:bolt: Load=One team’s report makes all slow.|:lock: Locks=One team’s crash blocks the others.|:calendar: Dates=Five teams, one upgrade.',
        ),
      ),
      page(
        'Out of the pantry, one by one',
        `Nobody has to do this in one weekend. It works like the strangler fig: one reader after another, and the shop stays open.`,
        walk(
          'Who’s in there?=Let the database note who reads which table. The answer is always longer than the list in your head.|Put up a window=Create a view for the others. From now on, the real table can change behind it.|Offer something better=Stock answers questions, and tells the news. Teams move when they have time.|Take back the keys=When the notes say that nobody’s been in for a month, change the password.',
          (i) =>
            [
              table('Who,Reads,When/shop,price,all day/old-report,stems,Mondays/?,name,at 3 am'),
              code(
                'CREATE VIEW flowers AS\nSELECT name, cents / 100.0\n  AS price\nFROM stock;',
                [1, 2],
              ),
              columns('Direct:2|Asking:3', '', 'readers'),
              columns('Direct:0|Asking:5', '', 'readers'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'One owner for each fact',
        `“A database for each service” sounds like five servers and five bills. It doesn’t have to be. A schema of its own on the same server, with a password of its own, is enough to begin with. What matters isn’t where the data is. It’s that only one team can open the drawer.

And then the interesting part begins. If nobody can look into the others’ drawers anymore, how do you show a page that needs something from four of them? That’s what the rest of this unit is about.`,
        cheat(
          'One pantry, five cooks',
          'Each fact: One team owns it|The others: Ask, or listen|Not allowed: Reading another team’s table|To begin with: A schema and a password each|On the way out: A view as a window|How to tell: Can Stock rename a column today?',
        ),
      ),
    ],
  ),
  1675: lesson(
    [
      page(
        'A chain of small waits',
        `The page for peonies needs a name, a price, a number and an address. They’re in four places now, and so the page asks four times. Each answer takes 45 milliseconds, which is fine. Together, it’s 180, and that’s before anything has been drawn.

It gets worse. Each of the four teams is away for 40 minutes a month, for repairs and accidents. They don’t do that at the same time. So the page is broken for 160 minutes a month, and none of the four teams has done anything wrong.`,
        columns('Catalog:40|Prices:40|Stock:40|Customers:40|The page:160', ' min', 'broken per month'),
      ),
      page(
        'How old may it be?',
        `The other way is to keep a copy. Then you don’t ask at all, and the only question left is how old the copy may get.`,
        dial(
          'Copied every',
          [1, 60, 30],
          (n) =>
            `If you copy every {} ${n === 1 ? 'minute' : 'minutes'}, a price that changes three times a day is wrong for about **${n < 2 ? 'a minute and a half' : Math.round(1.5 * n) + ' minutes'}** a day. ${n <= 5 ? 'Hardly anybody will see it.' : n <= 25 ? 'That’s fine for a photo, and a bit annoying for a price.' : 'Somebody will see one price on the page and another one at the checkout.'}`,
          (n) =>
            waffle(
              `Right:${100 - Math.max(1, Math.round((1.5 * n) / 14.4))}|Wrong:${Math.max(1, Math.round((1.5 * n) / 14.4))}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Copying isn’t cheating',
        `Many people feel bad about copies. Didn’t we just learn that each fact has one owner? It still does. The Prices team decides what a bouquet costs, and nobody else may change it. What the shop keeps is a photo of it, and it always knows that it’s only a photo.

So there’s one rule. You may show a copy, but you may not decide by it. When Ana presses “Buy”, the shop asks Prices for the real price, and Stock for a real bouquet. Everywhere before that, a photo will do.`,
        story(
          ':file: Look around=The copy will do.|:file: Put it in the basket=Still the copy.|:key: Buy=Ask the owner, now.|:lock: Invoice=Write down the price you’ve agreed on.',
        ),
      ),
      page(
        'Four questions before you copy',
        `Tap through these, and you’ll know what to do in most cases. If two answers pull in different directions, the one about people wins.`,
        parts(
          'grid',
          'How often?=How often does it change, and how often do you need it? Read a thousand times and changed once: copy it.|How bad?=What happens if it’s old? A photo: nothing. The last bouquet: trouble.|Whose?=Is it about a person? Every copy is one more place that has to forget them.|Without it?=Can you go on if the owner is down? If you can’t, you’d better have a copy.',
        ),
      ),
    ],
    [
      page(
        'Listening beats asking around',
        `The best copies aren’t fetched, they’re told. Prices says “peonies now cost $49”, and the shop changes its photo a moment later. That’s a diary again, and the lesson from the last unit still applies: news can arrive late or twice, so each piece carries a version.

And if a copy ever goes wrong, you can throw it away and read the diary from page 1.`,
        cheat(
          'Ask, or keep a copy?',
          'To decide something: Ask the owner|To show something: A copy will do|Changes rarely: Copy it every hour|Changes often: Listen to the news|About people: Ask, and don’t keep it|A version: Older than the copy? Ignore it',
        ),
      ),
    ],
  ),
  1676: lesson(
    [
      page(
        'One book, two kinds of people',
        `Whoever writes wants short lines. One order, twelve roses, done. Everything’s in exactly one place, so it can’t contradict itself. A good book for writing has many small tables.

Whoever reads wants the opposite. The florist asks: “What do I need today?” The answer is spread over orders, lines, flowers and delivery times. The database has to put it together from 1,500 rows, and it does so 60 times a minute, always with nearly the same result.`,
        versus(
          'For writing: many small tables; each fact once; one order, one row',
          'For reading: one page per question; already added up; nothing to put together',
        ),
      ),
      page(
        'A page that’s already finished',
        `So don’t calculate the answer each time somebody asks. Calculate it when something happens, and keep the finished page ready.`,
        walk(
          'Ana orders=12 roses for Friday. It’s written in the main book, and it’s in the news.|The notebook hears it=The page for Friday gets 12 more roses. That’s one small step.|Ben cancels=Minus 20 tulips. Another small step.|The florist asks=And gets the finished page. One row, no calculation.',
          (i) =>
            note(
              'Friday',
              [
                'Roses: 28|Tulips: 60',
                'Roses: 40|Tulips: 60',
                'Roses: 40|Tulips: 40',
                'Roses: 40|Tulips: 40',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Two books, one name',
        `The idea is called [[CQRS]], which stands for a long expression that nobody needs to remember. In short: writing and reading each get what suits them best. The main book decides. The notebooks answer.

A notebook doesn’t have to look like the main book at all. For “My orders”, it’s a table with one row per customer. For searching, it’s a search engine. For the top ten, it’s a list with ten lines. All of them are fed by the same news, and each of them can be torn up and written again.`,
        wire(
          'Main book:0:1|News:1:1|My orders:2:0|Search:2:1|Top ten:2:2',
          '0>1 tells|1>2 one page each|1>3 all words|1>4 ten lines',
          [1],
        ),
      ),
      page(
        'Where’s my order?',
        `A notebook is always a little behind, usually less than a second. One person notices that at once: the one who’s just written something.`,
        choose(
          'Show what was just sent|Read the main book once|Wait for the notebook',
          [
            '{}: the page adds the new order itself, with the note “being saved”. Nobody waits, and it needs a bit of care in the browser.',
            '{}: for the next few seconds, this one customer reads from the main book. Simple, and it only works if few people do it.',
            '{}: the order got the number 8,120. The page waits until the notebook has read up to there. Exact, and sometimes slow.',
          ],
          (i) =>
            lanes(
              ['Page|Shop', 'Page|Main book', 'Page|Notebook'][i],
              [
                '0>1 order this|0>0 show it now',
                '0>1 order this|0>1 my orders?|1>0 here you go',
                '0>1 are you at 8,120?|1>0 not yet|1>0 now I am',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Start with an index',
        `After a chapter like this, it’s tempting to build two books for everything. Please don’t. Each notebook is a program that can stop, fall behind or contain a mistake. Often, a good index or a read replica is all you need, and those are a single line.

A notebook is worth it when the questions look nothing like the book, when there are far more readers than writers, or when the answer comes from several teams. For everything else, one book is a fine thing.`,
        cheat(
          'A notebook for questions',
          'Main book: Decides, and tells the news|Notebook: Answers one kind of question|Always: A little behind|Your own change: Show it right away|Broken: Tear it up, and read the news again|First: Try an index',
        ),
      ),
    ],
  ),
  1677: lesson(
    [
      page(
        'A number without a story',
        `There are 312 roses in the cold room. The computer says 204. Which one of them is right, and since when has it been wrong? Nobody can say. The program only keeps the latest number. Every sale has painted over the one before.

Banks would never do it like that. Your account isn’t a number, it’s a list: money in, money out, day after day. The balance is only what comes out when you add it up. If there’s ever an argument, both sides look at the list.`,
        compare(
          ':wipe: Only the number=204. That’s all there is to know.',
          ':letters: The list=Every line says what happened, and why.',
          note('Roses', 'today: 204'),
          note('Roses', 'delivered: +200|Ben: −36|wilted: −11|Cleo canceled: +24'),
        ),
      ),
      page(
        'From the list to the number',
        `Saving the list and calculating everything else from it is called [[event sourcing]]. Step through it, and watch the number come about.`,
        walk(
          'Delivered=200 roses from Kenya. The list has one line, and the sum is 200.|Sold=Ben takes 36. The first line stays as it is. The sum is 164.|Wilted=11 are brown. It’s not a sale, and the list knows the difference. The sum is 153.|Canceled=Cleo changes plans, and 12 come back. The sum is 165.',
          (i) =>
            columns(
              ['1:200', '1:200|2:164', '1:200|2:164|3:153', '1:200|2:164|3:153|4:165'][i],
              '',
              'roses after each line',
            ),
        ),
      ),
    ],
    [
      page(
        'You don’t erase in ink',
        `On page 31, somebody wrote 120 instead of 12. What now? The obvious thing would be to correct the page. But the invoice from that day says 120, the statistics counted 120, and tomorrow somebody will ask why they don’t match anymore.

Accountants have a better way. They leave the wrong line, and write another one below: “Correction of page 31, plus 108.” Now the sum is right. And everybody can see that there was a mistake, when it was found, and who took care of it.`,
        table('Page,What happened,Roses/31,Ana’s order,−120/…,…,…/38,Correction of page 31,+108'),
      ),
      page(
        'What the list can tell you',
        `With the number alone, you can answer one question. The list also has answers to those that nobody’s asked yet.`,
        choose(
          'How many were there on Tuesday?|How many wilt?|Who bought the last ones?',
          [
            '“{}” Read up to Tuesday, and stop. You can stand at any point in the past and look around.',
            '“{}” Add up only the lines that say so. If somebody had told you to count that two years ago, you’d know. This way, you do anyway.',
            '“{}” It’s written there. With a number that’s painted over again and again, there’s no “who”.',
          ],
          (i) =>
            strip(
              ['+200|−36|−11|+12|−24', '+200|−36|−11|+12|−24', '+200|−36|−11|+12|−24'][i],
              [[0, 1, 2], [2], [4]][i],
              ['Sun|Mon|Tue|Wed|Thu', '||wilted||', '||||Hana'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What it costs',
        `Adding up thirty-seven pages is nothing. Four million is another matter. So save the sum from time to time, and start from there. That’s called a [[snapshot]].

The harder part is time. The pages from three years ago look the way people wrote them back then, and your program still has to be able to read them. And anything about people doesn’t belong in a list that never forgets. So use it where the story really counts: money, stock, bookings. A customer’s favorite color can be painted over.`,
        cheat(
          'Everything that ever happened',
          'Write down: What happened, and why|Calculate: Today’s number|A mistake: A new line, no eraser|Getting long: Save the sum now and then|Old pages: Must stay readable for years|Worth it for: Money, stock, bookings',
        ),
      ),
    ],
  ),
  1678: lesson(
    [
      page(
        'Write it down twice, and it’ll differ',
        `Search needs a copy of all flowers. The simple idea: whenever the program saves something, it writes it into both places. First the database, then the search engine. Two lines of code.

And then the program crashes between the first line and the second. Or the second one fails for a moment. Or two people change the same price, and the two writes arrive in a different order. Nobody notices, and month after month, the two drift further apart. This is called a [[dual write]], and it can’t be repaired by writing more carefully.`,
        term(
          'save.js',
          'await database.save(flower)\n# <- the power goes out here\nawait search.save(flower)',
          [1],
        ),
      ),
      page(
        'The database keeps a diary anyway',
        `A database writes each change into a log of its own before it does anything else, so that it survives a crash. You can read along.`,
        flip(
          'Ask every minute=“What’s changed since the last time?” It’s easy to build. But what was deleted is simply missing, and if a price changes twice in a minute, you only see the second one.',
          'Read the log=Every change, in the right order, with the deleted ones. The program that writes doesn’t notice. That’s called change data capture.',
          code('SELECT * FROM flowers\nWHERE changed_at > :last_time', [1]),
          code('insert  tulip   90\nupdate  rose    28\ndelete  tulip', [2]),
        ),
      ),
    ],
    [
      page(
        'The first copy is the hard one',
        `The log only goes back a few days. So whoever wants to follow it needs a full copy first, and for a big table, that takes hours. Meanwhile, people go on changing things.

Netflix described a neat solution in 2019. Copy the table in small parts, and write a mark into the log before and after each part. Whatever changed between the two marks is taken out of the part, because the log has the newer value. No lock, no pause. And if it’s interrupted, it goes on with the next part. The marks are called [[watermarks|watermark]].`,
        strip('starts|Peony 6|Lily 4|ends|Iris 9', [0, 3], 'mark|||mark|'),
      ),
      page(
        'How big should a part be?',
        `Small parts are safe, and each one costs a little time for the marks. Large ones are quicker, but more changes get in between.`,
        dial(
          'Rows per part',
          [1, 20, 5],
          (n) =>
            `With {} thousand rows per part, a table with 2 million rows needs **${Math.ceil(2000 / n)}** parts. ${n < 3 ? 'That’s a lot of marks. But if something fails, you only lose seconds.' : n < 12 ? 'A good middle. The people in the shop won’t feel a thing.' : 'If one of them fails, it takes a while to do it again, and the database can feel it.'}`,
          (n) =>
            columns(`Parts:${Math.ceil(2000 / n)}|Rows in one:${n * 100}`, '', 'rows shown in tens'),
        ),
      ),
    ],
    [
      page(
        'Their diary isn’t your promise',
        `Now you can read everything that another team’s database writes down. Every table, every column. Does that sound familiar? It’s the pantry with five cooks again, just through the back door. If Stock renames a column, your reader breaks.

So the team that owns the database reads its own log, and turns it into proper news with proper names: “stock changed”, and not “row 17 in table tbl_flw_2”. What’s inside stays inside.`,
        cheat(
          'Reading over the shoulder',
          'Writing twice: Will drift apart|Asking every minute: Misses what was deleted|The log: Has everything, in order|First copy: In parts, with marks in the log|Twice the same: Must not hurt|For others: Turn it into news first',
        ),
      ),
    ],
  ),
  1679: lesson(
    [
      page(
        '“Done”, says the shop',
        `A customer writes: please delete everything you have about me. In many places, that’s a right. In the European Union, for example, companies normally have one month to answer. The shop team deletes a row and writes back: done.

A week later, a mail arrives: “Peonies are in season! Delivery to 8 Mill Lane?” The mail service still had the address. So did the courier, the search, the backups, and a spreadsheet that somebody made for the Christmas cards. An address doesn’t stay where you’ve put it. It travels.`,
        wire(
          'Shop:0:1|Mail:1:0|Courier:1:1|Diary:1:2|Backup:2:1|Spreadsheet:2:0',
          '0>1 at sign-up|0>2 each order|0>3 all news|2>4 each night|1>5 one export',
          [0],
        ),
      ),
      page(
        'Three kinds of places',
        `Not every place can forget in the same way. There are three kinds. Tap each one to see what works there.`,
        parts(
          'row',
          'Can delete=Programs with a database. They hear “forget 208”, delete the row, and report back. If one of them doesn’t report, somebody has to follow up.|Can’t tear out a page=The diary and the backups. Nobody edits those. Here, the address has to be unreadable instead.|Nobody knows about it=Exports, screenshots, an old test system. You have to search for those, regularly.',
        ),
      ),
    ],
    [
      page(
        'Lock it up, and lose the key',
        `The best trick of this lesson: write a person’s data only in encrypted form, with a key that belongs to this person alone. All keys are in one small, well-guarded place. To forget somebody, delete that one key.

At the same moment, the address becomes gibberish everywhere: in the diary, in last year’s backup, in the copy of the backup in Dublin. You haven’t touched any of them. It’s called [[crypto-shredding]]. It only works if you’ve done it from the start, and if the keys themselves aren’t in the same backup.`,
        table(
          'Where,Before,After/Diary,8 Mill Lane,?’Tpss/Backup,8 Mill Lane,?’Tpss/Backup in Dublin,8 Mill Lane,?’Tpss',
        ),
      ),
      page(
        'What may stay?',
        `“Everything” doesn’t always mean everything. Some things have to stay, and some may. Tap the three, and see where the limits are.`,
        choose(
          'Invoice|Sales figures|Address in a log file',
          [
            '{}: in many countries, it must be kept for years. So keep it, lock it away, and use it for nothing else. Say so in the answer.',
            '{}: “4 bouquets sold on Monday” isn’t about a person. That can stay, as long as nobody can work out who it was.',
            '{}: it should never have been there. Until that’s fixed, make sure that log files disappear after a few weeks.',
          ],
          (i) =>
            [
              venn('Delete it', '', 'The law says keep it', 'r'),
              note('Monday', 'Bouquets: 4|Sum: $196'),
              term('shop.log', 'order 4711 ok\nsent to 8 Mill Lane, 3rd floor', [1]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Keep a map',
        `You can only delete what you can find. So each team writes down which facts about people it keeps, where they came from, and how they’re deleted. It takes an hour. Looking for them under time pressure takes a week.

And try it out! Create a customer, let them order a bouquet, delete them. Then search all eleven places for the address. It’s an odd kind of test, and one of the most useful ones.`,
        cheat(
          'Forget me, everywhere',
          'Programs: Hear it, delete it, report back|Diary, backups: Throw away the key|Log files: No private things, and a short life|Partners: Tell them, too|The law: Some things have to stay, locked away|The best protection: A copy that was never made',
        ),
      ),
    ],
  ),
  1680: lesson(
    [
      page(
        'Forty roses, one minute',
        `“It’s ten to midnight. There are forty roses left, and three hundred people want them. How do you make sure that each rose is sold exactly once?” It’s a favorite among interview questions, because everybody understands it, and the first answer is nearly always wrong.

The first answer goes: look whether there are any left, and if so, sell one. But three hundred people look within the same minute, and all of them see forty. The mistake isn’t in one of the two steps. It’s in the gap between them.`,
        lanes(
          'Ana|Stock|Ben',
          '0>1 any left?|2>1 any left?|1>0 yes, one|1>2 yes, one|0>1 sold|2>1 sold',
        ),
      ),
      page(
        'When is it mine?',
        `Paying takes a few minutes, and a third of the people never do. So what happens to the rose in the meantime? Tap through the four states.`,
        parts(
          'row',
          'Free=Anybody can have it.|Held=It’s Ana’s, for five minutes. The clock is running, and the page shows it.|Paid=Now it’s final. Payment came in time, and the hold turns into a sale.|Free again=Time’s up. The next person in the line gets a message, and a hold of their own.',
        ),
      ),
    ],
    [
      page(
        'The clock and the bank',
        `A [[reservation]] with an end sounds simple, and has one nasty spot. Ana presses “Pay” with four seconds left. The bank takes six. When the answer comes, the hold is over, and Ben already has the rose. Now Ana has paid for nothing.

So stop the clock as soon as the payment starts. Or give the bank more time than you show on the page: it says five minutes, and you keep it for six. People who play fair with others are allowed to cheat a little with clocks.`,
        runs('Page:5 4 3 2 1 over -|Really:held held held held held held free', [5]),
      ),
      page(
        'Three hundred people at one row',
        `There’s one more jam to come. “Forty left” is a single row in a database, and each change has to wait for the one before.`,
        flip(
          'One row=Each hold takes 5 ms, and one after the other. 300 clicks are fine: that’s 1.5 seconds. With 30,000, the last one waits for two and a half minutes.',
          'Forty rows=One row per rose. Everybody takes the first one that’s not locked, and nobody waits for the others. Counting them takes a little longer.',
          columns('300 clicks:1.5|30,000 clicks:150', ' s', 'until the last one is served'),
          code("SELECT id FROM roses\nWHERE status = 'free'\nLIMIT 1\nFOR UPDATE SKIP LOCKED;", [3]),
        ),
      ),
    ],
    [
      page(
        'What you should say, and in which order',
        `Begin with a question: is it worse to sell a rose twice, or to have one left over? For flowers, you could buy a few more at the market, and an apology with a voucher costs less than a perfect system. For seats in a plane, airlines overbook on purpose. For the last ticket to a concert, neither will do.

Then draw the states, then talk about the gap. Only then talk about databases. An interviewer who hears “it depends on what a mistake costs” usually leans back and relaxes.`,
        labels(
          'stack',
          'Whose is it?=Stock owns the number, and nobody else changes it.|In one step=Look and take, together.|Hold=With an end, and a bit longer than the page says.|Line=Whoever’s next gets a message.|Busy=One row per rose, if it has to be quick.',
        ),
      ),
    ],
  ),
}
