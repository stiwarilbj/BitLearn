import { nlpLessons } from './course'
import { useState } from 'react'
import {
  spans,
  nextWords,
  route,
  tag,
  interpret,
  attend,
  keys,
  phrase,
  decode,
  passages,
  queues,
  audit,
} from './models'
import { ink, blue, mint, violet, coral, fog, sun, text, link, box, dot } from '../sims/diagram'
import './studio.css'
import { Surface } from '../sims/Surface'
import { Slide } from '../sims/kit'
import { examples, frame } from './experiments'
import { NlpFrame } from './Frame'
function Stats({ items }: { items: [string, number | string][] }) {
  return (
    <div className="nn-measures" aria-live="polite">
      {items.map(([label, value]) => (
        <span key={label}>
          {label}
          <b>{value}</b>
        </span>
      ))}
    </div>
  )
}
function Options<T extends string>({
  names,
  value,
  set,
}: {
  names: readonly T[]
  value: T
  set: (v: T) => void
}) {
  return (
    <div className="nn-bar">
      {names.map((n) => (
        <button className="sim-do" key={n} aria-pressed={value === n} onClick={() => set(n)}>
          {n}
        </button>
      ))}
    </div>
  )
}

const fmt = (n: number) => +n.toFixed(3)
const pct = (n: number) => +(n * 100).toFixed(2) + '%'

