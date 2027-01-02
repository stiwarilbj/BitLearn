import { useState } from 'react'
import { Sandbox } from './Plot'
import './read/read.css'
import { languages, type Lang } from './run/model'
import { Runner } from './run/Runner'

// What can go on a page: a program in one of the languages, or a model to move around
const models = {
  boundary: 'Boundary',
  'line:3:2': 'Regression',
  'capacity:4': 'Generalization',
  'margin:2:8': 'Margin',
  'votes:1': 'Neighbors',
}
// A Dockerfile and YAML need other files around them, so they're only in lessons and in the labs.
type Own = Exclude<Lang, 'docker' | 'yaml'>
const starters: Record<Own, string> = {
  python: 'price = 20\nprint("With tax:", price * 1.2)',
  js: "const price = 20\nconsole.log('With tax:', price * 1.2)",
  sql: 'SELECT 20 * 1.2 AS with_tax;',
  html: '<h1>Hello</h1>\n<style>h1 { color: tomato }</style>',
  c: '#include <stdio.h>\n\nint main() {\n  printf("%d\\n", 6 * 7);\n}',
  shell: 'echo "Hello" > note.txt\ncat note.txt',
  threads:
    'import threading\n\ndef greet(name):\n    print("Hello from", name)\n\nfor name in ["Ivo", "Mara"]:\n    threading.Thread(target=greet, args=[name], name=name).start()',
  gpu: '__global__ void double_it(int* stones, int n) {\n  int i = blockIdx.x * blockDim.x + threadIdx.x;\n  if (i < n) stones[i] = 2 * i;\n}\n\nint main() {\n  int n = 100;\n  int here[100];\n  int* stones;\n  cudaMalloc(&stones, n * sizeof(int));\n  double_it<<<4, 32>>>(stones, n);\n  cudaMemcpy(here, stones, n * sizeof(int), cudaMemcpyDeviceToHost);\n  printf("The last one is %d\\n", here[99]);\n}',
  flow: 'name: CI\non: push\njobs:\n  greet:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo "Hello from a new machine"',
  cluster:
    'class Server(Node):\n    def greet(self):\n        self.tell("hello")\n\n    def on_hello(self, sender):\n        print("Hello,", sender)\n\nmachines(Server, "A B C")\nat(0, "A", "greet")',
  hall: 'key = new_key()\nnote = lock("Meet me by the lake", key)\nsend("Ana", "Ben", note)\nsend("Ana", "Ben", "See you there")',
  steps:
    'def find(cards, card):\n    for place in range(len(cards)):\n        if cards[place] == card:\n            return place\n\nprint(find(deck(8), 3))',
  shapes:
    'shelf = Shelf(["hat", "key", "cup"])\nwatch(shelf)\nshelf.insert(1, "lamp")\nprint("moved:", shelf.moves)',
  minnow: 'repeat 3 {\n  flash(2)\n  dark(1)\n}',
}
// `question` and `why` are the text above and below. Pages from an older version also have a list of
// answers, which is no longer shown.
type Draft = { title: string; question: string; lab: string; why: string; code?: string }
const blank: Draft = { title: '', question: '', lab: 'python', why: '', code: starters.python }
const key = 'bitlearn.studio.1'
const isLang = (s: string): s is Own => s in starters

export function Studio() {
  const [list, update] = useState<Draft[]>(() => JSON.parse(localStorage.getItem(key) || '[]'))
  const [draft, change] = useState(blank),
    [reading, read] = useState(false),
    [index, edit] = useState(-1)
  const { lab, code = '' } = draft
  function open(d: Draft, i: number, show: boolean) {
    change(d)
    edit(i)
    read(show)
    window.scrollTo(0, 0)
  }
  const field = (name: 'title' | 'question' | 'why', label: string, needed = true) => (
    <label>
      {label}
      <textarea
        aria-label={label}
        rows={name === 'title' ? 1 : 3}
        required={needed}
        value={draft[name]}
        onChange={(e) => change({ ...draft, [name]: e.target.value })}
      />
    </label>
  )
  return (
    <section className="page studio">
      <h1>{reading ? draft.title : 'Make your own page'}</h1>
      {reading ? (
        <>
          <p>{draft.question}</p>
          {isLang(lab) ? (
            <Runner
              key={lab + code}
              r={{ touch: 'run', lang: lab, code, before: '', task: '', fix: [], want: '' }}
            />
          ) : (
            <Sandbox key={lab} code={lab} />
          )}
          <p>{draft.why}</p>
          <button className="maplink" onClick={() => read(false)}>
            Edit page
          </button>
        </>
      ) : (
        <>
          <p>
            Write a few sentences and add a program or model to make a page that stays in this browser
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const all = [...list],
                id = index === -1 ? list.length : index
              all[id] = draft
              localStorage.setItem(key, JSON.stringify(all))
              update(all)
              open(draft, id, true)
            }}
          >
            {field('title', 'Title')}
            {field('question', 'What is it about?')}
            <label>
              Program or model
              <select
                aria-label="Program or model"
                value={lab}
                onChange={(e) => {
                  const next = e.target.value
                  // A starting program is replaced, but never one that somebody has written.
                  const untouched = !code || (isLang(lab) && code === starters[lab])
                  const own = isLang(next) && untouched ? starters[next] : code
                  change({ ...draft, lab: next, code: own })
                }}
              >
                <optgroup label="Programs">
                  {(Object.keys(starters) as Own[])
                    .map((k) => [k, languages[k]])
                    .map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Models">
                  {Object.entries(models).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            {isLang(lab) && (
              <label>
                Code
                <textarea
                  aria-label="Code"
                  className="studio-code"
                  rows={10}
                  required
                  spellCheck={false}
                  autoCapitalize="off"
                  value={code}
                  onChange={(e) => change({ ...draft, code: e.target.value })}
                />
              </label>
            )}
            {field('why', 'What does it show? (optional)', false)}
            <button className="pill">Save and open</button>
          </form>
        </>
      )}
      <h2>My pages</h2>
      {list.map((d, i) => (
        <button className="listitem" key={i} onClick={() => open(d, i, true)}>
          {d.title}
        </button>
      ))}
      <button className="maplink" onClick={() => open(blank, -1, false)}>
        New page
      </button>
    </section>
  )
}
