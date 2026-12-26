import { useState } from 'react'
import { ArrowRight, Check, DoorOpen, Globe, Hammer, Package, RotateCcw, Trash2, X } from 'lucide-react'
import {
  Do,
  Goal,
  Hit,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Stage,
  Stats,
  Toggle,
  useClock,
} from './kit'
import { Key } from './Rig'
import { Shell, useDesk } from './Desk'
import type { Sims } from './model'
import * as m from './dock'
import './harbor.css'

const mb = (n: number) => (n >= 999.5 ? +(n / 1000).toFixed(2) + ' GB' : Math.round(n) + ' MB')

// ——— A desk with Docker
export function DockdeskSim({ set: _ }: { set: Sims['dockdesk'] }) {
  const desk = useDesk(m.desk),
    [url, visit] = useState<number>(),
    [most, peak] = useState(0),
    { boxes, images } = desk.lab.docks
  const up = boxes.filter((c) => c.state === 'running'),
    same = Math.max(0, ...up.map((c) => up.filter((x) => x.image.id === c.image.id).length))
  if (same > most) peak(same)
  const doors = up.flatMap((c) => c.ports.map((p) => p.host)),
    answer = url === undefined ? undefined : desk.lab.docks.fetch('localhost:' + url)
  return (
    <>
      <Goal now={{ most, left: boxes.length, images: images.size }} />
      <Shell
        desk={desk}
        name="ann@laptop: ~"
        tip="Nothing is installed on this laptop except Docker. Tap the first command."
        lines={[
          'docker run -d --name web -p 8080:3000 bees/hives:1',
          'docker run -d -p 8081:3000 bees/hives:1',
          'docker ps -a',
          'docker logs web',
          'docker stop web',
          'docker start web',
          'docker rm -f web',
          'docker image ls',
          'docker rm -f $(docker ps -aq)',
        ]}
      />
      <div className="hb-floor">
        <section aria-label="Images on the shelf">
          <h4>On the shelf: images</h4>
          <div>
            {[...images].map(([name, i]) => (
              <span key={name} className="hb-image">
                <Package aria-hidden />
                <b>{name}</b>
                <small>{mb(m.megabytes(i))}</small>
              </span>
            ))}
            {!images.size && <em>Empty. The first run fetches one.</em>}
          </div>
        </section>
        <section aria-label="Boxes on the floor">
          <h4>On the floor: containers</h4>
          <div>
            {boxes.map((c) => (
              <span key={c.id} className={'hb-box ' + c.state}>
                <b>{c.name}</b>
                <small>
                  {c.state === 'running' ? 'running' : `stopped, exit ${c.code}`} · from {c.from}
                </small>
                {c.ports.map((p) => (
                  <button key={p.host} disabled={c.state !== 'running'} onClick={() => visit(p.host)}>
                    <DoorOpen aria-hidden />
                    {p.host} → {p.inner}
                  </button>
                ))}
              </span>
            ))}
            {!boxes.length && <em>Nothing here yet.</em>}
          </div>
        </section>
        <section aria-label="Your browser" className="hb-browser">
          <h4>
            <Globe aria-hidden />
            {url === undefined ? 'Your browser' : 'localhost:' + url}
          </h4>
          <p>
            {url === undefined
              ? doors.length
                ? 'Tap a door of a container to open its page.'
                : 'There’s nothing to open yet.'
              : answer?.status === 200
                ? answer.body
                : 'This site can’t be reached.'}
          </p>
        </section>
      </div>
      <Say>
        {most >= 3 && !boxes.length && images.size ? (
          <b>All boxes are gone, and the image is still on the shelf, ready for the next one.</b>
        ) : boxes.length > up.length ? (
          <>A stopped container still lies around, with its name and its logs, until you remove it.</>
        ) : up.length > 1 ? (
          <>
            {plural(up.length, 'container')}, but the image is on the disk only once. They all look at
            the same files.
          </>
        ) : (
          <>An image is on the shelf. A container is what runs.</>
        )}
      </Say>
      <Row>
        <Reset
          run={() => {
            desk.clean()
            visit(undefined)
            peak(0)
          }}
          off={!desk.count}
          name="New laptop"
        />
      </Row>
    </>
  )
}

