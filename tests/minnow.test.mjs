import test from 'node:test'
import assert from 'node:assert/strict'
import { build, compile } from '../src/run/minnow/index.ts'
import { improve, passes, usual } from '../src/run/minnow/better.ts'
import { play, print } from '../src/run/minnow/draft.ts'
import { plain, ssa } from '../src/run/minnow/flow.ts'
import { listing, runCode } from '../src/run/minnow/machine.ts'
import { bytecode, runPile, stroll } from '../src/run/minnow/stack.ts'
import { lisp, parse, whole } from '../src/run/minnow/tree.ts'
import { lex } from '../src/run/minnow/words.ts'

// Lantern never gives memory back, so these programs get a lot of it.
const run = (code) => runCode(code, 4e6, 1 << 20)
const text = (did) => did.map((d) => Object.values(d)[0]).join(' ')
// Every way to run a program: from the tree, on a pile, as a draft, with versions, improved, and as machine
// words with different numbers of registers.
function ways(code) {
  const m = compile(code)
  assert.deepEqual(m.troubles, [], code)
  const out = {
    tree: stroll(m.tree, m.info).did,
    pile: runPile(bytecode(m.tree, m.info)).did,
    draft: play(m.draft).did,
    versions: play(m.draft.map((f) => ssa(f))).did,
    'versions and back': play(m.draft.map((f) => plain(ssa(f)))).did,
    better: play(m.better).did,
    machine: run(m.code).did,
    'machine, straight from the draft': run(build(m.draft).code).did,
    'three registers': run(build(m.better, { registers: 3 }).code).did,
    'eight registers': run(build(m.better, { registers: 8 }).code).did,
    scanned: run(build(m.better, { how: 'scan', registers: 5 }).code).did,
  }
  for (const p of Object.keys(passes)) out[p] = play(improve(m.draft, [p]).draft).did
  out.inline = play(improve(m.draft, ['inline']).draft).did
  out.twice = play(improve(m.draft, [...usual, ...usual]).draft).did
  return { m, out }
}
export function agree(code) {
  const { m, out } = ways(code)
  const want = JSON.stringify(out.tree)
  for (const [name, did] of Object.entries(out))
    assert(
      JSON.stringify(did) === want,
      `${name} differs for\n${code}\n${want.slice(0, 300)}\n${JSON.stringify(did).slice(0, 300)}\n${print(m.draft)}\n\n${print(m.better)}\n\n${listing(m.code)}`,
    )
  return { m, did: out.tree }
}

test('Minnow programs do what they say', () => {
  const says = (code, want) => assert.equal(text(agree(code).did), want, code)
  says('show(2 + 3 * 4)', '14')
  says('show((2 + 3) * 4)', '20')
  says('show(10 - 4 - 3)', '3')
  says('show(-7 / 2)\nshow(-7 % 2)', '-3 -1')
  says('show(2147483647 + 1)', '-2147483648')
  says('let xs = [3, 1, 2]\nlet ys = xs\nys[0] = 9\nshow(xs)\nshow(size(xs))', '[9, 1, 2] 3')
  says('fn fact(n) {\n  if n < 2 { return 1 }\n  return n * fact(n - 1)\n}\nshow(fact(10))', '3628800')
  says('repeat 2 {\n  flash(3)\n  dark(1)\n}', '3 1 3 1')
  says('let i = 0\nwhile i < 3 {\n  show(i)\n  i = i + 1\n}', '0 1 2')
  says('let a = 1\nif true {\n  let a = 2\n  show(a)\n}\nshow(a)', '2 1')
  says('show(1 == 1 && 2 > 3)\nshow(!false)', 'false true')
  says('show("hi")', 'hi')
  says('let xs = [1]\nshow(1)\nshow(xs[1])\nshow(2)', '1 There’s no place 1 in a list of 1')
  says('let z = 0\nshow(1)\nlet q = 5 / z\nshow(2)', '1 Can’t divide by zero')
  says(
    'fn two(a, b) { return a - b }\nlet x = 1\nlet y = 5\nlet z = x\nx = y\ny = z\nshow(two(x, y))',
    '4',
  )
  says(
    'fn no() -> bool {\n  show("asked")\n  return true\n}\nshow(false && no())\nshow(true || no())',
    'false true',
  )
})
test('the tree follows the strength of the signs', () => {
  const tree = (code) => lisp(whole(parse(`show(${code})`)).kids[0])
  assert.equal(tree('1 + 2 * 3'), '(+ 1 (* 2 3))')
  assert.equal(tree('1 - 2 - 3'), '(- (- 1 2) 3)')
  assert.equal(tree('a < 1 + b && !c == d'), '(&& (< a (+ 1 b)) (== (! c) d))')
  assert.equal(tree('-x * y'), '(* (- x) y)')
  assert.equal(tree('f(1, x)[2] + 1'), '(+ ([ ] (f() 1 x) 2) 1)')
})
test('mistakes are found where they are', () => {
  const first = (code) => {
    const { troubles: t } = compile(code)
    return t[0] && [t[0].line, t[0].say, t[0].hint].filter((x) => x !== undefined).join(' | ')
  }
  assert.equal(
    first('let turns = 3\nshow(turn)'),
    '2 | Nothing here is called turn | Did you mean turns?',
  )
  assert.equal(first('flsh(3)'), '1 | There’s no function called flsh | Did you mean flash?')
  assert.equal(first('show(1 + true)'), '1 | + needs an int, but this is a bool')
  assert.equal(first('if 3 { show(1) }'), '1 | if needs a bool, but this is an int')
  assert.match(
    first('let x = (1 + 2\nshow(x)'),
    /^2 \| Expected \) to close the bracket, but found show/,
  )
  assert.match(first('let 2x = 1'), /name can’t start with a digit/)
  assert.match(
    first('fn f(a) -> int {\n  if a > 0 { return 1 }\n}'),
    /can reach its end without a return/,
  )
  assert.equal(compile('let = 1\nlet b = 2 2\nshow(c)').troubles.length, 2)
  assert.equal(compile('let = 1\nlet b = 2\nlet d ! 3').troubles.length, 2)
})
test('words keep their place', () => {
  const { tokens } = lex('let ab = 12 // twelve\n  show(ab)')
  assert.deepEqual(tokens.map((t) => t.text).join(' '), 'let ab = 12 show ( ab ) ')
  assert.deepEqual([tokens[4].line, tokens[4].col, tokens[4].fresh], [2, 3, true])
})

