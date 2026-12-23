// Runs programs in Node with the same code that the site uses in its sandbox.
import { readFileSync } from 'node:fs'
import { Worker } from 'node:worker_threads'
import { createRequire } from 'node:module'
import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript/micropython.mjs'
import { compile } from '../src/run/c.ts'
import { schema } from '../src/run/model.ts'
import { terminal } from '../src/run/shell.ts'

const glue = readFileSync(new URL('../src/run/glue.js', import.meta.url), 'utf8')
const init = createRequire(import.meta.url)('sql.js')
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
export async function run({ lang, code, before = '' }) {
  if (lang === 'python') {
    const { list, runPython } = kit()
    await runPython(loadMicroPython, { before, code, seed: 1 + Math.floor(Math.random() * 1e6) })
    return list
  }
  if (lang === 'sql') {
    const { list, runSql } = kit()
    await runSql(init, { before: schema(before), code })
    return list
  }
  if (lang === 'shell') return terminal(before, code)
  if (lang === 'c')
    try {
      return await inWorker(compile(code), '')
    } catch (e) {
      return [{ error: { text: e.message, line: e.line } }]
    }
  return inWorker(code, before)
}
