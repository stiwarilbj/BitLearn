import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  665: [
    hands(
      'The page changes, the rest stays',
      'An address has two halves. The front one says which page, and gets translated. The back one says where in the page, and stays as it is.',
      python(
        `address = 0x5a7c  # try 0x5fff
table = {5: 9}  # page 5 lies in frame 9

page = address >> 12
offset = address & 0xFFF  # the last three hex digits

real = table[page] << 12 | offset
print("page", page, "offset", hex(offset))
print("frame", table[page], "offset", hex(offset))
# Only the first digit is different.
print(hex(address), "->", hex(real))`,
        'Look at `0x5fff`, the last byte of the page.',
        'address = 0x5a7c ~> address = 0x5fff',
        '0x9fff',
      ),
    ),
    hands(
      'Page two, byte five',
      'In this small system, a page has 16 bytes. Page and byte together make the address.',
      lab('Find the address for page 2, byte 5.'),
    ),
  ],
  666: [
    hands(
      'A cheat sheet for translations',
      'Looking into the tables takes four trips to memory. So the processor keeps a small list with the last few translations.',
      python(
        `pages = [1, 1, 2, 1]  # try [1, 2, 3, 4]
table = {1: 7, 2: 3, 3: 8, 4: 5}

sheet, trips = {}, 0
for page in pages:
    if page not in sheet:
        trips += 4  # through all the levels of the table
        sheet[page] = table[page]
    trips += 1  # and now the data itself
    print("page", page, "-> frame", sheet[page])

# Without the list, it would always be five.
print("trips to memory:", trips)`,
        'Go to a new page each time: `[1, 2, 3, 4]`.',
        'pages = [1, 1, 2, 1] ~> pages = [1, 2, 3, 4]',
        'trips to memory: 20',
      ),
    ),
    hands(
      'Is it on the list?',
      'Three pages, but the short list doesn’t have an entry for each of them.',
      lab('Get to frame 5 with an entry from the list.'),
    ),
  ],
  667: [
    hands(
      'From table to table',
      'The address is cut into pieces, and each piece leads one level further. Four levels mean four trips before you get your data.',
      python(
        `levels = 4  # try 2
pieces = [3, 17, 200, 5]  # one piece of the address per level

trips = 0
for level in range(levels):
    trips += 1
    print("level", level + 1, "- look at row", pieces[level])
trips += 1
print("and finally the data")
# This is why the cheat sheet matters so much.
print("trips:", trips, " with the cheat sheet: 1")`,
        'Use only `2` levels.',
        'levels = 4 ~> levels = 2',
        'trips: 3',
      ),
    ),
    hands(
      'Five trips',
      'Every level of the table costs one trip, and the data costs one more.',
      lab('Choose the levels so that a read takes five trips.'),
    ),
  ],
  668: [
    hands(
      'Do two things at once',
      'The back part of the address stays the same. So the cache can already look in the right row while the front part is still being translated.',
      python(
        `rows = 64  # in the cache, try 128
block_bits, page_bits = 6, 12

row_bits = 0
while 2 ** row_bits < rows:
    row_bits += 1

# All of these have to come from the part that stays the same.
needed = block_bits + row_bits
over = max(0, needed - page_bits)
print("needed:", needed, "bits, known at once:", page_bits)
print("has to wait:", over, "bit" if over == 1 else "bits")`,
        'Make the cache larger: `128` rows.',
        'rows = 64 ~> rows = 128',
        'has to wait: 1 bit',
      ),
    ),
    hands(
      'As many as fit',
      'The bits for the row have to fit into the part that isn’t translated.',
      lab('Take as many bits for the row as possible.'),
    ),
  ],
  669: [
    hands(
      'An address that isn’t memory',
      'Some addresses don’t lead to memory but to a device. If you write there, something happens.',
      python(
        `memory = {}

def write(address, value):
    if address == 200:
        # No memory cell here, just a wire to the lamp
        print("the lamp goes", "on" if value else "off")
    else:
        memory[address] = value
        print("stored", value, "at", address)

write(5, 1)  # try write(200, 1)
print("memory:", memory)`,
        'Write to address `200`.',
        'write(5, 1) ~> write(200, 1)',
        'the lamp goes on',
      ),
    ),
    hands(
      'Which address does what?',
      'A device has several addresses: one starts it, another one confirms, and others only show something.',
      lab('Find the address that starts a transfer.'),
    ),
  ],
  670: [
    hands(
      'Let the device carry it',
      'To copy a large block, the processor can carry every word itself. Or it writes one order, and the device does the rest.',
      python(
        `words = 512  # try 2
order = 20  # ticks to write the order and answer the call
carry = 2  # ticks for each word you carry yourself

yourself = words * carry
print("do it yourself:", yourself, "ticks")
print("give an order: ", order, "ticks")
# For tiny things, the order takes longer than the work.
print("better:", "give an order" if order < yourself
      else "do it yourself")`,
        'Move only `2` words.',
        'words = 512 ~> words = 2',
        'better: do it yourself',
      ),
    ),
    hands(
      'Four times as expensive',
      'The order always costs the same. Carrying it yourself costs more with every block.',
      lab('Find the number of blocks at which carrying costs four times as much.'),
    ),
  ],
  671: [
    hands(
      'Ask, or wait for the call?',
      'Asking all the time costs the same, whether something happens or not. Being called costs something for each event.',
      python(
        `events = 2  # in each millisecond, try 50
ask = 100  # microseconds to keep asking, whatever happens
call = 5  # microseconds for each call

called = events * call
chart({"ask": ask, "get called": called}, "Microseconds")

# Quiet devices should call, busy ones should be asked.
print("better:", "get called" if called < ask else "ask")
print("the same at:", ask // call, "events")`,
        'Let `50` things happen.',
        'events = 2 ~> events = 50',
        'better: ask',
      ),
    ),
    hands(
      'Where the lines cross',
      'One costs the same all the time, the other grows with each event.',
      lab('Find the number of events at which both cost the same.'),
    ),
  ],
  672: [
    hands(
      'A packet arrives',
      'The buffer is ready, the card fills it, and only then does it say so. Whoever reads before that finds old stuff.',
      python(
        `read_after = 3  # steps, try 1
buffer, ready = "old mail", False

for step in range(1, 4):
    if step == 2:
        buffer = "new packet"  # the card writes by itself
    if step == 3:
        ready = True  # and now it says so
    if step == read_after:
        print("ready:", ready)
        print("you read:", buffer)
        break`,
        'Read too early: after `1` step.',
        'read_after = 3 ~> read_after = 1',
        'you read: old mail',
      ),
    ),
    hands(
      'The cache doesn’t know about it',
      'The card writes right into memory. An old copy in the cache would hide that, so it has to be thrown out first.',
      js(
        `const clear = true // try false
const memory = { 40: 'old' }
const cache = { 40: 'old' } // still here from last time

memory[40] = 'packet' // the card writes, past the cache

// On some systems, the hardware does this on its own.
if (clear) delete cache[40]

const read = cache[40] ?? memory[40]
console.log('in memory:', memory[40])
console.log('program reads:', read)`,
        'Forget to clear it: set `clear` to `false`.',
        'const clear = true ~> const clear = false',
        'program reads: old',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