// ——— A price tag on every line
export function BenchSim({ set: _ }: { set: Sims['bench'] }) {
  const [yard, renew] = useState(() => m.yard(m.workshop)),
    [text, write] = useState(m.recipe),
    [built, show] = useState<m.Built>(),
    [past, keep] = useState<{ secs: number; why: string }[]>([]),
    [dirty, soil] = useState<'code' | 'library'>(),
    [n, count] = useState({ code: 0, library: 0 }),
    [stale, age] = useState(false)
  const build = () => {
    const b = m.bake(yard, text)
    show(b)
    age(false)
    if (b.bad) return
    keep([
      ...past.slice(-5),
      {
        secs: b.secs,
        why: dirty === 'code' ? 'code changed' : dirty ? 'new library' : past.length ? 'again' : 'first',
      },
    ])
    soil(undefined)
  }
  const change = (what: 'code' | 'library') => {
    const next = { ...n, [what]: n[what] + 1 }
    count(next)
    m.edit(yard, what, next[what])
    soil(what)
  }
  const lines = text.split('\n'),
    last = past.at(-1),
    most = Math.max(1, ...past.map((p) => p.secs))
  const tag = (i: number) => {
    if (!built || stale) return ''
    if (built.bad) return built.bad.no === i + 1 ? 'here' : ''
    const t = built.tags.find((t) => t.no === i + 1)
    return !t ? '' : t.cached ? 'kept' : t.secs < 0.05 ? 'there' : t.secs.toFixed(1) + ' s'
  }
  return (
    <>
      <Goal now={{ quick: last?.why === 'code changed' && built && !built.bad ? last.secs : 999 }} />
      <div className="hb-recipe">
        <header>
          <b>Dockerfile</b>
          <span>price of each line</span>
        </header>
        <div>
          <textarea
            aria-label="Dockerfile"
            value={text}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={Math.max(7, lines.length + 1)}
            wrap="off"
            onChange={(e) => {
              write(e.target.value)
              age(true)
            }}
          />
          <ol aria-label="What each line cost in the last build">
            {lines.map((l, i) => {
              const t = tag(i)
              return (
                <li
                  key={i}
                  className={/kept|there/.test(t) ? 'kept' : t === 'here' ? 'bad' : t ? 'new' : ''}
                >
                  <span className="off">{l || 'empty line'}: </span>
                  {t || '·'}
                </li>
              )
            })}
          </ol>
        </div>
      </div>
      {built?.bad && !stale && <pre className="hb-error">{built.bad.say}</pre>}
      <Row>
        <Do main run={build}>
          <Hammer />
          Build
        </Do>
        <Do run={() => change('code')}>Change server.js</Do>
        <Do run={() => change('library')} off={n.library > 2}>
          Add a library
        </Do>
        <Reset
          run={() => {
            renew(m.yard(m.workshop))
            write(m.recipe)
            show(undefined)
            keep([])
            soil(undefined)
            count({ code: 0, library: 0 })
          }}
          off={!past.length && !built}
        />
      </Row>
      <div
        className="hb-builds"
        role="img"
        aria-label={
          'Builds so far: ' + past.map((p) => `${p.why}, ${p.secs.toFixed(1)} seconds`).join('; ')
        }
      >
        {past.map((p, i) => (
          <p key={i}>
            <span>{p.why}</span>
            <i>
              <b
                style={{ width: (100 * p.secs) / most + '%' }}
                className={p.secs <= 5 ? 'good' : 'warm'}
              />
            </i>
            <em>{p.secs.toFixed(1)} s</em>
          </p>
        ))}
      </div>
      <Key
        items={[
          ['Kept from last time', 'good'],
          ['Done again', 'warm'],
        ]}
      />
      <Say>
        {built?.bad ? (
          <>Nothing was built. The last image that worked is still there.</>
        ) : dirty ? (
          <>
            {dirty === 'code' ? 'server.js' : 'package.json'} is different now. Build again and see which
            lines notice.
          </>
        ) : last?.why === 'code changed' && last.secs <= 5 ? (
          <b>Only the last COPY was done again. The libraries never noticed.</b>
        ) : last?.why === 'code changed' ? (
          <b>
            One word in server.js, and all libraries were installed again. COPY . . comes before them and
            has changed.
          </b>
        ) : last ? (
          <>Build again without a change, and every line is kept.</>
        ) : (
          <>Build it once. Then change server.js and build again.</>
        )}
      </Say>
    </>
  )
}

