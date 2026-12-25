import { useState } from 'react'
import {
  Bot,
  Check,
  Coffee,
  Cookie as Biscuit,
  Fish,
  Keyboard,
  KeyRound,
  Laptop,
  PanelTop,
  Router,
  ScrollText,
  Shield as Guard,
  Store,
  VenetianMask,
  X,
} from 'lucide-react'
import { Do, Goal, Options, Pick, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Browser } from './Nets'
import {
  agree,
  askers,
  crack,
  eyes,
  fence,
  fort,
  inspect,
  longest,
  offers,
  outings,
  primes,
  render,
  see,
  sends,
  shields,
  threats,
  trap,
  visits,
  write,
  type Asker,
  type Care,
  type Cookie,
  type Cover,
  type Deed,
  type Eyes,
  type Gate,
  type Login,
  type Outing,
  type Paper,
  type Shield,
  type Signer,
  type Trap,
} from './trust'
import type { Sims } from './model'

const stops = [
  [Laptop, 'You'],
  [Coffee, 'Café'],
  [Router, 'Provider'],
  [Guard, 'VPN'],
  [Store, 'Clinic'],
] as const
const spot = { cafe: 'Café', provider: 'Provider', vpn: 'VPN', site: 'Clinic' }
export function CafeSim({ set }: { set: Sims['cafe'] }) {
  const [c, change] = useState<Cover>({
      lock: false,
      ask: false,
      hello: false,
      vpn: false,
      ...set.cover,
    }),
    [who, stand] = useState<Eyes>('cafe')
  const s = see(who, c),
    cafe = see('cafe', c)
  const flip = (k: keyof Cover) => (on: boolean) => change({ ...c, [k]: on })
  const shown = stops.filter((_, i) => i !== 3 || c.vpn),
    x = (i: number) => 34 + (i * 332) / (shown.length - 1)
  const rows: [string, string | null][] = [
    ['Who’s asking', s.you || null],
    ['Which site', s.site === null ? null : 'clinic.example'],
    ['Which page', s.page ? '/results/blood-test' : null],
    ['What you typed', s.words ? 'born 1990-04-12' : null],
    ['When, and how much', '14:05, about 48 KB'],
  ]
  return (
    <>
      <Goal now={{ name: +(cafe.site !== null), vpn: +c.vpn, words: +cafe.words, lock: +c.lock }} />
      <Stage h={92} label="The way from you to the clinic">
        {shown.slice(1).map((_, i) => (
          <g key={i}>
            <path
              className={'nt-duct ' + (c.lock ? 'shut' : 'open')}
              d={`M${x(i) + 20} 34H${x(i + 1) - 20}`}
            />
            {c.vpn && i < 3 && (
              <path className="nt-duct tunnel" d={`M${x(i) + 18} 34H${x(i + 1) - 18}`} />
            )}
          </g>
        ))}
        {shown.map(([Face, name], i) => (
          <g key={name}>
            <circle className={'nt-stop' + (spot[who] === name ? ' on' : '')} cx={x(i)} cy="34" r="20" />
            <Face x={x(i) - 11} y={23} width={22} height={22} stroke="#15171b" />
            <text x={x(i)} y="74" textAnchor="middle">
              {name}
            </text>
          </g>
        ))}
      </Stage>
      <Pick
        label="Look through the eyes of"
        options={eyes.filter(([e]) => e !== 'vpn' || c.vpn)}
        value={who}
        set={stand}
      />
      <dl className="nt-seen">
        {rows.map(([k, v]) => (
          <div key={k} className={v ? 'plain' : 'coded'}>
            <dt>{k}</dt>
            <dd>{v ?? '8f 21 c4 09 7e b3 1a'}</dd>
          </div>
        ))}
      </dl>
      <Say>
        {who === 'site' ? (
          <>
            The clinic reads everything, of course. No lock protects you from the place you’re talking
            to.
          </>
        ) : s.site === null ? (
          <>
            From here, it’s a stream of gibberish. <b>Not even the name gets out.</b>
          </>
        ) : (
          <>
            The name of the site shows up <b>{s.site}</b>.
          </>
        )}
      </Say>
      <Row>
        <Toggle on={c.lock} set={flip('lock')}>
          Lock the page (HTTPS)
        </Toggle>
        <Toggle on={c.ask} set={flip('ask')}>
          Lock the questions for names
        </Toggle>
        <Toggle on={c.hello} set={flip('hello')}>
          Lock the first hello, too
        </Toggle>
        <Toggle
          on={c.vpn}
          set={(on) => {
            flip('vpn')(on)
            if (!on && who === 'vpn') stand('cafe')
          }}
        >
          Go through a VPN
        </Toggle>
      </Row>
    </>
  )
}

