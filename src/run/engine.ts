import type { Event, Lang } from './model'
import { onServers, schema, withHall, withShapes, withSteps } from './model'
import { ordered } from './ordered'
import glue from './glue.js?raw'

// Every run gets its own hidden frame. The frame has no access to the site, to storage or to the
// network, and the program inside it sits in a worker, so an endless loop can be stopped. Programs may
// build more code while they run, which gives them nothing that they couldn’t do already in there.
const policy =
  "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob:"
const frame = `<!doctype html><meta http-equiv="Content-Security-Policy" content="${policy}"><script>
addEventListener('message', ({ data, source }) => {
  if (source !== parent) return
  const url = (s) => URL.createObjectURL(new Blob([s], { type: 'text/javascript' }))
  const worker = new Worker(url(data.source))
  worker.onmessage = (e) => parent.postMessage(e.data, '*')
  worker.onerror = (e) => {
    e.preventDefault()
    parent.postMessage({ error: { text: e.message.replace(/^Uncaught /, ''), line: e.lineno - data.skip } }, '*')
    parent.postMessage({ done: true }, '*')
  }
  if (data.start) worker.postMessage(data.start)
}, { once: true })
parent.postMessage({ ready: true }, '*')
</script>`
type Job = { source: string; skip: number; start?: object }

const bytes = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw Error('This part of the site is missing. Reload the page and try again.')
    return r.arrayBuffer()
  })
const keep = <T>(load: () => Promise<T>) => {
  let had: Promise<T> | undefined
  return () => (had ??= load().catch((e) => ((had = undefined), Promise.reject(e))))
}
const pythonParts = keep(async () => {
  const [a, b] = await Promise.all([
    import('@micropython/micropython-webassembly-pyscript/micropython.mjs?raw'),
    import('@micropython/micropython-webassembly-pyscript/micropython.wasm?url'),
  ])
  // The interpreter is a module, but the worker is a plain script.
  const lib = a.default
    .replace('export default _createMicroPythonModule;', '')
    .replace('export async function loadMicroPython', 'async function loadMicroPython')
    .replaceAll('import.meta.url', 'self.location.href')
  return { lib, wasm: ordered(await bytes(b.default)) }
})
const clusterParts = keep(async () => (await import('./cluster/cluster.py?raw')).default)
const shapeParts = keep(async () => (await import('./shapes/shapes.py?raw')).default)
const stepParts = keep(async () => (await import('./steps/steps.py?raw')).default)
const hallParts = keep(async () => (await import('./hall/hall.py?raw')).default)
const sqlParts = keep(async () => {
  const [a, b] = await Promise.all([
    import('sql.js/dist/sql-wasm-browser.js?raw'),
    import('sql.js/dist/sql-wasm.wasm?url'),
  ])
  return { lib: a.default, wasm: await bytes(b.default) }
})
const count = (s: string) => s.split('\n').length - 1

async function prepare(lang: Lang, code: string, before: string): Promise<Job> {
  const seed = 1 + Math.floor(Math.random() * 1e6)
  let lines: number[] | undefined
  if (lang === 'steps')
    try {
      ;({ code, lines } = (await import('./steps/weave')).weave(code))
    } catch {
      // Python finds the mistake itself and says where it is.
    }
  if (
    lang === 'python' ||
    lang === 'cluster' ||
    lang === 'shapes' ||
    lang === 'steps' ||
    lang === 'hall'
  ) {
    const { lib, wasm } = await pythonParts(),
      more =
        lang === 'cluster'
          ? onServers({ cluster: await clusterParts() }, before, seed)
          : lang === 'shapes'
            ? withShapes(await shapeParts(), before)
            : lang === 'steps'
              ? withSteps({ shapes: await shapeParts(), steps: await stepParts() }, before)
              : lang === 'hall'
                ? withHall(await hallParts(), before)
                : { before }
    return {
      skip: 0,
      source: `${lib}
${glue}
onmessage = ({ data }) => {
  const url = URL.createObjectURL(new Blob([data.wasm], { type: 'application/wasm' }))
  runPython((o) => loadMicroPython({ ...o, url }), data)
}`,
      start: { ...more, code, seed, wasm, lines },
    }
  }
  if (lang === 'sql') {
    const { lib, wasm } = await sqlParts()
    return {
      skip: 0,
      source: `${lib}
${glue}
onmessage = ({ data }) => runSql(initSqlJs, data)`,
      start: { before: schema(before), code, bytes: wasm },
    }
  }
  if (lang === 'c') {
    code = (await import('./c')).compile(code, before)
    before = ''
  }
  const head = `${glue}\nasync function __main() {'use strict'\n${before ? before + '\n' : ''}`,
    skip = count(head)
  return {
    skip,
    source: `${head}${code}\n}\nrunJs(__main, ${skip})`,
  }
}

