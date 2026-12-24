import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Lock,
  Plug,
  PowerOff,
  Search,
  ShieldX,
  X,
} from 'lucide-react'
import {
  callTool,
  docs,
  edits,
  emptyWindow,
  facts,
  find,
  forms,
  fresh,
  grow,
  heard,
  life,
  listTools,
  mcp,
  read,
  remembers,
  sift,
  total,
  turns,
  type Keep,
  type Look,
  type Mcp,
  type Part,
} from './tools.ts'
import {
  Do,
  Goal,
  Options,
  Pick,
  Reset,
  Row,
  Say,
  Slide,
  Stats,
  Toggle,
  Transport,
  plural,
  useClock,
} from './kit'
import type { Sims } from './model'
import './agents.css'

const pretty = (v: object) =>
  JSON.stringify(v, null, 2).replace(/\{\s+"type": "(\w+)"\s+\}/g, '{ "type": "$1" }')
export function FormSim({ set }: { set: Sims['form'] }) {
  const which = set.tool ?? 'room',
    form = forms[which]
  const first = useMemo(
    () => pretty(edits[which].slice(0, set.done ?? 0).reduce((s, [, change]) => change(s), form.schema)),
    [which, form, set.done],
  )
  const [text, type] = useState(first)
  const { schema, error } = read(text)
  const list = schema ? sift(schema, form.calls) : []
  const blocked = list.filter((c) => !c.good && c.wrong).length,
    kept = list.filter((c) => c.good && !c.wrong).length
  return (
    <>
      <Goal now={{ blocked, kept, rules: schema ? 1 : 0 }} />
      <label className="ag-schema">
        <span>
          What <code>{form.name}</code> accepts
        </span>
        <textarea
          className="code-edit"
          aria-label={'Definition of ' + form.name}
          spellCheck={false}
          rows={Math.min(16, text.split('\n').length + 1)}
          value={text}
          onChange={(e) => type(e.target.value)}
        />
      </label>
      <Row>
        {edits[which].map(([name, change]) => (
          <Do key={name} run={() => schema && type(pretty(change(schema)))} off={!schema}>
            {name}
          </Do>
        ))}
        <Reset run={() => type(first)} off={text === first} />
      </Row>
      {error && (
        <p className="sim-bad" role="alert">
          {error}
        </p>
      )}
      <ul className="ag-calls" aria-label="Calls the model might make">
        {list.map((c) => {
          const fine = c.good === !c.wrong
          return (
            <li key={JSON.stringify(c.call)} className={fine ? 'ok' : 'no'}>
              <i>{c.wrong ? <ShieldX /> : <Check />}</i>
              <code>{JSON.stringify(c.call).replace(/([,:])/g, '$1 ')}</code>
              <span>
                {c.wrong
                  ? 'Sent back: ' + c.wrong
                  : c.good
                    ? 'Goes through, ' + c.why
                    : 'Slips through! ' + c.why}
              </span>
            </li>
          )
        })}
      </ul>
      <Say>
        {error
          ? 'Fix the definition, and the calls are checked again.'
          : blocked === 4 && kept === 2
            ? 'Every bad call is sent back with a reason, and the good ones still work.'
            : `${plural(blocked, 'bad call')} of 4 sent back. ${kept} of 2 good ones get through.`}
      </Say>
    </>
  )
}