const blend = (...all: number[][]) => {
  const sum = [0, 1, 2].map((i) => Math.round(all.reduce((s, c) => s + c[i], 0) / all.length))
  return `rgb(${sum.join()})`
}
const tint = (h: number): number[] => {
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (0.55 - 0.42 * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }
  return [f(0), f(8), f(4)]
}
const short = (n: bigint) => {
  const s = String(n)
  return s.length < 9 ? s : s.slice(0, 4) + '…' + s.slice(-3)
}
const span = (years: number, seconds: number) =>
  seconds < 0.001
    ? 'at once'
    : seconds < 90
      ? `${seconds < 1 ? 'less than a second' : Math.round(seconds) + ' seconds'}`
      : seconds < 86400 * 365
        ? `${Math.round(seconds / 3600) || 1} hours`
        : years < 1e6
          ? `${Math.round(years).toLocaleString('en-US')} years`
          : `a number of years with ${Math.floor(Math.log10(years)) + 1} digits`
export function MixingSim({ set }: { set: Sims['mixing'] }) {
  const [size, grow] = useState(set.size ?? 0),
    [ana, pickA] = useState(6),
    [ben, pickB] = useState(15)
  const r = agree(size, ana, ben),
    found = size === 0 ? crack(r.p, r.A) : 0
  const base = [255, 207, 74],
    a = tint(ana * 16),
    b = tint(150 + ben * 13)
  const drop = (x: number, y: number, fill: string, label: string, name: string) => (
    <g>
      <path
        className="nt-drop"
        d={`M${x} ${y - 22}C${x + 9} ${y - 9} ${x + 17} ${y - 2} ${x + 17} ${y + 6}a17 17 0 0 1 -34 0C${x - 17} ${y - 2} ${x - 9} ${y - 9} ${x} ${y - 22}Z`}
        fill={fill}
      />
      <text className="small halo" x={x} y={y + 38} textAnchor="middle">
        {label}
      </text>
      <text className="small soft" x={x} y={y - 28} textAnchor="middle">
        {name}
      </text>
    </g>
  )
  return (
    <>
      <Goal now={{ years: Math.min(1e12, r.years), same: +(r.one === r.two), size }} />
      <Stage h={278} label={`Ana and Ben both arrive at ${short(r.one)}`}>
        <rect className="nt-public" x="122" y="20" width="156" height="250" rx="12" />
        <text x="54" y="14" textAnchor="middle">
          Ana
        </text>
        <text x="200" y="14" textAnchor="middle">
          Everybody hears
        </text>
        <text x="346" y="14" textAnchor="middle">
          Ben
        </text>
        <path className="nt-flow" d="M74 82L142 146M326 82L258 146M176 160L330 224M224 160L70 224" />
        {drop(54, 66, blend(a), size ? short(r.a) : String(ana), 'secret')}
        {drop(346, 66, blend(b), size ? short(r.b) : String(ben), 'secret')}
        {drop(200, 66, blend(base), `5 and ${short(r.p)}`, 'agreed on')}
        {drop(158, 158, blend(base, a), short(r.A), 'Ana’s mix')}
        {drop(242, 158, blend(base, b), short(r.B), 'Ben’s mix')}
        {drop(54, 232, blend(base, a, b), short(r.one), '')}
        {drop(346, 232, blend(base, a, b), short(r.two), '')}
        <text x="200" y="246" textAnchor="middle" className="small">
          the listener
        </text>
        <text x="200" y="262" textAnchor="middle" className="small">
          can’t get there
        </text>
      </Stage>
      <Say>
        Both end up with <b>{short(r.one)}</b>, and nobody ever said it aloud.{' '}
        {found
          ? `But the numbers are tiny. A listener tries 1, 2, 3 and finds Ana’s ${found} on try ${found}.`
          : `By plain trying, a trillion times a second, a listener needs ${span(r.years, r.seconds)}.`}
      </Say>
      <Slide label="Ana’s secret" value={ana} min={2} max={21} set={pickA} show={String(ana)} />
      <Slide label="Ben’s secret" value={ben} min={2} max={21} set={pickB} show={String(ben)} />
      <Slide
        label="Length of the numbers"
        value={size}
        max={primes.length - 1}
        set={grow}
        show={primes[size].digits + ' digits'}
      />
    </>
  )
}

