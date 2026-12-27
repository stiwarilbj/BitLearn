import { parseYaml, YamlError, type Dict, type Spot, type Spots, type Yaml } from '../harbor/yaml.ts'
import { asIf, gaps, parse, Wrong } from './say.ts'

// Reads a workflow file and finds what GitHub would complain about, in its words and with its line
// numbers. tests/flow.test.mjs compares the messages with GitHub's own parser.
export class Invalid extends Error {
  line: number
  constructor(line: number, text: string) {
    super(text)
    this.line = line
  }
}
type Rule =
  | 'any'
  | 'text'
  | { text: string }
  // A value that has to be worked out first, such as ${{ fromJSON(…) }}
  | { gap: string }
  | { cron: true }
  | { yes: string }
  | { num: string }
  | { one: string[] }
  | { list: Rule }
  | { map: Record<string, Rule>; need?: string[] }
  | { free: Rule }
  | { or: Rule[] }
  | { if: string }

// Which names an expression may use, and it depends on the place.
const base = 'github inputs vars',
  job = base + ' needs strategy matrix',
  step = job + ' secrets steps job runner env hashfiles',
  jobIf = base + ' needs always failure cancelled success',
  stepIf = job + ' steps job runner env hashfiles always failure cancelled success'
const patterns: Rule = { or: [{ list: 'text' }, 'text'] },
  strings = (names: string): Rule => ({ free: { text: names } })
const rights = Object.fromEntries(
  'actions artifact-metadata attestations checks contents deployments discussions id-token issues models packages pages pull-requests repository-projects security-events statuses'
    .split(' ')
    .map((k) => [
      k,
      {
        one:
          k === 'id-token'
            ? ['write', 'none']
            : k === 'models'
              ? ['read', 'none']
              : ['read', 'write', 'none'],
      } as Rule,
    ]),
)
const permissions: Rule = { or: [{ map: rights }, { one: ['read-all', 'write-all'] }] }
const asked = (names: string): Rule => ({
  or: [
    { text: names },
    {
      map: {
        group: { text: names },
        'cancel-in-progress': { yes: names },
        queue: { one: ['single', 'max'] },
      },
      need: ['group'],
    },
  ],
})
const run: Record<string, Rule> = { shell: { text: step }, 'working-directory': { text: step } }
const steps: Record<string, Rule> = {
  id: 'text',
  name: { text: step },
  if: { if: stepIf },
  env: strings(step),
  'continue-on-error': { yes: step },
  'timeout-minutes': { num: step },
}
const runStep: Rule = { map: { ...steps, run: { text: step }, ...run }, need: ['run'] },
  useStep: Rule = { map: { ...steps, uses: 'text', with: strings(step) }, need: ['uses'] }
const kinds: Record<string, string[]> = {
  pull_request:
    'assigned unassigned labeled unlabeled opened edited closed reopened synchronize converted_to_draft locked unlocked enqueued dequeued milestoned demilestoned ready_for_review review_requested review_request_removed auto_merge_enabled auto_merge_disabled'.split(
      ' ',
    ),
  release: 'published unpublished created edited deleted prereleased released'.split(' '),
  issues: 'opened edited closed reopened labeled unlabeled assigned unassigned deleted'.split(' '),
}
const filter = (keys: string) =>
  Object.fromEntries(
    keys.split(' ').flatMap((k) => [[k, patterns] as const, [k + '-ignore', patterns] as const]),
  )