const servers = ['find_room', 'book_room', 'delete_room']
export function McpSim({ set }: { set: Sims['mcp'] }) {
  const first = () => {
    const m = mcp()
    const open = { ...m, allowed: set.allow ? ['find_room', 'book_room'] : m.allowed }
    return set.listed ? { ...listTools(open), wires: [], id: 0 } : open
  }
  const [m, go] = useState<Mcp>(first),
    [minutes, last] = useState(30)
  const names = m.known?.tools ?? []
  return (
    <>
      <Goal
        now={{
          sent: m.wires.filter((w) => w.from === 'app' && !w.bad).length,
          booked: m.booked,
          errors: m.errors,
          refused: m.refused,
          fresh: +fresh(m),
          known: names.length,
          asked: +m.asked,
        }}
      />
      <div className="ag-wire">
        <section aria-label="App">
          <h4>
            <Plug /> Your app
          </h4>
          <p>
            {m.known
              ? m.known.left
                ? `Knows ${plural(names.length, 'tool')}. The list is good for ${plural(m.known.left, 'more request')}.`
                : `The list of ${plural(names.length, 'tool')} has expired.`
              : 'Doesn’t know any tools yet.'}
          </p>
          {names.map((name) => (
            <Toggle
              key={name}
              on={m.allowed.includes(name)}
              set={(on) =>
                go({ ...m, allowed: on ? [...m.allowed, name] : m.allowed.filter((a) => a !== name) })
              }
            >
              Allow <code>{name}</code>
            </Toggle>
          ))}
        </section>
        <section aria-label="Server" className={m.online ? '' : 'off'}>
          <h4>{m.online ? <Plug /> : <PowerOff />} Calendar server</h4>
          <p>Offers {m.offers.map((o) => o.replace('_', ' ')).join(', ')}.</p>
          <Row>
            <Do run={() => go({ ...m, offers: servers.slice(0, m.offers.length === 3 ? 2 : 3) })}>
              {m.offers.length === 3 ? 'Drop delete_room' : 'Add delete_room'}
            </Do>
            <Do run={() => go({ ...m, online: !m.online })}>{m.online ? 'Unplug it' : 'Plug it in'}</Do>
          </Row>
        </section>
      </div>
      <Row>
        <Do main run={() => go(listTools(m))}>
          List the tools
        </Do>
        {names.map((name) => (
          <Do key={name} run={() => go(callTool(m, name, minutes))}>
            Call {name}
          </Do>
        ))}
        {m.asked && (
          <Do main run={() => go(callTool(m, 'book_room', minutes, true))}>
            Say yes and ask again
          </Do>
        )}
        <Reset run={() => go(first())} off={!m.wires.length && !m.refused} />
      </Row>
      <Slide label="Minutes" min={15} max={90} step={15} value={minutes} set={last} />
      <ol className="ag-log" aria-label="Messages on the wire">
        {m.wires.slice(-6).map((w, i, all) => (
          <li key={m.wires.length - all.length + i} className={w.from + (w.bad ? ' bad' : '')}>
            <details open={i >= all.length - 2}>
              <summary>
                {w.from === 'app' ? <ArrowRight /> : <ArrowLeft />} {w.title}
              </summary>
              <pre>{JSON.stringify(w.body, null, 1).replace(/\n\s*/g, ' ')}</pre>
            </details>
          </li>
        ))}
      </ol>
      <Say>
        {!m.wires.length
          ? 'Each message is a small piece of JSON. Send one to read it.'
          : m.asked
            ? 'The server needs an answer from a person. The app asks, and then sends the same call again with the answer in it.'
            : m.wires.at(-1)!.body && fresh(m)
              ? `Each request names the version it speaks, so any copy of the server can answer it. The tool list may be kept for ${life} requests in this model.`
              : 'What the app knows may no longer match what the server offers. Listing the tools again fixes that.'}
      </Say>
    </>
  )
}

const tints: Record<Part['kind'], [string, string]> = {
  rules: ['#cbb5ff', 'Rules and tools'],
  notes: ['#7fe5b4', 'Notes file'],
  summary: ['#f7b6dc', 'Summary'],
  user: ['#ffcf4a', 'From the user'],
  tool: ['#9fc3ff', 'Tool results'],
  reply: ['#d9dee8', 'Its own replies'],
}
export function WindowSim({ set }: { set: Sims['window'] }) {
  const [limit, cap] = useState(set.limit ?? 16000),
    [keep, how] = useState<Keep>(set.keep ?? 'all'),
    [notes, write] = useState(!!set.notes),
    [w, go] = useState(emptyWindow)
  const done = w.over || w.turn >= turns
  const step = () => go((o) => grow(o, limit, keep, notes))
  const [on, turn] = useClock(() => {
    if (done) return false
    step()
  }, 550)
  const again = () => {
    turn(false)
    go(emptyWindow())
  }
  const known = remembers(w),
    told = heard(w),
    used = total(w.parts)
  return (
    <>
      <Goal
        now={{
          turn: w.turn,
          over: +w.over,
          peak: w.peak,
          sent: w.sent,
          knows: known.length,
          lost: told.length - known.length,
          finished: +(w.turn >= turns && !w.over),
        }}
      />
      <div
        className={'ag-window' + (w.over ? ' over' : '')}
        role="img"
        aria-label={`${used.toLocaleString('en-US')} of ${limit.toLocaleString('en-US')} tokens in use`}
      >
        {w.parts.map((p, i) => (
          <i
            key={i}
            style={{ width: `${(100 * p.size) / Math.max(limit, used)}%`, background: tints[p.kind][0] }}
          />
        ))}
        <b>{Math.round((100 * used) / limit)}%</b>
      </div>
      <ul className="ag-legend">
        {(Object.keys(tints) as Part['kind'][])
          .filter((k) => w.parts.some((p) => p.kind === k))
          .map((k) => (
            <li key={k}>
              <i style={{ background: tints[k][0] }} />
              {tints[k][1]}
            </li>
          ))}
      </ul>
      <ul className="ag-facts" aria-label="Facts that matter for the trip">
        {facts.map((f) => {
          const state = known.includes(f) ? 'ok' : told.includes(f) ? 'no' : ''
          return (
            <li key={f} className={state}>
              {state === 'ok' ? <Check /> : state === 'no' ? <X /> : null}
              {state ? f : 'not mentioned yet'}
            </li>
          )
        })}
      </ul>
      <Transport
        on={on}
        turn={turn}
        step={step}
        reset={again}
        done={done}
        fresh={!w.turn}
        play="Plan the trip"
      />
      <Options
        set={{ keep: 1, notes: 1, ...set }}
        items={[
          [
            'keep',
            <Pick
              key="keep"
              label="When it gets full"
              options={[
                ['all', 'Keep everything'],
                ['trim', 'Drop old tool results'],
                ['sum', 'Sum up the older part'],
              ]}
              value={keep}
              set={(k) => {
                how(k)
                again()
              }}
            />,
          ],
          [
            'notes',
            <Toggle
              key="notes"
              on={notes}
              set={(n) => {
                write(n)
                again()
              }}
            >
              Write important facts into a notes file
            </Toggle>,
          ],
          [
            'limit',
            <Pick
              key="limit"
              label="Size of the window"
              options={[
                [8000, '8,000'],
                [16000, '16,000'],
                [32000, '32,000'],
              ]}
              value={limit}
              set={(n) => {
                cap(n)
                again()
              }}
            />,
          ],
        ]}
      />
      <Stats
        items={[
          ['Turn', `${w.turn} of ${turns}`],
          ['In the window', used.toLocaleString('en-US')],
          ['Sent in total', w.sent.toLocaleString('en-US')],
        ]}
      />
      <Say>
        {w.over
          ? `The window is full at turn ${w.turn}. The trip isn’t planned, and the run ends here.`
          : w.turn >= turns
            ? known.length === facts.length
              ? 'The trip is planned, and every fact is still there.'
              : `The trip is planned, but ${plural(facts.length - known.length, 'fact')} got lost on the way.`
            : 'Every turn adds a question, a tool result and a reply. The whole pile is sent again each time.'}
      </Say>
    </>
  )
}

