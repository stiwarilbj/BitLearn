import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  code,
  dial,
  formula,
  labels,
  lanes,
  lesson,
  links,
  page,
  runs,
  shelf,
  sim,
  story,
  strip,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const caches = [
  lesson(
    [
      page(
        'The fridge',
        `You don’t go to the supermarket for every glass of milk. You keep some in the fridge. It’s small, but it’s close, and it holds exactly what you need all the time.

A [[cache]] is a processor’s fridge. If the data’s in there, it’s called a [[hit]]. If it isn’t, that’s a [[miss]], and someone has to go to the store: main memory.`,
        shelf('Register:1|Cache:3|Memory:7|SSD:10'),
      ),
      page(
        'Why does it work at all?',
        `The cache is a thousand times smaller than memory. You’d think that you’d almost never find anything in there. In practice, it’s a hit in more than 95 of 100 cases.

This habit of programs is called [[locality]]. If it didn’t exist, the computer you’re using would be fifty times slower.`,
        tiles(
          'A loop with a counter=The counter is read **again and again**. It’s in the cache after the first time.|A list, from front to back=The next element is **right next to** the last one.|A function that’s called often=Its instructions are always **the same ones**.',
        ),
      ),
    ],
    [
      page(
        'What happens on a miss?',
        `This is a memory with 64 numbers and a small cache for 16 of them. Tap a number to read it. If it isn't in the cache, the processor fetches it, passes it on, and keeps a copy at the same time.

It even takes along the neighbors on the same line. Nobody has to tell the cache what's important. It simply keeps whatever was used last. Read the same few numbers again and again, and you never have to go to memory.`,
        sim(
          'cache',
          { size: 16, ways: 1, block: 4, walk: 'rows' },
          'Choose numbers so that at least six reads are hits, with no more than two misses.',
          'hits>=6 misses<=2',
        ),
      ),
      page(
        'Measured, not claimed',
        `Here’s how long a single read took on an ordinary server. Only the amount of data was different.

With 16 kilobytes, everything was in the fastest cache. With 256 megabytes, nearly every read went to main memory. The program was the same. It was just 140 times slower, because its data didn’t fit any more.`,
        bars('16 KB|256 KB|4 MB|256 MB', [1.3, 4.7, 34, 183], 'Nanoseconds per read, measured'),
      ),
    ],
    [
      page(
        'You never see it',
        `The remarkable thing about a cache is that no program knows about it. There’s no instruction for *put this in the cache*. You read from memory, and sometimes it’s faster.

That’s convenient, and it’s dangerous. If your program is slow because of its caches, nothing tells you. You have to know that they’re there, and what they like. That’s what this unit is for.`,
        lanes(
          'Program|Cache|Memory',
          '0>1 Read 40|1>2 Not here|2>1 Here it is|1>0 It says 7|0>1 Read 40|1>0 It says 7',
        ),
      ),
    ],
    [
      'A cache keeps recently used data close by. Just how much closer is easy to underestimate. Which of these places is part of the core itself?',
      'The index starts at 0. A hit needs an address that’s been read before and hasn’t been pushed out since.',
    ],
    [
      'Every step further away costs many times as much.',
      'The first visit is always a miss. The second one pays off.',
    ],
    'It’s inside the core itself.|It’s right next door.|It’s outside the chip.|It’s a completely different device.',
  ),
  lesson(
    [
      page(
        'Buying a six-pack',
        `You’re thirsty and go to the store. Do you buy one bottle? You buy a six-pack, since you’re there anyway. The way there takes much longer than carrying five more.

A cache does the same. It never fetches a single byte. It always takes a block of 64, and it’s called a [[cache line]].`,
        strip('8|9|10|11|12|13|14|15', [1], '|asked for|||||||'),
      ),
      page(
        'Does it pay off?',
        `A program reads 64 numbers, one after the other. This cache fetches exactly one number at a time, and so there isn't a single hit. After all, nobody has been there before.

If a line holds eight numbers, only the first one has to wait. The other seven are already there when their turn comes. That's 88% hits, although you've never read any of them before. That's what being close is worth.`,
        sim(
          'cache',
          { size: 16, ways: 1, block: 1, walk: 'rows' },
          'Make the lines longer until at least 85% of the reads are hits.',
          'rate>=85',
        ),
      ),
    ],
    [
      page(
        'Why not larger blocks?',
        `If neighbors are so useful, why not fetch a whole kilobyte?

64 bytes have been the usual size for more than twenty years. It’s the compromise that everyone has settled on.`,
        python(
          `block = 4  # numbers in each block, try 32
used_from_each = 2  # your program jumps around

places = 64 // block
# Fewer blocks fit, and most of each one is never needed.
print("blocks:", places, " unused:",
      round(100 * (block - used_from_each) / block), "%")`,
          'Take blocks of `32`.',
          'block = 4 ~> block = 32',
          'unused: 94 %',
        ),
      ),
      page(
        'Neighbors by choice',
        `Suppose you store a million people. In one design, each person has all their data together: name, address, photo. In the other, there’s one long list for each property.

If you want to know the average age, the second one is much better. A line then holds sixteen ages instead of one age and a piece of a photo. It’s the same information, only sorted differently.`,
        versus(
          'Person by person: age; name; address; photo',
          'List by list: age 1; age 2; age 3; age 4',
        ),
      ),
    ],
    [],
    [
      'When a byte is fetched, its neighbors come along. A cache always moves whole lines. In which line does address 9 lie?',
      'The first line has four bytes, beginning with 0. Which byte is the first one that isn’t in it?',
    ],
    [
      'You ask for one byte and get its whole neighborhood.',
      'A new trip is needed only when you leave the line.',
    ],
    'It’s in the line before.|The line starts here.|This is the one you asked for.|It came along for free.|The last one in the line.|The next line starts here.',
  ),
  lesson(
    [
      page(
        'Street and house number',
        `An address on a letter has several parts: the street, the house, the floor. Each part narrows it down.

An address in memory can be read in the same way. The lowest bits say which byte *within* a line is meant. That’s the [[block offset]]. The rest says which line it is.`,
        strip('1|0|1|1|0|1|1|0', [4, 5, 6, 7], '||line|||which|byte|'),
      ),
      page(
        'Two results of one division',
        `Lines are 16 bytes long. In which one is address 53, and where in there?

With powers of two, nobody has to divide. The last four bits are the remainder, and the rest is the quotient. It’s just a matter of cutting in the right place.`,
        dial(
          'Address',
          [0, 63, 53],
          (n) =>
            '{} ÷ 16 is **' +
            Math.floor(n / 16) +
            '**, remainder **' +
            (n % 16) +
            '**. So it’s line ' +
            Math.floor(n / 16) +
            ', byte ' +
            (n % 16) +
            '.',
          (n) => strip(n.toString(2).padStart(6, '0').split('').join('|'), [2, 3, 4, 5]),
        ),
      ),
    ],
    [
      page(
        'Why always powers of two?',
        `A line has 64 bytes, not 60. A page has 4,096, not 4,000.

That’s why you keep running into the same numbers in computing. Nobody chose them because they’re pretty.`,
        python(
          `size = 60  # try 64

# A power of two has a single 1 in it.
single = bin(size).count("1") == 1
print(bin(size), "- just cut the bits" if single
      else "- you'd have to divide for real")`,
          'Use blocks of `64` bytes.',
          'size = 60 ~> size = 64',
          'just cut the bits',
        ),
      ),
      page(
        'Two lines for one value',
        `A number with 8 bytes starts at address 60. The line ends at 63. So half of it is in one line, and the other half is in the next.

Then two lines have to be checked, and in the worst case, two are missing. That’s one more reason why compilers place values at tidy addresses. You’ve seen it before with alignment.`,
        runs('Line 0:- - - - a a a a|Line 1:b b b b - - - -', [], true),
      ),
    ],
    [],
    [
      'How many different positions are there within a line of 64 bytes? And how many bits do you need to tell them apart?',
      'Block 3 starts at 3 × 8. The offset says how far into the block you go, and it’s added to that.',
    ],
    [
      'The lowest bits choose the byte. The others say which block it is.',
      'An address is a block number and a position, written one after the other.',
    ],
  ),
  lesson(
    [
      page(
        'Mailboxes by last digit',
        `An office has 10 mailboxes and 300 employees. Rather than have a list, they decide: your mailbox is the last digit of your employee number. 47 goes to box 7, and so does 137.

You find every letter at once, without searching. But two people can end up with the same box. A cache like that is called [[direct-mapped]], and the digit is the [[set index]].`,
        links('No. 47|No. 137|No. 52', 'Box 2|Box 7', '0>1|1>1|2>0'),
      ),
      page(
        'Finding without searching',
        `Why this strict rule? You could just put each block wherever there’s space.

Searching a million places would take longer than going to memory. The rule is crude, but it’s instant.`,
        python(
          `fixed = True  # try False
places = 512

# One look, or a look at every single place
print("looks:", 1 if fixed else places)`,
          'Allow any place: set `fixed` to `False`.',
          'fixed = True ~> fixed = False',
          'looks: 512',
        ),
      ),
    ],
    [
      page(
        'Which bits?',
        `In a cache with 8 lines, the place is given by three bits of the block number.

It’s the lowest bits that count, not the highest. That way, neighbors go to different places and don’t get in each other’s way.`,
        dial(
          'Block',
          '3|11|*19|20|27',
          (n) =>
            'Block {} is ' +
            n.toString(2).padStart(5, '0') +
            '. The last three bits give **line ' +
            (n % 8) +
            '**.',
          (n) =>
            strip(
              Array.from({ length: 8 }, (_, i) => (i === n % 8 ? String(n) : '-')).join('|'),
              [n % 8],
              '0|1|2|3|4|5|6|7',
            ),
        ),
      ),
      page(
        'A mean pattern',
        `Imagine a program that reads two lists at the same time, one element from each in turn. As luck would have it, they’re exactly as far apart as the cache is large.

Then both always want the same line. Each one throws out the other, every single time. It’s a miss at every step, although the cache is nearly empty. Move one of the lists by a few bytes, and the problem’s gone.`,
        runs('Line 5:A B A B A B|Others:- - - - - -', [], true),
      ),
    ],
    [],
    ['', 'Block 3 goes to line 3. Which is the next number with the same remainder when divided by 4?'],
    [
      'If two blocks have the same remainder, they fight over the same place.',
      'The conflicts repeat at regular intervals, exactly as far apart as there are lines.',
    ],
    '4 ÷ 4 leaves no remainder.|8 ÷ 4 leaves none either.|5 ÷ 4 leaves 1.|10 ÷ 4 leaves 2.|2 is smaller than 4, so it stays.',
  ),
  lesson(
    [
      page(
        'Whose letter is it?',
        `In mailbox 7, there’s a letter. Is it yours? Employees 47, 137 and 207 all use this box. You have to look at the name on the envelope.

In a [[cache]], this name is called the [[tag]]. It’s simply the rest of the address, the part that isn’t needed for finding the place.`,
        strip('1|0|1|0|0|1|1|0', [0, 1, 2], '|tag||set||byte||'),
      ),
      page(
        'From an address to a hit',
        `It’s the same three steps for every read, billions of times per second.

All of it takes about a nanosecond. The data is even read at the same time as the tag is compared. If it turns out that the tag’s wrong, it’s thrown away.`,
        story(
          'Cut=The address is split into tag, set and offset.|Find=The set says where to look.|Compare=Is the tag there the same? Is the line valid?|Hit=If yes, the offset picks the byte.',
        ),
      ),
    ],
    [
      page(
        'Yesterday’s leftovers',
        `When you switch a computer on, there’s nothing sensible in the cache, just random bits. Or another program was here a moment ago.

It’s a single bit for 512 bits of data. Without it, you couldn’t trust anything in there.`,
        python(
          `valid = 0  # right after switching on, try 1
label = 5  # some random leftover

# Without this bit, garbage could look like a hit.
print("hit" if valid and label == 5 else "miss, fetch it")`,
          'Trust it: set `valid` to `1`.',
          'valid = 0 ~> valid = 1',
          'hit',
        ),
      ),
      page(
        'The hidden costs',
        `You buy a cache with 32 kilobytes. In truth, the chip has room for about 35. The rest is for tags, valid bits, and notes about who was used last.

The longer the lines, the fewer labels you need. That’s another reason for 64 bytes: with lines of 8 bytes, the labels would take up nearly as much room as the data.`,
        bars(
          '8 bytes|16 bytes|64 bytes|128 bytes',
          [80, 40, 10, 5],
          'Extra room for labels, in percent of the data',
        ),
      ),
    ],
    [],
    [
      'Two conditions have to be met for a hit. The label has to be the right one, and there has to be something real behind it.',
      'Tag, then set, then offset: each of them is a 2, and each takes up two bits. Write them one after the other.',
    ],
    [
      'The label alone proves nothing. The line has to be valid, too.',
      'Three small numbers in a row make a complete address.',
    ],
    'Right label, real contents.|The place is right, the tenant isn’t.|Only random bits that look right.',
  ),
  lesson(
    [
      page(
        'Two boxes for each digit',
        `In the office with the ten mailboxes, there’s trouble: 47 and 137 keep taking each other’s place. The solution? Two boxes for each digit.

Now both of them fit. A cache like this is called *two-way* [[associative]]. Each block still belongs to exactly one *set*, but within it, there are several places, the [[ways|way]].`,
        links('No. 47|No. 137|No. 52', 'Box 2 a|Box 2 b|Box 7 a|Box 7 b', '0>2|1>3|2>0'),
      ),
      page(
        'How many places are enough?',
        `One place is quick, but it causes conflicts. If a block could go anywhere, there’d be no conflicts, but you’d have to search everywhere.

Eight places come close to the ideal, and eight labels can still be compared at the same time.`,
        dial(
          'Ways',
          '1|2|4|*8|16',
          (n) =>
            'With {} way' +
            (n > 1 ? 's' : '') +
            ', about **' +
            { 1: 9.8, 2: 7.6, 4: 7.1, 8: 6.9, 16: 6.9 }[n] +
            ' of 100** reads miss, in one typical test.',
          (n) =>
            bars(
              'This one|Unlimited',
              [{ 1: 9.8, 2: 7.6, 4: 7.1, 8: 6.9, 16: 6.9 }[n] ?? 0, 6.8],
              'Misses in 100 reads',
              '',
              10,
            ),
        ),
      ),
    ],
    [
      page(
        'A real one',
        `Here’s how a common L1 cache is built. You can check the numbers yourself.

You now also know which bits do what: 6 for the byte, 6 for the set, and the rest is the label.`,
        labels(
          'row',
          '64 sets=The address says which one.|8 ways=Eight places in each set. All eight labels are compared at once.|64 bytes=The length of a line.|32 KB=64 × 8 × 64 = 32,768 bytes.',
        ),
      ),
      page(
        'What’s it worth to you?',
        `As a programmer, you’ll rarely think about ways. But there’s one situation in which you should: when many of your addresses are the same power of two apart.

An image with a width of 4,096 pixels, for example. If you go down a column, every pixel lands in the same few sets. After eight of them, it starts throwing them out. With a width of 4,100, the same program would run much faster.`,
        bars(
          'Width 4,096|Width 4,100',
          [95, 25],
          'Misses going down a column, in percent, as an example',
        ),
      ),
    ],
    [],
    [
      'Multiply three things: how many sets there are, how many places each has, and how many bytes fit in one place.',
      'With one way, it’s 8 × 16 = 128 bytes. How many of those do you need for 384?',
    ],
    [
      'The size is a simple product of three numbers.',
      'Each additional way is like one more complete, simple cache next to the others.',
    ],
  ),
  lesson(
    [
      page(
        'The missing wallet',
        `Usually, it takes you 10 seconds to leave the house. In one of twenty cases, you can’t find your wallet and look for ten minutes. On average? 40 seconds. That one case makes it four times as long.

With a cache, it’s just the same. You need three numbers: how long a hit takes, how often there’s a miss, and how much longer that takes.`,
        formula('4:hit time|+|5%:misses|×|200:penalty|=|14:cycles'),
      ),
      page(
        '99% is not almost 100%',
        `A hit takes 4 cycles, and a miss takes 200 more.

Look at the step from 1% to 2%. It seems tiny, but it makes everything a third slower.`,
        dial(
          'Misses, percent',
          '0|1|*2|5|10',
          (n) =>
            'With {}% misses, it takes 4 + ' + 2 * n + ' = **' + (4 + 2 * n) + ' cycles** on average.',
        ),
      ),
    ],
    [
      page(
        'Three ways to get better',
        `The formula has three numbers in it, and you can work on each of them.

Unfortunately, they pull in different directions. A larger cache misses less often, but it’s slower at each hit.`,
        tiles(
          'A shorter hit time=Make the cache **small and simple**.|Fewer misses=Make it **larger**, with more ways.|A smaller penalty=Put a **second cache** behind the first.',
        ),
      ),
      page(
        'Look at the average with care',
        `The average is 14 cycles. But not one single read takes 14. They take 4 or 204, and nothing in between.

For the total, that doesn’t matter. But if you’re wondering why a frame in your game sometimes gets stuck, the average doesn’t help. Then you have to look at the bad cases, all of which may have come at the same time.`,
        waffle('4 cycles:95|204 cycles:5'),
      ),
    ],
    [],
    [
      'Misses are rare, but they’re so slow that they shape the average. Everyone pays the 2 cycles, and one in ten pays 50 more.',
      'Two of the five cycles are taken by the normal access. The other three are for misses at 50 cycles each. How many out of 100 is that?',
    ],
    [
      'A few slow cases can outweigh many fast ones.',
      'If you turn the formula around, you get how many misses you can afford.',
    ],
  ),
  lesson(
    [
      page(
        'Musical chairs with one chair',
        `Two children, twenty chairs, and both of them want *the blue one*. One sits down, the other pushes them off. Nineteen chairs are empty the whole time.

That’s a [[conflict miss]]. It isn’t about too little room. It’s about the rule that says who may sit where.`,
        runs('Chair 1:A B A B A B|Chair 2:- - - - - -|Chair 3:- - - - - -', [], true),
      ),
      page(
        'Step by step',
        `A cache with 8 lines. The program reads blocks 1, 9 and 1 again.

You’d expect the third read to be a hit. It’s only a moment ago, after all. That’s why such problems are so confusing.`,
        walk(
          'Block 1=1 mod 8 is 1. Line 1 is empty: a miss, and it’s stored.|Block 9=9 mod 8 is also 1. A miss, and block 1 has to go.|Block 1 again=It’s gone. Another miss!',
          (i) =>
            strip(['-|1|-|-|-|-|-|-', '-|9|-|-|-|-|-|-', '-|1|-|-|-|-|-|-'][i], [1], '0|1|2|3|4|5|6|7'),
        ),
      ),
    ],
    [
      page(
        'With two places',
        `This program reads from two rows in turn. By bad luck, both belong in the same places. So each one throws the other out, just before it's needed again. Not a single hit, and most of the cache is empty.

There's no more room than before, only more choice. Two places in each set are enough to end the fight. It's the cheapest repair there is for this kind of problem.`,
        sim(
          'cache',
          { size: 16, ways: 1, block: 4, walk: 'pair' },
          'Keep the size of 16 numbers, and still get more than 80% hits.',
          'rate>80 size=16',
        ),
      ),
      page(
        'How to spot it',
        `Your program is slow, and it uses only a little data. If you make a list just a bit longer, it suddenly gets faster. That makes no sense at all, unless you know about conflicts.

There are tools that count misses while a program is running. On Linux, it’s called *perf*. It can’t tell you *why* something’s missing, but it can tell you *where*. The rest is detective work.`,
        code(
          '$ perf stat -e cache-misses ./app\n\n  84,213,907  cache-misses\n   3.42 seconds',
          [2],
          'On Linux',
        ),
      ),
    ],
    [
      page(
        'How a cache thinks',
        `You now know everything it needs to do its job.

One question is still open: if there are several places, and all of them are taken, who has to go?`,
        python(
          `place = {"valid": 1, "label": 5, "data": 42}
wanted = 5  # the front part of the address, try 9

# The place comes from the middle, and the label from the front.
print("mine:" if place["label"] == wanted else "somebody else's:",
      place["data"])`,
          'Ask for another label: `wanted = 9`.',
          'wanted = 5 ~> wanted = 9',
          "somebody else's",
        ),
      ),
    ],
    [
      'Go through it step by step. Where does 0 go? Where does 4 go? And what’s left of 0 after that?',
      'Two blocks take turns. How many places does the set need so that neither has to leave?',
    ],
    [
      'A cache can be almost empty and still have no room for you.',
      'One more place is enough, as long as only two are fighting.',
    ],
  ),
]
