import { launch, read } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
import assert from 'node:assert/strict'
const files = new Map(),
  writes = [],
  errors = []
const chrome = await launch()
const url = process.argv[2] || 'http://127.0.0.1:4173/'
try {
  async function openDevice(allowSignIn = Promise.resolve()) {
    const page = await chrome.newPage()
    page.setDefaultTimeout(15000)
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('https://accounts.google.com/gsi/client', async (route) => {
      await allowSignIn
      return route.fulfill({
        contentType: 'text/javascript',
        body: `window.google={accounts:{oauth2:{initTokenClient:opts=>({requestAccessToken(){ if(opts.scope==='https://www.googleapis.com/auth/drive.appdata'&&!opts.include_granted_scopes) opts.callback({access_token:'test-only',expires_in:3600}) }})}}}`,
      })
    })
    await page.route('https://www.googleapis.com/**', async (route) => {
      const r = route.request(),
        uri = new URL(r.url()),
        id = uri.pathname.split('/').at(-1)
      assert.equal(r.headers().authorization, 'Bearer test-only')
      if (r.method() === 'POST') {
        const [meta, work] = r
          .postData()
          .split('\r\n')
          .filter((line) => line.startsWith('{'))
          .map(JSON.parse)
        const id = String(files.size)
        files.set(id, { id, name: meta.name, work })
        writes.push(id)
        return route.fulfill({ json: { id } })
      }
      if (r.method() === 'PATCH') {
        files.get(id).work = r.postDataJSON()
        writes.push(id)
        return route.fulfill({ json: { id } })
      }
      if (uri.searchParams.has('alt')) return route.fulfill({ json: files.get(id).work })
      return route.fulfill({
        json: { files: Array.from(files.values()).map(({ id, name }) => ({ id, name })) },
      })
    })
    await page.goto(url)
    return page
  }
  const click = (page, name) => page.getByRole('button', { name, exact: true }).click()
  async function openSettings(page) {
    await click(page, 'Profile')
    await page.getByRole('link', { name: 'Settings', exact: true }).click()
    await page.getByRole('heading', { name: 'Settings', exact: true }).waitFor()
  }
  async function leaveSettings(page) {
    await page.goBack()
    await page.getByRole('heading', { name: 'Settings', exact: true }).waitFor({ state: 'hidden' })
  }
  async function sign(page) {
    await openSettings(page)
    if (await page.getByLabel('Google web client ID').count())
      await page.getByLabel('Google web client ID').fill('1234-test.apps.googleusercontent.com')
    await click(page, 'Continue with Google')
    await page.getByText(/Synced with Google Drive/).waitFor()
    await leaveSettings(page)
  }
  const a = await openDevice()
  // Read up to a question of a lesson, wherever its pages are.
  // The last page of a lesson where the reader does the work.
  const half = (id) => pagesOf(taught[id]).findLastIndex((p) => p.hands)
  // Read a lesson up to that page, bookmark it and leave.
  async function start(device, id) {
    await device.goto(url + '#lesson/' + id)
    await read(device, pagesOf(taught[id]).slice(0, half(id)))
    await click(device, 'Bookmark lesson')
    await click(device, 'Exit lesson')
  }
  async function save(device) {
    await openSettings(device)
    await click(device, 'Sync now')
    await device.getByText(/Synced with Google Drive/).waitFor()
  }
  // Carry on from the course page and finish the lesson.
  async function finish(device, id, course) {
    await device.goto(url + '#' + course)
    await click(device, 'Continue course')
    await device.waitForURL(url + '#lesson/' + id)
    const rest = pagesOf(taught[id]).slice(half(id))
    await device.getByRole('heading', { name: rest[0].title, exact: true }).waitFor()
    await read(device, rest)
  }
  await a.getByRole('link', { name: 'Learn', exact: true }).click()
  await click(a, 'Start course')
  await click(a, 'Bookmark lesson')
  await read(a, pagesOf(taught[1]))
  await a.waitForURL(url + '#lesson/2')
  await click(a, 'Exit lesson')
  await sign(a)
  const b = await openDevice()
  await sign(b)
  await b.getByRole('link', { name: 'Learn', exact: true }).click()
  await click(b, 'Continue course')
  await b.waitForURL(url + '#lesson/2')
  await click(b, 'Bookmark lesson')
  await click(b, 'Exit lesson')
  await openSettings(b)
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await openSettings(a)
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await leaveSettings(a)
  await a.getByRole('link', { name: 'Practice' }).click()
  await click(a, 'Bookmarks')
  assert.equal(await a.locator('.row').count(), 2)
  // Read half of a lesson on one device and the rest on the other, then merge it back.
  await leaveSettings(b)
  await start(b, 108)
  await save(b)
  await openSettings(a)
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await leaveSettings(a)
  await finish(a, 108, 'distributed-systems')
  // The automatic save follows the last edit after the debounce.
  await new Promise((resolve, reject) => {
    const timer = setInterval(() => {
      if (files.get('0').work.work[108]?.finished) {
        clearInterval(timer)
        clearTimeout(timeout)
        resolve()
      }
    }, 150)
    const timeout = setTimeout(() => {
      clearInterval(timer)
      reject(Error('No automatic sync'))
    }, 9500)
  })
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  // The page of a DSA lesson should survive sync, while custom code stays on its device.
  await start(a, 227)
  await a.goto(url + '#lesson/227')
  await click(a, 'Explore Python')
  await a.locator('.python').getByLabel('Python code').fill('# local draft only')
  await click(a, 'Exit lesson')
  await save(a)
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await b.goto(url + '#lesson/227')
  await click(b, 'Explore Python')
  assert.match(await b.locator('.python').getByLabel('Python code').inputValue(), /^def solve/)
  await click(b, 'Exit lesson')
  await finish(b, 227, 'dsa-to-pass-interviews')
  await click(b, 'Exit lesson')
  await save(b)
  // Transfer the last language lesson in progress, then finish it on the other device.
  await a.goto(url + '#lesson/400')
  // First stop halfway through its explanation, and carry on reading on the other device.
  const [opened, following] = pagesOf(taught[400])
  await read(a, [opened])
  await a.getByRole('heading', { name: following.title, exact: true }).waitFor()
  await click(a, 'Exit lesson')
  await openSettings(a)
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await b.goto(url + '#lesson/400')
  await b.getByRole('heading', { name: following.title, exact: true }).waitFor()
  await click(b, 'Previous page')
  await b.getByRole('heading', { name: opened.title, exact: true }).waitFor()
  await click(b, 'Exit lesson')
  await openSettings(b)
  await a.goto(url + '#lesson/400')
  await click(a, 'Previous page')
  // Start the last lesson of each course on one device and finish it on the other.
  for (const [id, course] of [
    [400, 'large-language-models'],
    [544, 'operating-systems'],
    [704, 'computer-architecture'],
    [816, 'cs-concepts-for-technical-interviews'],
    [880, 'system-design-interviews'],
    [1056, 'ai-agents-and-agentic-systems'],
    [1152, 'artificial-intelligence'],
    [1192, 'ui-ux-principles'],
    [2264, 'terminal-commands'],
    [1264, 'human-computer-interaction'],
    [1320, 'internet-fundamentals'],
    [1392, 'networking'],
    [1509, 'scalability-security-and-reliability'],
    [1556, 'web-applications'],
    [1632, 'cloud-computing'],
    [1650, 'docker-and-kubernetes'],
    [1702, 'cloud-native-architecture'],
    [1804, 'compiler-design'],
    [1860, 'concurrency'],
    [1932, 'gpu'],
    [1980, 'ci-cd'],
    [1998, 'git'],
    [2463, 'computer-vision'],
    [2518, 'recommendation-systems'],
    [2543, 'vector-databases'],
    [2565, 'information-retrieval-and-search-engines'],
    [2635, 'natural-language-processing'],
    [2685, 'reinforcement-learning'],
    [2722, 'software-testing'],
    [2772, 'linux-and-unix-internals'],
    [2860, 'robotics-and-embedded-systems'],
    [2982, 'data-structures'],
    [3093, 'algorithms-1'],
    [2386, 'neural-networks'],
    [2256, 'software-architecture'],
    [2124, 'distributed-systems-architecture-and-design'],
    [1024, 'databases-and-management'],
  ]) {
    console.log('Checking sync in', course)
    await start(a, id)
    await save(a)
    await click(b, 'Sync now')
    await b.getByText(/Synced with Google Drive/).waitFor()
    await finish(b, id, course)
    await b.waitForURL(url + '#' + course)
    await save(b)
  }
  const download = b.waitForEvent('download')
  await click(b, 'Export')
  const path = await (await download).path()
  await click(b, 'Sign out')
  await b.getByText('You signed out and your progress stays in this browser', { exact: true }).waitFor()
  await b.goto(url + '#practice/distributed-systems')
  await b.getByText(/1 of 111/).waitFor()
  // Reproduce a late Google Identity load while importing a backup in a fresh profile.
  let release
  const pending = new Promise((resolve) => {
    release = resolve
  })
  const third = await openDevice(pending)
  await openSettings(third)
  const input = third.getByLabel('Google web client ID')
  if (await input.count()) await input.fill('1234-test.apps.googleusercontent.com')
  await third.locator('#restore').setInputFiles(path)
  await third.getByText(/Backup merged/).waitFor()
  release()
  await third.getByRole('button', { name: 'Continue with Google', exact: true }).waitFor()
  assert.equal(await third.getByText(/Backup merged/).isVisible(), true)
  await third.goto(url + '#practice/distributed-systems')
  await third.getByText(/1 of 111/).waitFor()
  await click(third, 'Bookmarks')
  assert.equal(await third.locator('.row').count(), 1)
  await click(third, 'Machine Learning')
  await third.getByText(/1 of 88/).waitFor()
  assert.equal(await third.locator('.row').count(), 2)
  await click(third, 'DSA to Pass Interviews')
  await third.getByText(/1 of 88/).waitFor()
  await third.locator('.row').getByText('Inorder and Sorted Keys').waitFor()
  await click(third, 'Large Language Models')
  await third.getByText(/1 of 128/).waitFor()
  await third.locator('.row').getByText('Put it together · Trace the Whole Answer').waitFor()
  await click(third, 'Operating Systems')
  await third.getByText(/1 of 144/).waitFor()
  await third.locator('.row').getByText('Put it together · From Keystroke to Disk').waitFor()
  await click(third, 'Computer Architecture')
  await third.getByText(/1 of 160/).waitFor()
  await third.locator('.row').getByText('Put it together · From Bits to a Result').waitFor()
  await click(third, 'CS Concepts for Technical Interviews')
  await third.getByText(/1 of 112/).waitFor()
  await third.locator('.row').getByText('Put it together · Round eight · The last ticket').waitFor()
  await click(third, 'System Design Interviews')
  await third.getByText(/1 of 64/).waitFor()
  await third.locator('.row').getByText('Put it together · A noisy tenant').waitFor()
  await click(third, 'AI Agents and Agentic Systems')
  await third.getByText(/1 of 96/).waitFor()
  await third.locator('.row').getByText('Put it together · Support at scale').waitFor()
  await click(third, 'Artificial Intelligence')
  await third.getByText(/1 of 96/).waitFor()
  await third.locator('.row').getByText('Put it together · A tool for a changing world').waitFor()
  await click(third, 'UI/UX Principles')
  await third.getByText(/1 of 40/).waitFor()
  await third.locator('.row').getByText('Put it together · From complaint to release').waitFor()
  await click(third, 'Databases & Management')
  await third.getByText(/1 of 80/).waitFor()
  await third.locator('.row').getByText('Put it together · Regional outage').waitFor()
  await click(third, 'Distributed Systems Architecture and Design')
  await third.getByText(/1 of 111/).waitFor()
  await third.locator('.row').getByText('Put it together · First light').waitFor()
  await click(third, 'Robotics and Embedded Systems')
  await third.getByText(/1 of 88/).waitFor()
  await third
    .locator('.row')
    .getByText(/The return to base/)
    .waitFor()
  await click(third, 'Linux and Unix Internals')
  await third.getByText(/1 of 50/).waitFor()
  await third
    .locator('.row')
    .getByText(/The throttled service/)
    .waitFor()
  await click(third, 'Software Testing')
  await third.getByText(/1 of 37/).waitFor()
  await third
    .locator('.row')
    .getByText(/A release with two gates/)
    .waitFor()
  await click(third, 'Reinforcement Learning')
  await third.getByText(/1 of 50/).waitFor()
  await third
    .locator('.row')
    .getByText(/A release with a limit/)
    .waitFor()
  await click(third, 'Natural Language Processing')
  await third.getByText(/1 of 70/).waitFor()
  await third
    .locator('.row')
    .getByText(/A safe handoff/)
    .waitFor()
  await click(third, 'Information Retrieval and Search Engines')
  await third.getByText(/1 of 22/).waitFor()
  await third
    .locator('.row')
    .getByText(/When a new page becomes visible/)
    .waitFor()
  await click(third, 'Vector Databases')
  await third.getByText(/1 of 25/).waitFor()
  await third
    .locator('.row')
    .getByText(/Switching embedding models/)
    .waitFor()
  await click(third, 'Recommendation Systems')
  await third.getByText(/1 of 55/).waitFor()
  await third
    .locator('.row')
    .getByText(/When the fresh model goes offline/)
    .waitFor()
  await click(third, 'Computer Vision')
  await third.getByText(/1 of 77/).waitFor()
  await third
    .locator('.row')
    .getByText(/A release budget for failures/)
    .waitFor()
  assert.equal(files.size, 2)
  assert.deepEqual(errors, [])
  console.log(
    'PASS two isolated browser profiles, mocked OAuth and Drive, all 40 courses merged, automatic and manual sync, third-profile offline backup',
    writes,
  )
} finally {
  await chrome.close()
}
