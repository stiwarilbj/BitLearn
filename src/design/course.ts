import type { Lesson } from '../course.ts'
import { tune, type Demo } from '../llm/model.ts'
import { boundary, compute, fmt, meter, setting } from './model.ts'
import { links } from './pages/links.ts'
import { feed } from './pages/feed.ts'
import { chat } from './pages/chat.ts'
import { video } from './pages/video.ts'
import { tickets } from './pages/tickets.ts'
import { notify } from './pages/notify.ts'
import { rides } from './pages/rides.ts'
import { metrics } from './pages/metrics.ts'

export const cards = [links, feed, chat, video, tickets, notify, rides, metrics].flat()
export type DesignLesson = Lesson & { design: true; demo: Demo }
export const designLessons: DesignLesson[] = cards.map(
  ([title, prompt, how, points, , m, , trade], i) => {
    const [rule, k, , , control, measure] = m
    const { target, lowest, more } = boundary(m)
    const near = k + (lowest ? -1 : 1)
    const contrast = `At ${setting(m, near)} the model gives ${fmt(compute(m, near))} ${measure}.`
    const goal = `Find the ${lowest ? 'lowest' : 'highest'} setting for ${control.toLowerCase()} that gives ${more ? 'at least' : 'at most'} ${fmt(target)} ${measure}.`
    const reason = `${control} at ${setting(m, k)} gives ${fmt(target)} ${measure}. ${contrast}`
    const demo = tune(
      rule === 'miss' ? control + ' (×10%)' : control,
      10,
      k,
      (x) => meter(m, x, true),
      1,
    )
    demo.min = 1
    return {
      id: 817 + i,
      unit: Math.floor(i / 8),
      title,
      prompt,
      why: how.replaceAll(/\[\[|\]\]/g, ''),
      display: points,
      choices: trade.split('|'),
      hint: points.split('|')[0].replace('=', ' → '),
      minutes: i % 8 === 7 ? 10 : 7,
      design: true,
      demo,
      task: [goal, 'design', demo.key, reason],
    }
  },
)
