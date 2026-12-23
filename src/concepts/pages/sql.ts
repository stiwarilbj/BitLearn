import { sql as query, python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  code,
  compare,
  dial,
  lesson,
  links,
  note,
  page,
  runs,
  sim,
  stack,
  steps,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const sql = [
  lesson(
    [
      page(
        'A blank on the form',
        `On a form, the line for *phone number* is empty. Does the person not have a phone? Or did they not want to say? You don’t know. An empty line isn’t a zero, and it isn’t *none*.

In a database, this blank is called [[NULL]]. It’s not a value. It’s a sign that says: *nobody knows*.`,
        table('Name,Phone/Ann,555-0199/Ben,NULL/Cy,555-0123'),
      ),
      page(
        'Questions with no answer',
        `What happens when you calculate with something that nobody knows?

There’s one thing that surprises nearly everyone: NULL doesn’t even equal NULL. Two unknown numbers aren’t the same just because both are unknown.`,
        tiles(
          'NULL + 1=**NULL.** Unknown plus one is still unknown.|Is NULL equal to NULL?=The answer is **NULL**, and not *true*.|NULL OR true=**true.** It doesn’t matter what’s behind the first one.|x IS NULL=**true or false.** This is how you ask properly.',
        ),
      ),
    ],
    [
      page(
        'The empty list',
        `This one costs people hours. The query should find all the customers except 1 and 2. There are six customers, so you'd expect four of them. Go through the stages and see how many are left.

For customer 3, the database asks: is 3 different from 1, from 2 *and* from something unknown? The answer is *unknown*, and that's not enough. If you see *NOT IN* with a subquery in an interview, ask whether NULLs can be in there.`,
        sim(
          'sql',
          { query: 'SELECT name FROM customers\nWHERE id NOT IN (1, 2, NULL)' },
          'Repair the query so that it returns the four customers.',
          'rows=4 edited=1',
        ),
      ),
      page(
        'Counting with blanks',
        `Here’s one more that’s often asked: *COUNT* with a star counts rows, and *COUNT(phone)* counts only the ones with a phone number.

*AVG* leaves the blanks out as well. The average of 10, 20 and NULL is 15 and not 10. Whether that’s right depends on what the blank means. If *no answer* should count as zero, you have to say so, with *COALESCE(points, 0)*.`,
        code(
          'SELECT COUNT(*),      -- 3\n       COUNT(phone),  -- 2\n       AVG(points)    -- without NULLs\nFROM people',
          [1],
          'SQL',
        ),
      ),
    ],
    [],
    [
      'NULL means “unknown”. If you ask whether something unknown equals 5, the answer is unknown too. What does WHERE do with a row it isn’t sure about?',
      'There are two ways to get into the result now. For each row, check whether at least one of them is true.',
    ],
    [
      'WHERE lets in only what’s certainly true. “Unknown” isn’t enough.',
      'If you want the missing ones, you have to ask for them by name.',
    ],
    'It’s certainly not 5.|It is 5, so it’s out.|Nobody knows, so it’s out.|It’s certainly not 5.',
  ),
  lesson(
    [
      page(
        'The class photo',
        `Every student should bring a photo of their pet. If you hang up only those who brought one, half the class is missing. If you hang up *everybody*, with an empty frame where there’s no pet, everyone’s there.

The first one is an inner [[join]], and the second one’s a [[left join]].`,
        links('Ann|Ben|Cy', 'Cat|Dog', '0>0|1>1', 'Student|Pet'),
      ),
      page(
        'Inner, left, full',
        `Ann, Ben, Cy and Dee are students. Dee has two pets, and Cy has none. One of the dogs doesn't belong to anybody. Which of them appear in the result? It depends on one word.

An inner join keeps only pairs. With *LEFT* in front, all students remain, with or without a pet. *FULL* keeps the dog as well. *RIGHT* exists, too, but hardly anyone uses it. You swap the tables, and it's a left join.`,
        sim(
          'sql',
          { query: 'SELECT s.name, p.kind\nFROM students s\nJOIN pets p ON p.student = s.id' },
          "Change the join so that nobody's missing: neither Cy nor the lonely dog.",
          'rows=6 edited=1',
        ),
      ),
    ],
    [
      page(
        'How to find those without',
        `*Which students have no pet?* It’s one of the most common SQL questions there is.

First keep everyone, then look for the empty frames. If you’ve understood this trick, you’ve understood left joins.`,
        walk(
          'Keep all=LEFT JOIN pets. Everyone’s there, even without a pet.|Find the blanks=Those without a pet have NULL in the pet columns.|Filter=WHERE pets.id IS NULL. **Only they remain.**',
          (i) =>
            table(
              [
                'Student,Pet/Ann,cat/Ben,dog/Cy,?',
                'Student,Pet/Ann,cat/Ben,dog/Cy,NULL',
                'Student,Pet/Cy,NULL',
              ][i],
            ),
        ),
      ),
      page(
        'How a left join gets lost',
        `You write a left join, and then *WHERE pets.kind = ‘cat’*. All of a sudden, the students without a pet are gone.

Why? For them, *kind* is NULL, and NULL is never certainly a cat. So the WHERE throws them out, and your left join has turned into an inner one. The condition belongs in the *ON*. This is probably the most common mistake in all of SQL.`,
        code(
          "SELECT * FROM students s\nLEFT JOIN pets p\n  ON p.student = s.id\n  AND p.kind = 'cat'    -- here!\n-- WHERE p.kind = 'cat'  -- not here",
          [3],
          'SQL',
        ),
      ),
    ],
    [],
    [
      'An inner join keeps only rows with a partner. A left join keeps every row on the left, partner or not. How many rows does each customer get?',
      'The condition can be in two places. In one of them, it decides who’s a partner, and in the other, who’s thrown out at the end.',
    ],
    [
      'With a left join, nobody on the left gets lost.',
      'Whatever’s in the ON picks partners. Whatever’s in the WHERE throws out rows.',
    ],
  ),
  lesson(
    [
      page(
        'Children and their parents',
        `Four children bring two parents each to the party. If you make a list of *children with their parents*, you’ll have eight lines. That’s fine. But if you then count how many children were there, please don’t say eight.

With a [[join]], a row is repeated for each partner. That’s not a mistake. It’s only a mistake if you count or add up afterward.`,
        links('Order 1', 'Line A|Line B', '0>0|0>1', 'One order|Two rows'),
      ),
      page(
        'Too much money',
        `There are four orders, and together they come to $185. Someone joins the items and adds up the totals of the orders. Step through the stages, and look at order 7, the one with two items.

It's in the joined table twice, so its $50 are counted twice as well. The query runs, and the number looks plausible. That's why nobody notices until someone from accounting calls.`,
        sim(
          'sql',
          { query: 'SELECT SUM(o.total)\nFROM orders o\nJOIN items i ON i.order_id = o.id' },
          'Change the query so that it says 185.',
          'answer=185 edited=1',
        ),
      ),
    ],
    [
      page(
        'Add up first, then join',
        `Turn each list into *one row per order* before you put them together.

The rule of thumb: *before you join, ask how many rows there’ll be for each order.* If it’s more than one, be careful with sums.`,
        compare(
          'Join first=2 lines × 3 payments = 6 rows. **Every sum is wrong.**',
          'Add up first=1 row with lines, 1 row with payments. **1 row, all correct.**',
          table('Line,Payment/A,first/A,second/A,third/B,first/B,second/B,third'),
          table('Order,Lines total,Paid/7,50 dollars,50 dollars'),
        ),
      ),
      page(
        '“Just put a DISTINCT in”',
        `That’s the usual quick fix. It hides the duplicates, and usually makes things worse.

What if two payments really were $20 each? *SUM(DISTINCT amount)* counts only one of them. If you see a DISTINCT in a query and nobody can say why it’s there, there’s often a join underneath that’s multiplying something. Say that in an interview, and you’ll get a nod.`,
        note('Payments', 'First: $20|Second: $20|SUM: $40|SUM(DISTINCT): $20'),
      ),
    ],
    [],
    [
      'Two lines and three payments have nothing to do with each other. But they’re both attached to the same order. What does the join do with them?',
      'Every line is paired with every payment. How many payments do you need so that there are eight pairs?',
    ],
    [
      'Two lists attached to the same thing get multiplied.',
      'Every pair becomes a row, and every sum gets too large.',
    ],
  ),
  lesson(
    [
      page(
        'Sorting the mail',
        `A sack of mail for a whole street. First, you throw out the ads. Then you make a pile for each house. Then you look for the houses with more than ten letters. And at the end, you put the piles in order.

You couldn’t do it the other way around. You can’t count a pile that doesn’t exist yet. That’s the whole secret of *WHERE* and *HAVING*.`,
        steps(
          'Pour out the sack|Throw out the ads|One pile per house|Only the big piles|Put them in order',
        ),
      ),
      page(
        'Before or after?',
        `Which cities have more than one customer? This query finds Rome and Oslo. Go through the stages and watch the order: first the rows are put into groups, and *HAVING* throws out whole groups.

*WHERE* comes earlier and throws out single rows. So Oslo's gone, because one of its two customers never made it into a group. If a condition can go in the WHERE, put it there. Whatever's thrown out early doesn't have to be sorted and added up.`,
        sim(
          'sql',
          {
            query: 'SELECT city, COUNT(*) AS people\nFROM customers\nGROUP BY city\nHAVING COUNT(*) > 1',
          },
          'Count only customers with the year 2026. Which city is left? You need one more line.',
          'rows=1 edited=1',
        ),
      ),
    ],
    [
      page(
        'Why can’t I use the name?',
        `You give a column a new name with *AS total*. In the WHERE, the database doesn’t know it. In the ORDER BY, it does. Why?

If you know the order, you don’t have to remember any of these rules. You can work them out.`,
        python(
          `used_in = "WHERE"  # try "ORDER BY"

known = []
for step in ["FROM", "WHERE", "GROUP BY", "SELECT", "ORDER BY"]:
    if step == "SELECT":
        known.append("total")  # SUM(price) AS total happens here
    if step == used_in:
        print(step, "knows" if "total" in known else "has no idea about",
              "total")`,
          'Use the name for sorting: `used_in = "ORDER BY"`.',
          'used_in = "WHERE" ~> used_in = "ORDER BY"',
          'ORDER BY knows total',
        ),
      ),
      page(
        'A query you should be able to write',
        `*For each city, show the number of customers, but only cities with at least 100, the largest first.* It’s practically the standard task.

Write it once without looking. Then change it: only customers from this year. Does that go in the WHERE or in the HAVING? If you didn’t have to think about it, you’ve got it.`,
        code(
          'SELECT city, COUNT(*) AS n\nFROM customers\nWHERE year = 2026\nGROUP BY city\nHAVING COUNT(*) >= 100\nORDER BY n DESC',
          [2, 4],
          'SQL',
        ),
      ),
    ],
    [],
    [
      'A query isn’t executed in the order in which you write it. You have to have rows before you can filter them, and groups before you can add them up.',
      'Work from the raw rows to the finished report. What has to be gone before anything’s added up?',
    ],
    [
      'WHERE sees single rows, and HAVING sees finished groups.',
      'First throw out, then group, then filter the groups, then sort.',
    ],
    'First, there have to be rows.|Then single rows are thrown out.|The rest is put into groups.|Now whole groups are thrown out.|At the very end, it’s sorted.',
  ),
  lesson(
    [
      page(
        'The address in four places',
        `You’ve written a friend’s address in your calendar, on a slip of paper, in your phone and on the fridge. They move. Where do you change it? In three of the four places. Six months later, a letter goes to the old address.

[[Normalization|normalization]] is the simple idea behind the cure: write each fact down *once*, and point to it from everywhere else.`,
        links('Invoice 1|Invoice 2|Invoice 3', 'Customer 7: ann@…', '0>0|1>0|2>0'),
      ),
      page(
        'Three kinds of trouble',
        `If a fact’s stored many times, three things can happen. They even have names.

You don’t have to know the names. But you should be able to come up with an example for each.`,
        tiles(
          'Changing=You forget one place, and now there are **two truths**.|Adding=A new customer without an invoice? There’s **no place** for them.|Deleting=You delete the last invoice, and **the customer’s gone, too**.',
        ),
      ),
    ],
    [
      page(
        'Is a copy always bad?',
        `On an old invoice, there’s the price at that time. Today, the product costs more. Should the invoice only point to the product?

So ask yourself: *is it the same fact, or a different one that only happens to look the same?*`,
        query(
          `-- The lamp was 20 dollars back then. Today it's 25.
SELECT thing, things.price AS price -- try orders.price
FROM orders
JOIN things ON things.name = orders.thing;`,
          'Look at what was paid: use `orders.price`.',
          'things.price ~> orders.price',
          '/^lamp \\| 20$/',
          `orders(thing, price): lamp, 20
things(name, price): lamp, 25`,
        ),
      ),
      page(
        'When you do it on purpose',
        `A page shows a post along with the number of likes. Do you count a million rows each time? You could simply store the number with the post.

That’s *denormalizing*: a copy, on purpose, so that reading is faster. The price is that you have to keep it up to date. A good answer is therefore: *normalize first. And where measuring shows that it’s too slow, copy on purpose.*`,
        versus('One home: Always right; More joins', 'Copies: Quick to read; Must be kept in step'),
      ),
    ],
    [],
    [
      'The same email is on fifty invoices. Somebody changes it, and the program crashes halfway through. What’s in the table now?',
      'What belongs to this one invoice, and what belongs to the customer? Of the customer, you only need to know who it is.',
    ],
    [
      'If a fact is there fifty times, it can be wrong in fifty ways.',
      'Each fact gets one home, and everyone else only refers to it.',
    ],
  ),
  lesson(
    [
      page(
        'How a phone book is sorted',
        `First by last name, and within a name, by first name. *All the Millers?* One page. *Paul Miller?* You’ll have him in ten seconds. *Everyone called Paul?* Good luck. You’d have to read the whole book.

An [[index]] on two columns works exactly like that. It’s one single sorted list, and not two.`,
        stack('Miller, Anna|Miller, Paul|Moore, Kim|Moore, Paul', 1),
      ),
      page(
        'Which way around?',
        `Here are the same four entries, sorted in two ways. You’re looking for all of Moore’s.

A rule of thumb: columns that you check with *=* come first. The one with a range, such as a date, comes last.`,
        compare(
          'Name, then year=Moore 2024 and Moore 2025 are **next to each other**.',
          'Year, then name=They’re **scattered**. You have to skip something in between.',
          strip('Mill 24|Mill 25|Moo 24|Moo 25', [2, 3]),
          strip('Mill 24|Moo 24|Mill 25|Moo 25', [1, 3]),
        ),
      ),
    ],
    [
      page(
        'Do I need a second index?',
        `You already have one on *(name, year)*. Now you need one for *name* alone. What do you do?

In real life, there are often three or four indexes too many. Every one of them has to be updated with each change.`,
        query(
          `CREATE INDEX by_both ON sales (shop, day);
EXPLAIN QUERY PLAN
-- The same index helps with one column and with both.
SELECT * FROM sales WHERE shop = 'B';`,
          "Search by both: `shop = 'B' AND day = 3`.",
          "WHERE shop = 'B' ~> WHERE shop = 'B' AND day = 3",
          '(shop=? AND day=?)',
          'sales(shop, day): A, 1; B, 2; B, 3',
        ),
      ),
      page(
        'When the answer’s already in there',
        `What if the query wants only the name and the year? Both are in the index. Then the database doesn’t even have to look in the table.

That’s called a [[covering index]]. It’s one of the most effective tricks there is, since the slow part is usually jumping back and forth between index and table. If you’re asked how to make a query *really* fast, mention it.`,
        steps('Query|Index: the answer is here|No trip to the table'),
      ),
    ],
    [],
    [
      'An index on two columns is sorted like a phone book: first by one, then by the other. For which questions does this order help?',
      'Which order puts exactly the two you want next to each other? Write the four pairs down, sorted.',
    ],
    [
      'An index helps from left to right. The first column is the key to all the others.',
      'Whatever’s next to each other in the index can be read in one go.',
    ],
    'All of shop 7 is in one block.|One block, and in it, sorted by date.|March is scattered across all the shops.',
  ),
  lesson(
    [
      page(
        'Looking up words in a book',
        `You need three terms from a textbook. You look in the index, jump to three pages, and you’re done. Now you need *every page with the word “the”*. Would you use the index? You’d be faster if you simply read the book.

Databases decide the same way. If a [[full scan]] is cheaper, they ignore your [[index]], and they’re right.`,
        bars('3 pages by index|All pages by index|Read the book', [3, 90, 30], 'Minutes'),
      ),
      page(
        'Where does it tip?',
        `Reading the table takes 100 ms, no matter what. With the index, each row costs 0.02 ms.

The share of rows that match is called [[selectivity]]. It’s the first thing to ask about when an index isn’t being used.`,
        dial(
          'Rows',
          '10|100|*1000|5000|20000',
          (n) =>
            'With {} matching rows, the index takes **' +
            fmt(n * 0.02) +
            ' ms**, and the scan 100. ' +
            (n * 0.02 < 100 ? 'The index wins.' : n * 0.02 > 100 ? '**The scan wins.**' : 'It’s a tie.'),
        ),
      ),
    ],
    [
      page(
        'Or it can’t use it at all',
        `Sometimes, there’s a matching index, and it’s of no use because of how the question’s asked.

What these have in common: the index is sorted by the *stored* value, and you’re asking for something else.`,
        tiles(
          'LOWER(name) should be ‘ann’=It’s sorted by *name*, not by *LOWER(name)*.|name ends in ‘son’=Without the **beginning**, the order’s no help.|phone (text) should be 5550199 (a number)=Text compared with a number. **Everything has to be converted.**',
        ),
      ),
      page(
        'Ask the database',
        `You don’t have to guess. With *EXPLAIN* in front of the query, the database shows you its [[query plan]].

*Seq Scan* means it reads everything. *Index Scan* means it jumps. If it’s a scan and you expected a jump, check three things: how many rows match, whether the condition fits the index, and whether the statistics are up to date. It’s always the same three.`,
        code(
          'EXPLAIN SELECT * FROM orders\nWHERE customer = 7;\n\nSeq Scan on orders\n  Filter: (customer = 7)',
          [3],
          'PostgreSQL',
        ),
      ),
    ],
    [],
    [
      'Fetching many rows one at a time means jumping back and forth. How does that compare with reading everything once, from front to back?',
      'Set both costs equal. How many rows can the index fetch before it costs as much as a full scan?',
    ],
    [
      'With an index, every row costs a jump. If there are many, reading everything is cheaper.',
      'There’s a tipping point, and you can calculate it.',
    ],
  ),
  lesson(
    [
      page(
        'Shopping with a list',
        `You need twelve things. Would you drive to the store twelve times, buy one thing each time, and drive home? Each trip takes only ten minutes. *But it’s only ten minutes!* you’d say, twelve times.

This happens in programs constantly, and it has a name: [[N + 1]]. One query for the list, and N more for the details.`,
        runs('Trip:list 1 2 3 4 5 6 …'),
      ),
      page(
        'Where does it come from?',
        `Nobody writes it on purpose. It’s hidden behind an innocent line.

Libraries that turn tables into objects load what’s missing *in secret*. It’s practical, until there’s a loop around it.`,
        code(
          'posts = Post.all()            # 1 query\nfor post in posts:\n    print(post.author.name)  # +1 each',
          [2],
          'It looks harmless',
        ),
      ),
    ],
    [
      page(
        'With test data, it’s fine',
        `You’ve got 5 posts on your laptop. Your customer has 500.

And the database is no longer on your laptop, but on another computer. Each question has to travel.`,
        dial(
          'Posts',
          '5|50|*500',
          (n) =>
            'With {} posts, there are **' +
            (n + 1) +
            '** queries. At 2 ms each, that’s **' +
            ((n + 1) * 2).toLocaleString('en-US') +
            ' ms**.',
          (n) => bars('One by one|All at once', [(n + 1) * 2, 4], 'Milliseconds', '', 1002),
        ),
      ),
      page(
        'How do you catch it?',
        `The list of slow queries is empty. Every single one takes 2 ms. That’s what makes it so tricky.

So count the queries *per page*. Many frameworks can show that. If you see the same query 40 times with only the number changed, you’ve found it. In an interview, say how you’d *find* it, not only how you’d fix it. Hardly anyone does.`,
        code(
          'SELECT … FROM authors WHERE id = 1\nSELECT … FROM authors WHERE id = 2\nSELECT … FROM authors WHERE id = 3\nSELECT … FROM authors WHERE id = 4',
          [0, 1, 2, 3],
          'A pattern you’ll recognize',
        ),
      ),
    ],
    [
      page(
        'SQL in one minute',
        `Four short sentences to take with you into the interview, one for each trap.

So far, everybody’s only been reading. Now several people write at once. Time for transactions.`,
        tiles(
          'NULL=Unknown. Never **certainly equal**.|Left join=The condition goes in the **ON**.|Two lists on one order=They **multiply**. Add up first.|Index on (a, b)=Helps with a, and with a and b. **Not with b alone.**',
        ),
      ),
    ],
    [
      'One query for a list, then one more for each item. It works fine with test data, and then the real list arrives. Don’t forget the first one.',
      'You’ve got three trips, and the first one is for the posts. How do you spread the rest over two?',
    ],
    [
      'Every query is quick. It’s the number of them that makes it slow.',
      'Ask for many at once, and the number of trips stays small.',
    ],
  ),
]
