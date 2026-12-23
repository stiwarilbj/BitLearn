import { useEffect, useState, useRef } from 'react'
import { Play, RotateCcw, Database, Square } from 'lucide-react'
import binary from 'sql.js/dist/sql-wasm.wasm?url'
import { tables, type Grid, type Output } from './data'
import './db.css'

// Mirror plain text without interpreting user code as markup. SQLite alone parses the query.
const token =
  /('(?:''|[^'])*'|"(?:""|[^"])*"|--[^\n]*|\/\*[\s\S]*?\*\/|\b(?:SELECT|DISTINCT|ORDER|BY|ASC|DESC|FROM|WHERE|AS|OR|AND|NOT|IN|BETWEEN|LIKE|IS|ON|JOIN|LEFT|FULL|OUTER|INNER|CROSS|WITH|RECURSIVE|NULL|LIMIT|OFFSET|UNION|ALL|OVER|PARTITION|ROWS|RANGE|PRECEDING|CURRENT|ROW|GROUP|HAVING|CASE|THEN|END|ELSE|WHEN|BEGIN|TRANSACTION|ROLLBACK|SAVEPOINT|RELEASE|COMMIT|PRAGMA|EXPLAIN|QUERY|PLAN|DELETE|UPDATE|SET|INSERT|VALUES|INTO|RETURNING|CREATE|TABLE|TEMP|INDEX|UNIQUE|PRIMARY|KEY|REFERENCES|EXISTS|CHECK|COUNT|SUM|AVG|MAX|MIN|COALESCE|ROW_NUMBER|RANK|LAG|LEAD)\b|\b\d+(?:\.\d+)?\b)/gi
function highlight(sql: string) {
  if (sql.length > 12000) return sql
  return sql.split(token).map((t, j) => {
    if (!(j % 2)) return t
    const kind = /^(--|\/\*)/.test(t) ? 'comment' : /^['"\d]/.test(t) ? 'value' : 'keyword'
    return (
      <span className={'db-' + kind} key={j}>
        {t}
      </span>
    )
  })
}

function ResultTable({ set }: { set: Grid }) {
  return (
    <div className="db-result">
      <div className="db-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              {set.columns.map((c, j) => (
                <th key={j}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {set.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <small>
        {set.rows.length} {set.rows.length === 1 ? 'row' : 'rows'}
        {set.clipped ? ' · Preview limited to 60 rows and 24 columns' : ''}
      </small>
    </div>
  )
}

export default function Sql({ program }: { program: string }) {
  const [code, edit] = useState(program),
    [output, show] = useState<Output>(),
    [busy, wait] = useState(false),
    [preview, peek] = useState('')
  const backdrop = useRef<HTMLPreElement>(null)
  const active = useRef<{ job: Worker; timer: number } | null>(null)
  function stop() {
    if (active.current) {
      active.current.job.terminate()
      clearTimeout(active.current.timer)
      active.current = null
    }
  }
  useEffect(() => () => stop(), [])
  function run(table = '') {
    stop()
    wait(true)
    show(undefined)
    peek(table)
    const job = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    const done = (o: Output) => {
      if (active.current?.job !== job) return
      stop()
      wait(false)
      show(o)
    }
    const fail = (error: string) => done({ sets: [], changes: 0, error })
    const timer = window.setTimeout(
      () => fail('Time limit reached. Narrow the query or add a stopping condition.'),
      6000,
    )
    active.current = { job, timer }
    job.onmessage = (e) => done(e.data)
    job.onerror = (e) => {
      e.preventDefault()
      fail('SQLite could not load. Reopen the site online and try again.')
    }
    job.postMessage({
      sql: table ? 'SELECT * FROM ' + table : code,
      url: new URL(binary, document.baseURI).href,
    })
  }
  function clear(text: string) {
    stop()
    wait(false)
    edit(text)
    show(undefined)
    peek('')
  }
  return (
    <div className="db-sql">
      <div className="db-label">
        <Database size={19} />
        SQLite <small>Fresh data on every run</small>
      </div>
      <div className="db-tables">
        <b>Inspect</b>
        {tables.map((t) => (
          <button key={t} aria-pressed={preview === t} onClick={() => run(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="db-editor">
        <pre aria-hidden="true" ref={backdrop}>
          {highlight(code)}
          {'\n'}
        </pre>
        <textarea
          wrap="off"
          onScroll={(e) => {
            backdrop.current?.scrollTo(e.currentTarget.scrollLeft, e.currentTarget.scrollTop)
          }}
          aria-label="SQL code"
          value={code}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          rows={Math.min(14, Math.max(5, code.split('\n').length + 1))}
          onChange={(e) => clear(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              e.preventDefault()
              run()
            }
          }}
        />
      </div>
      <div className="db-toolbar">
        <button className="db-primary" onClick={() => (busy ? clear(code) : run())}>
          {busy ? (
            <>
              <Square size={15} />
              Stop
            </>
          ) : (
            <>
              <Play size={15} />
              Run SQL
            </>
          )}
        </button>
        <button onClick={() => clear(program)}>
          <RotateCcw size={15} />
          Reset
        </button>
        <small>⌘ / Ctrl + Enter</small>
      </div>
      <div aria-live="polite">
        {busy ? (
          'Running locally…'
        ) : output?.error ? (
          <div className="db-error" role="alert">
            {output.error}
          </div>
        ) : (
          output && (
            <div className="db-output">
              <strong>{preview ? 'Preview · ' + preview : 'Query results'}</strong>
              {output.sets.map((s, i) => (
                <ResultTable key={i} set={s} />
              ))}
              {(output.changes > 0 || !output.sets.length) && (
                <small>{output.changes} row changes reported · temporary database discarded</small>
              )}
            </div>
          )
        )}
      </div>
    </div>
  )
}