// ——— An X-ray of the suitcase
type Rect = { x: number; y: number; w: number; h: number; i: number }
// Cuts a rectangle into pieces with the right areas, along its longer side
function cut(sizes: { i: number; v: number }[], x: number, y: number, w: number, h: number): Rect[] {
  if (!sizes.length) return []
  if (sizes.length === 1) return [{ x, y, w, h, i: sizes[0].i }]
  const all = sizes.reduce((s, a) => s + a.v, 0)
  let k = 1,
    sum = sizes[0].v
  while (k < sizes.length - 1 && sum < all / 2) sum += sizes[k++].v
  const part = sum / all
  return w > h
    ? [
        ...cut(sizes.slice(0, k), x, y, w * part, h),
        ...cut(sizes.slice(k), x + w * part, y, w * (1 - part), h),
      ]
    : [
        ...cut(sizes.slice(0, k), x, y, w, h * part),
        ...cut(sizes.slice(k), x, y + h * part, w, h * (1 - part)),
      ]
}
const looks = { yes: '#7fe5b4', no: '#ffcf4a', danger: '#ff8f77' }
const heaviest = m.xray({ base: 0, two: false, ignore: false }).mb
export function XraySim({ set: _ }: { set: Sims['xray'] }) {
  const [pack, choose] = useState<m.Pack>({ base: 0, two: false, ignore: false }),
    [at, look] = useState<string>(),
    now = m.xray(pack),
    list = now.blocks.map((b, i) => ({ i, v: Math.max(b.mb, 1.2) })).sort((a, b) => b.v - a.v),
    size = Math.sqrt(now.mb / heaviest),
    [W, H] = [400 * size, 236 * size],
    rects = cut(list, (400 - W) / 2, 236 - H, W, H),
    seen = now.blocks.find((b) => b.name === at)
  const secret = now.blocks.some((b) => b.need === 'danger'),
    waste = now.blocks.reduce((s, b) => s + (b.need === 'yes' ? 0 : b.mb), 0),
    secs = (now.sent * 8) / m.wifi
  return (
    <>
      <Goal now={{ mb: Math.round(now.mb), secret: +secret }} />
      <Pick
        label="Start from"
        options={m.bases.map((b, i) => [i, b[1]] as const)}
        value={pack.base}
        set={(base) => choose({ ...pack, base })}
      />
      <Row>
        <Toggle on={pack.two || pack.base === 3} set={(two) => choose({ ...pack, two })}>
          Build in one box, run in another
        </Toggle>
        <Toggle on={pack.ignore} set={(ignore) => choose({ ...pack, ignore })}>
          Write a .dockerignore
        </Toggle>
      </Row>
      <Stage
        w={400}
        h={240}
        label={`The image as an area of ${mb(now.mb)}. Tap a part to see what it is.`}
        live
      >
        <rect x="1" y="1" width="398" height="236" rx="8" className="hb-frame" />
        {rects.map((r) => {
          const b = now.blocks[r.i],
            wide = Math.min(r.w / (b.name.length * 8.6), 1)
          return (
            <Hit
              key={b.name}
              label={`${b.name}, ${mb(b.mb)}`}
              run={() => look(b.name)}
              on={at === b.name}
            >
              <rect
                x={r.x + 1}
                y={r.y + 1}
                width={Math.max(2, r.w - 2)}
                height={Math.max(2, r.h - 2)}
                rx="4"
                fill={looks[b.need]}
                stroke="#15171b"
                strokeWidth={at === b.name ? 4 : 1.5}
              />
              {r.h > 22 && wide === 1 && (
                <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 5} textAnchor="middle" className="on">
                  {b.name}
                </text>
              )}
            </Hit>
          )
        })}
      </Stage>
      <ul className="hb-pack" aria-label="What’s inside">
        {[...now.blocks]
          .sort((a, b) => b.mb - a.mb)
          .map((b) => (
            <li key={b.name} className={b.need}>
              <button aria-pressed={at === b.name} onClick={() => look(b.name)}>
                {b.name} <b>{b.mb < 1 ? 'tiny' : mb(b.mb)}</b>
              </button>
            </li>
          ))}
      </ul>
      <Key
        items={[
          ['Needed to run', 'good'],
          ['Only along for the ride', 'warm'],
          ['Should never be in there', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['On the disk', mb(now.mb)],
          ['Nobody needs', mb(waste)],
          ['Download in a café', secs < 60 ? Math.round(secs) + ' s' : (secs / 60).toFixed(1) + ' min'],
          ['Known holes', now.holes],
        ]}
      />
      <Say>
        {seen ? (
          <>
            <b>{seen.name}:</b> {seen.say}
          </>
        ) : secret ? (
          <b>
            Look for the red corner. The password travels along to everybody who downloads the image.
          </b>
        ) : now.mb < 250 ? (
          <b>What’s left is what the program needs. Nothing to steal, and little to update.</b>
        ) : (
          <>
            The gray frame is as large as the image was in the beginning. Docker keeps every layer packed
            and unpacked, and both count.
          </>
        )}
      </Say>
      <details className="sim-more hb-file">
        <summary>The Dockerfile for this</summary>
        <pre>{m.packing(pack)}</pre>
      </details>
    </>
  )
}