const typed = (k: string): Rule => ({ or: [{ list: { one: kinds[k] } }, { one: kinds[k] }] })
const events: Record<string, Rule> = {
  push: { map: filter('branches tags paths') },
  pull_request: { map: { ...filter('branches paths'), types: typed('pull_request') } },
  pull_request_target: { map: { ...filter('branches paths'), types: typed('pull_request') } },
  schedule: { list: { map: { cron: { cron: true }, timezone: 'text' }, need: ['cron'] } },
  workflow_dispatch: {
    map: {
      inputs: {
        free: {
          map: {
            description: 'text',
            required: { yes: '' },
            default: 'any',
            type: { one: ['string', 'boolean', 'number', 'choice', 'environment'] },
            options: { list: 'text' },
          },
        },
      },
    },
  },
  workflow_call: 'any',
  workflow_run: {
    map: { workflows: patterns, types: patterns, ...filter('branches') },
  },
  merge_group: { map: { types: { list: { one: ['checks_requested'] } }, ...filter('branches') } },
  release: { map: { types: typed('release') } },
  issues: { map: { types: typed('issues') } },
  delete: 'any',
  create: 'any',
  repository_dispatch: 'any',
}
const matrix: Rule = {
  or: [{ free: { or: [{ list: 'any' }, { gap: base + ' needs' }] } }, { gap: base + ' needs' }],
}
const root: Rule = {
  map: {
    name: 'text',
    'run-name': { text: base },
    on: {
      or: [{ list: { one: Object.keys(events) } }, { map: events }, { one: Object.keys(events) }],
    },
    env: strings(base + ' secrets'),
    defaults: { map: { run: { map: run } } },
    permissions,
    concurrency: asked(base),
    jobs: {
      free: {
        map: {
          name: { text: job },
          needs: { or: [{ list: 'text' }, 'text'] },
          if: { if: jobIf },
          'runs-on': { or: [{ list: { text: job } }, { text: job }] },
          strategy: {
            map: {
              matrix,
              'fail-fast': { yes: base + ' needs' },
              'max-parallel': { num: base + ' needs' },
            },
          },
          env: strings(job + ' secrets'),
          environment: {
            or: [
              { text: job },
              {
                map: { name: { text: job }, url: { text: job + ' steps job runner env' } },
                need: ['name'],
              },
            ],
          },
          permissions,
          concurrency: asked(job),
          outputs: strings(step),
          defaults: { map: { run: { map: run } } },
          'timeout-minutes': { num: job },
          'continue-on-error': { yes: job },
          steps: { list: 'any' },
          services: 'any',
          container: 'any',
        },
        need: ['runs-on'],
      },
    },
  },
  need: ['on', 'jobs'],
}
// Five fields: minute, hour, day, month and weekday. Each is a star, a number, a range or a list.
const timely = (s: string) => {
  const parts = s.trim().split(/\s+/)
  const limits = [
    [0, 59],
    [0, 23],
    [1, 31],
    [1, 12],
    [0, 7],
  ]
  return (
    parts.length === 5 &&
    parts.every((p, i) =>
      p.split(',').every((x) => {
        const m = x.match(/^(\*|\d+|[a-z]{3})(?:-(\d+|[a-z]{3}))?(?:\/(\d+))?$/i)
        return (
          !!m &&
          [m[1], m[2]].every((n) => !/^\d/.test(n ?? '') || (+n >= limits[i][0] && +n <= limits[i][1]))
        )
      }),
    )
  )
}
const isMap = (v: Yaml | undefined): v is Dict =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
// The four words that only an `if` knows, and hashFiles, are listed among the names of a place.
const words = 'always failure cancelled success hashfiles'.split(' ')
export type File = {
  name: string
  tree: Dict
  spots: Spots
  at: (of: object, key: string | number) => number
}

