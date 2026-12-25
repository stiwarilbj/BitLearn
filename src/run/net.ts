// A small pretend internet for the shell: names, routes and web servers. The setup describes it with
// lines that start with @, and `ping`, `dig`, `traceroute`, `whois` and `curl` answer from it.
// Real tools print more. These keep the lines that people look for.
type Answer = { type: string; value: string; ttl: number }
type Hop = { name: string; ip: string; ms: number } | null
type Page = { status: number; body: string }
type Said = { out: string; err: string; code: number; status?: number }
type Call = {
  rest: string[]
  has: (flag: string) => boolean
  value: Record<string, string>
  headers: string[]
}
const words: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  301: 'Moved Permanently',
  302: 'Found',
  304: 'Not Modified',
  307: 'Temporary Redirect',
  308: 'Permanent Redirect',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  409: 'Conflict',
  410: 'Gone',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
}
export const phrase = (status: number) => words[status] ?? ''
const isIp = (s: string) => /^\d+\.\d+\.\d+\.\d+$/.test(s)

export function wires(now: () => number) {
  const zones = new Map<string, Answer[]>(),
    routes = new Map<string, Hop[]>(),
    pages = new Map<string, Page>(),
    heads = new Map<string, string[]>(),
    other = new Map<string, { needs: string; page: Page }[]>(),
    ends = new Map<string, string>(),
    loss = new Map<string, number>(),
    owners = new Map<string, string[]>(),
    servers = new Map<string, string>(),
    dead = new Set<string>(),
    // What the resolver at home still remembers
    cache = new Map<string, { list: Answer[]; until: number }>()
  let on = false

  const page = (words: string[]): Page => ({ status: +words[0], body: words.slice(1).join(' ') })
  function setup(what: string, rest: string[]) {
    const kinds = '@name @ns @route @loss @web @head @vary @cert @dead @whois @cached'
    if (!kinds.split(' ').includes(what)) return false
    on = true
    if (what === '@name') {
      // @name tea.example MX 10 mail.tea.example 3600
      const [name, type, ...more] = rest,
        ttl = +more.pop()!
      zones.set(name, [...(zones.get(name) ?? []), { type, value: more.join(' '), ttl }])
    } else if (what === '@cached') {
      // @cached shop.example A 203.0.113.9 240: an old answer with this many seconds left
      const [name, type, value, left] = rest
      cache.set(name + ' ' + type, { list: [{ type, value, ttl: +left }], until: now() + +left * 1000 })
    } else if (what === '@ns') servers.set(rest[0], rest[1])
    else if (what === '@route')
      // @route 203.0.113.7 router.home/192.168.1.1/2 * tea.example/203.0.113.7/21
      routes.set(
        rest[0],
        rest.slice(1).map((h) => {
          const [name, ip, ms] = h.split('/')
          return h === '*' ? null : { name, ip, ms: +ms }
        }),
      )
    else if (what === '@loss') loss.set(rest[0], +rest[1])
    else if (what === '@dead') dead.add(rest[0])
    else if (what === '@cert') ends.set(rest[0], rest[1])
    else if (what === '@whois') owners.set(rest[0], rest.slice(1).join(' ').split('|'))
    else if (what === '@head')
      heads.set(rest[0], [...(heads.get(rest[0]) ?? []), rest.slice(1).join(' ')])
    else if (what === '@vary') {
      // @vary https://tea.example/ Accept-Language: de | 200 Frischer Tee
      const [needs, then] = rest.slice(1).join(' ').split(' | ')
      const list = other.get(rest[0]) ?? []
      other.set(rest[0], [...list, { needs, page: page(then.split(' ')) }])
    } else {
      // @web POST https://tea.example/orders 201 {"id": 41}
      const verb = /^[A-Z]+$/.test(rest[0]) ? rest.shift() + ' ' : ''
      pages.set(verb + rest[0], page(rest.slice(1)))
    }
    return true
  }

  // The names from the end to the front: tea.example belongs to `example`, and that to the root.
  const zoneOf = (name: string) => {
    const parts = name.split('.')
    for (let i = 0; i < parts.length - 1; i++) {
      const zone = parts.slice(i).join('.')
      if (servers.has(zone)) return zone
    }
  }
  const fresh = (name: string, type: string) =>
    (zones.get(name) ?? []).filter((a) => a.type === type || (a.type === 'CNAME' && type !== 'NS'))
  // Asks like a program would, through the resolver, and follows other names on the way
  function ask(name: string, type = 'A', direct = false): { list: [string, Answer][]; known: boolean } {
    const list: [string, Answer][] = []
    let at = name.replace(/\.$/, '').toLowerCase()
    for (let hops = 0; hops < 8; hops++) {
      const key = at + ' ' + type,
        had = cache.get(key)
      let found: Answer[]
      if (!direct && had && had.until > now())
        found = had.list.map((a) => ({ ...a, ttl: Math.round((had.until - now()) / 1000) }))
      else {
        found = fresh(at, type)
        if (!direct && found.length)
          cache.set(key, { list: found, until: now() + Math.min(...found.map((a) => a.ttl)) * 1000 })
      }
      for (const a of found) list.push([at, a])
      const alias = found.find((a) => a.type === 'CNAME')
      if (!alias || type === 'CNAME') break
      at = alias.value
    }
    return { list, known: zones.has(at) || list.length > 0 }
  }
  const find = (host: string) =>
    isIp(host) ? host : ask(host).list.find(([, a]) => a.type === 'A')?.[1].value

  // Repeatable, slightly uneven times
  const wobble = (ip: string, i: number) => {
    let h = 7 + i * 31
    for (const c of ip) h = (h * 33 + c.charCodeAt(0)) >>> 0
    return ((h % 17) - 6) / 10
  }
  const way = (ip: string): Hop[] =>
    routes.get(ip) ?? [
      { name: 'router.home', ip: '192.168.1.1', ms: 2 },
      { name: ip, ip, ms: 24 },
    ]
  const reached = (ip: string) => !dead.has(ip) && way(ip).at(-1)?.ip === ip

  function ping({ rest, value }: Call): Said {
    const host = rest[0] ?? '',
      ip = find(host)
    if (!ip) return { out: '', err: `ping: ${host}: Name or service not known\n`, code: 2 }
    const n = Math.min(20, +(value.c ?? 4) || 4),
      ms = way(ip).at(-1)?.ms ?? 0,
      times: number[] = [],
      out = [`PING ${host} (${ip}): 56 data bytes`]
    const every = loss.get(ip) ?? 0
    for (let i = 1; i <= n; i++) {
      // 25 means that every fourth one gets lost.
      const lost = !reached(ip) || Math.floor((i * every) / 100) > Math.floor(((i - 1) * every) / 100)
      if (lost) continue
      const t = Math.max(0.3, ms * (1 + wobble(ip, i) / 25) + wobble(ip, i) / 4)
      times.push(t)
      out.push(`64 bytes from ${ip}: icmp_seq=${i} time=${t.toFixed(1)} ms`)
    }
    out.push('', `--- ${host} ping statistics ---`)
    const gone = Math.round((100 * (n - times.length)) / n)
    out.push(`${n} packets transmitted, ${times.length} received, ${gone}% packet loss`)
    if (times.length) {
      const mean = times.reduce((s, t) => s + t, 0) / times.length
      const [low, high] = [Math.min(...times), Math.max(...times)]
      out.push(`rtt min/avg/max = ${[low, mean, high].map((t) => t.toFixed(1)).join('/')} ms`)
    }
    return { out: out.join('\n') + '\n', err: '', code: times.length ? 0 : 1 }
  }
  function traceroute({ rest }: Call): Said {
    const host = rest[0] ?? '',
      ip = find(host)
    if (!ip) return { out: '', err: `traceroute: unknown host ${host}\n`, code: 2 }
    // A machine that is off doesn't show up, but the routers before it do.
    const hops = way(ip).filter((h) => !h || h.ip !== ip || !dead.has(ip)),
      out = [`traceroute to ${host} (${ip}), 30 hops max`]
    const wide = Math.max(...hops.map((h) => (h ? h.name.length + h.ip.length + 3 : 1)))
    hops.forEach((h, i) => {
      const at = String(i + 1).padStart(2) + '  '
      out.push(
        h
          ? at + `${h.name} (${h.ip})`.padEnd(wide + 2) + (h.ms + wobble(h.ip, i) / 5).toFixed(1) + ' ms'
          : at + '* * *',
      )
    })
    if (!reached(ip)) out.push(...[1, 2].map((i) => `${String(hops.length + i).padStart(2)}  * * *`))
    return { out: out.join('\n') + '\n', err: '', code: 0 }
  }
  const row = (name: string, a: Answer, wide: number) =>
    `${(name + '.').padEnd(wide)}  ${String(a.ttl).padEnd(6)} IN  ${a.type.padEnd(5)}  ${a.value}${/^(CNAME|MX|NS)$/.test(a.type) ? '.' : ''}`
  function dig({ rest, has }: Call): Said {
    const server = rest.find((r) => r[0] === '@')?.slice(1),
      plus = rest.filter((r) => r[0] === '+'),
      [name = '', type = 'A'] = rest.filter((r) => !/^[@+]/.test(r)),
      kind = type.toUpperCase()
    const out: string[] = []
    if (plus.includes('+trace')) {
      const parts = name.split('.'),
        top = parts.at(-1)!,
        zone = zoneOf(name) ?? name,
        ns = servers.get(zone) ?? 'ns1.' + zone
      const steps: [string, string, number, string, number][] = [
        ['.', 'a.root-servers.net', 518400, 'your resolver', 1],
        [top, 'a.nic.' + top, 172800, 'a.root-servers.net', 18],
        [zone, ns, 86400, 'a.nic.' + top, 26],
      ]
      for (const [zone, value, ttl, from, ms] of steps) {
        out.push(row(zone === '.' ? '' : zone, { type: 'NS', value, ttl }, name.length + 1))
        out.push(`;; from ${from} in ${ms} ms`, '')
      }
      const { list } = ask(name, kind, true)
      out.push(...list.map(([n, a]) => row(n, a, name.length + 1)))
      out.push(list.length ? `;; from ${ns} in 23 ms` : `;; ${ns} has no answer`)
      return { out: out.join('\n') + '\n', err: '', code: 0 }
    }
    if (server && server !== '192.168.1.1' && server !== servers.get(zoneOf(name) ?? ''))
      if (!isIp(server)) return { out: '', err: `dig: couldn't get address for '${server}'\n`, code: 10 }
    const { list, known } = ask(name, kind, !!server && server !== '192.168.1.1')
    if (plus.includes('+short') || has('--short'))
      return { out: list.map(([, a]) => a.value + '\n').join(''), err: '', code: 0 }
    // A nickname for a name that doesn't exist leads nowhere.
    const lost = kind !== 'CNAME' && list.at(-1)?.[1].type === 'CNAME'
    out.push(`;; status: ${known && !lost ? 'NOERROR' : 'NXDOMAIN'}, answers: ${list.length}`)
    const wide = Math.max(...list.map(([n]) => n.length + 1), 0)
    if (list.length) out.push('', ';; ANSWER SECTION:', ...list.map(([n, a]) => row(n, a, wide)))
    out.push('', `;; SERVER: ${server ?? '192.168.1.1'}`)
    return { out: out.join('\n') + '\n', err: '', code: 0 }
  }
  const whois = ({ rest }: Call): Said => {
    const known = owners.get(rest[0] ?? '')
    return known
      ? { out: known.join('\n') + '\n', err: '', code: 0 }
      : { out: `No match for ${rest[0]}\n`, err: '', code: 1 }
  }

  const day = () => new Date(now()).toISOString().slice(0, 10)
  type Reply = Page & { out: string; err: string; code: number; url: string }
  // One request without following signposts
  function fetchOne(url: string, method: string, call: Call): Reply {
    const { has, headers, value } = call
    const [, scheme, host, at] = url.match(/^(https?):\/\/([^/]+)(\/.*)?$/) ?? [],
      name = host.split(':')[0],
      port = host.split(':')[1] ?? (scheme === 'https' ? '443' : '80'),
      path = at ?? '/',
      full = `${scheme}://${host}${path}`
    let err = ''
    const fail = (n: number, text: string): Reply => ({
      ...{ status: 0, body: '', out: '', code: n, url: full },
      err: err + `curl: (${n}) ${text}\n`,
    })
    const note = (s: string) => has('v') && (err += s + '\n')
    const ip = find(name)
    if (!ip) return fail(6, `Could not resolve host: ${name}`)
    if (!isIp(name)) note(`* Host ${name} was resolved: ${ip}`)
    if (!reached(ip)) return fail(28, `Failed to connect to ${name} port ${port}: Connection timed out`)
    const known = [...pages.keys()].map((k) => k.replace(/^[A-Z]+ /, ''))
    if (!known.some((k) => k.startsWith(`${scheme}://${host}/`)))
      return fail(7, `Failed to connect to ${name} port ${port}: Connection refused`)
    note(`* Connected to ${name} (${ip}) port ${port}`)
    if (scheme === 'https') {
      const end = ends.get(name) ?? '2027-02-11'
      if (end < day() && !has('k')) {
        note(`* Certificate for ${name} ended on ${end}`)
        return fail(60, 'SSL certificate problem: certificate has expired')
      }
      note(`* TLS 1.3, certificate for ${name}, good until ${end}`)
    }
    const sent = [`Host: ${host}`, 'User-Agent: curl/8.9', 'Accept: */*']
    if (value.b) sent.push('Cookie: ' + value.b)
    for (const h of headers) {
      const key = h.split(':')[0].toLowerCase(),
        i = sent.findIndex((s) => s.split(':')[0].toLowerCase() === key)
      if (i >= 0) sent[i] = h
      else sent.push(h)
    }
    if (value.d !== undefined) sent.push('Content-Length: ' + new TextEncoder().encode(value.d).length)
    note(`> ${method} ${path} HTTP/1.1`)
    sent.forEach((h) => note('> ' + h))
    note('>')
    const list = other.get((method === 'GET' ? '' : method + ' ') + full) ?? other.get(full) ?? []
    const fits = ({ needs }: { needs: string }) => {
      const [k, v] = needs.split(/: ?/)
      return sent.some((h) => {
        const [a, ...b] = h.split(/: ?/)
        return (
          a.toLowerCase() === k.toLowerCase() && b.join(': ').toLowerCase().includes(v.toLowerCase())
        )
      })
    }
    // HEAD is answered like GET, only without the text.
    const got = method === 'HEAD' ? 'GET' : method,
      plain = pages.get(got + ' ' + full) ?? (got === 'GET' ? pages.get(full) : undefined),
      elsewhere = [...pages.keys()].some((k) => k.endsWith(' ' + full) || k === full)
    const found = list.find(fits)?.page ??
      plain ?? { status: elsewhere ? 405 : 404, body: elsewhere ? 'Not allowed here' : 'Nothing here' }
    const back = [
      `HTTP/1.1 ${found.status} ${phrase(found.status)}`.trim(),
      ...(heads.get(full) ?? []),
      ...(found.body && !heads.get(full)?.some((h) => /^content-type/i.test(h))
        ? ['Content-Type: ' + (/^[[{]/.test(found.body) ? 'application/json' : 'text/plain')]
        : []),
    ]
    back.forEach((h) => note('< ' + h))
    note('<')
    const out =
      (has('i') || has('I') ? back.join('\n') + '\n\n' : '') +
      (has('I') || method === 'HEAD' || !found.body ? '' : found.body + '\n')
    return { ...found, out, err, code: 0, url: full }
  }
  function curl(call: Call): Said & { status: number } {
    const { rest, has, value } = call
    let url = rest[0] ?? '',
      method = value.X ?? (has('I') ? 'HEAD' : value.d !== undefined ? 'POST' : 'GET'),
      err = '',
      out = ''
    if (!/^https?:\/\//.test(url)) url = 'http://' + url
    for (let hops = 0; ; hops++) {
      const r = fetchOne(url, method, call)
      err += r.err
      const to = heads.get(r.url)?.find((h) => /^location:/i.test(h))
      if (has('L') && to && r.status >= 300 && r.status < 400) {
        if (has('i') || has('I')) out += r.out
        if (hops === 10)
          return { out, err: err + 'curl: (47) Too many redirects\n', code: 47, status: 0 }
        const next = to.replace(/^location: ?/i, '')
        url = /^https?:/.test(next) ? next : r.url.replace(/^(https?:\/\/[^/]+).*/, '$1') + next
        if (r.status < 307 && method === 'POST') method = 'GET'
        if (has('v')) err += `* Following to ${url}\n`
        continue
      }
      if (has('f') && r.status >= 400)
        return {
          out: '',
          err: err + `curl: (22) The requested URL returned error: ${r.status}\n`,
          code: 22,
          status: r.status,
        }
      return { out: out + r.out, err, code: r.code, status: r.status }
    }
  }
  return {
    setup,
    on: () => on,
    run(name: string, call: Call): Said | undefined {
      const tools: Record<string, (call: Call) => Said> = { ping, traceroute, dig, whois, curl }
      return tools[name]?.(call)
    },
  }
}
