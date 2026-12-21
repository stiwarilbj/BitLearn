import { useEffect, useRef, useState } from 'react'
import runtime from '@micropython/micropython-webassembly-pyscript/micropython.mjs?raw'
import binary from '@micropython/micropython-webassembly-pyscript/micropython.wasm?url'

const samples = [
  [
    'Linear regression',
    `slope = 4
intercept = 8

for week in range(1, 5):
    sales = slope * week + intercept
    print("Week", week, "→", sales)`,
  ],
  [
    'Squared loss',
    `data = [2, 6, 10]
prediction = 4
errors = [(x - prediction) ** 2 for x in data]
print("Squared errors", errors)
print("Mean loss", sum(errors) / len(errors))`,
  ],
  [
    'Precision and recall',
    `scores = [2, 5, 6, 7, 8, 9]
labels = [0, 0, 1, 0, 1, 1]
cutoff = 6
selected = [y for x, y in zip(scores, labels) if x >= cutoff]
print("Recall", sum(selected) / sum(labels))
if selected:
    print("Precision", sum(selected) / len(selected))`,
  ],
]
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
export function Python() {
  const [index, select] = useState(0),
    [code, edit] = useState(samples[0][1])
  const [output, result] = useState(''),
    [busy, running] = useState(false)
  const stop = useRef(() => {})
  useEffect(() => () => stop.current(), [])
  async function run() {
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
      result(message)
      running(false)
    }
    try {
      const response = await fetch(binary)
      if (!response.ok) throw Error()
      const bytes = await response.arrayBuffer()
      if (!active) return
      window.addEventListener('message', receive)
      frame.onload = () => frame.contentWindow?.postMessage({ script: workerSource, bytes, code }, '*')
      frame.srcdoc = frameSource
      document.body.append(frame)
    } catch {
      if (active) finish('Could not load the local Python runtime. Reopen BitLearn online once.')
    }
  }
  function reset(i: number) {
    select(i)
    edit(samples[i][1])
    result('')
  }
  return (
    <div className="python">
      <div className="tabs">
        {samples.map(([name], i) => (
          <button disabled={busy} key={name} aria-pressed={index === i} onClick={() => reset(i)}>
            {name}
          </button>
        ))}
      </div>
      <textarea
        aria-label="Python code"
        rows={10}
        spellCheck={false}
        value={code}
        disabled={busy}
        onChange={(e) => edit(e.target.value)}
      />
      <div className="actions">
        <button disabled={busy} onClick={run}>
          Run Python
        </button>
        <button disabled={busy} onClick={() => reset(index)}>
          Reset
        </button>
      </div>
      <pre role="status">{output || 'Output appears here.'}</pre>
    </div>
  )
}
