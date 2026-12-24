import { useState } from 'react'
import { Check, Copy, Link2, Pencil, Signpost, Trash2, Undo2, X } from 'lucide-react'
import {
  Do,
  Goal,
  Hit,
  paint,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Transport,
  useClock,
} from './kit'
import {
  filled,
  ghost,
  heaps,
  letters,
  news,
  octal,
  places,
  relative,
  room,
  session,
  stroll,
  view,
  weight,
  type Heap,
  type Look,
} from './shells'
import { Paper, Prompt } from './Terminal'
import type { Sims } from './model'
import './terminal.css'

const spot = (p: string) => {
  const [, depth, x] = places.find((q) => q[0] === p)!
  return [x + 8, depth * 62 + 24] as const
}
// Build a path piece by piece and watch where every piece leads.
export function WalkerSim({ set }: { set: Sims['walker'] }) {
  const [path, type] = useState(set.path ?? '')
  const walk = stroll(set.from, path),
    at = walk.stops.at(-1)!,
    there = !!path && at === set.to && !walk.lost
  const kids = places
    .map((p) => p[0] as string)
    .filter((p) => p !== '/' && (p.slice(0, p.lastIndexOf('/')) || '/') === at)
  const join = (s: string) => (path && !path.endsWith('/') ? path + '/' + s : path + s)
  return (
    <>
      <Goal
        now={{
          there: +there,
          pieces: walk.pieces.length,
          absolute: +/^[/~]/.test(path),
          letters: path.length,
          up: walk.pieces.filter((p) => p === '..').length,
        }}
      />
      <Prompt label="Path" value={path} set={type} sign="$ cd" />
      <Stage
        h={312}
        label={`Folders as a tree. You start in ${set.from} and are now in ${at}. The flag is at ${set.to}.`}
      >
        {places.slice(1).map(([p]) => {
          const [x, y] = spot(p),
            [a, b] = spot(p.slice(0, p.lastIndexOf('/')) || '/')
          return (
            <path
              key={p}
              className="sim-axis"
              d={`M${a} ${b + 13}V${b + 30}H${x}V${y - 13}`}
              fill="none"
            />
          )
        })}
        {walk.stops.slice(1).map((p, i) => {
          const [x, y] = spot(p),
            [a, b] = spot(walk.stops[i])
          if (p === walk.stops[i]) return null
          const near = Math.abs(y - b) === 62
          return (
            <path
              key={i}
              className="tm-way"
              d={
                near
                  ? `M${a} ${b}V${(y + b) / 2}H${x}V${y}`
                  : `M${a} ${b}Q${(a + x) / 2 + 40} ${(b + y) / 2} ${x} ${y}`
              }
            />
          )
        })}
        {places.map(([p]) => {
          const [x, y] = spot(p),
            name = p === '/' ? '/' : p.slice(p.lastIndexOf('/') + 1),
            wide = Math.max(34, name.length * 8.6 + 14)
          const kind = p === at ? 'here' : p === set.from ? 'from' : p === set.to ? 'to' : ''
          return (
            <g key={p} transform={`translate(${x} ${y})`}>
              <rect
                className={'tm-place ' + kind}
                x={-wide / 2}
                y="-13"
                width={wide}
                height="26"
                rx="6"
              />
              <text className={'tm-label ' + kind} y="5" textAnchor="middle" children={name} />
            </g>
          )
        })}
        {(() => {
          const [x, y] = spot(set.to)
          return (
            <path
              d={`M${x + 24} ${y - 12}v-19l15 6-15 6`}
              fill="#ff8a72"
              stroke="var(--ink)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          )
        })()}
      </Stage>
      <Row>
        {!path && <Do run={() => type('/')}>/</Do>}
        {!path && <Do run={() => type('~')}>~</Do>}
        <Do run={() => type(join('..'))} off={!!walk.lost}>
          ..
        </Do>
        {!walk.lost &&
          kids.map((k) => (
            <Do key={k} run={() => type(join(k.slice(k.lastIndexOf('/') + 1)))}>
              {k.slice(k.lastIndexOf('/') + 1)}
            </Do>
          ))}
        <Do run={() => type(path.replace(/\/?[^/]*$/, ''))} off={!path}>
          <Undo2 />
          One piece back
        </Do>
      </Row>
      <Say>
        {walk.lost ? (
          <>
            There’s no <code>{walk.lost}</code> in <code>{at}</code>, so <code>cd</code> would complain
            and stay where it was.
          </>
        ) : there ? (
          <>
            You’re there. From here, the short way is <code>{relative(set.from, set.to)}</code>. From
            anywhere, it’s <code>{set.to}</code>.
          </>
        ) : (
          <>
            {path ? 'Now you’re in ' : 'You start in '}
            <code>{at}</code>. The flag stands in <code>{set.to}</code>.
          </>
        )}
      </Say>
    </>
  )
}

const spare = 'b.mp3 c.mp3 d.mp3 e.mp3 f.mp3 g.mp3'.split(' ')
// Names on the left, contents on the right. A file is gone when no name leads to it anymore.
export function NamesSim({ set }: { set: Sims['names'] }) {
  const fresh = () => session('@file song.mp3 4M 9\nsong.mp3=la la la')
  const [shell, start] = useState(fresh),
    [on, pick] = useState('song.mp3'),
    [last, note] = useState(''),
    [copied, add] = useState(0),
    [used, use] = useState(0)
  const names = shell.entries().filter((e) => e.kind !== 'dir')
  const files = [...new Map(names.filter((e) => e.kind === 'file').map((e) => [e.id, e])).values()]
  const chosen = names.find((n) => n.name === on) ?? names[0]
  const go = (line: string, next: string, cost = 0) => {
    shell.run(line, false)
    note(line)
    add(copied + cost)
    if (next) pick(next)
  }
  const make = (how: string, cost = 0) => {
    const name = spare.find((s) => !names.some((n) => n.name === s))
    if (name) go(`${how} ${chosen.name} ${name}`, how === 'mv' ? name : chosen.name, cost)
    use(used + 1)
  }
  const target = (name: string) => {
    const to = shell.run('readlink ' + name, false)[0]?.out ?? ''
    return '/home/ann/' + to
  }
  const broken = names.filter((e) => e.kind === 'link' && !shell.has(e.name)).length
  const height = Math.max(names.length, 3) * 44 + 34
  const y = (i: number, n: number) => 50 + i * 44 + ((Math.max(names.length, 3) - n) * 44) / 2
  return (
    <>
      <Goal
        now={{
          names: names.length,
          contents: files.length,
          broken,
          copied,
          moves: used,
          lost: +(files.length === 0),
        }}
      />
      <Stage
        h={height}
        live
        label={`${plural(names.length, 'name')} and ${plural(files.length, 'file')} behind them.`}
      >
        <text x="8" y="18">
          Names in the folder
        </text>
        <text x="392" y="18" textAnchor="end">
          Contents on the disk
        </text>
        {names.map((e, i) => {
          const k = files.findIndex((f) => f.id === e.id),
            a = y(i, names.length)
          if (e.kind === 'link') {
            const to = names.findIndex((n) => n.path === target(e.name))
            if (to < 0)
              return (
                <g key={e.path}>
                  <path className="tm-lead sign broken" d={`M126 ${a}h28`} />
                  <text className="tm-bad" x="160" y={a + 4} children="leads nowhere" />
                </g>
              )
            return (
              <path
                key={e.path}
                className={'tm-lead sign' + (to < 0 ? ' broken' : '')}
                d={
                  to < 0
                    ? `M126 ${a}h40`
                    : `M126 ${a}C168 ${a} 168 ${y(to, names.length)} 130 ${y(to, names.length)}`
                }
              />
            )
          }
          return k < 0 ? null : (
            <path
              key={e.path}
              className="tm-lead"
              d={`M126 ${a}C196 ${a} 196 ${y(k, files.length)} 262 ${y(k, files.length)}`}
            />
          )
        })}
        {names.map((e, i) => (
          <Hit
            key={e.path}
            label={'Take ' + e.name}
            on={e.name === chosen?.name}
            run={() => pick(e.name)}
            at={`translate(8 ${y(i, names.length) - 17})`}
          >
            <rect
              className={'tm-place' + (e.name === chosen?.name ? ' here' : '')}
              width="118"
              height="34"
              rx="8"
            />
            <text
              className={'tm-label' + (e.name === chosen?.name ? ' here' : '')}
              x="59"
              y="22"
              textAnchor="middle"
            >
              {e.name}
            </text>
          </Hit>
        ))}
        {files.map((f, i) => (
          <g key={f.id} transform={`translate(262 ${y(i, files.length) - 18})`}>
            <rect width="130" height="36" rx="8" fill={paint(f.id)} stroke="#15171b" strokeWidth="2" />
            <text className="ux-own" x="65" y="16" textAnchor="middle" style={{ fill: '#15171b' }}>
              4 MB of music
            </text>
            <text className="ux-own" x="65" y="30" textAnchor="middle" style={{ fill: '#15171b' }}>
              {plural(names.filter((n) => n.id === f.id).length, 'name')}
            </text>
          </g>
        ))}
      </Stage>
      <div className="tm-window">
        <Paper
          rows={[
            last
              ? { kind: 'ask', at: '~', text: last }
              : { kind: 'out', text: 'Pick a name, then do something with it.' },
          ]}
        />
      </div>
      <Row>
        <Do run={() => make('cp', 4)} off={!chosen || names.length > 5}>
          <Copy />
          cp
        </Do>
        <Do run={() => make('mv')} off={!chosen || names.length > 6}>
          <Pencil />
          mv
        </Do>
        <Do run={() => make('ln')} off={!chosen || chosen.kind === 'link' || names.length > 5}>
          <Link2 />
          ln
        </Do>
        <Do run={() => make('ln -s')} off={!chosen || names.length > 5}>
          <Signpost />
          ln -s
        </Do>
        <Do
          run={() => {
            go('rm ' + chosen.name, names.find((n) => n !== chosen)?.name ?? '')
            use(used + 1)
          }}
          off={!chosen}
        >
          <Trash2 />
          rm
        </Do>
        <Reset
          run={() => {
            start(fresh())
            pick('song.mp3')
            note('')
            add(0)
            use(0)
          }}
          off={!last}
        />
      </Row>
      <Say>
        {!files.length
          ? 'No name leads to the music anymore. The space is free, and the music is gone.'
          : `${plural(names.length, 'name')} for ${files.length === 1 ? 'one piece' : files.length + ' pieces'} of music, ${files.length * 4} MB on the disk. ${set.hint && !last ? set.hint : `Copied so far: ${copied} MB.`}`}
      </Say>
    </>
  )
}

type Scene = {
  file: string
  folder?: boolean
  about: string
  wish: string
  people: string[]
  what: string[]
}
const scenes: Record<Sims['switches']['scene'], Scene> = {
  script: {
    file: 'backup.sh',
    about: 'Ann changes the script, her team may read and run it, and nobody else gets near it.',
    wish: 'rwxr-x---',
    people: ['Ann, the owner', 'Ben, from the team', 'A visitor'],
    what: ['read it', 'change it', 'run it'],
  },
  letter: {
    file: 'salaries.csv',
    about: 'Ann keeps the list up to date, her team may read it, and everyone else sees nothing.',
    wish: 'rw-r-----',
    people: ['Ann, the owner', 'Ben, from the team', 'A visitor'],
    what: ['read it', 'change it', 'run it'],
  },
  folder: {
    file: 'website/',
    folder: true,
    about:
      'Ann and her team add pages. The web server is a stranger here, and only has to get in and look.',
    wish: 'rwxrwxr-x',
    people: ['Ann, the owner', 'Ben, from the team', 'The web server'],
    what: ['list the names', 'add and delete', 'go inside'],
  },
}
// Nine switches, three people, and what each of them can do now
export function SwitchesSim({ set }: { set: Sims['switches'] }) {
  const scene = scenes[set.scene]
  const [mode, turn] = useState(parseInt(set.mode, 8))
  const now = letters(mode)
  const met = [...now].filter((c, i) => c === scene.wish[i]).length
  return (
    <>
      <Goal
        now={{
          mode: +octal(mode),
          met,
          wrong: 9 - met,
          open: [...now].filter((c, i) => c !== '-' && scene.wish[i] === '-').length,
        }}
      />
      <p className="tm-cap">{scene.about}</p>
      <div className="tm-people">
        {scene.people.map((who, g) => (
          <section key={who}>
            <h4>{who}</h4>
            <div>
              {['r', 'w', 'x'].map((c, k) => {
                const bit = (4 >> k) << (6 - 3 * g),
                  on = !!(mode & bit)
                return (
                  <button
                    key={c}
                    aria-pressed={on}
                    aria-label={`${who} may ${scene.what[k]}`}
                    onClick={() => turn(mode ^ bit)}
                  >
                    <b>{on ? c : '-'}</b>
                    <small>{4 >> k}</small>
                  </button>
                )
              })}
              <strong>{(mode >> (6 - 3 * g)) & 7}</strong>
            </div>
            <ul>
              {scene.what.map((w, k) => {
                const i = g * 3 + k,
                  can = now[i] !== '-',
                  fine = now[i] === scene.wish[i]
                return (
                  <li key={w} className={fine ? undefined : 'off'}>
                    {can ? <Check aria-hidden /> : <X aria-hidden />}
                    <span>
                      {can ? 'can ' : 'can’t '}
                      {w}
                      {!fine && (can ? ' (too much)' : ' (missing)')}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
      <div className="tm-window">
        <Paper
          rows={[
            { kind: 'ask', at: '~', text: `chmod ${octal(mode)} ${scene.file}` },
            { kind: 'ask', at: '~', text: `ls -l${scene.folder ? 'd' : ''} ${scene.file}` },
            {
              kind: 'out',
              text: `${scene.folder ? 'd' : '-'}${now} 1 ann team ${scene.folder ? 4096 : 812} Dec 24 08:54 ${scene.file}`,
            },
          ]}
        />
      </div>
      <Say>
        {met === 9
          ? 'Exactly as wanted.'
          : `${plural(9 - met, 'switch', 'switches')} in the wrong place.`}{' '}
        The digits are sums: r counts 4, w counts 2, x counts 1.
      </Say>
    </>
  )
}

const looks = { system: '#d5dbe6', data: '#9fc3ff', log: '#ffa593', old: '#ffcf4a', copy: '#cbb5ff' }
// Rectangles with areas in proportion, cut from the longer side each time
type Box = { x: number; y: number; w: number; h: number }
function tiles<T extends { size: number }>(list: T[], box: Box): (T & Box)[] {
  const all = list.reduce((s, t) => s + t.size, 0)
  if (list.length === 1) return [{ ...list[0], ...box }]
  if (!list.length || !all) return []
  let sum = 0,
    cut = 0
  while (cut < list.length - 1 && (!cut || sum + list[cut].size / 2 < all / 2)) sum += list[cut++].size
  const part = sum / all,
    wide = box.w > box.h
  const one = wide ? { ...box, w: box.w * part } : { ...box, h: box.h * part }
  const two = wide
    ? { ...box, x: box.x + one.w, w: box.w - one.w }
    : { ...box, y: box.y + one.h, h: box.h - one.h }
  return [...tiles(list.slice(0, cut), one), ...tiles(list.slice(cut), two)]
}
export function SpaceSim({ set }: { set: Sims['space'] }) {
  const [list, change] = useState(heaps),
    [on, pick] = useState('app.log'),
    [log, write] = useState<string[]>([])
  const used = filled(list),
    held = ghost(list),
    full = Math.min(100, Math.round((100 * used) / room))
  const chosen = list.find((h) => h.name === on)!
  const edit = (line: string, to: Partial<Heap>, name = on) => {
    change(list.map((h) => (h.name === name ? { ...h, ...to } : h)))
    write([...log.slice(-5), line])
  }
  const lost = list.filter((h) => h.gone && (h.kind === 'data' || h.kind === 'system')).length
  const shapes = tiles(
    [
      ...list.filter((h) => weight(h) > 0.01).map((h) => ({ name: h.name, size: weight(h), heap: h })),
      ...(held ? [{ name: 'deleted', size: held, heap: undefined }] : []),
      { name: 'free', size: Math.max(0.01, room - used), heap: undefined },
    ].sort((a, b) => b.size - a.size),
    { x: 2, y: 2, w: 396, h: 236 },
  )
  const path = chosen.folder + '/' + chosen.name
  return (
    <>
      <Goal
        now={{ used: full, free: Math.round((room - used) * 10) / 10, held, lost, steps: log.length }}
      />
      <Stage h={240} live label={`A disk of ${room} gigabytes, ${full}% full.`}>
        {shapes.map((b) => {
          const small = b.w < 62 || b.h < 26
          const box = (
            <>
              <rect
                width={Math.max(0, b.w - 3)}
                height={Math.max(0, b.h - 3)}
                rx="7"
                className={'tm-tile' + (b.name === on ? ' on' : '') + (b.heap ? '' : ' ' + b.name)}
                fill={b.heap && looks[b.heap.kind]}
              />
              {!small && (
                <text className={b.heap ? 'tm-label here' : 'tm-label'} x="9" y="20">
                  {b.name === 'deleted' ? 'deleted, still open' : b.name}
                </text>
              )}
              {!small && b.h > 44 && (
                <text
                  className={b.heap ? 'tm-label here' : 'tm-label'}
                  x="9"
                  y="37"
                  children={b.size.toFixed(1) + ' GB'}
                />
              )}
            </>
          )
          return b.heap ? (
            <Hit
              key={b.name}
              label={'Take ' + b.name}
              on={b.name === on}
              run={() => pick(b.name)}
              at={`translate(${b.x} ${b.y})`}
            >
              {box}
            </Hit>
          ) : (
            <g key={b.name} transform={`translate(${b.x} ${b.y})`}>
              {box}
            </g>
          )
        })}
      </Stage>
      <Stats
        items={[
          ['df says', full + '% used'],
          ['du adds up to', (used - held).toFixed(1) + ' GB'],
          ['Free', Math.max(0, room - used).toFixed(1) + ' GB'],
        ]}
      />
      <Row>
        <Do run={() => edit('rm ' + path, { gone: true })} off={chosen.gone}>
          <Trash2 />
          Delete {chosen.name}
        </Do>
        <Do
          run={() => edit('gzip ' + path, { packed: true })}
          off={chosen.gone || chosen.packed || chosen.held || chosen.kind === 'system'}
        >
          Pack it
        </Do>
        <Do run={() => edit('truncate -s 0 ' + path, { size: 0 })} off={chosen.gone || !chosen.size}>
          Empty it
        </Do>
      </Row>
      <Row>
        <Do
          run={() => edit('sudo systemctl restart shop', { held: false }, 'app.log')}
          off={!list[2].held}
        >
          Restart the shop
        </Do>
        <Reset
          run={() => {
            change(heaps())
            write([])
            pick('app.log')
          }}
          off={!log.length}
        />
      </Row>
      {!!log.length && (
        <div className="tm-window">
          <Paper rows={log.map((text) => ({ kind: 'ask', text }))} />
        </div>
      )}
      <Say>
        {lost
          ? 'The disk has room again, but every order is gone. Better to look twice before an rm.'
          : held
            ? `${held.toFixed(1)} GB have no name anymore, but the shop still writes into them. The space comes back when it closes the file.`
            : chosen.kind === 'log' && !chosen.gone
              ? `The shop is writing into app.log right now.${set.hint ? ' ' + set.hint : ''}`
              : chosen.kind === 'data' || chosen.kind === 'system'
                ? `${chosen.name} is needed. Leave it alone.`
                : `${chosen.name} can go, or be packed to a tenth.`}
      </Say>
    </>
  )
}

const ways: [Look, string][] = [
  ['cat', 'cat'],
  ['head', 'head'],
  ['tail', 'tail'],
  ['follow', 'tail -f'],
]
// A log that keeps growing. Which lines get onto the screen depends on the tool.
export function GrowingSim({ set }: { set: Sims['growing'] }) {
  const first = set.lines ?? 2000
  const [how, look] = useState<Look>(set.how ?? 'cat'),
    [pace, hurry] = useState(3),
    [now, grow] = useState(first),
    [at, begin] = useState(first)
  const [on, turn] = useClock(() => grow((n) => n + pace), 700)
  const [from, to] = view(how, at, now),
    shown = range(to - from)
      .map((i) => from + i)
      .slice(-9)
  const errors = range(now - at).filter((i) => news(at + i).startsWith('ERROR')),
    live = how === 'follow' ? errors.length : 0
  const printed = to - from,
    y = (n: number) => 14 + (226 * n) / now
  const command = how === 'follow' ? 'tail -f shop.log' : how + ' shop.log'
  return (
    <>
      <Goal
        now={{
          live,
          missed: errors.length - live,
          printed,
          fresh: now - at,
          follow: +(how === 'follow'),
        }}
      />
      <Pick
        label="Look at the log with"
        options={ways}
        value={how}
        set={(h) => {
          look(h)
          begin(now)
        }}
      />
      <div className="tm-growing">
        <Stage
          w={120}
          h={254}
          small
          label={`The log has ${now} lines. ${printed} of them were printed.`}
        >
          <rect x="24" y="14" width="52" height="226" rx="6" className="tm-place" />
          <rect
            x="34"
            y={Math.min(236, y(from))}
            width="46"
            height={Math.max(4, y(to) - y(from))}
            rx="3"
            fill="#7fe5b4"
            stroke="#15171b"
            strokeWidth="1.6"
          />
        </Stage>
        <div className="tm-window">
          <Paper
            rows={[
              { kind: 'ask', at: '~', text: command },
              ...(printed > 9
                ? [
                    {
                      kind: 'out' as const,
                      text: `… ${(printed - 9).toLocaleString('en-US')} line${printed > 10 ? 's' : ''} rushed past`,
                    },
                  ]
                : []),
              ...shown.map((i) => ({
                kind: news(i)[0] === 'E' ? ('bad' as const) : ('out' as const),
                text: news(i),
              })),
            ]}
          />
        </div>
      </div>
      <Slide label="New lines per step" value={pace} set={hurry} min={1} max={12} />
      <Transport
        on={on}
        turn={turn}
        step={() => grow(now + pace)}
        fresh={now === first && how === (set.how ?? 'cat')}
        reset={() => {
          grow(first)
          begin(first)
          look(set.how ?? 'cat')
          turn(false)
        }}
        play="Let it grow"
      />
      <Say>
        {plural(now - at, 'line')} came in since you pressed Enter.{' '}
        {errors.length
          ? how === 'follow'
            ? `You saw ${plural(errors.length, 'error')} arrive.`
            : `${plural(errors.length, 'error')} came in, and this screen doesn’t know.`
          : how === 'follow'
            ? 'Each one shows up here at once.'
            : 'This screen stays as it is.'}
      </Say>
    </>
  )
}
