import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import assert from 'node:assert/strict'
import { security as course } from '../src/courses.ts'
import { securityUnits } from '../src/security/course.ts'
import { cases } from '../src/security/cases.ts'
import { taught } from '../src/security/pages/index.ts'
import { pagesOf } from '../src/read/screens.ts'
import * as rules from '../src/security/sims/page.ts'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await launch()
const errors = []
const watch = (page) => {
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (['warning', 'error'].includes(e.type()) && !harmless(e.text()))
      errors.push(e.text().slice(0, 150))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.setDefaultTimeout(12000)
  return page
}
const checkWidth = async (on) =>
  assert(
    await on.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    on.url() + ' too wide',
  )
const wide = { width: 1280, height: 800 },
  phone = { width: 390, height: 844 }

// All lessons without a network, from the course page to the review list
async function reading() {
  const page = watch(await (await browser.newContext({ viewport: wide })).newPage())
  const loc = (s) => page.locator(s)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await page.goto(url + '#courses')
  await page.getByRole('searchbox').fill('Cybersecurity')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), course.title + ' · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 9)
  await click('Start course')
  await click('Bookmark lesson')
  // Every third lesson is read on a small screen.
  await cross(page, url, course, async (on, l) => {
    const small = l.step % 3 === 1
    if (small) await on.setViewportSize(phone)
    await walk(on, l)
    await checkWidth(on)
    if (small) await on.setViewportSize(wide)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/63 of 63/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 63)
  await loc('.row').last().click()
  await page.waitForURL(/#lesson\/\d+\/practice$/)
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: securityUnits[1] })
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/3101')
}
async function interviews(part) {
  const viewport = part ? phone : wide
  const page = watch(await (await browser.newContext({ viewport })).newPage())
  const guide = 'Security and privacy interview guide'
  await interviewTour({ page, url, cases, guide, path: 'security', checkWidth, part })
}
// Pressing, moving and choosing without a mouse
async function keyboard() {
  const page = watch(await (await browser.newContext({ viewport: wide })).newPage())
  const sim = page.locator('.sim')
  const open = async (id) => {
    const [first] = pagesOf(taught[id]).filter((p) => p.act?.touch === 'sim')
    await page.goto('about:blank')
    await page.goto(url + '#lesson/' + id)
    while (!(await page.getByRole('heading', { name: first.title, exact: true }).count())) {
      await page.locator('.checkbar .pill:enabled').click()
      await page.waitForTimeout(120)
    }
  }
  const press = async (key, times = 1) => {
    for (let i = 0; i < times; i++) await page.keyboard.press(key)
  }
  // Whatever it is, a name is enough to find it.
  const focus = (name) =>
    sim
      .getByRole('button', { name })
      .or(sim.getByRole('checkbox', { name }))
      .or(sim.getByRole('radio', { name }))
      .or(sim.getByRole('switch', { name }))
      .or(sim.getByRole('slider', { name }))
      .or(sim.getByRole('textbox', { name }))
      .first()
      .focus()
  const reached = () => page.locator('.sim-goal.done').waitFor()
  const hit = async (...names) => {
    for (const name of names) {
      await focus(name)
      await press('Space')
    }
  }
  // The red branch of the tree gets harder until another one is cheaper.
  await open(3098)
  for (const [name, times] of [
    ['Make “Paper bin” harder', 3],
    ['Make “Lie” harder', 3],
    ['Make “Be alone” harder', 1],
  ]) {
    await focus(name)
    await press('Space', times)
  }
  await reached()
  // Two switches, and then ten rounds of the cipher, four steps each
  await open(3105)
  await hit('Shift the rows', 'Mix the columns')
  await focus(/^Step/)
  await press('Space', 40)
  await reached()
  // For each place on the page, its own protection
  await open(3116)
  await hit('< becomes', 'In a text box', 'quotes, too', 'In a link', 'only https', 'In a script')
  await hit('as a JSON text')
  await reached()
  // A name is typed over the note behind it, and a guard notices it.
  await open(3123)
  await hit('Put a secret letter')
  await focus('What the guest types')
  await press('ControlOrMeta+a')
  await page.keyboard.type('AAAAAAAS')
  await hit('Send it')
  await reached()
  // Ways between machines are closed on the map itself.
  await open(3140)
  for (const way of ['office → copies', 'office → admin', 'files → guests']) await hit('Close ' + way)
  await focus('a mail to Hedda')
  await press('Space')
  await reached()
  // Two clocks move until the flicker is everywhere at the same time.
  await open(3141)
  await focus('Move the camera')
  await press('ArrowRight', 11)
  await focus('Move the clock of the Wi-Fi')
  await press('ArrowRight', 60)
  await reached()
  // Without Edda, two circles of friends have nothing to do with each other.
  await open(3144)
  await focus('Take away Edda')
  await press('Enter')
  await reached()
  await checkWidth(page)
}
// Somebody listens in the hallway. One changed word, and nothing can be read anymore.
async function listener() {
  const page = watch(await (await browser.newContext({ viewport: phone })).newPage())
  await page.goto(url + '#lesson/3110')
  const go = page.locator('.run-go')
  while (!(await go.count())) {
    await page.locator('.checkbar .pill:enabled').click()
    await page.waitForTimeout(120)
  }
  const knows = async () => {
    await go.click()
    await page.locator('.run[data-state=done]').waitFor()
    return page.getByRole('region', { name: 'The hallway' }).locator('.hall-end').innerText()
  }
  const box = page.locator('.run-editor textarea')
  const code = await box.inputValue()
  assert.match(await knows(), /boathouse/)
  await box.fill(code.replace('plan = "send the key"', 'plan = "agree on a key"'))
  assert.match(await knows(), /The listener knows: nothing/)
  await checkWidth(page)
}
// The simulators about web pages say what this browser would do. So this browser is asked.
async function honest() {
  const page = await (await browser.newContext()).newPage()
  let [html, headers] = ['', {}]
  const gif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')
  await page.route('**/*', (r) => {
    const { host, pathname } = new URL(r.request().url())
    if (host === 'hotel.example' && pathname === '/')
      return r.fulfill({ contentType: 'text/html', headers, body: '<!doctype html>' + html })
    if (pathname.endsWith('.js'))
      return r.fulfill({ contentType: 'text/javascript', body: `ran = [...ran, '${host}']` })
    if (pathname.endsWith('.gif')) return r.fulfill({ contentType: 'image/gif', body: gif })
    return r.fulfill({ status: 404, contentType: 'text/html', body: 'nothing here' })
  })
  const show = (body, more = {}) => {
    ;[html, headers] = [body, more]
    return page.goto('https://hotel.example/')
  }
  // 1. Sixteen kinds of text in four places, with each of the five protections
  const steal = '<script>function steal() { sessionStorage.stolen = 1 }</script>'
  const tries = [
    '<img src=x onerror=steal()>',
    '" onmouseover="steal()',
    'javascript:steal()',
    '"; steal(); "',
  ]
  const stolen = async () => {
    await page.waitForTimeout(60)
    return page.evaluate(() => {
      const was = sessionStorage.stolen === '1'
      sessionStorage.clear()
      return was
    })
  }
  // A link that leads somewhere else is only done when that page is there.
  const follow = async (link) => {
    const to = await link.evaluate((a) => a.href)
    if (to === page.url()) return
    await link.click({ force: true, noWaitAfter: true })
    if (!to.startsWith('javascript:')) await page.waitForURL((u) => u.href === to)
  }
  for (const [where, [before, after]] of Object.entries(rules.spots))
    for (const [name, [, guard]] of Object.entries(rules.guards))
      for (const text of tries.map(guard)) {
        const piece = before + text + after
        await show(steal + (where === 'script' ? `<script>${piece}</script>` : piece))
        const it = page.locator({ body: 'p', box: 'input', link: 'a', script: 'html' }[where]).first()
        await it.hover({ force: true })
        if (where === 'link') await follow(it)
        assert.equal(await stolen(), rules.runs(where, text), `${name}: ${piece}`)
      }
  // 2. Every combination of the six lines of a policy
  const wants = {
    self: ['hotel.example', '<script src="/book.js"></script>'],
    maps: ['maps.example', '<script src="https://maps.example/m.js"></script>'],
    'inline+nonce': ['nonce', '<script nonce="r4Nd0m">ran = [...ran, "nonce"]</script>'],
    inline: ['inline', '<script>ran = [...ran, "inline"]</script>'],
    evil: ['evil.example', '<script src="https://evil.example/e.js"></script>'],
  }
  const pictures = '<img id="self" src="/a.gif"><img id="evil" src="https://evil.example/a.gif">'
  await page.addInitScript(() => (window.ran = []))
  for (let k = 0; k < 64; k++) {
    const s = Object.fromEntries(
      ['any', 'self', 'maps', 'inline', 'nonce', 'img'].map((x, i) => [x, !!((k >> i) & 1)]),
    )
    const list = [
      s.any && '*',
      s.self && "'self'",
      s.maps && 'https://maps.example',
      s.inline && "'unsafe-inline'",
      s.nonce && "'nonce-r4Nd0m'",
    ].filter(Boolean)
    const policy = [list.length && 'script-src ' + list.join(' '), s.img && "img-src 'self'"]
      .filter(Boolean)
      .join('; ')
    await show(
      Object.values(wants)
        .map((w) => w[1])
        .join('') + pictures,
      policy ? { 'content-security-policy': policy } : {},
    )
    const [ran, seen] = await page.evaluate(() => [
      window.ran,
      [...document.images].filter((i) => i.naturalWidth).map((i) => i.id),
    ])
    for (const [from, [name]] of Object.entries(wants))
      assert.equal(ran.includes(name), !!rules.passes(s, 'script', from), policy + ' · ' + from)
    for (const from of ['self', 'evil'])
      assert.equal(seen.includes(from), !!rules.passes(s, 'img', from), policy + ' · picture ' + from)
  }
  // 3. Entries in the guest book, before and after cleaning
  const entries = [
    'Nice.<script>steal()</script>',
    '<b onclick="steal()">Great</b>',
    '<a href="javascript:steal()">Photos</a>',
    '<svg onload="steal()"></svg>',
    'What a <b>lovely</b> lake!',
  ]
  for (const way of ['raw', 'ban', 'text', 'allow'])
    for (const on of [false, true])
      for (const entry of entries) {
        const clean = rules.cleaned(entry, { way, attrs: on, links: on })
        await show(steal + clean)
        for (const b of await page.locator('b').all()) await b.click({ force: true })
        for (const a of await page.locator('a[href]').all()) await follow(a)
        assert.equal(await stolen(), rules.harmful(clean), way + ' ' + on + ': ' + clean)
      }
}
try {
  await Promise.all([reading(), keyboard(), listener(), honest(), ...[0, 1].map(interviews)])
  assert.deepEqual(errors, [])
  console.log(
    'PASS 63 offline lessons, 7 simulators by keyboard, a listener, 568 answers compared with this browser, 9 interviews with their simulators',
  )
} finally {
  await browser.close()
}