const signers = { self: 'the shop itself', firm: 'the owner’s office', known: 'a known authority' }
export function CertSim({ set }: { set: Sims['cert'] }) {
  const [c, change] = useState<Paper>({
      names: ['www.shop.example'],
      signer: 'self',
      life: 90,
      age: 0,
      ...set.paper,
    }),
    [laptop, sit] = useState(false)
  const all = visits.map((v) => inspect(c, v, laptop)),
    good = all.filter((s) => !s).length
  const to = (more: Partial<Paper>) => change({ ...c, ...more })
  return (
    <>
      <Goal now={{ good, names: c.names.length, known: +(c.signer === 'known'), life: c.life }} />
      <div className="nt-letters">
        <div className="nt-paper">
          <ScrollText aria-hidden />
          <b>Certificate</b>
          <p>
            <span>Belongs to</span>
            <strong>{c.names.length ? c.names.join(', ') : 'nobody'}</strong>
          </p>
          <p>
            <span>Signed by</span>
            <strong>{signers[c.signer]}</strong>
          </p>
          <p>
            <span>Good for</span>
            <strong>{c.life - c.age >= 0 ? `${c.life - c.age} more days` : 'nothing anymore'}</strong>
          </p>
        </div>
        <ul className="nt-visits">
          {visits.map((v, i) => (
            <li key={v} className={all[i] ? 'bad' : 'good'}>
              {all[i] ? <X aria-label="Warning" /> : <Check aria-label="Fine" />}
              <div>
                <b>{v}</b>
                {all[i] && <span>{all[i]}</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="sim-pick" role="group" aria-label="Names on it">
        <span>Names on it</span>
        <Row>
          {offers.map((n) => (
            <Toggle
              key={n}
              on={c.names.includes(n)}
              set={(on) => to({ names: on ? [...c.names, n] : c.names.filter((x) => x !== n) })}
            >
              {n}
            </Toggle>
          ))}
        </Row>
      </div>
      <Pick
        label="Signed by"
        options={(Object.keys(signers) as Signer[]).map((k) => [k, signers[k]] as const)}
        value={c.signer}
        set={(signer) => to({ signer })}
      />
      <Slide
        label="Good for"
        value={c.life}
        min={30}
        max={398}
        step={1}
        set={(life) => to({ life })}
        show={c.life + ' days'}
      />
      <Slide
        label="Days have passed"
        value={c.age}
        max={398}
        set={(age) => to({ age })}
        show={String(c.age)}
      />
      <Options
        set={set}
        items={[
          [
            'laptop',
            <Row key="l">
              <Toggle on={laptop} set={sit}>
                Visit from a laptop of the office
              </Toggle>
            </Row>,
          ],
        ]}
      />
      <Say>
        {good === visits.length
          ? 'All four addresses open without a warning.'
          : `${visits.length - good} of 4 addresses show a warning.`}
        {c.life > longest ? ` Since March 2026, ${longest} days is the limit.` : ''}
      </Say>
    </>
  )
}

const real = 'mybank.example',
  copy = 'mybank.login-help.example'
export function PasskeySim({ set }: { set: Sims['passkey'] }) {
  const [t, change] = useState<Trap>({ fake: true, hurry: false, login: 'word', ...set.trap })
  const r = trap(t),
    to = (more: Partial<Trap>) => change({ ...t, ...more })
  const field =
    t.login === 'passkey'
      ? t.fake
        ? 'No passkey for this site'
        : 'Unlocked with your finger'
      : t.login === 'manager' && t.fake && !t.hurry
        ? '(stays empty)'
        : '••••••••••'
  return (
    <>
      <Goal now={{ fake: +t.fake, hurry: +t.hurry, thief: +r.thief, inside: +r.inside }} />
      <Browser address={t.fake ? copy : real} lock="shut">
        <div className="nt-login">
          <h4 className="nt-page">My Bank</h4>
          <span>mia@mail.example</span>
          <span className={field[0] === '•' || r.inside ? 'full' : ''}>{field}</span>
          {t.login === 'code' && <span className="full">Code: 418 302</span>}
          <b>Log in</b>
        </div>
      </Browser>
      <div className="nt-both">
        <div className={r.inside || !r.thief ? 'good' : 'bad'}>
          <Laptop aria-hidden />
          <span>{r.inside ? 'You’re in your bank.' : t.fake ? 'You’re on the thief’s page.' : ''}</span>
        </div>
        <div className={r.thief ? 'bad' : 'good'}>
          <VenetianMask aria-hidden />
          <span>
            {r.thief
              ? 'The thief is in your bank with ' + r.got.join(' and ') + '.'
              : 'The thief has nothing.'}
          </span>
        </div>
      </div>
      <Say>{r.says}</Say>
      <Pick
        label="You log in with"
        options={[
          ['word', 'a password'],
          ['code', 'password and code'],
          ['manager', 'a password manager'],
          ['passkey', 'a passkey'],
        ]}
        value={t.login}
        set={(login: Login) => to({ login })}
      />
      <Row>
        <Toggle on={t.fake} set={(fake) => to({ fake })}>
          The link led to a copy
        </Toggle>
        <Toggle on={t.hurry} set={(hurry) => to({ hurry })}>
          You’re in a hurry and force it
        </Toggle>
      </Row>
    </>
  )
}

const trips: Record<Outing, [string, string]> = {
  next: ['The next page of the shop', 'https://shop.example/lamps'],
  restart: ['After you’ve closed the browser', 'https://shop.example'],
  link: ['You follow a link from a letter', 'from mail.example'],
  embed: ['A strange page embeds the shop', 'inside news.example'],
  open: ['An old link without a lock', 'http://shop.example'],
  pay: ['Another machine of the shop', 'https://pay.shop.example'],
  script: ['A script on the page reads it', 'document.cookie'],
}
export function CookiesSim({ set }: { set: Sims['cookies'] }) {
  const [c, change] = useState<Cookie>({
    life: 'visit',
    secure: false,
    hidden: false,
    site: 'None',
    wide: true,
    ...set.cookie,
  })
  const out = sends(c),
    to = (more: Partial<Cookie>) => change({ ...c, ...more })
  return (
    <>
      <Goal now={Object.fromEntries(outings.map((o) => [o, +out[o]])) as Record<Outing, number>} />
      <pre className="nt-cookie">{write(c)}</pre>
      <ul className="nt-visits two">
        {outings.map((o) => (
          <li key={o} className={out[o] ? 'sent' : ''}>
            {out[o] ? (
              <Biscuit aria-label="The cookie goes along" />
            ) : (
              <X aria-label="It stays behind" />
            )}
            <div>
              <b>{trips[o][0]}</b>
              <span>{trips[o][1]}</span>
            </div>
          </li>
        ))}
      </ul>
      <Say>
        {!out.restart
          ? 'Close the browser, and the shop has forgotten you. '
          : 'The shop still knows you next week. '}
        {out.open || out.script || (out.embed && c.site === 'None')
          ? 'But this cookie gets into the wrong hands: ' +
            [
              out.open && 'an open line',
              out.script && 'any script on the page',
              out.embed && 'strange pages',
            ]
              .filter(Boolean)
              .join(', ') +
            '.'
          : 'Nobody else gets to see it.'}
      </Say>
      <Pick
        label="It lives"
        options={[
          ['visit', 'until you close the browser'],
          ['month', 'for 30 days'],
        ]}
        value={c.life}
        set={(life) => to({ life })}
      />
      <Pick
        label="When you come from another site"
        options={[
          ['Strict', 'never send it'],
          ['Lax', 'only with a click on a link'],
          ['None', 'always send it'],
        ]}
        value={c.site}
        set={(site) => to({ site })}
      />
      <Row>
        <Toggle on={c.secure} set={(secure) => to({ secure })}>
          Only through a lock
        </Toggle>
        <Toggle on={c.hidden} set={(hidden) => to({ hidden })}>
          Hidden from scripts
        </Toggle>
        <Toggle on={c.wide} set={(wide) => to({ wide })}>
          For all machines of the shop
        </Toggle>
      </Row>
    </>
  )
}

const pagesOf: Record<Asker, string> = {
  'https://api.shop.example': 'the API itself',
  'https://shop.example': 'the shop',
  'https://game.example': 'a game in another tab',
}
const cut = (o: string) => {
  const u = new URL(o)
  return [u.protocol, u.hostname, u.port || '443']
}
export function OriginSim({ set }: { set: Sims['origin'] }) {
  const [from, sit] = useState<Asker>(set.from ?? askers[2]),
    [deed, choose] = useState<Deed>('read'),
    [gate, allow] = useState<Gate>(set.gate ?? 'none'),
    [login, carry] = useState(set.login ?? true)
  const r = fence(from, deed, gate, login),
    can = (a: Asker) => +fence(a, 'read', gate, login).reads
  const mine = cut(from),
    theirs = cut(askers[0])
  return (
    <>
      <Goal now={{ shop: can(askers[1]), game: can(askers[2]), login: +login }} />
      <div className="nt-origins">
        {[mine, theirs].map((parts, k) => (
          <div key={k}>
            <span>{k ? 'asks' : 'The page'}</span>
            {parts.map((p, i) => (
              <b key={i} className={mine[i] === theirs[i] ? 'same' : 'other'}>
                {p}
              </b>
            ))}
          </div>
        ))}
      </div>
      <Stage
        h={104}
        label={r.reads ? 'The page may read the answer' : 'The browser keeps the answer from the page'}
      >
        <rect className="nt-tab" x="8" y="26" width="112" height="54" rx="10" />
        <text x="64" y="58" textAnchor="middle" className="ink">
          Your page
        </text>
        <rect className="nt-tab blue" x="280" y="26" width="112" height="54" rx="10" />
        <text x="336" y="58" textAnchor="middle" className="ink">
          The API
        </text>
        <path className="nt-send" d="M124 42H272" />
        <path className="nt-send tip" d="M278 42l-10 -6v12Z" />
        <path
          className={'nt-send ' + (r.reads ? 'good' : 'bad')}
          d={r.reads ? 'M276 66H132' : 'M276 66H204'}
        />
        <path
          className={'nt-send tip ' + (r.reads ? 'good' : 'bad')}
          d={r.reads ? 'M124 66l10 -6v12Z' : 'M196 66l10 -6v12Z'}
        />
        {!r.reads && <path className="nt-fence" d="M178 52v32M188 52v32M172 60h22M172 74h22" />}
        <text className="small" x="200" y="34" textAnchor="middle">
          {deed === 'form' ? 'a form' : login ? 'with your login' : 'without login'}
        </text>
      </Stage>
      <Say>{r.why}</Say>
      <Pick
        label="Which page is asking?"
        options={askers.map((a) => [a, pagesOf[a]] as const)}
        value={from}
        set={sit}
      />
      <Pick
        label="What does it want?"
        options={[
          ['read', 'read with a script'],
          ['picture', 'show a picture'],
          ['form', 'send a form'],
        ]}
        value={deed}
        set={choose}
      />
      <Pick
        label="The API’s answer allows"
        options={[
          ['none', 'nobody'],
          ['star', 'everybody'],
          ['shop', 'only the shop'],
          ['mirror', 'whoever asks'],
        ]}
        value={gate}
        set={allow}
      />
      <Row>
        <Toggle on={login} set={carry}>
          Your login goes along
        </Toggle>
      </Row>
      <Stats
        items={askers.map((a) => [
          a === askers[0]
            ? 'The API may read'
            : a === askers[1]
              ? 'The shop may read'
              : 'The game may read',
          can(a) ? 'yes' : 'no',
        ])}
      />
    </>
  )
}

const comments = [
  ['A kind word', 'Lovely lamps!'],
  ['Bold letters', 'My <b>favorite</b> shop'],
  ['A heart', 'I <3 lamps, and 2<x'],
  ['A script', 'Nice!<script>steal()</script>'],
  ['A split script', 'Hi<scr<script>ipt>steal()</scr</script>ipt>'],
  ['A broken picture', 'Look <img src=x onerror="steal()">'],
] as const
export function GuestbookSim({ set }: { set: Sims['guestbook'] }) {
  const [care, choose] = useState<Care>(set.care ?? 'raw'),
    [policy, forbid] = useState(false),
    [typed, write] = useState(''),
    [list, post] = useState<string[]>(set.list ?? ['Lovely lamps!'])
  const all = list.map((t) => render(t, care)),
    runs = all.reduce((s, r) => s + r.runs, 0),
    stolen = policy ? 0 : runs
  const code = list.filter((t) => render(t, 'raw').runs || /<scr/i.test(t)).length
  const send = (t: string) => t.trim() && post([...list, t].slice(-5))
  return (
    <>
      <Goal now={{ stolen, code, exact: +all.every((r) => r.exact), runs, posts: list.length }} />
      <Browser address="shop.example/guestbook" lock="shut">
        <h4 className="nt-page">Guestbook</h4>
        <ul className="nt-guests">
          {all.map((r, i) => (
            <li key={i}>
              {r.bits.map((b, k) =>
                b.kind === 'run' ? (
                  <em key={k}>{policy ? 'blocked' : 'runs ' + b.text}</em>
                ) : b.kind === 'broken' ? (
                  <i key={k} aria-label="A broken picture">
                    ?
                  </i>
                ) : b.kind === 'bold' ? (
                  <b key={k}>{b.text}</b>
                ) : (
                  <span key={k}>{b.text}</span>
                ),
              )}
            </li>
          ))}
        </ul>
        {stolen > 0 && (
          <p className="nt-stolen">
            <VenetianMask aria-hidden /> Every visitor’s cookie was just sent to a stranger.
          </p>
        )}
      </Browser>
      <form
        className="nt-ask two"
        onSubmit={(e) => {
          e.preventDefault()
          send(typed)
          write('')
        }}
      >
        <input
          aria-label="Your comment"
          placeholder="Write a comment"
          value={typed}
          maxLength={80}
          spellCheck={false}
          onChange={(e) => write(e.target.value)}
        />
        <button>Post</button>
      </form>
      <div className="nt-put" role="group" aria-label="Comments to post">
        {comments.map(([name, text]) => (
          <button key={name} title={text} onClick={() => send(text)}>
            {name}
          </button>
        ))}
      </div>
      <Pick
        label="Before a comment goes into the page"
        options={[
          ['raw', 'do nothing'],
          ['filter', 'delete the word script'],
          ['escape', 'disguise the signs'],
        ]}
        value={care}
        set={choose}
      />
      <Row>
        <Toggle on={policy} set={forbid}>
          The page forbids code in comments
        </Toggle>
        <Reset run={() => post(['Lovely lamps!'])} />
      </Row>
      <pre className="nt-cookie">{all.at(-1)?.html}</pre>
      <Say>
        {stolen
          ? 'The browser can’t tell your page from a comment. To it, it’s all one text.'
          : runs
            ? 'The code is still in the page. Only the page’s own rule keeps it from running.'
            : all.every((r) => r.exact)
              ? 'Everything appears exactly as people typed it.'
              : 'Nothing runs, but some comments don’t look the way they were typed.'}
      </Say>
    </>
  )
}

const danger = {
  tab: PanelTop,
  saved: KeyRound,
  keys: Keyboard,
  fake: Fish,
  guess: Bot,
  cookie: Biscuit,
}
export function FortSim({ set }: { set: Sims['fort'] }) {
  const [on, put] = useState<Shield[]>(set.on ?? [])
  const f = fort(on)
  return (
    <>
      <Goal now={{ stopped: f.stopped.size, bother: f.bother }} />
      <ul className="nt-threats">
        {threats.map(([key, name, say]) => {
          const Face = danger[key],
            ok = f.stopped.has(key)
          return (
            <li key={key} className={ok ? 'good' : 'bad'}>
              <Face aria-hidden />
              <div>
                <b>{name}</b>
                <span>{say}</span>
              </div>
              {ok ? <Check aria-label="Stopped" /> : <X aria-label="Gets through" />}
            </li>
          )
        })}
      </ul>
      <div className="nt-shields" role="group" aria-label="Protections">
        {(Object.keys(shields) as Shield[]).map((k) => (
          <Toggle
            key={k}
            on={on.includes(k)}
            set={(yes) => put(yes ? [...on, k] : on.filter((x) => x !== k))}
          >
            {shields[k].name}
          </Toggle>
        ))}
      </div>
      <div className="nt-gauge" role="img" aria-label={`Bother for honest people: ${f.bother}`}>
        <i
          style={{
            width: Math.min(100, f.bother * 10) + '%',
            background: f.bother > 4 ? '#ffa593' : f.bother > 2 ? '#ffcf4a' : undefined,
          }}
        />
        <b>Bother for everybody else: {f.bother}</b>
      </div>
      <Say>
        {f.stopped.size} of 6 attacks end here.
        {on.includes('often')
          ? ' New passwords every month stop none of them. People just add a 1.'
          : ''}
        {on.includes('minute') ? ' One minute isn’t even enough to read a page.' : ''}
      </Say>
      <Row>
        <Do run={() => put([])} off={!on.length}>
          Take everything down
        </Do>
      </Row>
    </>
  )
}