const limit = 6
// Starts a program and returns a function that stops it.
export function start(
  { lang, code, before }: { lang: Lang; code: string; before: string },
  tell: (e: Event) => void,
) {
  let over = false,
    clock = 0,
    box: HTMLIFrameElement | undefined
  const end = () => {
    if (over) return
    over = true
    clearTimeout(clock)
    removeEventListener('message', hear)
    box?.remove()
    tell({ done: true })
  }
  let job: Job | undefined
  const hear = (e: MessageEvent) => {
    if (over || !box || e.source !== box.contentWindow) return
    if (e.data.ready) box.contentWindow?.postMessage(job, '*')
    else if (e.data.done) end()
    else {
      if (e.data.started) {
        clearTimeout(clock)
        clock = window.setTimeout(() => {
          tell({
            error: {
              text: `Stopped after ${limit} seconds. The program may have a loop that never ends.`,
            },
          })
          end()
        }, limit * 1000)
      }
      tell(e.data)
    }
  }
  if (lang === 'shell' || lang === 'docker' || lang === 'yaml') {
    // Docker and Kubernetes are only loaded where a program uses them.
    const said =
      lang !== 'shell' || /^@(docker|kube)\b/m.test(before)
        ? import('./harbor/index').then(({ sail }) => sail({ lang, code, before }))
        : /^@laptop\b/m.test(before)
          ? import('./flow/desk').then(({ desk }) => desk({ code, before }))
          : /^@(git|people)\b/m.test(before)
            ? import('./flow/band').then(({ band }) => band({ code, before }))
            : import('./shell').then(({ terminal }) => terminal(before, code))
    said.then((list) => {
      if (over) return
      list.forEach(tell)
      end()
    })
    return end
  }
  if (lang === 'threads') {
    import('./threads/run').then(async ({ threads }) => {
      if (over) return
      await threads(
        code,
        before,
        (e) => !over && tell(e),
        () => over,
      )
      if (!over) end()
    })
    return end
  }
  if (lang === 'flow') {
    import('./flow/run').then(({ flow }) => {
      if (over) return
      flow(before, code).forEach(tell)
      end()
    })
    return end
  }
  if (lang === 'gpu') {
    import('./gpu/run').then(({ kernel }) => {
      if (over) return
      kernel(code, before).forEach(tell)
      end()
    })
    return end
  }
  if (lang === 'minnow') {
    import('./minnow/run').then(({ fish }) => {
      if (over) return
      fish(code, before).forEach(tell)
      end()
    })
    return end
  }
  prepare(lang, code, before).then(
    (made) => {
      if (over) return
      job = made
      addEventListener('message', hear)
      box = document.createElement('iframe')
      box.hidden = true
      box.setAttribute('sandbox', 'allow-scripts')
      box.setAttribute('aria-hidden', 'true')
      box.title = 'Program'
      box.srcdoc = frame
      document.body.append(box)
      clock = window.setTimeout(() => {
        tell({ error: { text: 'The program didn’t start. Reload the page and try again.' } })
        end()
      }, 20000)
    },
    (e) => {
      if (over) return
      tell({ error: { text: e.message, line: e.line } })
      end()
    },
  )
  return end
}

// A web page runs in a visible frame. Its console and its height are sent back.
export const webpage = (code: string, before: string, dark: boolean) => `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<style>html{color-scheme:${dark ? 'dark' : 'light'};font:16px/1.4 system-ui,sans-serif}body{margin:0;padding:12px}</style>
<script>
const __send = (m) => parent.postMessage({ page: true, ...m }, '*')
for (const k of ['log', 'info', 'warn', 'error'])
  console[k] = (...a) => __send({ out: a.map((x) => typeof x === 'object' && !(x instanceof Node) ? JSON.stringify(x) : String(x)).join(' '), tone: k === 'error' ? 'bad' : undefined })
addEventListener('error', (e) => __send({ error: { text: e.message.replace(/^Uncaught /, '') } }))
addEventListener('load', () => {
  const size = () => __send({ height: document.documentElement.getBoundingClientRect().height })
  new ResizeObserver(size).observe(document.body)
  size()
})
</script>
${code}
${before}`
