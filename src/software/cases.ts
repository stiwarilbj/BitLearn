import { nice, type Case } from '../interview/model.ts'
import { wire, cheat, steps, code } from '../read/model.ts'
import { briefs } from './briefs.ts'
import { studies } from './pages/index.ts'
import { softwareLessons } from './course.ts'
import { experiment } from './study.ts'

export const cases: Case[] = nice(
  briefs.map((b, unit): Case => {
    const rows = studies[unit],
      last = rows.at(-1)!
    const [peak, ms] = b.load
    const need = ([rate, time, percent]: number[]) => Math.ceil((rate * time) / 60000 / (percent / 100))
    const route = b.nodes.map((n, i) => n + ':' + [0, 1, 2, 2, 1][i] + ':' + Number(i > 2)).join('|')
    const arrows = b.labels.map((word, i) => i + '>' + (i + 1) + ' ' + word).join('|')
    const follow = rows.filter((_, i) => !b.refs.includes(i)).slice(0, 3)
    return {
      title: b.title,
      brief: b.brief,
      aim: last.question,
      asks: b.asks.map(([q, a], i) => [q, a, b.actions[i]]),
      dials: [
        {
          name: 'Peak operations per minute',
          min: Math.floor(peak / 2),
          step: 1,
          start: peak,
          max: peak * 2,
        },
        {
          name: 'Busy time per operation',
          min: Math.floor(ms / 2),
          step: 1,
          start: ms,
          max: ms * 3,
          unit: ' ms',
        },
        { name: 'Target utilization', min: 40, step: 5, start: 70, max: 95, unit: '%' },
      ],
      math: (v) => [
        ['Per second', (v[0] / 60).toFixed(1)],
        ['Busy slots on average', ((v[0] * v[1]) / 60000).toFixed(2)],
        ['Slots to provision', String(need(v))],
        ['Per hour at peak', (v[0] * 60).toLocaleString('en-US')],
      ],
      say: (v) =>
        'For ' +
        b.nodes[1] +
        ', I multiply the arrival rate per second by seconds spent busy. Dividing by ' +
        v[2] +
        '% utilization and rounding up gives ' +
        need(v) +
        ' concurrent slots. This assumes even arrivals. I would replay a burst before promising a deadline.',
      plan: wire(route, arrows),
      steps: b.actions.map((a, i) => [b.nodes[i + 1], a, i + 2, i + 1]),
      looks: b.actions.map((_, i) => steps(b.nodes.slice(Math.max(0, i - 1), i + 2).join('|'))),
      twists: b.refs.map((ref, i) => {
        const s = rows[ref]
        return {
          name: s.concept,
          ask: b.twists[i][0],
          weak: b.twists[i][1],
          strong: b.twists[i][2],
          at: [i + 1, i + 2],
          look: code(s.code.replace(...(s.fix.split(' ~> ') as [string, string])), [], s.task),
        }
      }),
      more: follow.map((s) => [s.question, s.rule + ' ' + s.risk]),
      sheet: cheat(
        'Before signing off',
        b.nodes
          .slice(1)
          .map((node, i) => node + ': ' + b.actions[i])
          .join('|') +
          '|Rehearsal: ' +
          last.task +
          '.',
      ),
      model: experiment(last, softwareLessons.find((l) => l.unit === unit && l.last)!.id + 37),
    }
  }),
)
