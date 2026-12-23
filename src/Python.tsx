import { experiments } from './dsa/experiments'
import { Play, Pause, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Interview } from './dsa/model'
import { draft, program, readTrace, type Step } from './dsa/python'
import { useEffect, useRef, useState } from 'react'
import runtime from '@micropython/micropython-webassembly-pyscript/micropython.mjs?raw'
import binary from '@micropython/micropython-webassembly-pyscript/micropython.wasm?url'

// The owner page passes the interpreter bytes to a sandbox with an opaque origin.
// The Python source is only sent as data to a fresh, time-limited worker.
const workerSource =
  runtime
    .replace('export default _createMicroPythonModule;', '')
    .replace('export async function loadMicroPython', 'async function loadMicroPython')
    .replaceAll('import.meta.url', 'self.location.href') +
  `
self.onmessage = async ({data}) => {
 let output = "";
 function write(line) { if(output.length<8000) output += line.slice(0,8000)+"\\n" }
 try {
   const url=URL.createObjectURL(new Blob([data.bytes],{type:"application/wasm"}));
   const mp=await loadMicroPython({url,stdout:write,stderr:write});
   mp.runPython(data.code);
   self.postMessage(output.trim() || "Finished without output. Try print().")
 } catch(error) { self.postMessage(String(error)) }
}`
const frameSource = `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob:">
<script>
onmessage = ({source,data}) => {
 if(source!==parent)return;
 const url=URL.createObjectURL(new Blob([data.script],{type:"text/javascript"}));
 const worker=new Worker(url);
 function finish(message) {
   worker.terminate();
   URL.revokeObjectURL(url);
   parent.postMessage(String(message).slice(0,8000),"*");
 }
 worker.onmessage=event=>finish(event.data);
 worker.onerror=()=>finish("Could not start MicroPython in this browser.");
 worker.postMessage({code:data.code,bytes:data.bytes})
}
</script>`
function Playback({ steps }: { steps: Step[] }) {
  const [index, seek] = useState(0),
    [playing, play] = useState(false)
  useEffect(() => {
    if (!playing) return
    if (index === steps.length - 1) {
      play(false)
      return
    }
    const t = setTimeout(() => seek(index + 1), 800)
    return () => clearTimeout(t)
  }, [playing, index, steps.length])
  const frame = steps[index]
  function jump(i: number) {
    play(false)
    seek(i)
  }
  return (
    <div className="dsa-playback">
      <div>
        <strong>
          Step {index + 1} of {steps.length}
        </strong>{' '}
        · {frame.note}
      </div>
      <div className="dsa-tape">
        {frame.cells.length
          ? frame.cells.map((c, i) => (
              <span key={i} className={frame.active.includes(i) ? 'lit' : ''}>
                {c}
              </span>
            ))
          : 'Empty'}
      </div>
      {steps.length > 1 && (
        <div className="dsa-controls">
          <button aria-label="Previous step" disabled={!index} onClick={() => jump(index - 1)}>
            <ChevronLeft />
          </button>
          <button
            aria-label={playing ? 'Pause trace' : 'Play trace'}
            onClick={() => {
              if (index === steps.length - 1) seek(0)
              play(!playing)
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            aria-label="Next step"
            disabled={index === steps.length - 1}
            onClick={() => jump(index + 1)}
          >
            <ChevronRight />
          </button>
          <input
            type="range"
            aria-label="Trace step"
            min={1}
            max={steps.length}
            value={index + 1}
            onChange={(e) => jump(+e.target.value - 1)}
          />
        </div>
      )}
    </div>
  )
}

// The editor for DSA problems, with their inputs, tests and a replay of the steps.
export function Python({ lesson }: { lesson: Interview }) {
  const [initial] = useState(() => draft(lesson))
  const [args, setArgs] = useState(initial.args)
  const [local, setLocal] = useState(true)
  const [steps, setSteps] = useState<Step[]>([])
  const panel = useRef<HTMLDivElement>(null)
  function change(source: string, params: string) {
    edit(source)
    setArgs(params)
    result('')
    setSteps([])
    try {
      const key = 'bitlearn.python.' + lesson.id
      if (source === lesson.code && params === lesson.examples[0].args) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify({ base: lesson.code, code: source, args: params }))
      setLocal(true)
    } catch {
      setLocal(false)
    }
  }
  const [code, edit] = useState(initial.code)
  const [output, result] = useState(''),
    [busy, running] = useState(false)
  useEffect(() => {
    if (output && !busy) panel.current?.scrollIntoView({ block: 'nearest' })
  }, [busy, output])
  const stop = useRef(() => {})
  useEffect(() => () => stop.current(), [])
  async function run(tests = false) {
    setSteps([])
    const source = program(lesson, code, args, tests)
    running(true)
    result('Running…')
    const frame = document.createElement('iframe')
    frame.hidden = true
    frame.sandbox.add('allow-scripts')
    let active = true
    const receive = (event: MessageEvent) => {
      if (event.source === frame.contentWindow && typeof event.data === 'string') finish(event.data)
    }
    const timer = setTimeout(() => finish('Stopped after five seconds. Try a shorter loop.'), 5000)
    stop.current = () => {
      active = false
      clearTimeout(timer)
      window.removeEventListener('message', receive)
      frame.remove()
    }
    function finish(message: string) {
      stop.current()
      const data = readTrace(message)
      result(data.output || 'Finished.')
      setSteps(data.steps)
      running(false)
    }
    try {
      const response = await fetch(binary)
      if (!response.ok) throw Error()
      const bytes = await response.arrayBuffer()
      if (!active) return
      window.addEventListener('message', receive)
      frame.onload = () =>
        frame.contentWindow?.postMessage({ script: workerSource, bytes, code: source }, '*')
      frame.srcdoc = frameSource
      document.body.append(frame)
    } catch {
      if (active) finish('Could not load the local Python runtime. Reopen BitLearn online once.')
    }
  }
  return (
    <div className="python">
      <div className="dsa-settings">
        <strong>{lesson.cost}</strong>
        <p>{experiments[lesson.id]}</p>
        <details>
          <summary>How to experiment</summary>
          <p>
            Edit the function or its arguments. Run Python to replay up to 48 calls to{' '}
            <code>trace(values, indices, note)</code>, showing the first 20 cells. Complexity estimates
            exclude tracing. Use Run tests to check the three original inputs.
          </p>
        </details>
        <div className="tabs">
          {lesson.examples.map(({ args: a }, i) => (
            <button
              disabled={busy}
              key={i}
              title={a}
              aria-pressed={args === a}
              onClick={() => change(code, a)}
            >
              Case {i + 1}
            </button>
          ))}
        </div>
        <label>
          solve(
          <input
            aria-label="Python arguments"
            spellCheck={false}
            value={args}
            disabled={busy}
            onChange={(e) => change(code, e.target.value)}
          />
          )
        </label>
      </div>
      <textarea
        aria-label="Python code"
        rows={Math.min(code.split('\n').length + 1, 16)}
        spellCheck={false}
        value={code}
        disabled={busy}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
          const el = e.currentTarget,
            start = el.selectionStart
          const line = code.slice(0, start).split('\n').at(-1) ?? ''
          const indent = (line.match(/^ */)?.[0] ?? '') + (line.trimEnd().endsWith(':') ? '    ' : '')
          if (!indent) return
          e.preventDefault()
          el.setRangeText('\n' + indent, start, el.selectionEnd, 'end')
          change(el.value, args)
        }}
        onChange={(e) => change(e.target.value, args)}
      />
      <div className="actions">
        <button disabled={busy} onClick={() => run()}>
          Run Python
        </button>
        <button disabled={busy} onClick={() => run(true)}>
          Run tests
        </button>
        <button disabled={busy} onClick={() => change(lesson.code, lesson.examples[0].args)}>
          Reset
        </button>
      </div>
      <div ref={panel} className="dsa-results">
        <pre role="status">{output || 'Output appears here.'}</pre>
        {steps.length > 0 && <Playback steps={steps} />}
      </div>
      <small>
        {local
          ? 'Edits stay in this browser. Reset restores the example.'
          : 'Storage unavailable. Your edits will be lost when you close the editor.'}
      </small>
    </div>
  )
}
