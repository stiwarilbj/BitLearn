import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  code,
  compare,
  dial,
  labels,
  lanes,
  lesson,
  links,
  loop,
  page,
  runs,
  sim,
  stack,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const translation = [
  lesson(
    [
      page(
        'Room 12, but in which building?',
        `A hotel has three buildings, and there’s a room 12 in each of them. If a guest says *I’m in room 12*, that isn’t enough. At the front desk, someone knows which building it is.

It’s the same with programs. Each has its own address 0x4000, and it’s somewhere else for each of them. What the program sees is a [[virtual address]]. Where it really is, is the [[physical address]].`,
        links('Game: 0x4000|Browser: 0x4000', 'Frame 7|Frame 2', '0>0|1>1', 'Program says|Really there'),
      ),
      page(
        'Cut in the right place',
        `It’d be too much work to write down a target for every single byte. So you do it in blocks of 4,096. That’s called a [[page]].

In hex, that’s as easy as it gets: the last three digits stay, and everything in front of them is the page.`,
        story(
          'Address=The program wants 0x2F18.|Cut=Page 2, offset F18.|Look up=The *page table* says: page 2 is in frame 6.|Join=Frame 6, offset F18. So it’s 0x6F18.',
        ),
      ),
    ],
    [
      page(
        'Why does the offset stay?',
        `Only the front part is translated. Can that be right?

It’s the same with a book that’s been moved to another shelf. The page numbers in it don’t change.`,
        python(
          `frame = 9  # try 3
page_size = 16

# The bytes of a page move together, like pages in a book.
print([frame * page_size + n for n in range(3)])`,
          'Move the page to frame `3`.',
          'frame = 9 ~> frame = 3',
          '[48, 49, 50]',
        ),
      ),
      page(
        'What’s it good for?',
        `It sounds like a lot of effort. But three things come free with it.

No program can read another one’s memory, since it doesn’t even have an address for it. Each one gets a neat, connected area, although the pieces are scattered all over the place. And if memory gets tight, a page can be moved to disk without the program noticing.`,
        links(
          'Page 0|Page 1|Page 2',
          'Frame 1|Frame 2|Frame 5|On disk',
          '0>2|1>0|2>3',
          'Neat|Scattered',
        ),
      ),
    ],
    [],
    [
      'A virtual address is split in two. The page part gets translated, and the offset is left alone. Which digits belong to which part here?',
      'A page has 16 bytes. Where does page 2 start, if you count from 0? Then go five further.',
    ],
    [
      'Only the front part is swapped. The rest stays as it is.',
      'A page number and a position are enough for an address.',
    ],
  ),
  lesson(
    [
      page(
        'The number you know by heart',
        `You call your best friend. Do you look up the number? No, you know it by heart. For the plumber, you have to search.

A program uses the same few pages again and again. So the processor remembers the last translations in a tiny [[cache]] of its own, the [[TLB]]. It has 64 places, perhaps, and it’s asked for *every* access.`,
        links('Page 2|Page 7|Page 9', 'Frame 5|Frame 1|Frame 3', '0>0|1>1|2>2', 'By heart|Really there'),
      ),
      page(
        "What if it isn't there?",
        `This TLB remembers three pages. If it doesn't know a page, someone has to look it up in the table, and that's in memory. Flip a bit on the left, and you're on a different page. Then press *Look it up*.

If it's there, it costs next to nothing. If it isn't, it can take as long as a hundred instructions. So a program that jumps to a new page all the time is slow, even if everything it needs is in memory.`,
        sim(
          'translate',
          { address: 0x00, tlb: true },
          'Be as mean as you can: look up five addresses, and let the TLB know none of them.',
          'asked>=5 hits=0',
        ),
      ),
    ],
    [
      page(
        'How far do 64 places reach?',
        `64 pages with 4 kilobytes each. How much is that altogether?

For databases that jump around in hundreds of gigabytes, larger pages can make everything 10 to 30% faster.`,
        compare(
          'Pages of 4 KB=64 places cover **256 KB**.',
          'Pages of 2 MB=64 places cover **128 MB**.',
          bars('4 KB pages|2 MB pages', [0.25, 128], 'Megabytes covered'),
          bars('4 KB pages|2 MB pages', [0.25, 128], 'Megabytes covered'),
        ),
      ),
      page(
        'Switching costs something',
        `When another program runs, page 2 suddenly means something else. All the entries in the TLB would be wrong.

You could throw them all away. That’s how it used to be, and afterward everything was slow for a while. Today, each entry has a number that says which program it belongs to. So several programs can keep theirs in there at the same time.`,
        table('Program,Page,Frame/Game,p2,f7/Browser,p2,f3/Game,p5,f1'),
      ),
    ],
    [],
    [
      'Translating an address takes several steps. The TLB remembers recent answers so that they can be skipped. For each read, ask: how often does it have to go to memory?',
      'Which page is already in the table, and which frame does it lead to? Any address on that page will do.',
    ],
    [
      'Two caches, two chances. You need luck with both of them.',
      'If the translation is known, no table has to be read.',
    ],
    'Both answers are close by.|One trip, for the data.|Several trips, for the table and the data.|Nothing’s slower than that.',
  ),
  lesson(
    [
      page(
        'Country, city, street',
        `How do you find a house anywhere in the world? You don’t have a list of all the houses. You first look for the country, then the city, then the street.

A [[page table]] is built the same way. One list for all the pages of a program would be enormous. So you make it a tree, and leave out the branches that nobody needs.`,
        stack('Which quarter?|Which block?|Which list?|Which page?|Your data'),
      ),
      page(
        'How large would one list be?',
        `A program can use 48-bit addresses. With pages of 4 kilobytes, that’s 68 billion pages.

Most programs use only a tiny part of it. With a tree, a few kilobytes are enough.`,
        python(
          `bits = 48  # try 32

rows = 2 ** (bits - 12)  # one row for every page
size = rows * 8 / 1024 ** 3
print(round(size, 3), "GB for each program")`,
          'Use `32` bits, like in the past.',
          'bits = 48 ~> bits = 32',
          '0.008 GB',
        ),
      ),
    ],
    [
      page(
        'Down the tree',
        `The page number is split into pieces. Each piece picks an entry at one level.

This is why the TLB is so important. It takes this whole path and turns it into a single step.`,
        walk(
          '1=The first 9 bits choose one of 512 entries. It says where the next list is.|2=The next 9 bits. Another list.|3=And 9 more.|4=The last 9 bits. Here’s the frame at last.|Data=Now the real address is known.',
        ),
      ),
      page(
        'A shortcut through the middle',
        `Four trips for each miss sounds terrible. In practice, it’s rarely that bad.

The upper levels are nearly always the same, since a program uses pages that are close together. So the processor remembers them, too. And the lists themselves are in the ordinary caches. Often, just one of the four trips goes all the way to memory.`,
        bars('Without tricks|With shortcuts', [4, 1.2], 'Trips to memory for each miss, as an example'),
      ),
    ],
    [],
    [
      'A page table with several levels saves space. The price is one trip to memory for each level, and one more for the data itself.',
      'Five reads in all, and the last one is for the data. What’s left for the table?',
    ],
    [
      'Each level is one more trip, before you’ve seen even a single byte.',
      'The data comes last. Everything before it is just looking up.',
    ],
  ),
  lesson(
    [
      page(
        'Two things at once',
        `First translate the address, then look in the cache. That’s two steps, one after the other, for each and every access. That’s too slow.

You could do both at the same time. While someone at the desk is looking up the building, you’re already on your way to floor 3. In every building, it’s in the same place.`,
        runs('In a row:TLB cache - -|At once:TLB - - -|and also:cache - - -'),
      ),
      page(
        'What do you know already?',
        `To look in the cache, you need the number of the set. Is it known before the translation?

If the set index fits into the offset, the TLB and the cache can start at the same moment. The label is compared at the end, when the frame is known.`,
        labels(
          'row',
          'Page number=It’s swapped in the translation. You have to **wait** for it.|Set=The upper part of the offset. It stays the same, so you can start **right away**.|Byte=The lower part of the offset. It stays the same as well.',
        ),
      ),
    ],
    [
      page(
        'Why 32 kilobytes?',
        `For years, nearly every L1 cache had exactly this size. That’s no coincidence.

Do you want more? You need more ways, or larger pages. Apple’s chips use pages of 16 kilobytes, and their L1 is a lot larger.`,
        dial(
          'Ways',
          '4|*8|12',
          (n) =>
            '64 sets × {} ways × 64 bytes = **' +
            4 * n +
            ' KB**. More sets aren’t possible with 4 KB pages.',
        ),
      ),
      page(
        'The same thing under two names',
        `Two programs share a page, but each has a different address for it. With an unlucky design, it could be in the cache *twice*, in different places. If one is changed, the other one is out of date.

If the set comes only from the offset, that can’t happen. Both names lead to the same set, and the same label is found there. The trick for speed has solved this problem along the way.`,
        links('Program A: page 3|Program B: page 8', 'Frame 5', '0>0|1>0'),
      ),
    ],
    [],
    [
      'Which bits of the address are the same before and after the translation? Those are the ones you can use before you know the answer.',
      'A page has 12 offset bits, and 6 of them are used for the byte in the line. How many are left?',
    ],
    [
      'What isn’t translated is known right away.',
      'The page size limits how large such a cache can be, unless you add ways.',
    ],
  ),
  lesson(
    [
      page(
        'A letterbox that rings the bell',
        `Imagine a street with a thousand normal mailboxes. Whatever you put in, you get back out. But one of them isn’t a mailbox at all. If you put something in, a bell rings inside the house.

That’s how a processor talks to devices. Certain addresses don’t lead to memory. This is called [[memory-mapped]] input and output.`,
        links('Address 1,000|Address 9,000', 'Memory|Lamp', '0>0|1>1'),
      ),
      page(
        'Why like this?',
        `You could have special instructions for every device. Why take this detour?

So the processor doesn’t have to know what a mouse is. It just writes a number to an address, and someone out there understands it.`,
        python(
          `devices = {200: "lamp"}  # add 301: "fan"

for address, name in devices.items():
    print("STORE to", address, "controls the", name)
# LOAD and STORE are enough for all of them.
print("new instructions:", 0)`,
          'Add another device: `301: "fan"`.',
          'devices = {200: "lamp"} ~> devices = {200: "lamp", 301: "fan"}',
          'controls the fan',
        ),
      ),
    ],
    [
      page(
        'A device with four addresses',
        `A device usually has a handful of special places like these.

The [[driver]] knows what each of them means. Without it, they’d be just numbers. That’s why a new printer may need new software.`,
        labels(
          'row',
          'Status=Read: is it busy, done, or is there an error?|Command=Write: start, stop, reset.|Address=Write: where in memory is the data?|Length=Write: how many bytes?',
        ),
      ),
      page(
        'Hands off, please',
        `Normally, the processor reorders, remembers and guesses ahead. With a device, that would be a disaster.

If *start* arrived before *address*, it’d write to the wrong place. If the status came from the cache, it’d say *busy* forever. So the operating system marks these areas: no caching, no guessing ahead, everything in exactly this order.`,
        code(
          'dev->address = 0x7000;\ndev->length  = 512;\ndev->command = START;  // must be last',
          [2],
          'C',
        ),
      ),
    ],
    [],
    [
      'Some addresses don’t lead to memory. They lead to a device, and writing to them makes something happen. Would it matter if you read twice?',
      'The table says what each address does. Which one starts something, and which one only confirms?',
    ],
    [
      'Memory is patient. With a device, each access can change something.',
      'A single address is a button. Which one you press makes the difference.',
    ],
    'That’s what memory is for.|Reading changes nothing.|Writing makes something happen.|Reading uses it up.',
  ),
  lesson(
    [
      page(
        'Don’t carry it yourself',
        `You’re moving. You could carry each box yourself. Or you hire movers, tell them *from here to there*, and in the meantime do something useful.

With [[DMA]], the device is the mover. The processor tells it where the data should go. The device then writes it to memory by itself, without a single instruction being needed for each byte.`,
        lanes(
          'CPU|Device|Memory',
          '0>1 Put it at 7000|0 Does other things|1>2 Block 1|1>2 Block 2|1>0 Done!',
        ),
      ),
      page(
        'What it would cost otherwise',
        `A network card delivers 10 gigabytes per second. What if the processor had to carry each byte?

Without DMA, a computer would do nothing but carry while you’re copying a file. In the 1980s, that’s exactly how it was.`,
        compare(
          'By itself=Read 8 bytes, write 8 bytes, 1.25 billion times per second. **One core is completely busy.**',
          'With DMA=Give an order for each packet. It takes **a few percent** of a core.',
          bars('Carrying|Free', [100, 0], 'One core, in percent', '', 100),
          bars('Carrying|Free', [4, 96], 'One core, in percent', '', 100),
        ),
      ),
    ],
    [
      page(
        'When is it not worth it?',
        `Would you hire movers for a single box? Then explaining it all takes longer than carrying it yourself.

Good drivers do both: small things by hand, large ones with DMA.`,
        dial(
          'Bytes',
          '64|256|*1024|4096|65536',
          (n) =>
            'For {} bytes, copying takes about ' +
            (n / 32).toLocaleString('en-US') +
            ' cycles, and setting up DMA takes 200. **' +
            (n / 32 > 200 ? 'DMA wins.' : n / 32 > 100 ? 'It’s close.' : 'Do it yourself.') +
            '**',
        ),
      ),
      page(
        'Who’s allowed to write where?',
        `A device that can write anywhere in memory is dangerous. If someone plugs in a manipulated one, it could read all your passwords.

That’s why devices get a translation of their own, just like programs. It’s called an *IOMMU*. The device sees only the area that was assigned to it, and everything else doesn’t exist for it.`,
        links(
          'Network card: 0|Network card: 1',
          'Frame 7|Frame 8|Your passwords',
          '0>0|1>1',
          'Device asks|Really there',
        ),
      ),
    ],
    [],
    [
      'With DMA, the processor only says what should be done. Who does the carrying afterward?',
      'Setting it up always costs the same. Copying costs more with each block. When are they four to one?',
    ],
    [
      'The processor gives the order and then has time for other things.',
      'The more there is to carry, the more it pays to let someone else do it.',
    ],
  ),
  lesson(
    [
      page(
        'Checking the oven or setting a timer?',
        `You could go to the oven every minute and look inside. Or you set a timer and get on with something else until it rings.

For one cake, the timer’s better. But what if you’re baking a hundred cakes, and one’s done every few seconds? Then it never stops ringing, and you’d rather just stand there.`,
        versus(
          'Look: Costs all the time; Instant',
          'Get called: Costs only if something happens; A bit late',
        ),
      ),
      page(
        'What does a call cost?',
        `A device reports with an [[interrupt]]. The processor drops everything, looks after it, and comes back.

Altogether, that’s often a few thousand cycles. If it happens ten times per second, nobody cares. With a million times, nothing else gets done.`,
        story(
          'Stop=The current program is paused, and its registers are saved.|Switch=The kernel looks up who called.|Handle=The driver does what’s needed.|Back=Everything’s restored. The caches are now full of other things, though.',
        ),
      ),
    ],
    [
      page(
        'Which is cheaper?',
        `[[Polling|polling]] costs the same, whether something happens or not. Here, let’s say 60 units. Each interrupt costs 5.

Where the two meet depends on the device. That’s why there’s no single right answer.`,
        dial(
          'Events',
          '1|5|*10|12|20',
          (n) =>
            'With {} event' +
            (n > 1 ? 's' : '') +
            ', interrupts cost ' +
            5 * n +
            ' and polling costs 60. **' +
            (5 * n < 60 ? 'Interrupts win.' : 5 * n > 60 ? 'Polling wins.' : 'It’s a tie.') +
            '**',
          (n) => bars('Interrupts|Polling', [5 * n, 60], 'Cost', '', 100),
        ),
      ),
      page(
        'Both at once',
        `Your operating system combines them. When a network card has been quiet, it waits for a call. When the first packet arrives, it switches off the bell and looks for itself, until there’s nothing left.

Then it turns the bell back on. So you get the best of both: silence when nothing’s happening, and no constant ringing when a lot is.`,
        loop('Wait|It rings|Bell off|Empty it all|Bell on'),
      ),
    ],
    [],
    [
      'Should the processor keep asking a device, or wait to be told? It depends on how often something happens. How often would you ask for nothing?',
      'Asking has a fixed price of thirty. Each message costs six. When are they equal?',
    ],
    [
      'The rarer it is, the more it’s worth waiting to be told.',
      'At some point, being interrupted costs more than constantly checking.',
    ],
    'Asking would almost always be for nothing.|There’s always something new.|One message for many things.',
  ),
  lesson(
    [
      page(
        'Who has the tray?',
        `In a cafeteria, you put an empty tray on the belt. The kitchen fills it and sends it back. While it’s in the kitchen, you leave it alone. And when you have it, the kitchen does.

A buffer for network packets is handed back and forth in the same way. At any moment, it belongs either to the program or to the device, and never to both.`,
        loop('Empty: to the card|Card fills it|“Done!”|CPU reads it|Empty again'),
      ),
      page(
        'From the cable to your program',
        `A packet arrives. Here’s what happens until you see the first letter of a message.

The whole way takes about ten microseconds. On a server, it happens a million times per second.`,
        story(
          'Ready=The driver has put an empty buffer in the list.|Arrive=The card receives the packet and checks it.|Write=By DMA, it goes straight to memory.|Report=The card sets a mark and calls.|Read=The processor makes sure that it sees the new data, then reads it.',
        ),
      ),
    ],
    [
      page(
        'What if it’s read too early?',
        `The card has set its mark. The data should be there. Why should you be careful anyway?

You’ll meet this again very soon, between two cores. It’s the same puzzle: *done* and *visible* aren’t the same thing.`,
        python(
          `wait = False  # look at "ready" first? try True
buffer = ["yesterday's packet", "the new one"]
ready = 1 if wait else 0

# What was there before is still there until it's overwritten.
print("you see:", buffer[ready])`,
          'Wait for it: set `wait` to `True`.',
          'wait = False ~> wait = True',
          'the new one',
        ),
      ),
      page(
        'Not one buffer, but a ring',
        `If there were only one buffer, the card would have to wait each time until it’s been emptied. So you take a few hundred, arranged in a circle.

The card fills at the front, and the program empties at the back. As long as nobody catches up with the other, both can work without waiting. If the program’s too slow, though, the ring fills up, and new packets are simply dropped.`,
        strip('empty|full|full|full|empty|empty', [1, 4], '|read here|||write here|'),
      ),
    ],
    [
      page(
        'Out of the core',
        `You’ve now left the core and seen what’s around it.

So far, though, there’s been only one core. What if there are eight, and all of them have copies of the same data?`,
        tiles(
          'TLB=Translations it knows **by heart**.|Page table=A **tree** with the real places.|Memory-mapped=An address that’s really a **button**.|DMA=The device does the **carrying** itself.',
        ),
      ),
    ],
    [
      'The card says it’s done. But is what it wrote already where the processor will look for it?',
      'Hand it over, let it be filled, hear about it, make sure, and only then read. What has to come before what?',
    ],
    [
      '“Done” means that the data is on its way. Whether you can see it is a second question.',
      'It’s always clear who owns the buffer at the moment. That’s what makes it safe.',
    ],
  ),
]