// Random programs. They always end, because every loop counts down, and they may stop with an error.
export function invent(seed, wild = true) {
  let s = seed
  const r = (n) => {
    s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0
    return ((s ^ (s >>> 14)) >>> 0) % n
  }
  const pick = (list) => list[r(list.length)]
  let names = 0
  const num = (env, deep) => {
    const vars = env.filter((v) => v[1] === 'int').map((v) => v[0]),
      lists = env.filter((v) => v[1] === 'list').map((v) => v[0])
    const k = r(deep > 2 ? 3 : 10)
    if (k < 2 || (k === 2 && !vars.length)) return String(pick([0, 1, 2, 3, 4, 7, 8, 100, 2147483647]))
    if (k < 5 && vars.length) return pick(vars)
    if (k === 5 && lists.length) return `${pick(lists)}[${wild ? num(env, deep + 1) : r(3)}]`
    if (k === 6 && lists.length) return `size(${pick(lists)})`
    if (k === 7 && deep < 2 && env.fns.length)
      return `${pick(env.fns)}(${num(env, deep + 1)}, ${num(env, deep + 1)})`
    const sign = pick(wild ? ['+', '-', '*', '/', '%', '+', '-'] : ['+', '-', '*'])
    return `(${num(env, deep + 1)} ${sign} ${num(env, deep + 1)})`
  }
  const bool = (env, deep) => {
    const k = r(deep > 1 ? 4 : 7)
    if (k < 4)
      return `${num(env, deep + 1)} ${pick(['<', '<=', '>', '>=', '==', '!='])} ${num(env, deep + 1)}`
    if (k < 6) return `(${bool(env, deep + 1)}) ${pick(['&&', '||'])} (${bool(env, deep + 1)})`
    return `!(${bool(env, deep + 1)})`
  }
  const lines = (env, deep, n, back) => {
    const out = [],
      my = Object.assign([...env], { fns: env.fns })
    const pad = '  '.repeat(deep)
    for (let i = 0; i < n; i++) {
      const k = r(12),
        ints = my.filter((v) => v[1] === 'int' && !v[2])
      if (k < 3) {
        const name = 'v' + ++names
        out.push(`${pad}let ${name} = ${num(my, 0)}`)
        my.push([name, 'int'])
      } else if (k === 3) {
        const name = 'v' + ++names
        out.push(`${pad}let ${name} = [${num(my, 1)}, ${num(my, 1)}, ${num(my, 1)}]`)
        my.push([name, 'list'])
      } else if (k < 6 && ints.length) out.push(`${pad}${pick(ints)[0]} = ${num(my, 0)}`)
      else if (k === 6 && my.some((v) => v[1] === 'list'))
        out.push(
          `${pad}${pick(my.filter((v) => v[1] === 'list'))[0]}[${wild ? num(my, 1) : r(3)}] = ${num(my, 0)}`,
        )
      else if (k === 7 && deep < 3)
        out.push(
          `${pad}if ${bool(my, 0)} {`,
          ...lines(my, deep + 1, 1 + r(3), back),
          pad + '} else {',
          ...lines(my, deep + 1, r(3), back),
          pad + '}',
        )
      else if (k === 8 && deep < 3)
        out.push(`${pad}repeat ${1 + r(4)} {`, ...lines(my, deep + 1, 1 + r(4), back), pad + '}')
      else if (k === 9 && deep < 3) {
        const name = 'v' + ++names
        out.push(`${pad}let ${name} = ${1 + r(4)}`, `${pad}while ${name} > 0 && (${bool(my, 1)}) {`)
        out.push(
          ...lines(
            Object.assign([...my, [name, 'int', true]], { fns: my.fns }),
            deep + 1,
            1 + r(3),
            back,
          ),
        )
        out.push(`${pad}  ${name} = ${name} - 1`, pad + '}')
        my.push([name, 'int', true])
      } else if (k === 10 && back && r(3) === 0)
        out.push(`${pad}if ${bool(my, 1)} { return ${num(my, 1)} }`)
      else out.push(`${pad}${pick(['show', 'show', 'flash'])}(${num(my, 0)})`)
    }
    return out
  }
  const fns = []
  const text = []
  for (let i = r(3); i > 0; i--) {
    const name = 'f' + i,
      env = Object.assign(
        [
          [`a${i}`, 'int'],
          [`b${i}`, 'int'],
        ],
        { fns: [...fns] },
      )
    text.push(
      `fn ${name}(a${i}, b${i}) -> int {`,
      ...lines(env, 1, 1 + r(4), true),
      `  return ${num(env, 0)}`,
      '}',
    )
    fns.push(name)
  }
  text.push(...lines(Object.assign([], { fns }), 0, 3 + r(8), false))
  return text.join('\n')
}
if (!process.env.SKIP)
  test('300 random programs do the same in every way of running them', () => {
    let ends = 0
    for (let i = 1; i <= 300; i++) if (!agree(invent(i, i % 2 === 0)).did.some((d) => d.error)) ends++
    assert(ends > 150, 'too many of them stop with an error: ' + ends)
  })