function Field({
  label,
  value,
  set,
  rows = 0,
}: {
  label: string
  value: string
  set: (s: string) => void
  rows?: number
}) {
  const attrs = {
    maxLength: rows ? 600 : 110,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(e.target.value),
  }
  return (
    <label>
      {label}
      {rows ? <textarea {...attrs} rows={rows} /> : <input type="text" {...attrs} />}
    </label>
  )
}
function Meter({
  label,
  value,
  detail,
  tint = mint,
}: {
  label: string
  value: number
  detail?: string
  tint?: string
}) {
  return (
    <div className="nl-meter">
      <span>{label}</span>
      <div>
        <div style={{ background: tint, width: pct(value) }} />
      </div>
      <b>{detail ?? pct(value)}</b>
    </div>
  )
}
function Tokens() {
  const [input, edit] = useState('Café 🚆 → Que\u0301bec, 8:30')
  const [form, choose] = useState('Original')
  const line = form === 'Original' ? input : input.normalize(form)
  const parts = spans(line)
  const [selected, select] = useState(0)
  const at = parts[Math.min(selected, parts.length - 1)]
  return (
    <>
      <Field
        label="Message"
        value={input}
        set={(s) => {
          edit(s)
          select(0)
        }}
      />
      <Options names={['Original', 'NFC', 'NFD']} value={form} set={choose} />
      <Stats
        items={[
          ['UTF-8 bytes', new TextEncoder().encode(line).length],
          ['UTF-16 units', line.length],
          ['Code points', Array.from(line).length],
          ['Tokens', parts.length],
        ]}
      />
      <div className="nl-note">
        {at ? (
          <>
            {line.slice(0, at.start)}
            <mark style={{ background: sun }}>{at.word}</mark>
            {line.slice(at.end)}
          </>
        ) : (
          'Enter a word to trace its boundaries.'
        )}
      </div>
      <div className="nn-bar">
        {parts.map((m, i) => (
          <button key={i} className="sim-do" aria-pressed={at === m} onClick={() => select(i)}>
            {m.word}
          </button>
        ))}
      </div>
      {at && (
        <Stats
          items={[
            ['Bytes [start, end)', at.byte + ' → ' + at.stop],
            ['UTF-16 [start, end)', at.start + ' → ' + at.end],
          ]}
        />
      )}
      <small>
        Select a token, then switch between composed NFC and decomposed NFD. This simple tokenizer keeps
        marks with letters and splits symbols by code point. A visible emoji can span several symbols.
      </small>
    </>
  )
}
function Counts() {
  const [source, edit] = useState(
    'next train to York\nnext stop Newark\ntake the next train\nnext train to Leeds',
  )
  const [prefix, set] = useState('next'),
    [prior, adjust] = useState(0)
  const outcomes = nextWords(source, prefix, prior / 10)
  const total = outcomes.reduce((s, w) => s + w.hits, 0)
  return (
    <>
      <Field label="Corpus · one sentence per line" rows={4} value={source} set={edit} />
      <Field label="Words before the prediction" value={prefix} set={set} />
      <Slide label="Prior per outcome" value={prior} max={10} set={adjust} show={String(prior / 10)} />
      <Stats
        items={[
          ['Matches', total],
          ['Vocabulary', outcomes.length],
          ['Added mass', fmt((prior * outcomes.length) / 10)],
        ]}
      />
      {!total && !prior ? (
        <strong>No observed ending. Shorten the prefix or add a prior.</strong>
      ) : (
        outcomes
          .slice(0, 12)
          .map(({ w, hits, p }) => (
            <Meter key={w} label={w + ' · ' + hits} value={p} tint={hits ? mint : violet} />
          ))
      )}
      <small>
        Top twelve endings by count. ∎ ends a line. Add a prior to every possible ending, including
        words never seen after this prefix.
      </small>
    </>
  )
}
function Routing() {
  const [a, A] = useState('broken pass refund delayed money refund'),
    [b, B] = useState('change pass book update change seat'),
    [m, M] = useState('change broken pass refund')
  const { total, refund, evidence } = route(m, a, b)
  return (
    <>
      <div className="nn-two">
        <Field label="Refund examples" rows={3} value={a} set={A} />
        <Field label="Change examples" rows={3} value={b} set={B} />
      </div>
      <Field label="Incoming ticket" value={m} set={M} />
      <div className="nn-bar">
        {evidence.map(({ w, score }, i) => (
          <mark key={i} style={{ background: score > 0 ? mint : score < 0 ? violet : fog }}>
            {w} {score > 0 ? '+' : ''}
            {fmt(score)}
          </mark>
        ))}
      </div>
      <Meter label="Refund" value={refund} />
      <Meter label="Change" value={1 - refund} tint={violet} />
      <div className="nl-note">
        Log odds {fmt(total)} ·{' '}
        {Math.abs(total) < 1e-8
          ? 'Ask for a clearer message'
          : total > 0
            ? 'Route to refunds'
            : 'Route to changes'}
      </div>
      <small>
        Each word adds a log likelihood ratio. Start with equal odds and add one to every vocabulary
        count per queue. Unknown words contribute zero. Repeat one token to see the independence
        assumption at work.
      </small>
    </>
  )
}
function Tags() {
  const [noun, N] = useState(7),
    [switching, S] = useState(8)
  const weights = [noun / 10, 0.85, 0.2]
  const { steps, path, score } = tag(weights, switching / 10)
  const sentence = ['book', 'sales', 'rise']
  const labels = ['Noun', 'Verb']
  const x = (i: number) => 53 + 127 * i,
    y = (j: number) => 61 + 84 * j
  const decision = path.map((i) => labels[i]).join(' → ')
  return (
    <>
      <svg className="nl-chart" viewBox="0 0 360 184" role="img" aria-label={decision}>
        {steps.map(
          (row, i) =>
            i > 0 &&
            row.map((t, j) =>
              row.map((_, p) => (
                <g key={i + '-' + j + '-' + p}>
                  {link(
                    x(i - 1),
                    y(p),
                    x(i),
                    y(j),
                    t.parent === p ? (path[i] === j ? ink : violet) : '#ccd8f1',
                    t.parent === p ? 4 : 2,
                  )}
                </g>
              )),
            ),
        )}
        {steps.map((row, i) => (
          <g key={i}>
            {text(x(i), 23, sentence[i], 15)}
            {row.map((t, j) => (
              <g key={j}>
                {box(x(i) - 45, y(j) - 23, 90, 46, path[i] === j ? mint : fog, 10)}
                {text(x(i), y(j) - 4, labels[j])}
                {text(x(i), y(j) + 14, +t.best.toFixed(5), 12)}
              </g>
            ))}
          </g>
        ))}
      </svg>
      <div className="nl-note">
        {decision} · {+score.toFixed(5)}
      </div>
      <Slide label="Noun weight for book" value={noun} min={1} max={9} set={N} show={pct(noun / 10)} />
      <Slide
        label="Probability of switching tags"
        value={switching}
        min={1}
        max={9}
        set={S}
        show={pct(switching / 10)}
      />
      <small>
        Two possible tags per word in a toy sequence. Noun weights for sales and rise are 0.85 and 0.2.
        Start equally. Multiply by the edge and local weight. Purple and black edges retain best
        predecessors. Follow black backward from the winning score.
      </small>
    </>
  )
}
function Parsing() {
  const [verb, V] = useState(3),
    [noun, N] = useState(7)
  const instrument = verb > noun
  const [view, choose] = useState('Higher score')
  const seeTool = view === 'Higher score' ? instrument : view === 'Verb'
  return (
    <>
      <Options names={['Higher score', 'Verb', 'Noun']} value={view} set={choose} />
      <svg
        className="nl-chart"
        viewBox="0 0 360 144"
        role="img"
        aria-label={'with the camera modifies ' + (seeTool ? 'saw' : 'passenger')}
      >
        <path
          d={seeTool ? 'M61 88 Q160 -44 281 88' : 'M163 88 Q217 14 281 88'}
          fill="none"
          stroke={seeTool ? '#3367ad' : '#7545bd'}
          strokeWidth="4"
        />
        {dot(seeTool ? 61 : 163, 88, sun)}
        {dot(281, 88, sun)}
        {box(38, 98, 46, 30, seeTool ? blue : fog)}
        {box(94, 98, 125, 30, !seeTool ? violet : fog)}
        {box(225, 98, 126, 30, mint)}
        {text(18, 118, 'I')}
        {text(61, 118, 'saw')}
        {text(156, 118, 'the passenger')}
        {text(288, 118, 'with the camera')}
      </svg>
      <div className="nl-note">
        {verb === noun && view === 'Higher score' ? 'Tied · showing the noun reading. ' : ''}
        {seeTool ? 'I used a camera to see the passenger.' : 'I saw a passenger who had a camera.'}
      </div>
      <Meter label="Verb" value={verb / (verb + noun)} tint={blue} />
      <Meter label="Noun" value={noun / (verb + noun)} tint={violet} />
      <Slide min={1} max={9} label="Instrument evidence" value={verb} set={V} />
      <Slide min={1} max={9} label="Description evidence" value={noun} set={N} />
      <small>
        Compare both readings manually or follow the higher score. The weights express the supplied
        context, with no parser running behind the scenes.
      </small>
    </>
  )
}
function Meaning() {
  const [context, edit] = useState('a boat by the river bank near the bridge')
  const scores = interpret(context)
  return (
    <>
      <Field label="Context for bank" value={context} set={edit} />
      <div className="nn-bar">
        <button className="sim-do" onClick={() => edit('cash and a loan from the bank')}>
          Try finance
        </button>
        <button className="sim-do" onClick={() => edit('cash from a boat by the river bank')}>
          Mix contexts
        </button>
      </div>
      {scores.map(({ label, terms, shared, similarity }, i) => (
        <div className="nn-lab" key={label}>
          <div className="nn-bar">
            {terms.map((w) => (
              <mark key={w} style={{ background: shared.includes(w) ? (i ? violet : mint) : fog }}>
                {w}
              </mark>
            ))}
          </div>
          <Meter
            label={label}
            value={similarity}
            tint={i ? violet : mint}
            detail={String(fmt(similarity))}
          />
        </div>
      ))}
      <small>
        Each distinct token switches on one coordinate. Compare the cosine with each five-word
        prototype. Repeated words change nothing here. An empty context gets zero for both.
      </small>
    </>
  )
}
function Attention() {
  const [query, Q] = useState(6),
    [heat, H] = useState(5),
    [mode, M] = useState('Full'),
    [focus, F] = useState(2)
  const values = attend(query, heat / 5, mode === 'Causal', focus - 2)
  const x = (i: number) => 30 + i * 50
  return (
    <>
      <Options names={['Full', 'Causal']} value={mode} set={M} />
      <div className="nn-bar">
        {phrase.map((word, i) => (
          <button key={i} className="sim-do" aria-pressed={query === i} onClick={() => Q(i)}>
            {word}
          </button>
        ))}
      </div>
      <svg
        className="nl-chart"
        viewBox="0 0 360 183"
        role="img"
        aria-label={
          'Weights from ' +
          phrase[query] +
          ' · ' +
          values.map((t) => t.word + ' ' + pct(t.weight)).join(', ')
        }
      >
        {values.map(({ weight }, i) => (
          <g key={i}>{weight > 0 && link(180, 41, x(i), 107, '#7862ca', 1 + weight * 15)}</g>
        ))}
        {box(100, 8, 160, 40, sun, 9)}
        {text(180, 25, 'Query · ' + phrase[query])}
        {text(180, 40, '[' + (keys[query][0] + focus - 2) + ', ' + keys[query][1] + ']', 12)}
        {values.map(({ word, weight }, i) => (
          <g key={i}>
            {box(x(i) - 23, 98, 46, 47, weight ? mint : fog, 7)}
            {text(x(i), 115, word, 11)}
            {text(x(i), 134, keys[i].join(', '), 11)}
            {text(x(i), 166, weight ? +(weight * 100).toFixed(1) + '%' : 'off', 11)}
          </g>
        ))}
      </svg>
      <Slide label="Shift query feature one" max={4} value={focus} show={String(focus - 2)} set={F} />
      <Slide label="Temperature" min={1} max={10} value={heat} show={String(heat / 5)} set={H} />
      <small>
        Choose a word. Dot its two query features with each displayed key, divide by √2 and temperature,
        then apply softmax to visible scores. These are illustrative features. Attention weights alone
        cannot explain a prediction.
      </small>
    </>
  )
}
function Decoding() {
  const [mode, M] = useState('Greedy'),
    [opening, A] = useState(6),
    [ending, B] = useState(5)
  const { branches, openings, chosen, best } = decode(
    mode === 'Greedy' ? 1 : 2,
    opening / 10,
    ending / 10,
  )
  return (
    <>
      <Options names={['Greedy', 'Beam of two']} value={mode} set={M} />
      <svg className="nl-chart" viewBox="0 0 360 207" role="img" aria-label={'Selected ' + chosen.line}>
        {branches.map(({ line, p, active }, i) => (
          <g key={line}>
            {link(
              94,
              53 + Math.floor(i / 2) * 100,
              151,
              28 + i * 50,
              active ? ink : fog,
              active ? 2 : 1,
            )}
            {box(146, 9 + i * 50, 203, 37, !active ? fog : branches[i] === chosen ? mint : blue, 8)}
            {text(213, 32 + i * 50, line, 12)}
            {text(320, 32 + i * 50, pct(p), 12)}
          </g>
        ))}
        {openings.map(({ word, p }, i) => (
          <g key={word}>
            {box(10, 28 + i * 100, 88, 50, branches[i * 2].active ? sun : fog, 10)}
            {text(54, 49 + i * 100, word, 14)}
            {text(54, 68 + i * 100, pct(p))}
          </g>
        ))}
      </svg>
      <div className="nl-note">
        Selected <b>{chosen.line}</b> · {pct(chosen.p)}
        <br />
        Best complete path <b>{best.line}</b> · {pct(best.p)}
      </div>
      <Slide label="Chance of take" min={1} max={9} value={opening} set={A} show={pct(opening / 10)} />
      <Slide label="Train after take" min={1} max={9} value={ending} set={B} show={pct(ending / 10)} />
      <small>
        Gray branches are pruned before the second choice. After catch, the train has probability 0.9.
        Ties follow display order. Try changing the beam with the same opening.
      </small>
    </>
  )
}
function Answers() {
  const [q, Q] = useState('Where is the York train?'),
    [doc, D] = useState(
      'The York train leaves platform seven. The bus departs at noon. York station has a new cafe.',
    )
  const [cut, S] = useState(2)
  const ranked = passages(q, doc),
    hit = ranked[0]
  return (
    <>
      <Field label="Question" value={q} set={Q} />
      <Field label="Source passage" value={doc} set={D} rows={4} />
      <Slide label="Evidence threshold" value={cut} set={S} min={1} max={10} show={pct(cut / 10)} />
      <div className="nl-note">
        {hit && hit.score >= cut / 10 ? 'Evidence · ' + hit.line : 'No passage clears the threshold.'}
      </div>
      {ranked.map(({ line, score, common }, i) => (
        <div key={i}>
          <b>{i + 1}. </b>
          {line}
          <Meter label={common.join(' + ') || 'No overlap'} value={score} />
        </div>
      ))}
      <small>
        Sentences compete on Jaccard similarity after common question words drop out. Ask when the York
        train leaves. A lexical match can still fail to answer the question.
      </small>
    </>
  )
}
function Audit() {
  const [cut, C] = useState(6)
  return (
    <>
      <Slide label="Flag at or above" min={1} max={9} value={cut} set={C} show={pct(cut / 10)} />
      {queues.map((q, i) => {
        const stats = audit(q, cut)
        return (
          <div key={i} className="nn-lab">
            <b>
              {i ? 'Partner queue' : 'Main queue'} · F1 {fmt(stats.f1)}
            </b>
            <div className="nl-strip">
              {q.map((v, j) => (
                <mark
                  key={j}
                  style={{ background: v >= cut ? mint : v > 0 ? coral : -v >= cut ? sun : fog }}
                >
                  {Math.abs(v) * 10}%<br />
                  {v > 0 ? 'yes' : 'no'}
                </mark>
              ))}
            </div>
            <Stats
              items={[
                ['Hits', stats.hits],
                ['Misses', stats.misses],
                ['False flags', stats.alarms],
                ['Correct skips', stats.correct],
              ]}
            />
          </div>
        )
      })}
      <small>
        Each ticket shows its predicted urgency and actual label. Green catches an urgent request. Red
        misses one. Yellow flags a routine request. Move the threshold and compare both queues before
        choosing a policy.
      </small>
    </>
  )
}
const tools = { Tokens, Counts, Routing, Tags, Parsing, Meaning, Attention, Decoding, Answers, Audit }
type Tab = keyof typeof tools
const tabs = Object.keys(tools) as Tab[]
export default function Bench({ set }: { set: { index?: number } }) {
  const [index, pick] = useState(set.index ?? 0)
  const [tab, select] = useState<string>(set.index === undefined ? 'Tokens' : 'Response map')
  const names = ['Response map', ...(set.index === undefined ? tabs : [tabs[Math.floor(index / 7)]])]
  const [visited, remember] = useState(() => new Set([tab]))
  return (
    <div className="nn-bench nlp-lab">
      <Options
        names={names}
        value={tab}
        set={(t) => {
          select(t)
          remember(new Set(visited).add(t))
        }}
      />
      <div hidden={tab !== 'Response map'}>
        {set.index === undefined && (
          <div className="nn-bar">
            <select aria-label="Experiment" value={index} onChange={(e) => pick(+e.target.value)}>
              {nlpLessons.map((l, i) => (
                <option key={i} value={i}>
                  {i + 1}. {l.title}
                </option>
              ))}
            </select>
          </div>
        )}
        <Surface
          key={index}
          sample={examples[index]}
          render={(row, col) => <NlpFrame {...frame(index, row, col)} />}
        />
      </div>
      {tabs.map((t) => {
        const Tool = tools[t]
        return (
          visited.has(t) && (
            <div key={t} hidden={tab !== t} className="nn-lab">
              <Tool />
            </div>
          )
        )
      })}
    </div>
  )
}
