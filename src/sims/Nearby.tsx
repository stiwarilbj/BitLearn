import { useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, flip, Grid, Picks, Plot } from './Rig'
import { n0 } from './Plans.tsx'
import * as m from './nearby'
import type { Sims } from './model'
import './night.css'

const time = (ms: number) => (ms < 1000 ? `${n0(ms)} ms` : `${n0(ms / 1000)} s`)
const life = (s: number): string =>
  s > 60 && s % 60 ? `${n0(Math.floor(s / 60))} min ${s % 60} s` :
  s === 0
    ? 'not at all'
    : s < 60
      ? plural(s, 'second')
      : s < 3600
        ? plural(s / 60, 'minute')
        : plural(s / 3600, 'hour')

export function TurnedviewSim({ set: _ }: { set: Sims['turnedview'] }) {
  const [on, put] = useState<m.View[]>([]),
    a = m.answers(on)
  return (
    <>
      <Goal now={{ slowest: Math.max(...a.ms), writes: a.writes, gb: a.gb }} />
      <Picks<m.View>
        label="Store it once more"
        items={m.views.map((v) => ({ key: v.key, name: v.name, say: v.say }))}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <Grid
        label="Four questions"
        head={['Question', 'Takes']}
        rows={m.asked.map((q, i) => ({
          key: q.say,
          hue: a.ms[i] > 1000 ? 'bad' : 'good',
          cells: [q.say, time(a.ms[i])],
        }))}
      />
      <Stats
        items={[
          ['Places to write each flash', a.writes],
          ['Space for ten years', `${n0(Math.round(a.gb / 100) * 100)} GB`],
        ]}
      />
      <Say>
        {on.length === 0
          ? 'The flashes lie there in the order in which they came. For one question, that’s perfect. For the others, you have to read all of them.'
          : Math.max(...a.ms) < 100
            ? on.includes('color')
              ? 'All questions are quick. But one of the views isn’t used by anybody, and it’s written with every flash.'
              : 'Every question has a table that looks just like its answer. The price is paid when writing.'
            : 'Each new view makes one question quick. The others haven’t noticed.'}
      </Say>
    </>
  )
}

export function WhereindexSim({ set: _ }: { set: Sims['whereindex'] }) {
  const [place, put] = useState<m.Place>('none'),
    [servers, many] = useState(40),
    [reads, share] = useState(95),
    [seen, look] = useState<'read' | 'write' | ''>(''),
    l = m.lookup({ place, servers, reads }),
    lit = (i: number) =>
      seen === 'read'
        ? place === 'apart'
          ? i === 3
            ? 'index'
            : i === 11 % servers
              ? 'row'
              : ''
          : place === 'own'
            ? 'index'
            : 'all'
        : seen === 'write'
          ? i === 11 % servers
            ? 'row'
            : place === 'apart' && i === 3
              ? 'index'
              : ''
          : ''
  return (
    <>
      <Goal now={{ work: l.work, servers, reads, place: ['none', 'own', 'apart'].indexOf(place) }} />
      <Pick<m.Place>
        label="“Which entries belong to Elin’s team?” The index is"
        options={[
          ['none', 'nowhere'],
          ['own', 'on each server, for its own rows'],
          ['apart', 'a table of its own, sorted by team'],
        ]}
        value={place}
        set={put}
      />
      <Slide label="Servers" value={servers} set={many} min={8} max={80} step={8} />
      <Slide
        label="Questions about teams"
        value={reads}
        set={share}
        min={5}
        max={95}
        step={5}
        show={`${reads} of 100`}
      />
      <div className="nw-asked" role="img" aria-label="Which servers have something to do">
        {Array.from({ length: servers }, (_, i) => (
          <i key={i} data-how={lit(i) || undefined} />
        ))}
      </div>
      <Row>
        <Do main run={() => look('read')}>
          Ask about the team
        </Do>
        <Do run={() => look('write')}>Add an entry</Do>
      </Row>
      <Stats
        items={[
          ['Work for one question', l.read],
          ['Work for one new entry', l.write],
          ['For 100 of both', n0(l.work)],
        ]}
      />
      <Say>
        {place === 'none'
          ? 'Without an index, every server reads all of its rows. The number counts how much they have to do.'
          : place === 'own'
            ? 'Writing is easy: row and index are in the same place. But each question goes to everybody.'
            : 'One server knows all the entries of the team. For that, each new entry has to visit two places.'}
      </Say>
    </>
  )
}

