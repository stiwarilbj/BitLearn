import { js } from '../run/model.ts'

// JavaScript with a pretend internet. `fetch` works as in a browser, but the servers are small
// functions that run first and stay folded: server('tea.example', 40, (ask) => 'Hello').
// The number is the round trip in milliseconds. `now()` tells the time on this small internet.
// Its clock jumps to the next thing that's due, so requests that start together also end together.
const internet = `let clock = 0, ticking = false
const world = {}, due = [], now = () => clock
const tick = () => {
  if (ticking || !due.length) return
  ticking = true
  setTimeout(() => {
    ticking = false
    const next = due.sort((a, b) => a.at - b.at || a.n - b.n).shift()
    clock = Math.max(clock, next.at)
    next.go()
    tick()
  }, 0)
}
let turn = 0
const sleep = (ms) => new Promise((go) => { due.push({ at: clock + ms, n: turn++, go }); tick() })
const server = (host, ms, answer) => { world[host] = { ms, answer } }
const words = { 200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 304: 'Not Modified', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 409: 'Conflict', 429: 'Too Many Requests', 500: 'Internal Server Error', 503: 'Service Unavailable' }
const small = (list = {}) => Object.fromEntries(Object.entries(list).map(([k, v]) => [k.toLowerCase(), String(v)]))
const fetch = async (address, options = {}) => {
  const url = new URL(address, 'https://' + Object.keys(world)[0]), there = world[url.hostname]
  if (!there) throw TypeError('Failed to fetch: nobody answers at ' + url.hostname)
  await sleep(there.ms)
  const ask = { method: options.method ?? 'GET', path: url.pathname, query: url.searchParams, headers: small(options.headers), body: options.body, url }
  let got = await there.answer(ask)
  if (got === undefined) throw TypeError('Failed to fetch: the line went dead')
  if (typeof got === 'string' || got.status === undefined) got = { status: 200, body: got }
  const body = typeof got.body === 'string' ? got.body : got.body === undefined ? '' : JSON.stringify(got.body), headers = small(got.headers)
  return { status: got.status, statusText: words[got.status] ?? '', ok: got.status >= 200 && got.status < 300, url: url.href, headers: { get: (k) => headers[k.toLowerCase()] ?? null }, text: async () => body, json: async () => JSON.parse(body) }
}
`
export const online = (servers: string, code: string, task: string, fix: string, want: string) =>
  js(code, task, fix, want, internet + servers.replace(/^\n+|\s+$/g, ''))
