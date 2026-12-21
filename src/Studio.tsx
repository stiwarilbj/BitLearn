import { useState } from 'react'
import { Sandbox } from './Plot'
const templates = ['boundary', 'line:3:2', 'capacity:4', 'margin:2:8', 'votes:1']
type Draft = { title: string; question: string; lab: string; answers: string; why: string }
const blank = { title: '', question: '', lab: templates[0], answers: '', why: '' }
const key = 'bitlearn.studio.1'
export function Studio() {
  const [list, update] = useState<Draft[]>(() => JSON.parse(localStorage.getItem(key) || '[]'))
  const [draft, change] = useState(blank),
    [preview, view] = useState(false),
    [pick, choose] = useState(-1),
    [index, edit] = useState(-1)
  const answers = draft.answers
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)
  function open(d: Draft, i: number, show: boolean) {
    change(d)
    edit(i)
    view(show)
    choose(-1)
    window.scrollTo(0, 0)
  }
  return (
    <section className="page studio">
      <h1>{preview ? draft.title : 'Lesson Studio'}</h1>
      {preview ? (
        <>
          <p>{draft.question}</p>
          <Sandbox key={draft.lab} code={draft.lab} />
          <div className="choices">
            {[...answers.slice(1), answers[0]].map((a, i) => (
              <button key={i} onClick={() => choose(i)}>
                {a}
              </button>
            ))}
          </div>
          {pick >= 0 && (
            <p role="status">
              {pick === answers.length - 1 ? 'Correct. ' + draft.why : 'Try another experiment.'}
            </p>
          )}
          <button className="maplink" onClick={() => view(false)}>
            Edit lesson
          </button>
        </>
      ) : (
        <>
          <p>Build a visual challenge and save it in this browser. Drafts stay on this device.</p>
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
            <label>
              Experiment
              <select value={draft.lab} onChange={(e) => change({ ...draft, lab: e.target.value })}>
                {templates.map((t, i) => (
                  <option key={t} value={t}>
                    {['Boundary', 'Regression', 'Generalization', 'Margin', 'Neighbors'][i]}
                  </option>
                ))}
              </select>
            </label>
            {(['title', 'question', 'answers', 'why'] as const).map((k, i) => (
              <label key={k}>
                {
                  [
                    'Title',
                    'Question',
                    'Answers, one per line with the correct answer first',
                    'Explanation',
                  ][i]
                }
                <textarea
                  rows={k === 'title' ? 1 : 3}
                  required
                  value={draft[k]}
                  onChange={(e) => change({ ...draft, [k]: e.target.value })}
                />
              </label>
            ))}
            <button
              className="pill"
              disabled={answers.length < 2 || new Set(answers).size !== answers.length}
            >
              Save and play
            </button>
          </form>
        </>
      )}
      <h2>My lessons</h2>
      {list.map((d, i) => (
        <button className="listitem" key={i} onClick={() => open(d, i, true)}>
          {d.title}
        </button>
      ))}
      <button className="maplink" onClick={() => open(blank, -1, false)}>
        New lesson
      </button>
    </section>
  )
}