const asks = ['can I get a refund', 'E-417', 'my package is cracked', 'money']
export function SearchSim({ set }: { set: Sims['search'] }) {
  const [query, type] = useState(set.query),
    [how, by] = useState<Look>(set.how ?? 'words'),
    [guard, lock] = useState(set.guard ?? true),
    [top, keep] = useState(set.top ?? 3)
  const found = find(query, how, guard),
    shown = found.slice(0, top)
  const place = found.findIndex((f) => f.doc.id === set.want) + 1
  const most = Math.max(...found.map((f) => f.words), 0.01)
  return (
    <>
      <Goal
        now={{
          place: place || 99,
          found: +(place > 0 && place <= top),
          leaks: shown.filter((f) => f.doc.closed).length,
          shown: shown.length,
          noise: shown.filter((f) => f.doc.id !== set.want).length,
        }}
      />
      <label className="sim-field ag-query">
        <Search />
        <input aria-label="Search for" value={query} onChange={(e) => type(e.target.value)} />
      </label>
      <Row>
        {asks
          .filter((a) => a !== query)
          .map((a) => (
            <Do key={a} run={() => type(a)}>
              {a}
            </Do>
          ))}
      </Row>
      <Pick
        label="Compare by"
        options={[
          ['words', 'The same words'],
          ['meaning', 'The meaning'],
          ['both', 'Both'],
        ]}
        value={how}
        set={by}
      />
      <ol className="ag-found" aria-label="Search results">
        {shown.map((f) => (
          <li
            key={f.doc.id}
            className={(f.doc.closed ? 'closed' : '') + (f.doc.id === set.want ? ' want' : '')}
          >
            {f.doc.closed ? <Lock /> : <FileText />}
            <div>
              <b>{f.doc.id}</b>
              <span>{f.doc.text}</span>
              <div className="ag-bars">
                <i>
                  <i style={{ width: `${(100 * f.words) / most}%`, background: '#ffcf4a' }} />
                </i>
                <small>words</small>
                <i>
                  <i style={{ width: `${100 * f.meaning}%`, background: '#cbb5ff' }} />
                </i>
                <small>meaning</small>
              </div>
            </div>
          </li>
        ))}
        {!shown.length && <li className="none">Nothing found. No text shares a word with this.</li>}
      </ol>
      <Options
        set={set}
        items={[
          ['top', <Slide key="top" label="Texts to hand over" min={1} max={6} value={top} set={keep} />],
          [
            'guard',
            <Toggle key="guard" on={guard} set={lock}>
              Leave out what this person may not read
            </Toggle>,
          ],
        ]}
      />
      <Say>
        {shown.some((f) => f.doc.closed)
          ? 'A closed file is in the results. Once the model has read it, no prompt can take it back.'
          : place && place <= top
            ? `“${set.want}” is in place ${place}, out of ${docs.length} texts.`
            : shown.length
              ? 'The search ranks the texts, and only the first few reach the model.'
              : 'Try another way to compare, or other words.'}
      </Say>
    </>
  )
}
