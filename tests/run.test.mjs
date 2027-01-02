import test from 'node:test'
import assert from 'node:assert/strict'
import { languages, printed, reached, repaired, tables } from '../src/run/model.ts'
import { ordered } from '../src/run/ordered.ts'
import { pieces } from '../src/run/highlight.ts'
import { samples } from '../src/run/samples.ts'
import { run, wasm } from './engines.mjs'
import { shelves, taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'

// Every program in the lessons, on a page or as the first question
const programs = shelves.flatMap(({ course, taught }) =>
  Object.entries(taught).flatMap(([id, t]) =>
    [...pagesOf(t).map((p) => p.act)]
      .filter((a) => a && a.touch === 'run')
      .map((r) => ({ course, id: +id, r, at: `${course.title} ${id} (${languages[r.lang]})` })),
  ),
)
const queries = (course) =>
  course.lessons.flatMap((l) => pagesOf(taught[l.id])).filter((p) => p.show?.database === 'sql').length
// These start with an error on purpose. Fixing it is the task.
const broken = [
  403, 434, 815, 1041, 1728, 1737, 1743, 1747, 1752, 1753, 1754, 1820, 1822, 1970, 2867, 2888, 2984,
  2986, 2987, 3015, 3022, 3042, 3057,
]
const text = (lang, code, before) => run({ lang, code, before }).then(printed)
const c = (body, top = '') =>
  text(
    'c',
    `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n${top}\nint main() {\n${body}\nreturn 0;\n}`,
  )

test('every course has programs to change, in several languages', () => {
  assert(programs.length >= 440, programs.length + ' programs')
  for (const { course } of shelves) {
    // Databases has an editor of its own. db.test.mjs checks its queries.
    const own = programs.filter((p) => p.course === course).length || queries(course)
    // At least 32, or one per lesson in a short course.
    assert(own >= Math.min(32, course.lessons.length), course.title + ' has ' + own)
  }
  assert.deepEqual([...new Set(programs.map((p) => p.r.lang))].sort(), Object.keys(languages).sort())
})
test('programs are short, explained and easy to change', () => {
  for (const { r, at } of programs) {
    const lines = r.code.split('\n')
    assert(lines.length <= 22, at + ' has ' + lines.length + ' lines')
    assert(
      lines.every((l) => l.length <= 74),
      at + ' is too wide',
    )
    assert(/#|\/\/|--|<!--|\/\*/.test(r.code), at + ' needs a comment')
    assert(r.task.length > 10 && r.task.length <= 130, at + ' task: ' + r.task)
    assert(r.fix.length && r.want, at + ' needs a change and a goal')
    assert(!/[—"]|undefined/.test(r.task.replace(/`[^`]*`/g, '')), at + ' punctuation: ' + r.task)
    let code = r.code
    for (const [from, to] of r.fix) {
      assert(code.includes(from), at + ' has no ' + from)
      code = code.replace(from, () => to)
    }
    assert.equal(code, repaired(r), at)
    assert.notEqual(code, r.code, at)
    // The colored copy under the text must be the same text.
    const shown = pieces(r.code, r.lang).map((l) => l.map((p) => p[1]).join(''))
    assert.equal(shown.join('\n'), r.code, at + ' colors')
  }
})
// Pages in HTML need a browser. runner-browser.mjs covers them.
for (const { course } of shelves.filter(({ course }) => !queries(course)))
  test(`programs in ${course.title} work, and the change reaches the goal`, async () => {
    const own = programs.filter((p) => p.course === course && p.r.lang !== 'html')
    const one = async ({ id, r, at }) => {
      const [first, then] = await Promise.all([run(r), run({ ...r, code: repaired(r) })])
      const fault = first.find((e) => e.error)?.error
      if (id === 2109 && r.lang === 'sql') {
        assert.match(fault?.text ?? '', /UNIQUE constraint failed: catalog.site, catalog.number/)
        assert.match(printed(then), /palma \| 88 \| an old friend/)
        assert.match(printed(then), /andes \| 88 \| a blue one/)
      } else assert.equal(!!fault, broken.includes(id) && !!fault, at + ': ' + fault?.text)
      assert(!reached(r.want, first), at + ' reaches its goal without a change')
      assert(reached(r.want, then), at + ' misses its goal: ' + printed(then))
      assert(printed(first) !== printed(then), at + ' prints the same after a change')
      assert(!/undefined|\[object/.test(printed(then)), at + ': ' + printed(then))
    }
    for (let i = 0; i < own.length; i += 4) await Promise.all(own.slice(i, i + 4).map(one))
  })
test('playground samples work in every language', async () => {
  assert.equal(new Set(samples.map((s) => s[1].lang)).size, Object.keys(languages).length)
  for (const [title, r] of samples) {
    if (r.lang === 'html') continue
    const [first, then] = [await run(r), await run({ ...r, code: repaired(r) })]
    assert(!first.some((e) => e.error), title)
    assert(!reached(r.want, first) && reached(r.want, then), title + ': ' + printed(then))
  }
})
test('Python behaves like Python', async () => {
  const py = (code, before) => text('python', code, before)
  assert.equal(await py('d = {"z": 1, "a": 2}\nd["m"] = 3\nprint(d)'), "{'z': 1, 'a': 2, 'm': 3}")
  assert.equal(
    await py('print(0.1 + 0.2, 7 // 2, -7 // 2, 2 ** 100)'),
    `0.30000000000000004 3 -4 ${2n ** 100n}`,
  )
  const rows = '[("b", 1), ("a", 1), ("c", 0)]'
  assert.equal(
    await py(`print(sorted(${rows}, key=lambda r: r[1]))`),
    "[('c', 0), ('b', 1), ('a', 1)]",
    'sorted must keep equal items in order',
  )
  assert.match(await py('x = 1\nprint(y)'), /NameError.*y/)
  const fault = (await run({ lang: 'python', code: 'x = 1\nprint(y)' })).find((e) => e.error)
  assert.equal(fault.error.line, 2)
  assert.match(await py('import random\nrandom.seed(1)\nprint(random.choices("ab", k=3))'), /^\['[ab]'/)
  assert.equal(await py('print(helper(2))', 'def helper(n):\n    return n * 21'), '42')
  assert.notDeepEqual(await run({ lang: 'python', code: 'chart([1, 2, 3])' }), [])
})
test('the interpreter is changed in one byte only', async () => {
  const { readFile } = await import('node:fs/promises')
  const file = new URL(
    '../node_modules/@micropython/micropython-webassembly-pyscript/micropython.wasm',
    import.meta.url,
  )
  const plain = await readFile(file),
    now = new Uint8Array(wasm)
  assert.equal(now.length, plain.length)
  assert.equal(now.filter((b, i) => b !== plain[i]).length, 1)
  // An interpreter it doesn't know stays as it is.
  const other = new Uint8Array([1, 2, 3]).buffer
  assert.deepEqual(new Uint8Array(ordered(other)), new Uint8Array([1, 2, 3]))
})
test('JavaScript and SQL report results and errors', async () => {
  assert.equal(await text('js', 'console.log([1, 2].map((n) => n * 2), { a: 1 })'), '[ 2, 4 ] { a: 1 }')
  const late = 'setTimeout(() => console.log("late"), 5)\nconsole.log("now")'
  assert.equal(await text('js', late), 'now\nlate')
  const { error: fault } = (await run({ lang: 'js', code: 'const a = 1\n\nmissing()' })).find(
    (e) => e.error,
  )
  assert.match(fault.text, /missing is not defined/)
  assert.equal(fault.line, 3)
  const shop = 'orders(id, city, total): 1, Rome, 20; 2, Lima, 5; 3, Rome, 7'
  assert.deepEqual(tables(shop)[0].columns, ['id', 'city', 'total'])
  const sum = 'SELECT city, SUM(total) AS sum FROM orders GROUP BY city ORDER BY sum DESC'
  const list = await run({ lang: 'sql', code: sum, before: shop })
  assert.deepEqual(list.find((e) => e.table).table.rows, [
    ['Rome', 27],
    ['Lima', 5],
  ])
  assert.match(await text('sql', 'SELECT nope FROM orders', shop), /no such column: nope/)
})
test('a static variable in C remembers its value', async () => {
  const count =
    'int n() { static int seen = 5; int fresh = 0; seen++; fresh++; return seen * 10 + fresh; }'
  assert.equal(await c('n(); n(); printf("%d\\n", n());', count), '81')
})

test('C keeps its rules about memory and numbers', async () => {
  assert.equal(
    await c('int a = 2147483647; unsigned char b = 255; a = a + 1; b++; printf("%d %d", a, b);'),
    '-2147483648 0',
  )
  assert.equal(
    await c('printf("%d %d %.2f %c %s|%5d|%-4d|%05d", 7 / 2, -7 % 3, 1.5, 65, "ok", 42, 7, 42);'),
    '3 -1 1.50 A ok|   42|7   |00042',
  )
  assert.equal(
    await c(
      'int a[3] = {4, 5, 6}; int *p = a; p++; *p = 9; printf("%d %d %ld", a[1], *(p + 1), p - a);',
    ),
    '9 6 1',
  )
  const point = 'struct point { char c; int x; };'
  assert.equal(
    await c(
      'struct point p = {1, 2}; struct point *q = &p; q->x = 8; printf("%d %d", (int) sizeof(p), p.x);',
      point,
    ),
    '8 8',
  )
  assert.equal(await c('int a[2 * 3 + 1]; printf("%d", (int) (sizeof(a) / sizeof(a[0])));'), '7')
  assert.match(await c('int n = 3; int a[n];'), /expected a fixed number/)
  assert.match(await c('int a = 1; printf("%d", a / 0);'), /divi/i)
  assert.match(await c('int *p = NULL; *p = 3;'), /segmentation|null/i)
  assert.match(await c('int x = 1\nprintf("a");'), /;/)
  assert.match(await c('case alert(1):;'), /Error/)
})
test('C has goto, and a comparison inside a sum counts as 0 or 1', async () => {
  assert.equal(
    await c(
      'int i = 0; again: if (i >= 3) goto done; printf("%d ", i); i++; goto again; done: puts("end");',
    ),
    '0 1 2 end',
  )
  assert.equal(
    await c(
      'int x = -4, y = 0; printf("%d %d %d %d", x + (x < 0), 1 + (x && y), 2 + (x || y), 3 + !y);',
    ),
    '-3 1 3 4',
  )
  assert.match(await c('goto nowhere;'), /nowhere/)
})
test('Minnow finds mistakes before anything runs, and prints what the compiler sees', async () => {
  const code = 'let fog = 3\nshow(fog + 1)'
  assert.equal(await text('minnow', code), '4')
  assert.match(await text('minnow', code.replace('fog + 1', 'fogg + 1')), /fogg[^]*fog\b/)
  assert.match(await text('minnow', code, '@see draft'), /fog = 3[^]*fog \+ 1/)
})
test('the shell keeps files, permissions and pipes', async () => {
  const sh = (code, before) => text('shell', code, before)
  const plain = async (code, before = '') =>
    printed((await run({ lang: 'shell', code, before })).filter((e) => e.tone !== 'note'))
  assert.equal(await plain('echo one > a.txt\necho two >> a.txt\ncat a.txt | wc -l'), '2')
  assert.equal(await plain('printf "b\\na\\nb\\n" | sort | uniq -c | sort -rn | head -1 | xargs'), '2 b')
  assert.equal(await plain('mkdir x\ncd x\npwd | grep -c x'), '1')
  assert.match(await sh('cat nothing.txt'), /No such file/)
  assert.match(await sh('touch a.sh\n./a.sh'), /Permission denied/)
  assert.equal(await plain('for n in 1 2 3; do echo $((n * n)); done'), '1\n4\n9')
  assert.equal(await plain('false || echo no\ntrue && echo yes\necho $?'), 'no\nyes\n0')
})
test('goals look at the output of the program only', () => {
  const out = (s, tone) => ({ out: s + '\n', tone })
  assert(reached('27', [out('sum 27')]))
  assert(!reached('27', [out('$ echo 27', 'note'), out('nothing')]))
  assert(reached('/^\\d+ ms$/', [out('start'), out('12 ms')]))
})
test('Python has the parts of the standard library that people reach for', async () => {
  const code = `
from bisect import bisect_left, bisect_right, insort
from collections import Counter, defaultdict, deque, namedtuple, OrderedDict
from functools import cache, cmp_to_key, lru_cache, partial, reduce
from heapq import heapify, heappop, heappush, heapreplace, merge, nlargest, nsmallest
from itertools import accumulate, batched, chain, combinations, count, groupby, islice
from itertools import pairwise, permutations, product, takewhile, zip_longest
from statistics import mean, median, mode, pstdev, stdev
from typing import Dict, List, Optional

a = [1, 3, 3, 5]
print(bisect_left(a, 3), bisect_right(a, 3), bisect_right(a, 9))
insort(a, 4)
print(a)
c = Counter("banana")
c["b"] += 2
print(c, c["x"], c.most_common(1), len(c), c.total(), Counter("ab") + Counter("bc"))
d = defaultdict(list)
d["x"].append(1)
print(d["x"], d["y"], len(d), "z" in d)
q = deque([1, 2, 3])
q.appendleft(0)
q.append(4)
print(q.popleft(), q.pop(), q, q[0], q[-1], len(q), bool(deque()), 2 in q)
q.rotate(1)
print(list(q), list(deque(range(9), maxlen=3)))
line = deque()
for i in range(500):
    line.append(i)
    line.append(-i)
    line.popleft()
print(len(line), line[0], line[-1])
@lru_cache(maxsize=None)
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(60), fib.cache_info())
print(reduce(lambda x, y: x * y, [1, 2, 3, 4]), partial(pow, 2)(5))
print(sorted([3, 1, 2], key=cmp_to_key(lambda x, y: y - x)))
print(nlargest(2, [5, 1, 9]), nsmallest(2, [5, 1, 9]), list(merge([1, 4], [2, 3])))
print(list(combinations("abc", 2)), list(permutations([1, 2, 3]))[-1], len(list(product("ab", repeat=3))))
print(list(accumulate([1, 2, 3])), list(chain([1], [2])), list(islice(count(5), 2)))
print([(k, list(g)) for k, g in groupby("aab")], list(pairwise([1, 2, 3])), list(batched("abc", 2)))
print(list(zip_longest([1, 2], "a")), list(takewhile(lambda x: x < 3, [1, 2, 3, 1])))
print(mean([1, 2, 3]), mean([1, 2]), median([3, 1, 2, 4]), mode("abb"), stdev([2, 4]), pstdev([2, 4]))
chart(Counter("aab"))`
  const events = await run({ lang: 'python', code })
  assert.equal(events.find((e) => e.error)?.error.text, undefined)
  assert.deepEqual(
    printed(events).split('\n').slice(0, 24),
    `1 3 4
[1, 3, 3, 4, 5]
Counter({'b': 3, 'a': 3, 'n': 2}) 0 [('b', 3)] 3 8 Counter({'b': 2, 'a': 1, 'c': 1})
[1] [] 2 False
0 4 deque([1, 2, 3]) 1 3 3 False True
[3, 1, 2] [6, 7, 8]
500 250 -499
1548008755920 CacheInfo(hits=58, misses=61, maxsize=None, currsize=61)
24 32
[3, 2, 1]
[9, 5] [1, 5] [1, 2, 3, 4]
[('a', 'b'), ('a', 'c'), ('b', 'c')] (3, 2, 1) 8
[1, 3, 6] [1, 2] [5, 6]
[('a', ['a', 'a']), ('b', ['b'])] [(1, 2), (2, 3)] [('a', 'b'), ('c',)]
[(1, 'a'), (2, None)] [1, 2]
2 1.5 2.5 b 1.4142135623730951 1.0`.split('\n'),
  )
})
