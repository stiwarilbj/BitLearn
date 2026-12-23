import { hands, lab, type Page } from '../../read/model.ts'
import { python, c } from '../../run/model.ts'

export default {
  641: [
    hands(
      'The fridge in your kitchen',
      'The store has everything, but it’s far away. So you keep a few things in the fridge, and most of the time, that’s enough.',
      python(
        `places = 2  # in the fridge, try 0
wishes = ["milk", "milk", "eggs", "milk", "eggs", "milk"]

fridge, time = [], 0
for thing in wishes:
    if thing in fridge:
        time += 1
        print(thing, "- from the fridge")
    else:
        time += 100  # off to the store
        print(thing, "- from the store")
        fridge = ([thing] + fridge)[:places]

print("time:", time)`,
        'Go shopping without a fridge: `places = 0`.',
        'places = 2 ~> places = 0',
        'time: 600',
      ),
    ),
    hands(
      'The first hit',
      'The fridge is empty at the start. So the first few times, you have to go to the store anyway.',
      lab('Find the first time that something is already there.'),
    ),
  ],
  642: [
    hands(
      'Buy a whole pack',
      'The program reads 64 numbers in order. On a miss, the cache fetches the number and its neighbors from the same block. The larger the block, the more neighbors are already there.',
      c(
        `#include <stdio.h>

int main() {
  int block_size = 2; // try 8

  int cached_block = -1; // the cache holds one block
  int misses = 0;
  for (int address = 0; address < 64; address++) {
    int block = address / block_size;
    if (block != cached_block) {
      misses++;
      cached_block = block;
    }
  }
  printf("misses: %d of 64\\n", misses);
  return 0;
}`,
        'With `8` numbers per block, one trip is enough for eight reads.',
        'block_size = 2; // try 8 ~> block_size = 8;',
        'misses: 8 of 64',
      ),
    ),
    hands(
      'When does the next one come?',
      'A block was fetched. Its neighbors came along, but at some point, it ends.',
      lab('Find the first byte that needs another trip.'),
    ),
  ],
  643: [
    hands(
      'Block and position',
      'With blocks of 64 bytes, the last six bits of an address say which byte of the block you want. The rest names the block.',
      python(
        `address = 200
block_size = 64  # try 16

bits = 0
while 2 ** bits < block_size:
    bits += 1

# Shifting and masking replace the division.
block = address >> bits
byte = address & (block_size - 1)
print("address", address, "-> block", str(block) + ", byte", byte)
print("bits for the byte:", bits)`,
        'Use blocks of `16` bytes.',
        'block_size = 64 ~> block_size = 16',
        'block 12, byte 8',
      ),
    ),
    hands(
      'Put the address together',
      'You know the block and the position in it. A block has eight bytes here.',
      lab('Find the address of byte 5 in block 3.'),
    ),
  ],
  644: [
    hands(
      'Everyone has a fixed place',
      'If a block could be anywhere, you’d have to search everywhere. So the last bits of its number decide on its place.',
      python(
        `blocks = [0, 1, 4, 5]  # add 6
places = 4

cache = {}
for block in blocks:
    place = block % places
    if place in cache:
        # Two blocks, one place: the newer one wins.
        print("block", block, "pushes out", cache[place])
    cache[place] = block

for place in range(places):
    print("place " + str(place) + ":", cache.get(place, "empty"))`,
        'Look for block `6` as well: add it at the end.',
        'blocks = [0, 1, 4, 5] ~> blocks = [0, 1, 4, 5, 6]',
        'place 2: 6',
      ),
    ),
    hands(
      'Who’s in the way of block 3?',
      'Block 3 has its fixed place. Other blocks have the same one.',
      lab('Find the next larger block that wants the same place.'),
    ),
  ],
  645: [
    hands(
      'Is it the right one?',
      'Many blocks share a place. So a label on it says which one is there at the moment. If the label fits, it’s a hit.',
      python(
        `address = 38  # try 22
labels = {0: 1, 1: 2, 2: 0, 3: 5}  # place: label
block_size, places = 4, 4

block = address // block_size
place = block % places
label = block // places

print("place", place, "should have label", label)
print("there is:", labels[place])
# Comparing one small number is enough.
print("hit!" if labels[place] == label
      else "the label doesn't fit, so it's a miss")`,
        'Look for address `22`.',
        'address = 38 ~> address = 22',
        "the label doesn't fit",
      ),
    ),
    hands(
      'All three parts',
      'Label, place and byte together make the address. Build one from its three parts.',
      lab('Find the address with label 2, place 2 and byte 2.'),
    ),
  ],
  646: [
    hands(
      'How much fits in?',
      'Rows, places in each row and the size of a block: multiply them, and you know how much the cache holds.',
      python(
        `rows, ways, block = 64, 2, 64  # try 8 ways

size = rows * ways * block
print(size, "bytes =", size // 1024, "KB")

grid([["blue"] * ways for _ in range(4)],
     "The first 4 of " + str(rows) + " rows")
# The labels come on top, but they aren't counted.
print("labels to compare for each look:", ways)`,
        'Take `8` places in each row.',
        '64, 2, 64 ~> 64, 8, 64',
        '32 KB',
      ),
    ),
    hands(
      'Build 384 bytes',
      'Rows and blocks are fixed. Only the number of places in a row can change.',
      lab('Build a cache that holds 384 bytes.'),
    ),
  ],
  647: [
    hands(
      'A few misses set the tone',
      'Hits take 2 ticks, and a miss takes 100 more. Even a few misses decide what the average looks like.',
      python(
        `misses = 5  # percent, try 1
hit, extra = 2, 100  # ticks

average = hit + misses / 100 * extra
print("average:", average, "ticks")

chart({str(m) + " %": hit + m / 100 * extra
       for m in (0, 1, 2, 5, 10)}, "Average for each share of misses")
# Going from 2 to 1 percent helps more than a faster cache.`,
        'Lower the misses to `1` percent.',
        'misses = 5 ~> misses = 1',
        'average: 3.0',
      ),
    ),
    hands(
      'At most five ticks',
      'Raise the misses step by step, and keep an eye on the average.',
      lab('Find the most misses at which the average is still five or less.'),
    ),
  ],
  648: [
    hands(
      'Two blocks, one place',
      'Blocks 0 and 4 share a place and push each other out, although the rest of the cache is empty. Two places in each row solve that.',
      python(
        `ways = 1  # places in each row, try 2
rows = 4 // ways
reads = [0, 4, 0, 4, 0, 4]

cache, hits = {}, 0
for block in reads:
    row = cache.setdefault(block % rows, [])
    if block in row:
        hits += 1
        row.remove(block)
    elif len(row) == ways:
        out = row.pop(0)
        print("block", block, "pushes out", out)
    row.append(block)

print("hits:", hits, "of", len(reads))`,
        'Use `2` places in each row.',
        'ways = 1 ~> ways = 2',
        'hits: 4',
      ),
    ),
    hands(
      'How many places does it take?',
      'Two blocks take turns. More places in each row cost more, so take only what helps.',
      lab('Find the smallest cache with two hits.'),
    ),
  ],
} as Record<number, [Page, Page]>