// ——— Sheets of glass
export function GlassSim({ set: _ }: { set: Sims['glass'] }) {
  const [g, put] = useState(m.glass),
    now = m.sees(g),
    cols = [...m.things, 'notes'] as const
  const X = (i: number) => 58 + i * 74
  const row = (y: number, name: string, has: readonly string[], top = false) => (
    <g key={name}>
      <path d={`M18 ${y}h364l14 24h-364Z`} className={top ? 'hb-sheet top' : 'hb-sheet'} />
      {cols.map((c, i) => {
        const mark = top
          ? c === 'notes'
            ? g.notes
              ? 'new'
              : ''
            : g.top[c]
          : has.includes(c)
            ? 'there'
            : ''
        return mark ? (
          <g key={c}>
            {mark === 'gone' ? (
              <path
                d={`M${X(i) - 12} ${y + 5}l22 14M${X(i) + 10} ${y + 5}l-22 14`}
                stroke="#d6452b"
                strokeWidth="4"
                strokeLinecap="round"
              />
            ) : (
              <rect
                x={X(i) - 26}
                y={y + 4}
                width="54"
                height="16"
                rx="4"
                fill={mark === 'there' ? '#9fc3ff' : mark === 'changed' ? '#ffcf4a' : '#7fe5b4'}
                stroke="#15171b"
                strokeWidth="1.5"
              />
            )}
            {c === 'notes' && (
              <text x={X(i) + 1} y={y + 16.5} textAnchor="middle" className="on">
                {g.notes}
              </text>
            )}
          </g>
        ) : null
      })}
    </g>
  )
  return (
    <>
      <Goal now={{ old: g.old, lost: g.lost }} />
      <Stage
        w={400}
        h={300}
        label={`Box ${g.box}. The program sees ${now.files.filter((f) => f.state !== 'gone').length} files and ${plural(now.notes, 'note')}.`}
      >
        <text x="18" y="20" className="hb-cap">
          What the program sees from above
        </text>
        {cols.map((c, i) => {
          const f = now.files.find((x) => x.t === c),
            gone = f?.state === 'gone' || (c === 'notes' && !now.notes)
          return (
            <g key={c} opacity={gone ? 0.35 : 1}>
              <rect
                x={X(i) - 37}
                y="30"
                width="74"
                height="28"
                rx="7"
                fill={f?.state === 'changed' ? '#ffcf4a' : c === 'notes' ? '#7fe5b4' : '#9fc3ff'}
                stroke="#15171b"
                strokeWidth="2"
              />
              <text x={X(i)} y="48.5" textAnchor="middle" className="on">
                {c === 'notes' ? plural(now.notes, 'note') : c}
              </text>
              <path d={`M${X(i)} 60v14`} className="hb-ray" />
            </g>
          )
        })}
        {row(94, 'top', [], true)}
        {[...m.panes].reverse().map((p, i) => row(142 + i * 38, p.name, p.has))}
        <text x="18" y="89" className="hb-cap">
          Box {g.box}: its own sheet, the only one it can write on
        </text>
        <text x="18" y="137" className="hb-cap">
          The image: three sheets nobody can change
        </text>
        {g.pipe && <path d={`M${X(4)} 74V262`} stroke="#2f9d6d" strokeWidth="6" strokeDasharray="9 5" />}
        <g opacity={g.pipe || g.jar ? 1 : 0.35}>
          <rect
            x={X(4) - 40}
            y="262"
            width="80"
            height="32"
            rx="8"
            fill="#7fe5b4"
            stroke="#15171b"
            strokeWidth="2.5"
          />
          <text x={X(4)} y="282.5" textAnchor="middle" className="on">
            {g.pipe || g.jar ? 'volume: ' + g.jar : 'no volume'}
          </text>
        </g>
      </Stage>
      <Row>
        <Do main run={() => put(m.save(g))}>
          Save a note
        </Do>
        <Do run={() => put(m.touch(g, 'page.html', 'changed'))} off={!!g.top['page.html']}>
          Change page.html
        </Do>
        <Do run={() => put(m.touch(g, 'server.js', 'gone'))} off={!!g.top['server.js']}>
          <Trash2 />
          Delete server.js
        </Do>
      </Row>
      <Toggle on={g.next} set={(next) => put({ ...g, next })}>
        The next box gets a volume for its notes
      </Toggle>
      <Row>
        <Do run={() => put(m.replace(g))}>
          <RotateCcw />
          Throw the box away, start a new one
        </Do>
        <Reset
          run={() => put(m.glass())}
          off={g.box === 1 && !g.notes && !g.next && !Object.keys(g.top).length}
        />
      </Row>
      <Stats
        items={[
          ['Box number', g.box],
          ['Notes saved by an earlier box', g.old],
          ['Notes lost forever', g.lost],
        ]}
      />
      <Say>
        {g.old > 0 ? (
          <b>
            The new box found the notes of the old one. They were never in the box, only in the volume.
          </b>
        ) : g.lost > 0 && !g.notes && !g.jar ? (
          <b>The sheet on top belonged to the old box. Everything written on it is gone.</b>
        ) : g.top['server.js'] ? (
          <>
            server.js is still in the image. The top sheet only covers it with a cross, and the next box
            sees it again.
          </>
        ) : g.top['page.html'] ? (
          <>The changed copy lies on top and hides the original, which stays as it was.</>
        ) : g.next && !g.pipe ? (
          <>A volume can’t be added to a running box. It’s decided when a box starts.</>
        ) : (
          <>Look from above: whatever is highest wins.</>
        )}
      </Say>
    </>
  )
}