export function FortyaskedSim({ set: _ }: { set: Sims['fortyasked'] }) {
  const [machines, many] = useState(40),
    [l, stop] = useState(4),
    [again, hedge] = useState(false),
    [round, next] = useState(1),
    limit = [60, 100, 150, 300, 1000][l],
    f = m.forty({ machines, limit, again, round }),
    top = Math.min(1000, Math.max(120, ...f.now.each))
  return (
    <>
      <Goal now={{ machines, slow: f.slow, whole: f.whole, extra: f.extra }} />
      <Slide label="Machines to ask" value={machines} set={many} min={5} max={80} step={5} />
      <Slide label="Answer after at most" value={l} set={stop} min={0} max={4} show={`${limit} ms`} />
      <Toggle on={again} set={hedge}>
        After 45 ms, ask a second copy as well
      </Toggle>
      <div className="nw-times" role="img" aria-label="How long each machine takes">
        {f.now.each.map((t, i) => (
          <i
            key={i}
            data-late={t > limit || undefined}
            style={{ height: `${Math.max(3, (t / top) * 100)}%` }}
          />
        ))}
        {limit < top && <u style={{ bottom: `${(limit / top) * 100}%` }} />}
      </div>
      <Row>
        <Do run={() => next(round + 1)}>Ask once more</Do>
      </Row>
      <Stats
        items={[
          ['This time', `${n0(f.now.done)} ms`],
          ['Usually', `${n0(f.usual)} ms`],
          ['1 of 100', `${n0(f.slow)} ms`],
          ['Complete', `${f.whole.toFixed(1)}%`],
        ]}
      />
      <Say>
        {f.slow > 300
          ? 'Each machine is slow only twice in a hundred times. But you’re waiting for the slowest of all of them.'
          : again
            ? 'Hardly any extra work, and the slow ones don’t matter anymore. Somebody else has long since answered.'
            : 'Quick now. But whoever’s late is simply missing, and nobody will tell the visitor.'}
      </Say>
    </>
  )
}

export function LyingcopySim({ set: _ }: { set: Sims['lyingcopy'] }) {
  const [r, go] = useState(m.calm),
    [careful, mind] = useState(false),
    lie = m.lies(r),
    done = r.reader === 3 && r.writer === 2
  return (
    <>
      <Goal now={{ done: +done, raced: +r.raced, lies: +lie }} />
      <Toggle on={careful} set={mind}>
        Every value carries a number, and the cache refuses older ones
      </Toggle>
      <div className="nw-deal">
        <section data-how={r.writer ? 'new' : undefined}>
          <small>Database</small>
          <b>{r.base.v}</b>
          <em>number {r.base.no}</em>
        </section>
        <section data-how={r.cache ? (lie ? 'lie' : 'new') : undefined}>
          <small>Cache</small>
          <b>{r.cache ? r.cache.v : 'empty'}</b>
          <em>{r.cache ? `number ${r.cache.no}` : ' '}</em>
        </section>
        <section>
          <small>In Kai’s hand</small>
          <b>{r.hand ? r.hand.v : '–'}</b>
          <em>{r.hand ? `number ${r.hand.no}` : ' '}</em>
        </section>
      </div>
      <Row>
        <Do off={r.reader > 2} run={() => go(m.readOn(r, careful))} label="Kai’s next step">
          Kai: {m.readerSteps[Math.min(r.reader, 2)]}
        </Do>
        <Do off={r.writer > 1} run={() => go(m.writeOn(r))} label="Elin’s next step">
          Elin: {m.writerSteps[Math.min(r.writer, 1)]}
        </Do>
        <Reset run={() => go(m.calm())} />
      </Row>
      <Say>
        {lie
          ? 'The cache says 6.2, and the truth is 9.1. Nobody will throw this copy out, because Elin has already been here.'
          : done
            ? r.raced
              ? 'Kai came with an old value, and the cache refused it. The next visitor simply asks the database.'
              : 'All good. Find the order in which it goes wrong: Kai reads, then Elin does both steps, then Kai puts the value away.'
            : 'Kai looks something up while Elin changes it. You decide who’s next.'}
      </Say>
    </>
  )
}

