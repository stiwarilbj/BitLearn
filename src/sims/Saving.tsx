import { useMemo, useState } from 'react'
import {
  Do,
  Goal,
  Pick,
  plural,
  Reset,
  Row,
  Say,
  Slide,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { Bars } from './Rig'
import { Board, Lines, Part, Result, Side, Source, TapBoxes } from './Reef'
import { print } from '../run/minnow/draft'
import type { Sims } from './model'
import * as m from './less'

// ——— Calculate it now
export function FoldnowSim({ set: _ }: { set: Sims['foldnow'] }) {
  const [text, write] = useState(m.nightText),
    [taps, tap] = useState<string[]>([]),
    [last, note] = useState('')
  const c = useMemo(() => m.cards(text), [text]),
    ok = typeof c !== 'string',
    x = ok ? m.laid(c.fn, taps) : undefined
  const missing = x && last ? x.missing(last) : []
  return (
    <>
      <Goal now={{ left: x ? x.left : 9, all: x ? x.all : 0 }} />
      <Source
        code={text}
        set={(s) => {
          write(s)
          tap([])
          note('')
        }}
      />
      {ok && x ? (
        <>
          <Part name="The draft. Tap a yellow line to calculate it now.">
            <Lines
              label="The draft"
              list={x.list.map((l) => ({
                key: l.key,
                say: l.say,
                name: `Calculate ${l.say}`,
                hue: ({ ready: 'warm', done: 'good', gone: 'dim', open: undefined } as const)[l.state],
                note: { ready: 'ready', done: 'done', gone: 'never runs', open: '' }[l.state],
              }))}
              tap={(i) => {
                const l = x.list[i]
                note(l.state === 'open' ? l.key : '')
                if (l.state === 'ready') tap([...taps, l.key])
              }}
            />
          </Part>
          <Stats
            items={[
              ['Left for the lamp to calculate', String(x.left)],
              ['Done already', String(x.all - x.left)],
            ]}
          />
          <Result did={c.did} name="What the lamp does, before and after" />
        </>
      ) : null}
      <Say>
        {!ok ? (
          <>{c}</>
        ) : missing.length ? (
          <>That one has to wait. {missing.join(' and ')} isn’t known yet.</>
        ) : !x!.left && x!.all ? (
          <b>Nothing is left to calculate. The lamp just does what’s written there.</b>
        ) : taps.length ? (
          <>Each result makes others possible. Go on with a yellow line.</>
        ) : (
          <>A line is yellow if all of its numbers are known.</>
        )}
      </Say>
      <Row>
        <Reset
          run={() => {
            write(m.nightText)
            tap([])
            note('')
          }}
          off={text === m.nightText && !taps.length}
        />
      </Row>
    </>
  )
}

// ——— Nobody asked for that
export function DominofallSim({ set: _ }: { set: Sims['dominofall'] }) {
  const [text, write] = useState(m.dominoText),
    [off, put] = useState<string[]>([])
  const list = useMemo(() => m.dominoes(text), [text]),
    ok = typeof list !== 'string',
    up = ok ? m.standing(list, off) : new Set<string>(),
    first = ok ? m.standing(list, []) : up,
    fell = [...first].filter((n) => !up.has(n) && !off.includes(n)).length
  return (
    <>
      <Goal now={{ off: off.length, fell }} />
      <Source
        code={text}
        set={(s) => {
          write(s)
          put([])
        }}
      />
      {ok ? (
        <Part name="Who needs whom? Tap a line with the lamp to switch it off.">
          <TapBoxes
            boxes={m.dominoMap(list)}
            label="Who needs whom"
            tag={() => ''}
            look={(b) =>
              off.includes(b.name)
                ? 'bad'
                : !up.has(b.name)
                  ? 'gone'
                  : list.find((d) => d.name === b.name)!.lamp
                    ? 'warm'
                    : 'good'
            }
            on={(n) => off.includes(n)}
            name={(n) => list.find((d) => d.name === n)!.say}
            tap={(n) =>
              list.find((d) => d.name === n)!.lamp &&
              put(off.includes(n) ? off.filter((o) => o !== n) : [...off, n])
            }
          />
        </Part>
      ) : null}
      {ok && (
        <Stats
          items={[
            ['Switched off', String(off.length)],
            ['Fell with it', String(fell)],
            ['Lines left', String(up.size)],
          ]}
        />
      )}
      <Say>
        {!ok ? (
          <>{list}</>
        ) : first.size < list.length ? (
          <b>{plural(list.length - first.size, 'line')} in there didn’t have a reader from the start.</b>
        ) : !off.length ? (
          <>The yellow ones do something that you can see. All the others are only there for them.</>
        ) : fell ? (
          <b>
            {plural(off.length, 'line')} switched off, and {plural(fell, 'other')} lost their only
            reader.
          </b>
        ) : (
          <>Nobody else fell. All the values are still needed somewhere else.</>
        )}
      </Say>
      <Row>
        <Reset
          run={() => {
            write(m.dominoText)
            put([])
          }}
          off={text === m.dominoText && !off.length}
        />
      </Row>
    </>
  )
}

// ——— You’ve done that already
export function NumbertwiceSim({ set: _ }: { set: Sims['numbertwice'] }) {
  const [text, write] = useState(m.twiceText),
    [swap, turnOn] = useState(false),
    [at, go] = useState(0)
  const x = useMemo(() => m.numbered(text, swap), [text, swap]),
    ok = typeof x !== 'string',
    rows = ok ? x.rows : [],
    done = at >= rows.length,
    saved = rows.filter((r) => r.old).length,
    fake = rows.filter((r) => r.fake).length
  const step = () => {
      go(Math.min(rows.length, at + 1))
      return at + 1 < rows.length
    },
    [on, turn] = useClock(step, 500)
  const back = () => {
    turn(false)
    go(0)
  }
  const now = rows[at - 1],
    table = ok ? x.table.filter(([, n]) => n <= Math.max(0, ...rows.slice(0, at).map((r) => r.no))) : []
  return (
    <>
      <Goal now={{ saved: done && ok ? saved : 0, fake: done && ok ? fake : 0 }} />
      <Source
        code={text}
        set={(s) => {
          back()
          write(s)
        }}
      />
      <Row>
        <Toggle
          on={swap}
          set={(v) => {
            back()
            turnOn(v)
          }}
        >
          a + b is the same as b + a
        </Toggle>
      </Row>
      {ok && (
        <>
          <Transport on={on} turn={turn} step={step} reset={back} done={done} fresh={!at} />
          <Side>
            <Part name="Line by line">
              <Lines
                label="Line by line"
                hot={at - 1}
                list={rows.map((r, i) => ({
                  say: r.say,
                  note: i < at && r.no ? `no. ${r.no}` : '',
                  hue: i < at ? (r.old ? 'good' : r.fake ? 'bad' : undefined) : 'dim',
                }))}
              />
            </Part>
            <Part name="The table of sums">
              <Lines
                label="The table of sums"
                list={
                  table.length
                    ? table.map(([k, n]) => ({
                        key: k,
                        say: k,
                        note: `no. ${n}`,
                        hue:
                          now && now.no === n && now.key === k ? (now.old ? 'good' : 'warm') : undefined,
                      }))
                    : [{ say: 'still empty', hue: 'dim' }]
                }
              />
            </Part>
          </Side>
        </>
      )}
      <Say>
        {!ok ? (
          <>{x}</>
        ) : !now ? (
          <>
            Each value gets a number. Two values with the same number are the same, whatever they’re
            called.
          </>
        ) : done ? (
          saved ? (
            <b>
              {plural(saved, 'line')} didn’t have to be calculated, since the result was there already.
            </b>
          ) : (
            <>Nothing found. Would it help to know that 3 + 2 is the same as 2 + 3?</>
          )
        ) : now.old ? (
          <b>
            That sum is in the table already. It’s value no. {now.no}, so there’s nothing to calculate.
          </b>
        ) : now.fake ? (
          <b>
            This looks just like a line above. But one of its names has a new value, so it’s a new sum.
          </b>
        ) : now.no ? (
          <>
            {now.key.includes('#') ? 'A new sum' : 'A plain number'}. It goes into the table as no.{' '}
            {now.no}.
          </>
        ) : (
          <>This one doesn’t calculate. It only uses values.</>
        )}
      </Say>
      <Row>
        <Reset
          run={() => {
            back()
            write(m.twiceText)
            turnOn(false)
          }}
          off={text === m.twiceText && !at && !swap}
          name="Old text"
        />
      </Row>
    </>
  )
}

// ——— Carry it out of the loop
export function CarryoutSim({ set: _ }: { set: Sims['carryout'] }) {
  const [out, put] = useState<number[]>([]),
    [rounds, turnTo] = useState(5),
    [gap, open] = useState(4),
    [seen, note] = useState({ saved: false, trap: false })
  const x = useMemo(() => m.carried(out, rounds, gap), [out, rounds, gap]),
    fine = !x.was.did.some((d) => 'error' in d),
    broke = fine && x.now.did.some((d) => 'error' in d)
  if (x.same && out.length >= 2 && x.now.cycles < x.was.cycles * 0.5 && !seen.saved)
    note({ ...seen, saved: true })
  if (broke && !seen.trap) note({ ...seen, trap: true })
  const move = (i: number) => put(out.includes(i) ? out.filter((o) => o !== i) : [...out, i].sort())
  const inside = m.bodyLines.map((_, i) => i).filter((i) => !out.includes(i))
  const list = (which: number[], hue: 'good' | undefined, note: string) =>
    which.map((i) => ({
      say: m.bodyLines[i],
      name: `Move ${m.bodyLines[i].replace(/=.*/, '')}`,
      hue,
      note,
    }))
  return (
    <>
      <Goal now={{ saved: +seen.saved, trap: +seen.trap }} />
      <Slide label="Rounds" value={rounds} set={turnTo} min={0} max={20} show={String(rounds)} />
      <Slide label="gap" value={gap} set={open} min={0} max={6} show={String(gap)} />
      <Part name="In front of the loop. Tap a line to put it back.">
        <Lines
          label="In front of the loop"
          list={out.length ? list(out, 'good', 'once') : [{ say: 'nothing yet', hue: 'dim' as const }]}
          tap={(i) => out.length && move(out[i])}
        />
      </Part>
      <Part name="In the loop. Tap a line to carry it out.">
        <Lines
          label="In the loop"
          list={list(inside, undefined, `${rounds} ×`)}
          tap={(i) => move(inside[i])}
        />
      </Part>
      <Bars
        label="Beats of the machine"
        rows={[
          { name: 'Before', part: x.was.cycles / 600, say: String(x.was.cycles), hue: 'dim' },
          {
            name: 'Now',
            part: x.now.wrong ? 0 : x.now.cycles / 600,
            say: x.now.wrong ? 'doesn’t run' : String(x.now.cycles),
            hue: x.same ? 'good' : 'bad',
          },
        ]}
      />
      <Side>
        <Result did={x.was.did} name="The lamp before" />
        <Result did={x.now.did} name="The lamp now" />
      </Side>
      <Say>
        {x.now.wrong ? (
          <b>Line {x.now.line} reads a name that isn’t there yet. The order matters.</b>
        ) : broke ? (
          <b>
            Without a round, nobody ever divided. Now it happens in front of the loop, by zero, and the
            program stops.
          </b>
        ) : !x.same ? (
          <b>The lamp does something else. One of those lines isn’t the same in every round.</b>
        ) : !out.length ? (
          <>Which of these lines gives the same result in every round?</>
        ) : x.now.cycles > x.was.cycles ? (
          <>It’s right, but slower. For so few rounds, it isn’t worth it.</>
        ) : (
          <>The same light, with {x.was.cycles - x.now.cycles} beats less.</>
        )}
      </Say>
    </>
  )
}

// ——— Cheaper neighbors
export function CheapstepsSim({ set: _ }: { set: Sims['cheapsteps'] }) {
  const [want, aim] = useState<number>(3),
    [list, put] = useState<m.Trick[]>([]),
    [x, turnTo] = useState(5),
    [won, note] = useState<number[]>([])
  const values = m.worth(list, x),
    // Checked with several numbers, so nobody wins by chance.
    right = [1, 7, -3].every((v) => m.worth(list, v).at(-1) === v * want)
  if (right && list.length < 4 && !won.includes(want)) note([...won, want])
  return (
    <>
      <Goal now={{ won: won.length }} />
      <Pick
        label="We need x times"
        options={m.wanted.map((n) => [n, `${n}${won.includes(n) ? ' ✓' : ''}`] as [number, string])}
        value={want}
        set={(n) => {
          aim(n)
          put([])
        }}
      />
      <Slide label="x" value={x} set={turnTo} min={-9} max={9} show={String(x)} />
      <Row>
        {(Object.keys(m.tricks) as m.Trick[]).map((t) => (
          <Do key={t} run={() => put([...list, t])} off={list.length >= 5}>
            {m.tricks[t].say}
          </Do>
        ))}
      </Row>
      <Part name="Your steps">
        <Lines
          label="Your steps"
          list={[
            { say: 'now = x', note: String(x) },
            ...list.map((t, i) => ({
              say: `now = ${m.tricks[t].short}`,
              note: String(values[i + 1]),
              hue: i === list.length - 1 && right ? ('good' as const) : undefined,
            })),
          ]}
        />
      </Part>
      <Bars
        label="Beats"
        rows={[
          { name: `x * ${want}`, part: 4 / 6, say: '4', hue: 'dim' },
          {
            name: 'Your steps',
            part: list.length / 6,
            say: String(list.length),
            hue: right ? 'good' : 'warm',
          },
        ]}
      />
      <Say>
        {right ? (
          list.length < 4 ? (
            <b>
              {want} times x, in {plural(list.length, 'beat')} instead of 4, and for every x.
            </b>
          ) : (
            <>Right, but it isn’t faster than the multiplication. Then it’s better to leave it.</>
          )
        ) : (
          <>
            We need {want * x}, and you’re at {values.at(-1)}. A shift by 1 doubles, by 2 makes four of
            it.
          </>
        )}
      </Say>
      <Row>
        <Do run={() => put(list.slice(0, -1))} off={!list.length}>
          Take back
        </Do>
        <Reset run={() => put([])} off={!list.length} />
      </Row>
    </>
  )
}

// ——— Move in with the caller
export function HousecallSim({ set: _ }: { set: Sims['housecall'] }) {
  const [lines, put] = useState<number[]>([])
  const x = useMemo(() => m.housed(lines), [lines]),
    was = useMemo(() => m.housed([]), [])
  const list = m.callText.split('\n')
  return (
    <>
      <Goal now={{ cycles: x.cycles, words: x.words }} />
      <Part name="Tap a call, and beam moves in there">
        <Lines
          label="The program"
          list={list.map((say, i) => {
            const n = i + 1,
              call = m.callLines.includes(n)
            return {
              say,
              hue: lines.includes(n) ? ('good' as const) : call ? ('warm' as const) : undefined,
              note: lines.includes(n) ? 'moved in' : call ? 'calls' : '',
              name: `Line ${n}`,
              still: !call,
            }
          })}
          tap={(i) => {
            const n = i + 1
            if (m.callLines.includes(n))
              put(lines.includes(n) ? lines.filter((l) => l !== n) : [...lines, n].sort((a, b) => a - b))
          }}
        />
      </Part>
      <Bars
        label="Time and room"
        rows={[
          { name: 'Beats', part: x.cycles / 760, say: String(x.cycles), hue: 'warm', limit: 300 / 760 },
          {
            name: 'Words of code',
            part: x.words / 60,
            say: String(x.words),
            hue: 'cool',
            limit: 35 / 60,
          },
        ]}
      />
      <Say>
        {!lines.length ? (
          <>Four calls. One of them is in a loop, and two always ask the same question.</>
        ) : x.cycles <= 300 && x.words <= 35 ? (
          <b>
            Fast and small: {was.cycles - x.cycles} beats saved, and the program is even{' '}
            {plural(was.words - x.words, 'word')} shorter.
          </b>
        ) : x.words > 35 && x.cycles <= 300 ? (
          <>Fast, but there isn’t enough room. One of the guests brings a lot of luggage.</>
        ) : x.words < was.words ? (
          <>
            Shorter than before! With a fixed number, the whole function melts down to a single result.
          </>
        ) : (
          <>
            {was.cycles - x.cycles} beats saved, for {plural(x.words - was.words, 'more word')} of code.
          </>
        )}
      </Say>
      <Row>
        <Reset run={() => put([])} off={!lines.length} />
      </Row>
    </>
  )
}

// ——— Who cleans up first?
export function CleaningorderSim({ set: _ }: { set: Sims['cleaningorder'] }) {
  const [order, put] = useState<(typeof m.desks)[number][]>([])
  const x = useMemo(() => m.lined(order), [order]),
    now = x.at(-1)!,
    before = x.at(-2)
  return (
    <>
      <Goal now={{ cycles: now.cycles }} />
      <Row>
        {m.desks.map((d) => (
          <Do key={d} run={() => put([...order, d])} off={order.length >= 5}>
            {m.deskName[d]}
          </Do>
        ))}
      </Row>
      <Bars
        label="Beats after each desk"
        rows={x.map((s, i) => ({
          name: i ? `${i}. ${m.deskName[order[i - 1]]}` : 'As it comes',
          part: s.cycles / 160,
          say: String(s.cycles),
          hue: !i ? 'dim' : s.cycles < x[i - 1].cycles ? 'good' : 'warm',
          limit: 73 / 160,
        }))}
      />
      <Part name="The function now">
        <Lines
          label="The function now"
          list={print([now.fn])
            .split('\n')
            .filter((l) => !/^glow|^fn /.test(l))
            .map((say, i) => ({ say, key: `${i}`, hue: /^\S/.test(say) ? 'dim' : undefined }))}
          short
        />
      </Part>
      <Say>
        {!before ? (
          <>Five desks, and room for five visits. In which order do they get the most out of it?</>
        ) : now.cycles <= 73 ? (
          <b>73 beats. It doesn’t get any better with these five desks.</b>
        ) : now.cycles < before.cycles ? (
          <>That desk saved {before.cycles - now.cycles} beats.</>
        ) : now.steps < before.steps ? (
          <>Shorter, but not faster.</>
        ) : now.steps > before.steps ? (
          <>More lines than before. Maybe somebody else can make something of it.</>
        ) : (
          <>That desk found nothing to do. Perhaps it was too early.</>
        )}
      </Say>
      <Row>
        <Do run={() => put(order.slice(0, -1))} off={!order.length}>
          Take back
        </Do>
        <Reset run={() => put([])} off={!order.length} />
      </Row>
    </>
  )
}

// ——— Are you allowed to?
export function OdosideasSim({ set: _ }: { set: Sims['odosideas'] }) {
  const [at, go] = useState(0),
    [fog, setFog] = useState(6),
    [gap, setGap] = useState(3),
    [bad, catchIt] = useState<number[]>([]),
    [held, note] = useState<Record<number, number>>({})
  const idea = m.ideas[at],
    one = idea.one(fog, gap),
    two = idea.two(fog, gap),
    wrong = one !== two
  if (wrong && !bad.includes(at)) catchIt([...bad, at])
  const robot = () => {
    const r = m.searched(at)
    if (r.hit) {
      setFog(r.hit[0])
      setGap(r.hit[1])
    } else note({ ...held, [at]: r.tries })
  }
  return (
    <>
      <Goal now={{ bad: bad.length }} />
      <Part name="Odo’s ideas. Tap one.">
        <Lines
          label="Odo’s ideas"
          hot={at}
          list={m.ideas.map((d, i) => ({
            say: `${d.was}  →  ${d.now}`,
            name: `Idea ${i + 1}`,
            hue: bad.includes(i) ? ('bad' as const) : undefined,
            note: bad.includes(i) ? 'wrong' : held[i] ? 'held' : '',
          }))}
          tap={(i) => {
            go(i)
            setFog(6)
            setGap(3)
          }}
        />
      </Part>
      <Slide
        label="fog"
        value={Math.min(fog, 21)}
        set={setFog}
        min={-20}
        max={20}
        show={fog.toLocaleString('en-US')}
      />
      <Slide label="gap" value={gap} set={setGap} min={-20} max={20} show={String(gap)} />
      <Row>
        <Do run={() => setFog(m.top)} off={fog === m.top}>
          The largest fog
        </Do>
        <Do run={robot}>Let a robot try</Do>
      </Row>
      <Board
        label="Before and after"
        rows={['before', 'after']}
        cols={['result']}
        cell={(i) => ({ say: i ? two : one, hue: wrong ? 'bad' : 'good' })}
      />
      <Say>
        {wrong ? (
          <b>Caught! {idea.why}</b>
        ) : held[at] && !bad.includes(at) ? (
          <>
            The robot tried {held[at].toLocaleString('en-US')} pairs from −20 to 20 and found nothing. Is
            that a proof?
            {at === 4 ? ' It never tried a really large number.' : ` Not alone. But: ${idea.why}`}
          </>
        ) : bad.includes(at) ? (
          <>Here, it’s right. But you’ve already seen that it isn’t always.</>
        ) : (
          <>For these two numbers, both give the same. One pair where they differ would be enough.</>
        )}
      </Say>
    </>
  )
}