// ——— The switchboard
export function SwitchboardSim({ set: _ }: { set: Sims['switchboard'] }) {
  const [b, put] = useState(m.patch),
    now = m.open(b),
    at = { web: 110, api: 220, db: 330 },
    Y = { front: 176, back: 222 }
  const plug = (w: m.Who, r: m.Rail) =>
    put({
      ...b,
      plugs: {
        ...b.plugs,
        [w]: b.plugs[w].includes(r) ? b.plugs[w].filter((x) => x !== r) : [...b.plugs[w], r],
      },
    })
  const door = (w: m.Who) =>
    put({ ...b, doors: b.doors.includes(w) ? b.doors.filter((x) => x !== w) : [...b.doors, w] })
  return (
    <>
      <Goal now={{ page: +now.page, open: now.spare.length }} />
      <Stage
        w={400}
        h={250}
        label="A patch board. Three containers at the top, two networks below. Tap a socket to plug a container in or out, and a door to open or close it."
        live
      >
        <rect x="8" y="8" width="384" height="34" rx="8" className="hb-host" />
        <text x="20" y="30" className="hb-cap">
          Your computer
        </text>
        {m.rails.map((r) => (
          <g key={r}>
            <path d={`M70 ${Y[r]}H384`} className={'hb-rail ' + r} />
            <text x="10" y={Y[r] + 5} className="hb-cap">
              {r}
            </text>
          </g>
        ))}
        {m.people.map((w) => {
          const on = b.doors.includes(w)
          return (
            <g key={w}>
              {m.rails.map(
                (r) =>
                  b.plugs[w].includes(r) && (
                    <path
                      key={r}
                      d={`M${at[w] + (r === 'front' ? -18 : 18)} 126V${Y[r]}`}
                      className={'hb-cord ' + r}
                    />
                  ),
              )}
              <Hit
                label={`Door of ${w}: ${on ? 'open, port ' + m.outer[w] : 'closed'}`}
                run={() => door(w)}
                on={on}
              >
                <rect x={at[w] - 46} y="44" width="92" height="36" fill="transparent" />
                {on ? (
                  <>
                    <path d={`M${at[w]} 42V78`} className="hb-way" />
                    <rect x={at[w] - 27} y="50" width="54" height="21" rx="6" className="hb-port" />
                    <text x={at[w]} y="65.5" textAnchor="middle" className="on">
                      {m.outer[w]}
                    </text>
                  </>
                ) : (
                  <>
                    <rect x={at[w] - 27} y="50" width="54" height="21" rx="6" className="hb-shut" />
                    <text x={at[w]} y="65" textAnchor="middle" className="hb-cap">
                      closed
                    </text>
                  </>
                )}
              </Hit>
              <rect
                x={at[w] - 44}
                y="78"
                width="88"
                height="48"
                rx="9"
                fill={w === 'web' ? '#9fc3ff' : w === 'api' ? '#ffcf4a' : '#cbb5ff'}
                stroke="#15171b"
                strokeWidth="2.5"
              />
              <text x={at[w]} y="99" textAnchor="middle" className="on">
                {w}
              </text>
              <text x={at[w]} y="117" textAnchor="middle" className="on">
                :{m.inner[w]}
              </text>
              {m.rails.map((r) => {
                const inn = b.plugs[w].includes(r),
                  x = at[w] + (r === 'front' ? -18 : 18)
                return (
                  <Hit
                    key={r}
                    label={`${w} on ${r}: ${inn ? 'plugged in' : 'not plugged in'}`}
                    run={() => plug(w, r)}
                    on={inn}
                  >
                    <circle cx={x} cy={Y[r]} r="17" fill="transparent" />
                    <circle cx={x} cy={Y[r]} r="10" className={inn ? 'hb-plug on' : 'hb-plug'} />
                  </Hit>
                )
              })}
            </g>
          )
        })}
      </Stage>
      <Pick
        label="web looks for the API at"
        options={[
          ['localhost', 'localhost:3000'],
          ['api', 'api:3000'],
        ]}
        value={b.call}
        set={(call) => put({ ...b, call })}
      />
      <Pick
        label="The API listens to"
        options={[
          ['all', 'everybody (0.0.0.0)'],
          ['self', 'its own box (127.0.0.1)'],
        ]}
        value={b.ear}
        set={(ear) => put({ ...b, ear })}
      />
      <ol className="hb-hops" aria-label="What happens when you open the page">
        {now.hops.map((h) => (
          <li key={h.to} className={h.ok ? 'good' : 'bad'}>
            {h.ok ? <Check aria-hidden /> : <X aria-hidden />}
            <span>
              {h.from} <ArrowRight aria-label="calls" /> <code>{h.to}</code>
              <small>{h.say}</small>
            </span>
          </li>
        ))}
      </ol>
      <Say>
        {now.page && !now.spare.length ? (
          <b>The page shows 31 kg, and the database can only be reached by the one that needs it.</b>
        ) : now.page ? (
          <>The page works. But: {now.spare.join(' ')}</>
        ) : (
          <>{now.spare[0] ?? 'Follow the first red line. Everything behind it hasn’t happened yet.'}</>
        )}
      </Say>
      <Row>
        <Reset run={() => put(m.patch())} />
      </Row>
    </>
  )
}