export function check(name: string, source: string): File {
  const spots: Spots = new Map()
  let tree: Yaml
  try {
    tree = parseYaml(source, spots)[0] ?? null
  } catch (e) {
    if (!(e instanceof YamlError)) throw e
    throw new Invalid(e.real, `You have an error in your yaml syntax on line ${e.real}`)
  }
  const say = ([l, c]: Spot, text: string): never => {
    throw new Invalid(l, `The workflow is not valid. ${name} (Line: ${l}, Col: ${c}): ${text}`)
  }
  function inside(x: string, names: string, at: Spot) {
    const all = names.split(' ')
    try {
      parse(
        x,
        all.filter((n) => !words.includes(n)),
      )
    } catch (e) {
      if (e instanceof Wrong) say(at, e.message)
      throw e
    }
    for (const w of words)
      if (!all.includes(w) && new RegExp(`(^|[^\\w.'-])${w}\\s*\\(`, 'i').test(x))
        say(
          at,
          `Unrecognized function: '${x.match(new RegExp(w, 'i'))![0].replace('hashfiles', 'hashFiles')}'`,
        )
  }
  const odd = (v: Yaml, at: Spot) => say(at, `Unexpected value '${v === null ? '' : String(v)}'`)
  // Whether a value has the right shape at all, to pick one of several rules
  const fits = (v: Yaml, r: Rule): boolean =>
    r === 'any'
      ? true
      : r === 'text' ||
          'text' in r ||
          'gap' in r ||
          'cron' in r ||
          'if' in r ||
          'one' in r ||
          'yes' in r ||
          'num' in r
        ? typeof v !== 'object' || v === null
        : 'list' in r
          ? Array.isArray(v)
          : 'or' in r
            ? r.or.some((x) => fits(v, x))
            : isMap(v)
  function go(v: Yaml, r: Rule, at: Spot): void {
    if (r === 'any') return
    if (typeof r === 'object' && 'or' in r) {
      const one = r.or.find((x) => fits(v, x))
      if (!one) return void odd(v === null || typeof v !== 'object' ? v : '', at)
      return go(v, one, at)
    }
    if (typeof v === 'object' && v !== null && fits(null, r))
      say(at, Array.isArray(v) ? 'A sequence was not expected' : 'A mapping was not expected')
    if (r === 'text') {
      if (v === null) odd(v, at)
      return
    }
    if ('one' in r) return void (r.one.includes(String(v)) || odd(v, at))
    if ('cron' in r)
      return void (
        timely(String(v)) ||
        say(at, "Invalid cron expression. Expected format: '* * * * *' (minute hour day month weekday)")
      )
    if ('text' in r || 'gap' in r || 'if' in r || 'yes' in r || 'num' in r) {
      if (typeof v === 'string' && 'if' in r) return inside(asIf(v), r.if, at)
      const found = typeof v === 'string' ? gaps(v) : []
      const names =
        'text' in r ? r.text : 'gap' in r ? r.gap : 'yes' in r ? r.yes : 'num' in r ? r.num : ''
      for (const g of found) inside(g.x, names, at)
      if ('text' in r || found.length) return
      if ('gap' in r) return void odd(v, at)
      if (('yes' in r && typeof v !== 'boolean') || ('num' in r && typeof v !== 'number')) odd(v, at)
      return
    }
    if ('list' in r) {
      if (!Array.isArray(v)) return void (isMap(v) ? say(at, 'A mapping was not expected') : odd(v, at))
      v.forEach((x, i) => go(x, r.list, spots.get(v)?.get(i)?.value ?? at))
      return
    }
    if (Array.isArray(v)) say(at, 'A sequence was not expected')
    if (!isMap(v)) return void odd(v, at)
    for (const [k, x] of Object.entries(v)) {
      const s = spots.get(v)?.get(k) ?? { key: at, value: at }
      if ('free' in r) go(x, r.free, s.value)
      else if (!Object.hasOwn(r.map, k)) say(s.key, `Unexpected value '${k}'`)
      // An event without details, such as "push:", is fine.
      else if (!(x === null && r.map === events)) go(x, r.map[k], s.value)
    }
    if ('map' in r)
      for (const k of r.need ?? []) if (!(k in v)) say(at, `Required property is missing: ${k}`)
  }
  const top: Spot = [1, 1]
  if (!isMap(tree)) say(top, 'Required property is missing: on')
  const file = tree as Dict
  go(file, root, top)
  const id = (s: string, at: Spot) =>
    /^[a-z_][\w-]{0,99}$/i.test(s) ||
    say(
      at,
      `The identifier '${s}' is invalid. IDs may only contain alphanumeric characters, '_', and '-'. IDs must start with a letter or '_' and and must be less than 100 characters.`,
    )
  const jobs = file.jobs as Dict,
    names = Object.keys(jobs),
    where = (of: object, k: string | number) => spots.get(of)?.get(k)
  const wants = (k: string) => {
    const n = (jobs[k] as Dict).needs ?? []
    return (Array.isArray(n) ? n : [n]).map(String)
  }
  for (const k of names) {
    const j = jobs[k] as Dict,
      ids = new Set<string>()
    id(k, where(jobs, k)!.key)
    ;((j.steps ?? []) as Yaml[]).forEach((s, i) => {
      const at = where(j.steps as object, i)?.value ?? where(j, 'steps')!.value
      if (!isMap(s)) return void odd(s, at)
      if (!('run' in s) && !('uses' in s)) {
        const strange = Object.keys(s).find((x) => !(x in { ...steps, ...run, with: 1 }))
        if (strange) say(where(s, strange)!.key, `Unexpected value '${strange}'`)
        say(
          at,
          "There's not enough info to determine what you meant. Add one of these properties: run, shell, uses, with, working-directory",
        )
      }
      const first = Object.keys(s).find((x) => x === 'run' || x === 'uses')
      go(s, first === 'run' ? runStep : useStep, at)
      if (typeof s.id === 'string') {
        const spot = where(s, 'id')!.value
        id(s.id, spot)
        if (ids.has(s.id))
          say(spot, `The identifier '${s.id}' may not be used more than once within the same scope.`)
        ids.add(s.id)
      }
    })
  }
  if (names.length && !names.some((k) => !wants(k).length))
    say(where(file, 'jobs')!.value, 'The workflow must contain at least one job with no dependencies.')
  const spotOf = (k: string, n: string): Spot => {
    const j = jobs[k] as Dict
    return Array.isArray(j.needs)
      ? (where(j.needs, j.needs.indexOf(n))?.value ?? where(j, 'needs')!.value)
      : where(j, 'needs')!.value
  }
  for (const k of names)
    for (const n of wants(k))
      if (!names.includes(n)) say(spotOf(k, n), `Job '${k}' depends on unknown job '${n}'.`)
  // Whoever waits for somebody who waits for them never starts.
  const reaches = (from: string, to: string, seen = new Set<string>()): boolean =>
    wants(from).some((n) => n === to || (!seen.has(n) && !!seen.add(n) && reaches(n, to, seen)))
  for (const k of names)
    for (const n of wants(k))
      if (n === k || reaches(n, k))
        say(
          spotOf(k, n),
          `Job '${k}' depends on job '${n}' which creates a cycle in the dependency graph.`,
        )
  return { name, tree: file, spots, at: (of, k) => where(of, k)?.key[0] ?? 1 }
}
