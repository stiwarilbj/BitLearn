import { useRef, useState } from 'react'
import { ArrowRight, BookOpen, Download, Search, Terminal, X } from 'lucide-react'
import { entries, essentials, first, guides, pdfPath, startGuide } from './reference'
import './guides.css'

const topics = [first, ...guides]
function DownloadGuide({ name, label }: { name: string; label: string }) {
  return (
    <a className="tc-pdf" href={pdfPath(name)} download>
      <Download aria-hidden size={17} />
      {label}
    </a>
  )
}

function Chart({ initial, close }: { initial: string; close: () => void }) {
  const [topic, select] = useState(initial)
  const [query, search] = useState('')
  const scroll = useRef<HTMLDivElement>(null)
  const needle = query.trim().toLowerCase()
  const active = topics.find((g) => g.key === topic)
  const rows = needle
    ? entries
        .filter(({ row, guide }) => [...row, guide.name].some((t) => t.toLowerCase().includes(needle)))
        .sort(
          (a, b) =>
            Number(b.row[0].toLowerCase() === needle) - Number(a.row[0].toLowerCase() === needle),
        )
    : active
      ? active.rows.map((row) => ({ row, guide: active }))
      : entries
  function choose(key: string) {
    select(key)
    search('')
    scroll.current?.scrollTo(0, 0)
  }
  return (
    <>
      <div className="tc-top">
        <div className="tc-line">
          <h2 id="tc-heading">Command chart</h2>
          <button aria-label="Close command chart" onClick={close}>
            <X />
          </button>
        </div>
        <div className="tc-filters">
          <label>
            <Search aria-hidden size={19} />
            <input
              type="search"
              aria-label="Search all commands"
              placeholder="Search all commands or tasks"
              value={query}
              onChange={(e) => {
                search(e.target.value)
                scroll.current?.scrollTo(0, 0)
              }}
            />
          </label>
          <select
            aria-label="Choose a quick guide"
            value={needle ? 'search-results' : topic}
            onChange={(e) => choose(e.target.value)}
          >
            {needle && (
              <option disabled value="search-results">
                Search results
              </option>
            )}
            <option value="chart">All {entries.length} entries</option>
            {topics.map((g) => (
              <option key={g.key} value={g.key}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
        <div className="tc-line tc-actions">
          <span aria-live="polite">
            {rows.length} {rows.length === 1 ? 'entry' : 'entries'}
          </span>
          {active && !needle ? (
            <button onClick={() => choose('chart')}>All commands</button>
          ) : (
            <button onClick={() => choose('first')}>Remember first</button>
          )}
          <DownloadGuide
            name={needle ? 'chart' : topic}
            label={active && !needle ? 'Guide PDF' : 'Chart PDF'}
          />
          <DownloadGuide name="complete" label="Full set PDF" />
        </div>
      </div>
      <div ref={scroll} className="tc-scroll" tabIndex={0} role="region" aria-label="Reference entries">
        {active && !needle && (
          <div className="tc-cue">
            <b>{active.cue}</b>
            <code>{active.demo}</code>
            {active.result}
          </div>
        )}
        {!rows.length ? (
          <div className="tc-cue">
            No results. Try a task like “copy” or a command like “grep”.{' '}
            <button onClick={() => choose('chart')}>Clear search</button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Command</th>
                <th>What it does</th>
                <th>Example</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ row: [name, action, example, tip], guide }) => (
                <tr key={name}>
                  <th scope="row">
                    <code>{name}</code>
                  </th>
                  <td>
                    {action}
                    {(!active || needle) && (
                      <button className="tc-more" onClick={() => choose(guide.key)}>
                        {guide.name} <ArrowRight aria-hidden size={13} />
                      </button>
                    )}
                  </td>
                  <td>
                    <code>{example}</code>
                    <span>{tip}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="tc-note">
          {active && !needle
            ? active.note
            : 'Examples use Linux and Bash. Some tools require a separate install or a real terminal. On a Mac, check the local manual for options.'}
        </p>
      </div>
    </>
  )
}

export function TerminalGuides({ lesson }: { lesson?: number }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [initial, open] = useState('')
  function show(key: string) {
    open(key)
    dialog.current?.showModal()
  }
  const key = lesson ? startGuide[lesson] : 'chart'
  const intro = !lesson || lesson === 1193 || lesson === 2257
  return (
    <>
      {lesson ? (
        <div className="tc-short">
          <button aria-haspopup="dialog" onClick={() => show(key)}>
            <BookOpen size={17} />
            Quick guide
          </button>
          {intro && (
            <button aria-haspopup="dialog" onClick={() => show('chart')}>
              All commands
            </button>
          )}
          <DownloadGuide name={key} label="Guide PDF" />
        </div>
      ) : (
        <aside className="tc-card" aria-label="Terminal reference">
          <div className="tc-line">
            <h2>
              <Terminal aria-hidden size={23} />
              Command chart
            </h2>
            <DownloadGuide name="chart" label="Chart PDF" />
          </div>
          <p>
            {entries.length} commands, options and symbols · {topics.length} one-page guides
          </p>
          <div className="tc-sample">
            {first.rows.slice(0, 3).map(([name, action]) => (
              <div key={name}>
                <code>{name}</code>
                {action}
              </div>
            ))}
          </div>
          <div className="tc-entry">
            <button className="tc-open" aria-haspopup="dialog" onClick={() => show('chart')}>
              Open chart <ArrowRight aria-hidden size={17} />
            </button>
            <button aria-haspopup="dialog" onClick={() => show('first')}>
              First {essentials.length} to remember
            </button>
            <DownloadGuide name="complete" label="Full set PDF" />
          </div>
        </aside>
      )}
      <dialog ref={dialog} className="tc-dialog" aria-labelledby="tc-heading" onClose={() => open('')}>
        {initial && <Chart initial={initial} close={() => dialog.current?.close()} />}
      </dialog>
    </>
  )
}