// ——— One file for everything
const faces: Record<m.State, string> = {
  '-': 'not there',
  made: 'waits',
  starting: 'starting',
  ready: 'ready',
  dead: 'stopped',
}
export function ComposerSim({ set: _ }: { set: Sims['composer'] }) {
  const [text, write] = useState(m.composed),
    [reel, show] = useState<m.Reel>(),
    [at, go] = useState(0),
    [run, play] = useClock(() => {
      if (!reel || at >= 27) return false
      go(at + 1)
    }, 130)
  const edit = (s: string) => {
    write(s)
    show(undefined)
    go(0)
    play(false)
  }
  const now = reel ? Object.entries(reel.rows).map(([k, v]) => [k, v.slice(0, at + 1)] as const) : [],
    over = !!reel && (at >= 27 || (reel.bad && !Object.keys(reel.rows).length)),
    lines = text.split('\n')
  return (
    <>
      <Goal
        now={{
          crashes: over ? reel.crashes : 9,
          ready: +(over && reel.first >= 0),
        }}
      />
      <div className="hb-compose">
        <header>
          <b>compose.yaml</b>
        </header>
        <textarea
          aria-label="compose.yaml"
          value={text}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          rows={Math.min(19, lines.length)}
          onChange={(e) => edit(e.target.value)}
        />
      </div>
      <Row>
        {(Object.keys(m.extras) as m.Extra[]).map((k) => (
          <Toggle key={k} on={m.holds(text, k)} set={() => edit(m.swap(text, k))}>
            {m.extras[k].say}
          </Toggle>
        ))}
      </Row>
      <Row>
        <Do
          main
          run={() => {
            show(m.start(text))
            go(0)
            play(true)
          }}
          off={run}
        >
          docker compose up -d
        </Do>
        <Reset run={() => edit(m.composed)} off={text === m.composed && !reel} />
      </Row>
      <div className="hb-film" aria-label="The first 14 seconds" role="group">
        {(now.length ? now : m.parts.map((p) => [p, [] as m.State[]] as const)).map(([name, row]) => (
          <p key={name}>
            <b>{name}</b>
            <span role="img" aria-label={`${name}: ${row.length ? faces[row.at(-1)!] : 'not started'}`}>
              {range(28).map((i) => (
                <i key={i} className={'is-' + (row[i] ?? 'none')} />
              ))}
            </span>
            <em>{row.length ? faces[row.at(-1)!] : ''}</em>
          </p>
        ))}
        <p className="scale">
          <b />
          <span>
            <small>0 s</small>
            <small>7 s</small>
            <small>14 s</small>
          </span>
          <em />
        </p>
      </div>
      <Key
        items={[
          ['Starting', 'warm'],
          ['Answers', 'good'],
          ['Stopped', 'bad'],
        ]}
      />
      {over && reel.bad && <pre className="hb-error">{reel.said.split('\n').at(-1)}</pre>}
      <Stats
        items={[
          ['Crashes of api', over ? reel.crashes : '–'],
          [
            'The page works after',
            over ? (reel.first >= 0 ? reel.first.toFixed(1) + ' s' : 'never') : '–',
          ],
          ['localhost:8080', over ? reel.page : '–'],
        ]}
      />
      <Say>
        {!over ? (
          <>The file says what belongs together. Start it and watch who’s ready first.</>
        ) : reel.bad ? (
          <b>Compose refused, and nothing after that was started.</b>
        ) : reel.crashes === 0 && reel.first >= 0 ? (
          <b>db came first, was asked every two seconds, and only then did api start. No crash.</b>
        ) : reel.first >= 0 ? (
          <>
            It works in the end, after {plural(reel.crashes, 'crash', 'crashes')}. Restarting until it
            fits is a safety net, not a plan.
          </>
        ) : (
          <b>
            db was started first, but it needs a few seconds until it answers. api asked too early, and
            died.
          </b>
        )}
      </Say>
    </>
  )
}
