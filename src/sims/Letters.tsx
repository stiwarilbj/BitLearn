import { useState } from 'react'
import {
  Cake,
  Cat,
  Check,
  Dog,
  Flower2,
  Heart,
  LampDesk,
  Mountain,
  Search,
  Ship,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react'
import { Count, Do, Goal, Hit, paint, Pick, range, Reset, Row, Say, Stage, Stats, Toggle } from './kit'
import { Browser, Ladder, Trouble } from './Nets'
import {
  agree,
  album,
  answer,
  decide,
  follow,
  guide,
  harm,
  hop,
  intact,
  meaning,
  order,
  phrases,
  serve,
  signs,
  teas,
  use as act,
  wrap,
  type Ask,
  type Snag,
  type Form,
  type Key,
  type Scene,
  type Signs,
  type Tea,
  type Verb,
  type Wish,
  type Wrap,
} from './letters'
import type { Sims } from './model'

const opening = 'GET / HTTP/1.1\nHost: shop.example\n\n'
export function LetterSim({ set }: { set: Sims['letter'] }) {
  const [text, write] = useState(set.text ?? opening),
    [sent, send] = useState<string | null>(null)
  const got = sent === null ? null : answer(sent)
  const reply = got && 'status' in got ? got : null
  const language = reply?.heads.some((h) => h === 'Content-Language: es')
  // A line with the same name takes the place of the old one.
  const put = (l: string) => {
    const [head, ...more] = text.split('\n\n'),
      name = l.split(':')[0].toLowerCase()
    const lines = head.split('\n'),
      at = lines.findIndex((x) => x.toLowerCase().startsWith(name + ':'))
    if (at > 0) lines[at] = l
    else lines.push(l)
    write([lines.filter(Boolean).join('\n'), ...more].join('\n\n'))
  }
  const start = (l: string) => {
    const [, ...rest] = text.split('\n')
    write([l, ...rest].join('\n'))
  }
  return (
    <>
      <Goal
        now={{
          status: reply?.status ?? 0,
          tea: +(!!reply && !!sent && /^host: tea\.example$/im.test(sent)),
          spanish: +!!language,
        }}
      />
      <div className="nt-letters">
        <label>
          <b>You write</b>
          <textarea
            aria-label="The request"
            value={text}
            rows={7}
            spellCheck={false}
            autoCapitalize="off"
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <div>
          <b>The server answers</b>
          <pre aria-live="polite">
            {!got ? (
              <i>Nothing yet. Send your letter.</i>
            ) : 'wait' in got ? (
              <i>{got.wait}</i>
            ) : (
              <>
                <strong className={'s' + String(got.status)[0]}>
                  HTTP/1.1 {got.status} {phrases[got.status]}
                </strong>
                {'\n' + got.heads.join('\n') + '\n\n' + got.body}
              </>
            )}
          </pre>
        </div>
      </div>
      <div className="nt-put" role="group" aria-label="Lines to put in">
        {['GET /lamps HTTP/1.1', 'HEAD / HTTP/1.1', 'GET /moon HTTP/1.1'].map((l) => (
          <button key={l} onClick={() => start(l)}>
            <code>{l}</code>
          </button>
        ))}
        {['Host: shop.example', 'Host: tea.example', 'Accept-Language: es'].map((l) => (
          <button key={l} onClick={() => put(l)}>
            <code>{l}</code>
          </button>
        ))}
        <button onClick={() => !text.includes('\n\n') && write(text.trimEnd() + '\n\n')}>
          an empty line
        </button>
      </div>
      <Row>
        <Do main run={() => send(text)}>
          Send
        </Do>
        <Reset
          run={() => {
            write(set.text ?? opening)
            send(null)
          }}
        />
      </Row>
      {reply?.title && (
        <Browser address={/^host: (\S+)/im.exec(sent!)?.[1] ?? 'somewhere'}>
          <h4 className="nt-page">{reply.title}</h4>
          <p>{reply.text}</p>
        </Browser>
      )}
    </>
  )
}

const pictures = [Flower2, Cat, Mountain, Cake, Ship, Dog]
export function VerbsSim({ set }: { set: Sims['verbs'] }) {
  const [like, likeAs] = useState<Verb>(set.like ?? 'POST'),
    [drop, dropAs] = useState<Verb>(set.drop ?? 'GET'),
    [a, go] = useState(album)
  const h = harm(a),
    run = (what: Parameters<typeof act>[1]) => go(act(a, what, like, drop))
  const change = (f: () => void) => {
    f()
    go(album())
  }
  return (
    <>
      <Goal
        now={{ lost: h.lost, extra: h.extra, crawls: a.crawls, repeats: a.repeats, liked: +a.mine }}
      />
      <div className="nt-album">
        {pictures.map((P, i) => (
          <span
            key={i}
            className={a.photos[i] ? '' : a.wanted[i] ? 'lost' : 'gone'}
            style={{ background: a.photos[i] ? paint(i) : undefined }}
          >
            {a.photos[i] ? (
              <P aria-label={`Photo ${i + 1}`} />
            ) : a.wanted[i] ? (
              <X aria-label="Lost" />
            ) : (
              <Trash2 aria-label="Deleted" />
            )}
          </span>
        ))}
        <p>
          <Heart aria-hidden /> <b>{a.likes}</b> likes
        </p>
      </div>
      <Pick
        label="Liking the album sends"
        options={[
          ['GET', 'GET'],
          ['POST', 'POST'],
          ['PUT', 'PUT'],
        ]}
        value={like}
        set={(v) => change(() => likeAs(v))}
      />
      <Pick
        label="Deleting a photo sends"
        options={[
          ['GET', 'GET'],
          ['POST', 'POST'],
          ['DELETE', 'DELETE'],
        ]}
        value={drop}
        set={(v) => change(() => dropAs(v))}
      />
      <Row>
        <Do run={() => run('like')} off={a.mine}>
          Like the album
        </Do>
        <Do run={() => run('drop')} off={!a.photos.includes(true)}>
          Delete a photo
        </Do>
        <Do run={() => run('again')} off={!a.last}>
          No answer came, so ask again
        </Do>
        <Do main run={() => run('crawl')}>
          A search engine visits
        </Do>
      </Row>
      <Say>
        {h.lost ? (
          <>
            <b>{h.lost === 1 ? 'One photo is' : h.lost + ' photos are'} gone</b>, and nobody wanted that.
            The search engine just read the page and tried its links.
          </>
        ) : h.extra ? (
          <>
            <b>{h.extra === 1 ? 'One like' : h.extra + ' likes'} too many.</b> The same request came
            twice, or from a machine.
          </>
        ) : a.crawls && a.repeats ? (
          <>A visit from a machine, a repeated request, and everything is as it should be.</>
        ) : (
          <>So far, so good. Use the album, and let the machines come by.</>
        )}
      </Say>
      <ol className="nt-log" aria-label="What the server was asked">
        {a.log.slice(-7).map((r, i) => (
          <li key={a.log.length - i} className={r.bad ? 'bad' : ''}>
            {r.who === 'crawler' ? (
              <Search aria-label="Search engine" />
            ) : (
              <Smartphone aria-label="You" />
            )}
            <code>{r.line}</code>
            <span>{r.note}</span>
          </li>
        ))}
        {!a.log.length && <li>Nobody has asked for anything yet.</li>}
      </ol>
    </>
  )
}

const plainScene: Scene = {
  path: '/lamps',
  send: 'read',
  known: false,
  copy: false,
  often: false,
  shop: 'fine',
}
const codes = Object.keys(meaning).map(Number)
export function StatusSim({ set }: { set: Sims['status'] }) {
  const [s, change] = useState<Scene>({ ...plainScene, ...set.scene }),
    [seen, see] = useState<number[]>(() => [decide({ ...plainScene, ...set.scene })])
  const code = decide(s),
    [says, browser, program, search] = meaning[code]
  const to = (more: Partial<Scene>) => {
    const next = { ...s, ...more },
      c = decide(next)
    change(next)
    if (!seen.includes(c)) see([...seen, c])
  }
  const turn = String(code)[0]
  return (
    <>
      <Goal now={{ found: seen.length, status: code }} />
      <div className={'nt-big c' + turn} aria-live="polite">
        <strong>
          <u>{turn}</u>
          {String(code).slice(1)}
        </strong>
        <div>
          <code>
            {s.send === 'read' ? 'GET' : 'POST'} {s.path}
          </code>
          <b>{phrases[code]}</b>
          <span>“{says}”</span>
          <em>
            {turn === '2'
              ? 'All done.'
              : turn === '3'
                ? 'One more step, and it’s yours.'
                : turn === '4'
                  ? 'Your move. Asking the same again won’t help.'
                  : 'The server’s move. You did nothing wrong.'}
          </em>
        </div>
      </div>
      <dl className="nt-reacts">
        <div>
          <dt>A browser</dt>
          <dd>{browser}</dd>
        </div>
        <div>
          <dt>A program</dt>
          <dd>{program}</dd>
        </div>
        <div>
          <dt>A search engine</dt>
          <dd>{search}</dd>
        </div>
      </dl>
      <Pick
        label="You ask for"
        options={[
          ['/lamps', 'the lamps'],
          ['/old-lamps', 'an old link'],
          ['/lamb', 'a mistyped link'],
          ['/orders', 'your orders'],
          ['/staff', 'the staff room'],
        ]}
        value={s.path}
        set={(path) => to({ path })}
      />
      <Pick
        label="You want to"
        options={[
          ['read', 'read it'],
          ['form', 'send a form'],
          ['broken', 'send half a form'],
        ]}
        value={s.send}
        set={(send) => to({ send })}
      />
      <Pick
        label="The shop is"
        options={[
          ['fine', 'fine'],
          ['bug', 'broken inside'],
          ['full', 'overrun'],
        ]}
        value={s.shop}
        set={(shop) => to({ shop })}
      />
      <Row>
        <Toggle on={s.known} set={(known) => to({ known })}>
          You’re logged in
        </Toggle>
        <Toggle on={s.copy} set={(copy) => to({ copy })}>
          You have a copy
        </Toggle>
        <Toggle on={s.often} set={(often) => to({ often })}>
          You ask 100 times a second
        </Toggle>
      </Row>
      <div className="nt-found" aria-label={`${seen.length} of ${codes.length} codes found`} role="img">
        {codes.map((c) => (
          <span key={c} className={seen.includes(c) ? 'c' + String(c)[0] : ''}>
            {seen.includes(c) ? c : String(c)[0] + '··'}
          </span>
        ))}
      </div>
    </>
  )
}

const pageWords = {
  en: ['All lamps', 'Warm light for long evenings.'],
  es: ['Todas las lámparas', 'Luz cálida para noches largas.'],
}
export function HeadersSim({ set }: { set: Sims['headers'] }) {
  const [w, change] = useState<Wish>({
    lang: 'en',
    zip: 'none',
    pic: 'jpeg',
    type: 'text/plain',
    save: false,
    ...set.wish,
  })
  const r = agree(w),
    to = (more: Partial<Wish>) => change({ ...w, ...more }),
    [title, words] = pageWords[r.lang]
  return (
    <>
      <Goal now={{ kb: r.kb, spanish: +(r.lang === 'es'), shown: +(r.shown === 'page') }} />
      <div className="nt-letters">
        <div>
          <b>Your browser asks</b>
          <pre>{['GET /lamps HTTP/1.1', 'Host: shop.example', ...r.ask].join('\n')}</pre>
        </div>
        <div>
          <b>The shop answers</b>
          <pre>
            <strong className="s2">HTTP/1.1 200 OK</strong>
            {'\n' + r.back.join('\n')}
          </pre>
        </div>
      </div>
      <Browser address="shop.example/lamps">
        {r.shown === 'page' ? (
          <div className="nt-shown">
            <LampDesk aria-hidden />
            <div>
              <h4 className="nt-page">{title}</h4>
              <p>{words}</p>
            </div>
          </div>
        ) : r.shown === 'code' ? (
          <pre className="nt-source">{`<h1>${title}</h1>\n<img src="lamp.${w.pic}">\n<p>${words}</p>`}</pre>
        ) : (
          <Trouble more="The browser put it into your downloads.">lamps was saved</Trouble>
        )}
      </Browser>
      <Say>
        <b>{r.kb} KB</b> for the text and one picture.
        {w.lang === 'fr' ? ' There’s no French page, so the shop sends English and says so.' : ''}
        {r.shown === 'code' ? ' The label says “plain text”, so the browser shows it as text.' : ''}
        {r.shown === 'saved' ? ' The label decides what happens to it, not its contents.' : ''}
      </Say>
      <Pick
        label="You like to read"
        options={[
          ['en', 'English'],
          ['es', 'Spanish'],
          ['fr', 'French'],
        ]}
        value={w.lang}
        set={(lang) => to({ lang })}
      />
      <Pick
        label="Your browser can unpack"
        options={[
          ['none', 'nothing'],
          ['gzip', 'gzip'],
          ['br', 'Brotli'],
        ]}
        value={w.zip}
        set={(zip) => to({ zip })}
      />
      <Pick
        label="Its best picture format"
        options={[
          ['jpeg', 'JPEG'],
          ['webp', 'WebP'],
          ['avif', 'AVIF'],
        ]}
        value={w.pic}
        set={(pic) => to({ pic })}
      />
      <Pick
        label="The shop’s label says"
        options={[
          ['text/html', 'web page'],
          ['text/plain', 'plain text'],
          ['application/zip', 'zip file'],
        ]}
        value={w.type}
        set={(type) => to({ type })}
      />
      <Row>
        <Toggle on={w.save} set={(save) => to({ save })}>
          “Keep this as a file”
        </Toggle>
      </Row>
    </>
  )
}

export function RedirectSim({ set }: { set: Sims['redirect'] }) {
  const [rules, change] = useState<Signs>(set.rules ?? [1, 2, 4, 0, -1]),
    [from, start] = useState(0)
  const g = guide(rules),
    f = follow(rules, from)
  const y = (i: number) => 24 + i * 46
  const on = (i: number) => f.way.includes(i) && f.way.indexOf(i) < f.way.length - 1
  return (
    <>
      <Goal now={{ worst: g.worst, lost: g.lost }} />
      <Stage h={234} live label="Five addresses and where each of them sends people">
        {rules.map((to, i) => {
          if (to < 0) return null
          const far = 34 + Math.abs(to - i) * 26,
            [a, b] = [y(i) + (to > i ? 5 : -5), y(to) + (to > i ? -5 : 5)]
          return (
            <g key={i} className={'nt-hop' + (on(i) ? ' on' : '')}>
              <path d={`M252 ${a}C${252 + far} ${a} ${252 + far} ${b} 258 ${b}`} />
              <path className="tip" d={`M252 ${b}l9 -5v10Z`} />
            </g>
          )
        })}
        {signs.map((s, i) => (
          <Hit key={s} label={`Start at ${s}`} on={from === i} run={() => start(i)}>
            <rect
              className="nt-sign"
              x="8"
              y={y(i) - 16}
              width="244"
              height="32"
              rx="8"
              fill={from === i ? '#ffcf4a' : f.way.includes(i) ? '#9fc3ff' : '#fff'}
            />
            <text x="18" y={y(i) + 5} className="ink">
              {s}
            </text>
          </Hit>
        ))}
      </Stage>
      <Say>
        {f.loop ? (
          <>
            <b>Round and round.</b> After 20 hops, the browser gives up: too many redirects.
          </>
        ) : f.hops === 0 ? (
          <>This address shows a page right away.</>
        ) : (
          <>
            {f.hops === 1 ? 'One hop' : f.hops + ' hops'}, and <b>{f.hops * hop} ms</b> before the page
            is even asked for.
          </>
        )}
        {!f.loop && f.end !== 4 ? ' But it isn’t the address you want everybody to end up at.' : ''}
      </Say>
      <div className="nt-rules">
        {signs.map((s, i) => (
          <label key={i}>
            <code>{s}</code>
            <select
              aria-label={`What ${s} does`}
              value={rules[i]}
              onChange={(e) => change(rules.map((r, k) => (k === i ? +e.target.value : r)))}
            >
              <option value={-1}>shows a page</option>
              {signs.map((t, k) =>
                k === i ? null : (
                  <option key={t} value={k}>
                    → {t}
                  </option>
                ),
              )}
            </select>
          </label>
        ))}
      </div>
      <Row>
        <Reset run={() => change(set.rules ?? [1, 2, 4, 0, -1])} />
      </Row>
    </>
  )
}

const size = (n: number) => (n < 1000 ? n + ' bytes' : (n / 1000).toFixed(1) + ' KB')
export function ParcelSim({ set }: { set: Sims['parcel'] }) {
  const [form, fill] = useState<Form>({
      name: 'Mia',
      text: 'Is the lamp blue & bright?',
      photo: false,
      ...set.form,
    }),
    [how, choose] = useState<Wrap>(set.how ?? 'url')
  const all = (['url', 'parts', 'json'] as const).map((h) => wrap(form, h)),
    r = wrap(form, how)
  const biggest = Math.max(...all.map((a) => a.size))
  return (
    <>
      <Goal
        now={{
          url: +(how === 'url'),
          ratio: r.ratio,
          photo: +form.photo,
          whole: +(r.photo === 'whole'),
        }}
      />
      <div className="nt-letters">
        <div className="nt-form">
          <b>The form</b>
          <label>
            Name
            <input
              value={form.name}
              maxLength={30}
              onChange={(e) => fill({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            Message
            <input
              value={form.text}
              maxLength={60}
              onChange={(e) => fill({ ...form, text: e.target.value })}
            />
          </label>
          <Toggle on={form.photo} set={(photo) => fill({ ...form, photo })}>
            Add a photo, 48 KB
          </Toggle>
        </div>
        <div>
          <b>What travels</b>
          <pre>
            <strong>Content-Type: {r.type}</strong>
            {'\n\n' + r.body}
          </pre>
        </div>
      </div>
      <Pick
        label="Packaging"
        options={[
          ['url', 'one long line'],
          ['parts', 'separate parts'],
          ['json', 'JSON'],
        ]}
        value={how}
        set={choose}
      />
      <div className="nt-sizes">
        {all.map((a, i) => (
          <p key={i}>
            <span>{['One long line', 'Separate parts', 'JSON'][i]}</span>
            <i>
              <b style={{ width: (100 * a.size) / biggest + '%', background: paint(i) }} />
            </i>
            <em>{size(a.size)}</em>
          </p>
        ))}
      </div>
      <Say>
        {r.photo === 'name only' ? (
          <>
            <b>The photo didn’t come along.</b> This packaging only carries text, so just its name was
            sent.
          </>
        ) : r.photo === 'swollen' ? (
          <>JSON knows only text. The photo was rewritten in letters and grew by a third.</>
        ) : r.photo === 'whole' ? (
          <>The photo travels byte by byte, with a label in front.</>
        ) : (
          <>
            You typed {r.typed} bytes, and {r.size} travel. That’s <b>{r.ratio.toFixed(1)} times</b> as
            much.
          </>
        )}
      </Say>
    </>
  )
}

const samples: [string, Partial<Ask>][] = [
  ['Teas from Japan', { method: 'GET', path: '/teas?country=japan' }],
  ['Two at a time', { method: 'GET', path: '/teas?limit=2' }],
  ['A new tea', { method: 'POST', path: '/teas', body: '{"name": "Mint", "price": 4}' }],
  ['Replace tea 3', { method: 'PUT', path: '/teas/3', body: '{"price": 6}' }],
]
const firstAsk: Ask = { method: 'GET', path: '/teas/3', body: '{"price": 6}', key: false }
export function ApiSim({ set }: { set: Sims['api'] }) {
  const [ask, change] = useState<Ask>({ ...firstAsk, ...set.ask }),
    [list, keep] = useState<Tea[]>(teas),
    [left, spend] = useState(10),
    [got, take] = useState<{ status: number; json?: unknown } | null>(null)
  const to = (more: Partial<Ask>) => change({ ...ask, ...more })
  const send = () => {
    const r = serve(list, ask, left)
    keep(r.list)
    take(r)
    spend(Math.max(0, left - 1))
  }
  const now = list.find((t) => t.id === 3),
    whole = intact(list) === teas.length && list.length === teas.length
  return (
    <>
      <Goal now={{ price: now?.price ?? -1, whole: +whole, status: got?.status ?? 0 }} />
      <form
        className="nt-ask"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <select aria-label="Method" value={ask.method} onChange={(e) => to({ method: e.target.value })}>
          {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <input
          aria-label="Path"
          value={ask.path}
          spellCheck={false}
          autoCapitalize="off"
          onChange={(e) => to({ path: e.target.value })}
        />
        <button>Send</button>
        {['POST', 'PUT', 'PATCH'].includes(ask.method) && (
          <input
            className="wide"
            aria-label="Body"
            value={ask.body}
            spellCheck={false}
            autoCapitalize="off"
            onChange={(e) => to({ body: e.target.value })}
          />
        )}
      </form>
      <Row>
        <Toggle on={ask.key} set={(key) => to({ key })}>
          Show my key
        </Toggle>
        {samples.map(([name, a]) => (
          <Do key={name} run={() => to(a)}>
            {name}
          </Do>
        ))}
      </Row>
      <div className="nt-letters">
        <div>
          <b>The answer</b>
          <pre aria-live="polite">
            {got ? (
              <>
                <strong className={'s' + String(got.status)[0]}>
                  {got.status} {phrases[got.status]}
                </strong>
                {`\nRateLimit-Remaining: ${left}\n\n`}
                {got.json === undefined
                  ? ''
                  : JSON.stringify(got.json, null, 1).replace(/\n\s+(?="(name|country|price))/g, ' ')}
              </>
            ) : (
              <i>Send something. You may call 10 times a minute.</i>
            )}
          </pre>
        </div>
        <div>
          <b>What the shop has</b>
          <table className="nt-teas">
            <tbody>
              {list.map((t) => {
                const was = teas.find((x) => x.id === t.id)
                const diff = (k: 'name' | 'country' | 'price') => (was?.[k] === t[k] ? '' : 'new')
                return (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td className={diff('name')}>{t.name ?? '?'}</td>
                    <td className={diff('country')}>{t.country ?? '?'}</td>
                    <td className={diff('price')}>{t.price === undefined ? '?' : '$' + t.price}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <Row>
        <Do run={() => spend(10)} off={left === 10}>
          Wait a minute
        </Do>
        <Reset
          run={() => {
            keep(teas)
            take(null)
            spend(10)
            change({ ...firstAsk, ...set.ask })
          }}
        />
      </Row>
    </>
  )
}

export function TwiceSim({ set }: { set: Sims['twice'] }) {
  const [fault, breakIt] = useState<Snag>(set.fault ?? 'answer'),
    [tries, allow] = useState(set.tries ?? 1),
    [key, give] = useState<Key>(set.key ?? 'none')
  const r = order(fault, tries, key)
  return (
    <>
      <Goal
        now={{
          charged: r.charged,
          knows: +r.knows,
          answer: +(fault === 'answer'),
          slow: +(fault === 'slow'),
          tries,
        }}
      />
      <Ladder
        names={['Phone', 'Shop', 'Bank']}
        mails={r.legs}
        end={Math.max(560, r.end)}
        h={300}
        label={`The card is charged ${r.charged} times. The phone ${r.knows ? 'knows that it worked' : 'heard nothing'}.`}
      />
      <div className="nt-both">
        <div className={r.knows ? 'good' : 'bad'}>
          <Smartphone aria-hidden />
          <span>{r.knows ? 'Your lamp is on its way.' : 'Something went wrong. Order again?'}</span>
        </div>
        <div className={r.charged === 1 ? 'good' : 'bad'}>
          {range(r.charged).map((i) => (
            <LampDesk key={i} aria-hidden />
          ))}
          <span>
            {r.charged === 0
              ? 'No lamp was ordered.'
              : `${r.charged === 1 ? 'One lamp' : r.charged + ' lamps'}, $${39 * r.charged}`}
          </span>
          {r.charged === 1 && <Check aria-hidden />}
        </div>
      </div>
      <Pick
        label="What goes wrong"
        options={[
          ['none', 'nothing'],
          ['ask', 'the order gets lost'],
          ['answer', 'the answer gets lost'],
          ['slow', 'the bank is slow'],
        ]}
        value={fault}
        set={breakIt}
      />
      <Count label="The phone tries at most" value={tries} max={3} set={allow} />
      <Pick
        label="Each order carries"
        options={[
          ['none', 'no key'],
          ['fresh', 'a new key for every try'],
          ['same', 'one key for the order'],
        ]}
        value={key}
        set={give}
      />
      <Stats
        items={[
          ['Orders sent', r.tries],
          ['Card charged', '$' + 39 * r.charged],
          ['The phone knows', r.knows ? 'yes' : 'no'],
        ]}
      />
    </>
  )
}