const limits = [0, 100, 1000, 10_000, 100_000, 1e6]
export function NoworlaterSim({ set: _ }: { set: Sims['noworlater'] }) {
  const [l, draw] = useState(5),
    f = m.fanned(limits[l])
  return (
    <>
      <Goal now={{ writes: f.writes / 1e6, ms: f.ms, peak: f.peak }} />
      <Slide
        label="Tell all fans at once if a star has at most"
        value={l}
        set={draw}
        min={0}
        max={5}
        show={l ? `${n0(limits[l])} fans` : 'nobody'}
      />
      <Grid
        label="The stars and their fans"
        head={['Star', 'Fans', 'Flashes a day', 'How']}
        rows={m.famous.map((s, i) => ({
          key: s.name,
          hue: f.pushed[i] ? (s.fans > 1e5 ? 'bad' : 'good') : 'violet',
          cells: [
            s.name,
            n0(s.fans),
            n0(s.posts),
            f.pushed[i] ? 'tell everyone now' : 'fetch when asked',
          ],
        }))}
      />
      <Stats
        items={[
          [
            'Notes to write per day',
            f.writes > 1e6 ? `${(f.writes / 1e6).toFixed(1)} million` : n0(f.writes),
          ],
          ['Opening the page', `${n0(f.ms)} ms`],
          ['Mira flashes: all told after', f.peak < 0.1 ? 'at once' : `${n0(f.peak)} s`],
        ]}
      />
      <Say>
        {l === 0
          ? 'Nothing to write, but everyone who opens the page has to ask all of their stars, one by one.'
          : l === 5
            ? 'Each flash of Mira becomes 900,000 notes. Most of these people won’t even look today.'
            : f.ms > 30
              ? 'The small stars are still fetched one by one, and that’s what makes the page slow.'
              : 'The small ones are delivered, the famous ones are fetched. Everyone gets a mixture of both.'}
      </Say>
    </>
  )
}

const lives = [0, 5, 30, 60, 300, 3600]
export function CachelayersSim({ set: _ }: { set: Sims['cachelayers'] }) {
  const [b, keep] = useState(0),
    [e, near] = useState(0),
    [copies, more] = useState(false),
    l = m.layers({ browser: lives[b], edge: lives[e], copies })
  return (
    <>
      <Goal now={{ home: l.home, ms: l.ms, old: l.old }} />
      <Slide
        label="The browser keeps a picture for"
        value={b}
        set={keep}
        min={0}
        max={5}
        show={life(lives[b])}
      />
      <Slide label="The edge keeps it for" value={e} set={near} min={0} max={5} show={life(lives[e])} />
      <Toggle on={copies} set={more}>
        Copies of the store on three continents
      </Toggle>
      <Bars
        label="Who answers 12,000 questions a second?"
        rows={[
          { name: 'the browser itself', part: l.own / 12000, say: n0(l.own), hue: 'good' },
          { name: 'the edge, nearby', part: l.near / 12000, say: n0(l.near), hue: 'cool' },
          {
            name: 'the store',
            part: l.home / 12000,
            say: n0(l.home),
            hue: l.home > 5000 ? 'bad' : 'warm',
          },
        ]}
      />
      <Stats
        items={[
          ['One picture takes', `${n0(l.ms)} ms`],
          ['It may be out of date by', life(l.old)],
        ]}
      />
      <Say>
        {!l.old
          ? 'Every question travels all the way to the store. The same picture, thousands of times.'
          : l.home > 5000
            ? 'The first layer helps a bit. The next one is shared by all the people in a region, and that helps a lot more.'
            : l.old > 120
              ? 'Hardly anyone reaches the store anymore. But if a picture changes, some people will see the old one for a while.'
              : 'The store has time to breathe, and nothing’s older than two minutes.'}
      </Say>
    </>
  )
}

