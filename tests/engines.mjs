// Runs programs in Node with the same code that the site uses in its sandbox.
import { fish } from '../src/run/minnow/run.ts'
import { threads } from '../src/run/threads/run.ts'
import { band } from '../src/run/flow/band.ts'
import { desk } from '../src/run/flow/desk.ts'
import { flow } from '../src/run/flow/run.ts'
import { kernel } from '../src/run/gpu/run.ts'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Worker } from 'node:worker_threads'
import { createRequire } from 'node:module'
import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript/micropython.mjs'
import { compile } from '../src/run/c.ts'
import { onServers, schema, withHall, withShapes, withSteps } from '../src/run/model.ts'
import { ordered } from '../src/run/ordered.ts'
import { weave } from '../src/run/steps/weave.ts'
import { sail } from '../src/run/harbor/index.ts'
import { terminal } from '../src/run/shell.ts'

const glue = readFileSync(new URL('../src/run/glue.js', import.meta.url), 'utf8')
const cluster = readFileSync(new URL('../src/run/cluster/cluster.py', import.meta.url), 'utf8')
const drawing = readFileSync(new URL('../src/run/shapes/shapes.py', import.meta.url), 'utf8')
const hallway = readFileSync(new URL('../src/run/hall/hall.py', import.meta.url), 'utf8')
const stepping = readFileSync(new URL('../src/run/steps/steps.py', import.meta.url), 'utf8')
const need = createRequire(import.meta.url)
const init = need('sql.js')
// The interpreter with ordered dictionaries, as in the browser
const file = join(mkdtempSync(join(tmpdir(), 'bitlearn-')), 'python.wasm')
const plain = readFileSync(
  new URL(
    '../node_modules/@micropython/micropython-webassembly-pyscript/micropython.wasm',
    import.meta.url,
  ),
)
export const wasm = ordered(plain.buffer.slice(plain.byteOffset, plain.byteOffset + plain.byteLength))
writeFileSync(file, new Uint8Array(wasm))
// One copy of the shared code for each program, with its own list of events.
const kit = () => {
  const list = []
  const made = new Function(
    'out',
    glue.replace(/let post = .*/, 'let post = (m) => out.push(m)') + '\nreturn { runPython, runSql }',
  )(list)
  return { list, ...made }
}
const inWorker = (code, before) =>
  new Promise((done) => {
    const list = [],
      ahead = before ? before + '\n' : ''
    const source = `globalThis.self = globalThis
self.postMessage = (m) => require('node:worker_threads').parentPort.postMessage(m)
process.on('unhandledRejection', (e) => { throw e })
${glue}
async function __main() {'use strict'
${ahead}${code}
}
runJs(__main, ${glue.split('\n').length + 4 + ahead.split('\n').length - 1})`
    const worker = new Worker(source, { eval: true })
    const timer = setTimeout(() => end({ error: { text: 'It never ends' } }), 8000)
    const end = (m) => {
      clearTimeout(timer)
      if (m) list.push(m)
      worker.terminate()
      done(list)
    }
    worker.on('message', (m) => (m.done ? end() : list.push(m)))
    worker.on('error', (e) => end({ error: { text: e.name + ': ' + e.message } }))
  })
export async function run({ lang, code, before = '', seed = 1 + Math.floor(Math.random() * 1e6) }) {
  let lines
  if (lang === 'steps')
    try {
      ;({ code, lines } = weave(code))
    } catch {
      // Python finds the mistake itself, as in the browser.
    }
  if (
    lang === 'python' ||
    lang === 'cluster' ||
    lang === 'shapes' ||
    lang === 'steps' ||
    lang === 'hall'
  ) {
    const { list, runPython } = kit()
    await runPython((o) => loadMicroPython({ ...o, url: file }), {
      ...(lang === 'cluster'
        ? onServers({ cluster }, before, seed)
        : lang === 'shapes'
          ? withShapes(drawing, before)
          : lang === 'steps'
            ? withSteps({ shapes: drawing, steps: stepping }, before)
            : lang === 'hall'
              ? withHall(hallway, before)
              : { before }),
      code,
      seed,
      lines,
    })
    return list
  }
  if (lang === 'sql') {
    const { list, runSql } = kit()
    await runSql(init, { before: schema(before), code })
    return list
  }
  if (lang === 'docker' || lang === 'yaml' || (lang === 'shell' && /^@(docker|kube)\b/m.test(before)))
    return sail({ lang, code, before })
  if (lang === 'minnow') return fish(code, before)
  if (lang === 'gpu') return kernel(code, before)
  if (lang === 'flow') return flow(before, code)
  if (lang === 'shell' && /^@laptop\b/m.test(before)) return desk({ code, before })
  if (lang === 'shell' && /^@(git|people)\b/m.test(before)) return band({ code, before })
  if (lang === 'threads') {
    const list = []
    await threads(code, before, (e) => list.push(e))
    return list
  }
  if (lang === 'shell') return terminal(before, code)
  if (lang === 'c')
    try {
      return await inWorker(compile(code, before), '')
    } catch (e) {
      return [{ error: { text: e.message, line: e.line } }]
    }
  return inWorker(code, before)
}
