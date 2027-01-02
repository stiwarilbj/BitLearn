import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Pause, Play, StepForward } from 'lucide-react'
import { Count, Do, Goal, Pick, Reset, Row, Say, Slide, Stats, Toggle } from '../sims/kit'
import type { Bench, Control, Value } from './bench.ts'
import { Shapes } from './Shapes'

type Press = (what: string, value?: Value) => void
function Field({ c, press }: { c: Extract<Control, { type: string }>; press: Press }) {
  const [text, write] = useState(c.value)
  // A change from outside, such as starting over
  const last = useRef(c.value)
  useEffect(() => {
    if (last.current !== c.value) write(c.value)
    last.current = c.value
  }, [c.value])
  return (
    <form
      className="bench-type"
      onSubmit={(e) => {
        e.preventDefault()
        press(c.type, text)
      }}
    >
      <label>
        <span>{c.name}</span>
        <input
          aria-label={c.name}
          value={text}
          maxLength={40}
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            write(e.target.value)
            if (!c.button) press(c.type, e.target.value)
          }}
        />
      </label>
      {c.button && <button className="sim-do">{c.button}</button>}
    </form>
  )
}
function Controls({ list, press }: { list: Control[]; press: Press }) {
  const out: ReactNode[] = []
  let row: ReactNode[] = []
  const close = () => {
    if (row.length) out.push(<Row key={'row' + out.length}>{row}</Row>)
    row = []
  }
  for (const c of list) {
    if ('do' in c) {
      row.push(
        <Do key={c.do + c.name} main={c.main} off={c.off} run={() => press(c.do)}>
          {c.name}
        </Do>,
      )
      continue
    }
    close()
    if ('slide' in c)
      out.push(
        <Slide
          key={c.slide}
          label={c.name}
          value={c.value}
          min={c.min}
          max={c.max}
          step={c.step}
          show={c.show}
          off={c.off}
          set={(n) => press(c.slide, n)}
        />,
      )
    else if ('pick' in c)
      out.push(
        <Pick
          key={c.pick}
          label={c.name}
          options={c.options}
          value={c.value}
          set={(v) => press(c.pick, v)}
        />,
      )
    else if ('turn' in c)
      out.push(
        <Toggle key={c.turn} on={c.on} set={(on) => press(c.turn, on)}>
          {c.name}
        </Toggle>,
      )
    else if ('count' in c)
      out.push(
        <Count
          key={c.count}
          label={c.name}
          value={c.value}
          min={c.min}
          max={c.max}
          set={(n) => press(c.count, n)}
        />,
      )
    else out.push(<Field key={c.type} c={c} press={press} />)
  }
  close()
  return out
}

export const show = (b: Bench) =>
  function BenchSim({ set }: { set: object }) {
    const [s, go] = useState(() => b.start(set)),
      [fresh, touch] = useState(true),
      [on, turn] = useState(false)
    const more = b.more?.(s) ?? false
    const act = (what: string, value?: Value, x?: number, y?: number) => {
      touch(false)
      go((s: unknown) => b.act(s, what, value, x, y))
    }
    const latest = useRef(act)
    useEffect(() => {
      latest.current = act
    })
    useEffect(() => {
      if (!on) return
      if (!more) return turn(false)
      const id = setTimeout(() => latest.current('step'), b.pace ?? 600)
      return () => clearTimeout(id)
    }, [on, more, s])
    const facts = b.facts?.(s) ?? []
    const over = () => {
      turn(false)
      go(b.start(set))
      touch(true)
    }
    return (
      <>
        <Goal now={b.now(s)} />
        <Controls list={b.above?.(s) ?? []} press={act} />
        <Shapes
          scene={b.scene(s)}
          tap={b.tap && ((what, x, y) => act('tap', what, x, y))}
          name={b.tap && ((what, text) => b.tap!(s, what, text))}
        />
        {b.more ? (
          <>
            <Controls list={b.below?.(s) ?? []} press={act} />
            <Row>
              <Do main run={() => act('step')} off={!more || on}>
                <StepForward />
                Step
              </Do>
              <Do run={() => turn(!on)} off={!more && !on}>
                {on ? <Pause /> : <Play />}
                {on ? 'Pause' : 'Play'}
              </Do>
              <Reset run={over} off={fresh} />
            </Row>
          </>
        ) : (
          <>
            <Controls list={b.below?.(s) ?? []} press={act} />
            <Row>
              <Reset run={over} off={fresh} />
            </Row>
          </>
        )}
        {facts.length > 0 && <Stats items={facts} />}
        <Say>{b.say(s)}</Say>
      </>
    )
  }
