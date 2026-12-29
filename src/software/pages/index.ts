import promise from './promise.ts'
import change from './change.ts'
import monolith from './monolith.ts'
import ports from './ports.ts'
import domain from './domain.ts'
import aggregate from './aggregate.ts'
import contracts from './contracts.ts'
import truth from './truth.ts'
import events from './events.ts'
import style from './style.ts'
import service from './service.ts'
import failure from './failure.ts'
import trust from './trust.ts'
import fitness from './fitness.ts'
import replace from './replace.ts'
import teams from './teams.ts'
import review from './review.ts'
import { compose } from '../study.ts'
import { outline, softwareLessons } from '../course.ts'
export const studies = [
  promise,
  change,
  monolith,
  ports,
  domain,
  aggregate,
  contracts,
  truth,
  events,
  style,
  service,
  failure,
  trust,
  fitness,
  replace,
  teams,
  review,
]
export const terms = Object.fromEntries(outline.map((u) => [u.term, u.definition]))
export const taught = Object.fromEntries(
  softwareLessons.map((l) => [l.id, compose(l, studies[l.unit][l.step])]),
)
