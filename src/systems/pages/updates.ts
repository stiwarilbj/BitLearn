import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  branch,
  choose,
  code,
  compare,
  dial,
  formula,
  lanes,
  lesson,
  note,
  page,
  sim,
  story,
  strip,
  table,
  talk,
  tiles,
  venn,
  versus,
} from '../../read/model.ts'

export const updates = [
  lesson(
    [
      page(
        'Two people, one shopping list',
        `The list on the fridge says *milk*. Ana copies it, adds *bread* and hangs up the new list. At the same time, Ben has copied the old one, added *eggs*, and hangs his over hers.

The list now says *milk, eggs*. Ana’s bread is gone. Nobody crossed it out, and nobody made a mistake.`,
        lanes('Ana|Fridge|Ben', '1>0 milk|1>2 milk|0>1 milk, bread|2>1 milk, eggs'),
      ),
      page(
        'Read, change, write',
        `This is a [[lost update]]. It happens whenever a program reads a value, changes it on its own, and writes the *whole* result back. Between reading and writing there’s a gap, and somebody else may slip into it.

The shorter the gap, the rarer the accident. That makes it worse in a way, because you’ll never see it while testing.`,
        dial(
          'Updates per second',
          '1|10|*50|100',
          (n) =>
            `If each update takes 5 ms and {} arrive per second, about **${fmt(100 * (1 - Math.exp(-n * 0.005)))}%** of them have company while they work.`,
        ),
      ),
    ],
    [
      page(
        'Say what you want, not the result',
        `Two people count laps on two phones without a connection. If each phone stores only the total, the later total replaces the earlier one, and a lap disappears. Try it.

Often there's an easy fix. Don't send *the total is now 6*. Send *I added one*. Then both messages can be true at the same time. If each phone keeps its own count, nothing needs to be replaced.`,
        sim(
          'merge',
          { kind: 'plain' },
          'Add a lap on each phone and let them meet, without losing one.',
          'changes>=2 merges>=1 lost=0',
        ),
      ),
      page(
        'Lock it or check it',
        `When the change is more complicated, there are two schools. The [[pessimistic]] one locks the value first, so that nobody else can touch it. The [[optimistic]] one doesn’t lock, but checks at the end whether anybody was there.

Locks are good when conflicts are common. Checking is better when they’re rare, since nobody ever has to wait.`,
        python(
          `others = 30  # people editing the same page, try 1

lock_cost = 10  # everyone waits a little, every time
retry_cost = 8 * others  # more people, more repeated work
print("locking:", lock_cost, " checking:", retry_cost)
print("cheaper:", "locking" if lock_cost < retry_cost else "checking")`,
          'Make conflicts rare: set `others` to `1`.',
          'others = 30 ~> others = 1',
          'cheaper: checking',
        ),
      ),
    ],
    [],
    [
      '',
      'A has to look again before it can try again. Which value should its new calculation be based on?',
    ],
    [
      'If two people calculate from the same old value, the second write erases the first.',
      'After a conflict, read the new value and calculate again instead of sending the old result.',
    ],
    'Reading does no harm.|Ben starts from the same number.|Ann’s click is counted.|Ann’s 6 is replaced by another 6.',
  ),
  lesson(
    [
      page(
        '“I started from page 6”',
        `You and a colleague edit a contract. You agree on a rule: whoever hands in a change says which version they started from. If the contract has moved on, the change comes back with a note. *Please look at version 7 first.*

It’s a bit annoying. It’s a lot better than losing a paragraph without noticing.`,
        talk(
          'Ana: My edit of version 6.|Store: Saved as version 7.|Ben: My edit of version 6.|Store: No, we’re at 7. Please look again.',
        ),
      ),
      page(
        'Compare and set',
        `In software, this rule is called [[compare and set]]. You send the new value along with the version you expect. The store compares and sets in one step.

If the version matches, the change goes in and the number goes up. If it doesn’t, nothing happens at all.`,
        code(
          'UPDATE pages\nSET text = :new, version = 7\nWHERE id = 12\n  AND version = 6',
          [3],
          'No row changed? Then someone was faster',
        ),
      ),
    ],
    [
      page(
        'What to do after a no',
        `Sending the same request again is pointless. The version won’t go back to 6. You have to read the current version, apply your change to *that*, and try again.

A program can often do this alone. *Add one* works on any number. *Rewrite this paragraph* needs a person.`,
        story(
          'Refused=You sent “based on 6”, and it’s at 7.|Read again=Get version 7, with Ana’s change in it.|Redo=Apply your own change to version 7.|Send=“Based on 7.” Accepted, now it’s version 8.',
        ),
      ),
      page(
        'When everyone wants the same thing',
        `If a hundred clients change the same value at the same moment, only one of them succeeds. The other 99 start over, and again only one gets through. Most of the work is wasted.

That’s the weak side of the optimistic way. For a value like that, use a queue, a lock or *add one*.`,
        dial(
          'Clients at the same time',
          '2|10|*50|100',
          (n) =>
            `If {} clients all try at once and repeat until they succeed, it takes up to **${((n * (n + 1)) / 2).toLocaleString('en-US')}** attempts for ${n} changes.`,
        ),
      ),
    ],
    [
      page(
        'You’ve used it on the web',
        `Websites have this built in. A server can send an *ETag* along with a page, which is a kind of version. When you save, your browser sends it back: *change this only if the tag is still the same*.

If somebody was faster, you get error 412, *precondition failed*. It’s one of the more polite errors.`,
        lanes(
          'Browser|Server',
          '0>1 Get page|1>0 Page, tag abc|0>1 Save if still abc|1>0 412: it’s xyz now',
        ),
      ),
    ],
    [
      '',
      'An edit is accepted only if it’s based on exactly version 9. Lower ones are outdated, and higher ones can’t be right.',
    ],
    [
      'An edit goes through only if it was based on the version that’s still current.',
      'Only edits that name the current version pass the check.',
    ],
    'Nothing has happened since then.|Someone else has saved in between.|A version that doesn’t exist yet can’t be the base.',
  ),
  lesson(
    [
      page(
        'Two drafts on the desk',
        `You wrote a draft and sent it to two friends. Both send it back with corrections. Which one do you keep? If you just take the one that arrived last, half of the corrections are lost.

A good assistant would put *both* on your desk with a note: *these were made separately, please have a look*.`,
        branch('Draft{Ana’s version{Merged};Ben’s version}'),
      ),
      page(
        'Keeping siblings',
        `Some stores do that. They use [[vector clocks|vector clock]] to see that neither version includes the other. Then they keep both, and call them [[siblings]].

The next reader gets both and has to settle it. It’s more work for the program, and nothing disappears behind its back.`,
        story(
          'Base=Everyone has version [2, 2].|Two edits=Rome saves [3, 2]. Oslo saves [2, 3].|They meet=Each is ahead once. Keep both.|Next reader=Gets both, merges them and saves [4, 3]. The siblings are gone.',
        ),
      ),
    ],
    [
      page(
        'What does merging mean?',
        `The store can’t know what your data means. For a shopping cart, you put both lists together. For a calendar, you keep both appointments and show that they overlap. For a price, you ask somebody.

So merging is part of *your* program. It’s worth writing it before the first conflict happens.`,
        tiles(
          'Shopping cart=Take everything that’s in either cart.|Vacation days taken=Collect both entries, then count.|Product price=Don’t guess. Ask the person in charge.',
        ),
      ),
      page(
        'When siblings multiply',
        `If nobody ever merges, the siblings pile up. Every reader gets all of them, and the record grows and grows.

That usually means that the program writes without having read first. It never says *I’ve seen these*, so the store has to keep everything.`,
        python(
          `read_first = False  # try True
siblings = []

for write in range(1, 6):
    if read_first:
        siblings = []  # I've seen these, my text replaces them
    siblings.append("text " + str(write))
print("siblings:", len(siblings), siblings)`,
          'Read before you write: set `read_first` to `True`.',
          'read_first = False ~> read_first = True',
          'siblings: 1',
        ),
      ),
    ],
    [
      page(
        'Removing is the hard part',
        `You delete an item from your cart on your phone. Your laptop still has the old cart. When the two are merged by *take everything*, the item is back. A famous online store had exactly this bug.

To delete something for good, you have to remember *that it was deleted*. That note is called a [[tombstone]], and we’ll use one soon.`,
        strip('book|pen|lamp', [1], 'both|deleted here|both'),
      ),
    ],
    [
      'Compare the two lists entry by entry. If each is ahead in one place, ask what would be lost by throwing one away.',
      'A version is covered if the merged list is at least as large in every position. One larger entry means there’s something new in it.',
    ],
    [
      'If neither version contains the other, a careful store keeps both until someone merges them.',
      'A merged version replaces everything that it already contains and nothing else.',
    ],
  ),
  lesson(
    [
      page(
        'The easiest rule there is',
        `Two versions, two timestamps. Keep the later one and throw the other away. That’s [[last writer wins]]. It takes one line of code, it needs no merging, and every copy ends up with the same value.

No wonder it’s so popular. In several well-known databases, it’s the default.`,
        code('def merge(a, b):\n    return max(a, b, key=stamp)', [1], 'That’s the whole thing'),
      ),
      page(
        "What's thrown away",
        `Write something on both phones, and then let them meet. Each phone was told *saved*. One of the two notes is gone now, and nobody has seen a warning.

The rule never says *conflict*. If two people save different fields of the same profile at the same time, one of the two saves vanishes in just the same way. It also depends on clocks, and you know what those are like.`,
        sim(
          'merge',
          { kind: 'last' },
          'Write a new note on each phone, let them meet, and see whose note is left.',
          'lost>=1',
        ),
      ),
    ],
    [
      page(
        'When it’s perfectly fine',
        `Sometimes only the latest value matters, and losing the one before it is no loss. The position of a delivery van is a good example. So is *last seen at*, or a cached copy that can be computed again.

The question is always: *would anybody miss the value we throw away?*`,
        choose('a van’s position|a bank balance|a user’s theme', [
          'Last writer wins for {}: **fine**. The old position is useless anyway.',
          'Last writer wins for {}: **a disaster**. A deposit could disappear.',
          'Last writer wins for {}: **fine**. At worst, they pick it again.',
        ]),
      ),
      page(
        'Make it a little safer',
        `You can reduce the risk from bad clocks. Combine the time with a counter that never goes back, so that a machine always stamps higher than anything it has *seen*. That’s an old friend: the [[Lamport clock]], with a watch.

Then a change that was made after reading another one always wins over it, even if the clock is slow.`,
        story(
          'Ana saves=Her stamp is 10:03.|Ben reads it=Ben’s clock says 10:00, but he has seen 10:03.|Ben saves=His stamp must be higher than anything he’s seen: 10:03 and one tick.|Merge=Ben’s later change wins, as it should.',
        ),
      ),
    ],
    [],
    [
      '',
      'The higher stamp wins, and if they’re equal, A wins. So B’s clock has to be strictly ahead of 15.',
    ],
    [
      'The latest timestamp wins, and that isn’t always the latest change.',
      'A small clock correction can change who wins, without anyone editing anything.',
    ],
  ),
  lesson(
    [
      page(
        'Data that can’t disagree',
        `Everyone in the family has a list of films they’ve seen together. When two lists meet, you copy over what’s missing. It doesn’t matter who starts, how often you do it or in which order. In the end, all the lists are the same.

A data type with this property is called a [[CRDT]]. It needs no leader, no votes and no waiting.`,
        venn('Ana', 'Both', 'Ben', 'lbr'),
      ),
      page(
        'Three tests for a merge',
        `What makes this work? The merge has to pass three small tests. If it does, every copy ends up at the same result, whatever the network does to the messages.

Putting two sets together passes all three. Adding two numbers fails the last one.`,
        tiles(
          'Order doesn’t matter=A with B gives the same as B with A.|Grouping doesn’t matter=First A and B, then C. Or first B and C, then A.|Repeating doesn’t matter=Merging with the same thing twice changes nothing.',
        ),
      ),
    ],
    [
      page(
        'Work offline, meet later',
        `That’s what makes notes apps and shared documents work on a plane. You write, your colleague writes, and nobody asks for permission. As soon as there’s a connection, the two copies exchange what they have.

There’s no question about who’s right. Everything both of you did is in there.`,
        story(
          'Together=Both phones have {milk}.|Offline=You add bread. Your partner adds eggs.|Meet=The phones exchange their lists.|Same=Both have {milk, bread, eggs}, whoever sent first.',
        ),
      ),
      page(
        'A set that never forgets',
        `There’s one thing this simple set can’t do: remove something. If you delete *milk* on your phone, the next merge brings it back from the other one. *It’s in one of the lists, so it belongs in the result.*

There are ways around it, and each costs some extra bookkeeping. That’s the subject of the lesson after next.`,
        python(
          `can_be_removed = False  # try True (people who go offline)
here, there = {"Ann", "Bo"}, {"Ann", "Bo"}

if can_be_removed:
    here.discard("Ann")
merged = here | there
print(sorted(merged))
if can_be_removed:
    print("Ann is still listed, that's wrong")`,
          'Track who’s online instead: set `can_be_removed` to `True`.',
          'can_be_removed = False ~> can_be_removed = True',
          'Ann is still listed',
        ),
      ),
    ],
    [],
    [
      'Put both sets together and count each color once, no matter how many replicas have it.',
      'Everything that either side has belongs in the merged set. An item that both have still appears once.',
    ],
    [
      'Merging by union keeps everything exactly once, in whatever order the sets arrive.',
      'A set that only grows keeps every item from every replica.',
    ],
  ),
  lesson(
    [
      page(
        'Counting visitors at two doors',
        `A museum has two doors with a guard at each. If both write into *one* book, they get in each other’s way. So each guard has their own tally. How many visitors today? Add both tallies.

Nobody has to agree on anything while people are coming in.`,
        note('Today', 'North door: 41|South door: 27|Together: 68'),
      ),
      page(
        "Why you can't just add",
        `Now the guards send each other their numbers now and then, and messages can arrive twice. If you *add* whatever comes in, a repeated message counts twice.

But a tally only ever goes up. So keep the *larger* number for each door. An old or repeated message can't do any harm. That's what these two phones do. Let them meet as often as you like, and the total stays right.`,
        sim(
          'merge',
          { kind: 'counter' },
          'Add laps on both phones and let them meet twice. Is the total still right?',
          'changes>=4 merges>=2 lost=0',
        ),
      ),
    ],
    [
      page(
        'Merge two copies',
        `Each copy is a list with one number per replica. To merge, go through the columns and take the larger one. The total is the sum.

Does it look familiar? It’s a [[vector clock]], used for counting visitors and not for keeping order.`,
        dial(
          'North door, according to copy B',
          [30, 50, 38],
          (n) =>
            `Copy A says north 41, south 20. Copy B says north {}, south 27. Merged: north ${Math.max(41, n)}, south 27, so **${Math.max(41, n) + 27}** visitors.`,
        ),
      ),
      page(
        'Counting down',
        `What if visitors leave? If a column can go down, *take the larger one* is wrong. So use two counters, one for coming and one for leaving. Both only go up, and you subtract at the end.

It’s a common pattern. If something can’t be merged, split it into parts that can.`,
        formula('26:inside|=|68:came in|−|42:left'),
      ),
    ],
    [
      page(
        'The price: you can’t set a limit',
        `The fire department says that at most 100 people may be inside. Can the guards make sure of that without talking? No. Each sees only their own door plus some old news from the other.

A counter like this always adds up *in the end*. It can’t stop the hundred-and-first visitor.`,
        python(
          `own_limit = 100  # what each door allows, try 50
arriving = {"A": 70, "B": 60}

inside = 0
for door, people in arriving.items():
    # A guard sees only their own door.
    inside += min(people, own_limit)
print("inside:", inside, "of 100 allowed")`,
          'Hand out places in advance: set `own_limit` to `50`.',
          'own_limit = 100 ~> own_limit = 50',
          'inside: 100',
        ),
      ),
    ],
    [
      '',
      'Take the larger number in each column, and then add up the columns. Don’t add the two totals.',
    ],
    [
      'If everyone counts in their own column, merging can’t count anything twice.',
      'The merged total is the sum of the largest number in each column.',
    ],
  ),
  lesson(
    [
      page(
        'Which “milk” did you cross out?',
        `You cross *milk* off the shopping list, because you’ve bought it. At the same moment, your partner notices that you’ll need more, and writes *milk* on their copy. Should it be on the list after the two are merged?

Of course it should. You crossed out the *old* milk. You knew nothing about the new one.`,
        versus('You: Cross out the milk you know', 'Your partner: Adds a new milk'),
      ),
      page(
        'Give every addition a name tag',
        `The trick is to give each addition its own tag. It isn't *milk* that goes on the list but *milk, tag a0*. If you remove it, you remove that tag and nothing else.

Somebody else's new milk has another tag. Your removal never mentions it, so it stays. Both wishes were respected: the old milk is gone, and the new one is on the list.`,
        sim(
          'merge',
          { kind: 'set' },
          'Remove the milk on the left. On the right, remove it and add it again. Then let them meet.',
          'changes>=3 merges>=1',
        ),
      ),
    ],
    [
      page(
        'Remember what’s gone',
        `Your phone removes tag *a*. Then an old copy shows up that still contains it. Is this a new milk? No, but your phone can only know that if it *remembers* removing it.

That memory is a [[tombstone]]. It takes up space for something that doesn’t exist, and that’s the price for it staying dead.`,
        compare(
          'Without a tombstone=The old copy brings tag a back. The milk rises from the dead.',
          'With a tombstone=“a was removed.” The old copy can’t bring it back.',
          strip('a', [0], 'back again'),
          strip('a removed', [0], 'stays gone'),
        ),
      ),
      page(
        'When can you throw it away?',
        `Only when every copy has heard about the removal. If one phone was in a drawer for three months, that takes a while.

Many systems simply set a limit: a tombstone lives for ten days. Whoever was offline longer than that has to start with a fresh copy.`,
        dial(
          'Days a tombstone is kept',
          [1, 30, 10],
          (n) =>
            `A phone was offline for 14 days. If tombstones live for {} ${n === 1 ? 'day' : 'days'}, deleted items ${n >= 14 ? '**stay deleted**' : '**may come back**'} when it returns.`,
        ),
      ),
    ],
    [],
    [
      'The removal knew about one of the two tags only. What happens to the tag it had never heard of?',
      'The removal takes out exactly the tags it has seen. Cross those out and look at what’s left.',
    ],
    [
      'A removal deletes only what it has seen, so an addition made at the same time survives.',
      'An item stays in the set as long as at least one of its tags is alive.',
    ],
  ),
  lesson(
    [
      page(
        'Everyone agrees, and it’s still wrong',
        `Two shops share one last lamp. The line between them is down, and each sells it. When the connection is back, their counters merge beautifully: *two lamps sold*. Both shops agree.

There was only one lamp. The data is consistent, and the world isn’t.`,
        lanes('Shop A|Lamp|Shop B', '0>1 Sold!|2>1 Sold!|1 Sold twice'),
      ),
      page(
        'Rules that need a conversation',
        `Some rules survive a merge. *Every order has a date*: if it’s true on both sides, it’s true afterward. Others don’t. *At most one lamp* can be true on both sides and false together.

Look out for words like *at most*, *unique* and *never below zero*. They need somebody to coordinate.`,
        tiles(
          '“Every user has a name”=Safe to merge. Each side can check it alone.|“Usernames are unique”=Not safe. Both sides could give out the same one.|“The balance is never negative”=Not safe. Both sides could spend the same money.',
        ),
      ),
    ],
    [
      page(
        'Share it out in advance',
        `You don’t have to talk for every sale. Talk *once* and divide the stock. Shop A may sell 5, shop B may sell 3. From then on, each works alone, and together they can’t sell more than 8.

The downside is that one shop may be sold out while the other still has some.`,
        dial(
          'Shares for shop A, out of 8',
          [0, 8, 5],
          (n) =>
            `Shop A may sell {}, and shop B may sell **${8 - n}**. If 6 customers come to A and 2 to B, **${Math.max(0, 6 - n) + Math.max(0, 2 - (8 - n))}** go home empty-handed.`,
        ),
      ),
      page(
        'Or sell too much, on purpose',
        `There’s a third way, and airlines have used it for decades. Sell without checking, and make it up to people if it goes wrong. An apology and a voucher can be cheaper than coordinating every sale.

It’s not a technical decision. It depends on what being wrong costs, and who pays for it.`,
        python(
          `apology = 10  # cost of telling someone "sorry", try 5000
mistakes_per_year = 20
asking_costs = 3000  # slower sales, per year

risk = apology * mistakes_per_year
print("apologies:", risk, " asking:", asking_costs)
print("ask before every sale" if risk > asking_costs
      else "sell now, say sorry sometimes")`,
          'Sell something you can’t replace: set `apology` to `5000`.',
          'apology = 10 ~> apology = 5000',
          'ask before every sale',
        ),
      ),
    ],
    [
      page(
        'Coordinate only what needs it',
        `Look at your data and divide it in two. A large part can be merged: likes, comments, views, carts. A small part has hard limits: stock, seats, names, money.

Use the relaxed tools for the first part and the strict ones for the second. It’s the same advice as in the unit on consistency, and by now you know how to do both.`,
        table(
          'Kind of data,Good tool/Likes and views,A counter that merges/Shared notes,A CRDT/Stock,Shares or a single owner/Usernames,Consensus',
        ),
      ),
    ],
    [
      'Both counters will match after the merge. That’s not the question. What rule about the real world could two offline shops still break?',
      'Rights that have been given out can’t be given out again. Subtract what the others hold.',
    ],
    [
      'Merging makes copies agree, but it can’t enforce a limit that needs both sides.',
      'If you divide the stock into separate shares, everyone can sell alone and nobody oversells.',
    ],
  ),
]