export function RebuildviewSim({ set: _ }: { set: Sims['rebuildview'] }) {
  const [h, hire] = useState(1),
    [keep, hold] = useState(false),
    [early, rush] = useState(true),
    helpers = [1, 4, 8, 16, 32, 64][h],
    r = m.rebuilt({ helpers, keep, early })
  return (
    <>
      <Goal now={{ hours: r.hours, dark: r.dark, gaps: r.gaps, helpers }} />
      <Slide
        label="Helpers that read the log"
        value={h}
        set={hire}
        min={0}
        max={5}
        show={String(helpers)}
      />
      <Toggle on={keep} set={hold}>
        Keep the old view while the new one is being built
      </Toggle>
      <Pick<'soon' | 'then'>
        label="Switch to the new one"
        options={[
          ['soon', 'after 4 hours'],
          ['then', 'when it has caught up'],
        ]}
        value={early ? 'soon' : 'then'}
        set={(x) => rush(x === 'soon')}
      />
      <Plot
        label="How much of ten years is still missing, over 48 hours"
        rows={[{ name: 'missing', at: r.line, hue: r.dark || r.gaps ? 'bad' : 'good', fill: true }]}
        top={105}
        unit="%"
        from="Friday 18:00"
        to="Sunday 18:00"
        marks={[{ x: Math.min(1, (early ? 4 : r.hours) / 48), say: 'switch' }]}
      />
      <Stats
        items={[
          ['Caught up after', r.hours > 72 ? `${n0(r.hours / 24)} days` : `${n0(r.hours)} h`],
          [
            'No page at all for',
            r.dark ? (r.dark > 72 ? `${n0(r.dark / 24)} days` : `${n0(r.dark)} h`) : 'never',
          ],
          [
            'Page with gaps for',
            r.gaps ? (r.gaps > 72 ? `${n0(r.gaps / 24)} days` : `${n0(r.gaps)} h`) : 'never',
          ],
        ]}
      />
      <Say>
        {r.dark
          ? 'You threw away the old one first. Until the new one is ready, visitors see an empty page.'
          : r.gaps
            ? 'You switched before the new view had read everything. Ten years of sky, with holes in it.'
            : r.hours > 24
              ? 'Nobody notices anything. It just takes a long time.'
              : 'Old and new side by side, and then one switch. If something’s wrong, you simply switch back.'}
      </Say>
    </>
  )
}

export function MillionmapSim({ set: _ }: { set: Sims['millionmap'] }) {
  const [on, put] = useState<m.Aid[]>([]),
    v = m.millions(on)
  return (
    <>
      <Goal now={{ servers: v.servers, ms: v.ms, tb: v.tb, tricks: on.length }} />
      <Picks<m.Aid>
        label="A million visitors within a minute"
        items={[
          { key: 'tiles', name: 'Cut the map into tiles beforehand', say: 'And not when somebody asks' },
          { key: 'edge', name: 'Keep the tiles near the visitors', say: 'In 200 places, for a minute' },
          {
            key: 'share',
            name: 'Whoever asks for the same tile waits together',
            say: 'Only the first one fetches it',
          },
          {
            key: 'copies',
            name: 'Copies of the store on three continents',
            say: 'More disks, shorter ways',
          },
          {
            key: 'light',
            name: 'Smaller pictures',
            say: '40 KB in place of 220, and you hardly see it',
          },
        ]}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <Bars
        label="What arrives at home"
        rows={[
          {
            name: 'Questions at the store',
            part: v.home / 333_333,
            say: `${n0(v.home)}/s`,
            hue: v.home > 50_000 ? 'bad' : 'good',
          },
        ]}
      />
      <Stats
        items={[
          ['Servers at home', v.servers],
          ['A tile takes', `${n0(v.ms)} ms`],
          ['Sent in one minute', `${v.tb.toFixed(1)} TB`],
        ]}
      />
      <Say>
        {v.servers > 100
          ? 'You’d need hundreds of servers for a single evening.'
          : v.servers > 3
            ? 'Much better. But when a tile runs out, everyone in the region asks for it at the same moment.'
            : v.ms > 60
              ? 'The servers at home are relaxed. What’s still slow is the picture itself.'
              : 'A million people, two or three servers, and the map feels like it’s on your own computer.'}
      </Say>
    </>
  )
}
