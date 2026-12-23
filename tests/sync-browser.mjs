import { answerFirst, launch, pages, read } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
import { allLessons } from '../src/courses.ts'
import assert from 'node:assert/strict'
const files = new Map(),
  writes = [],
  errors = []
const chrome = await launch()
const url = process.argv[2] || 'http://127.0.0.1:4173/'
try {
  async function openDevice(allowSignIn = Promise.resolve()) {
    const page = await chrome.newPage()
    page.setDefaultTimeout(6000)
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
  async function sign(page) {
    await click(page, 'Sign in')
    if (await page.getByLabel('Google web client ID').count())
      await page.getByLabel('Google web client ID').fill('1234-test.apps.googleusercontent.com')
    await click(page, 'Continue with Google')
    await page.getByText(/Synced with Google Drive/).waitFor()
    await click(page, 'Close')
  }
  const a = await openDevice()
  // Read up to a question of a lesson, wherever its pages are.
  const reach = (device, id, part) => read(device, pages(allLessons[id - 1], part))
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
    await click(device, 'Sync')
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
  await click(a, 'Start course')
  await click(a, 'Bookmark lesson')
  await read(a, pagesOf(taught[1]))
  await a.waitForURL(url + '#lesson/2')
  await click(a, 'Exit lesson')
  await sign(a)
  const b = await openDevice()
  await sign(b)
  await click(b, 'Continue course')
  await b.waitForURL(url + '#lesson/2')
  await click(b, 'Bookmark lesson')
  await click(b, 'Exit lesson')
  await click(b, 'Sync')
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(a, 'Close')
  await a.getByRole('link', { name: 'Practice' }).click()
  await click(a, 'Bookmarks')
  assert.equal(await a.locator('.row').count(), 2)
  // Read half of a lesson on one device and the rest on the other, then merge it back.
  await click(b, 'Close')
  await start(b, 108)
  await save(b)
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(a, 'Close')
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
  await click(b, 'Close')
  await b.goto(url + '#lesson/227')
  await click(b, 'Explore Python')
  assert.match(await b.locator('.python').getByLabel('Python code').inputValue(), /^def solve/)
  await click(b, 'Exit lesson')
  await finish(b, 227, 'dsa-to-pass-interviews')
  await click(b, 'Exit lesson')
  await save(b)
  // Transfer the last language challenge in progress, then finish it on the other device.
  await click(a, 'Close')
  await a.goto(url + '#lesson/400')
  // First stop halfway through its explanation, and carry on reading on the other device.
  const [opened, following] = pagesOf(taught[400])
  await read(a, [opened])
  await a.getByRole('heading', { name: following.title, exact: true }).waitFor()
  await click(a, 'Exit lesson')
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Close')
  await b.goto(url + '#lesson/400')
  await b.getByRole('heading', { name: following.title, exact: true }).waitFor()
  await click(b, 'Previous page')
  await b.getByRole('heading', { name: opened.title, exact: true }).waitFor()
  await click(b, 'Exit lesson')
  await click(b, 'Sync')
  await click(a, 'Close')
  await a.goto(url + '#lesson/400')
  await click(a, 'Previous page')
  // Start the last lesson of each course on one device and finish it on the other.
  for (const [id, course] of [
    [400, 'large-language-models'],
    [544, 'operating-systems'],
    [704, 'computer-architecture'],
  ]) {
    await start(a, id)
    await save(a)
    await click(b, 'Sync now')
    await b.getByText(/Synced with Google Drive/).waitFor()
    await click(b, 'Close')
    await finish(b, id, course)
    await b.waitForURL(url + '#' + course)
    await save(b)
    await click(a, 'Close')
  }
  // Carry a partial concepts challenge across two profiles and a backup.
  await a.goto(url + '#lesson/816')
  await answerFirst(a, allLessons[815])
  await click(a, 'Check answer')
  await click(a, 'Continue')
  await reach(a, 816, 'between')
  for (const i of [4, 1, 3, 5, 6]) await a.locator('.lm-piece').nth(i).click()
  await click(a, 'Bookmark lesson')
  await click(a, 'Exit lesson')
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Close')
  await b.goto(url + '#cs-concepts-for-technical-interviews')
  await click(b, 'Continue course')
  await b.waitForURL(url + '#lesson/816')
  await b.locator('.lm-work').waitFor()
  assert.equal(await b.locator('.lm-piece[aria-pressed=true]').count(), 5)
  for (const i of [0, 7, 2]) await b.locator('.lm-piece').nth(i).click()
  await click(b, 'Check answer')
  await click(b, 'Back to course')
  await click(b, 'Sync')
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  // Carry a saved capacity setting across devices before exporting all ten courses.
  await click(a, 'Close')
  await a.goto(url + '#lesson/880')
  await answerFirst(a, allLessons[879])
  await click(a, 'Check answer')
  await click(a, 'Continue')
  await reach(a, 880, 'between')
  await a.getByRole('slider').fill('4')
  await click(a, 'Bookmark lesson')
  await click(a, 'Exit lesson')
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Close')
  await b.goto(url + '#system-design-interviews')
  await click(b, 'Continue course')
  await b.waitForURL(url + '#lesson/880')
  assert.equal(await b.getByRole('slider').inputValue(), '4')
  await b.getByRole('slider').fill('8')
  await click(b, 'Check answer')
  await click(b, 'Back to course')
  await click(b, 'Sync')
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(a, 'Close')
  await a.goto(url + '#lesson/944')
  await answerFirst(a, allLessons[943])
  await click(a, 'Check answer')
  await click(a, 'Continue')
  await reach(a, 944, 'between')
  await a.locator('.ai-control').nth(1).locator('button').nth(1).click()
  await click(a, 'Bookmark lesson')
  await click(a, 'Exit lesson')
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Close')
  await b.goto(url + '#ai-agents-and-agentic-systems')
  await click(b, 'Continue course')
  await b.waitForURL(url + '#lesson/944')
  assert.equal(
    await b.locator('.ai-control').nth(1).locator('button[aria-pressed=true]').innerText(),
    'On',
  )
  await b.locator('.ai-control').nth(0).locator('button').nth(6).click()
  await click(b, 'Check answer')
  await click(b, 'Back to course')
  await click(b, 'Sync')
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(a, 'Close')
  await a.goto(url + '#lesson/1024')
  await answerFirst(a, allLessons[1023])
  await click(a, 'Check answer')
  await click(a, 'Continue')
  await reach(a, 1024, 'between')
  await a.locator('.db-control').nth(0).locator('button').nth(1).click()
  await click(a, 'Bookmark lesson')
  await click(a, 'Exit lesson')
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Close')
  await b.goto(url + '#databases-and-management')
  await click(b, 'Continue course')
  await b.waitForURL(url + '#lesson/1024')
  assert.equal(
    await b.locator('.db-control').nth(0).locator('button[aria-pressed=true]').innerText(),
    'East',
  )
  for (const [j, option] of [...'0351'].entries()) {
    await b.locator('.db-control').nth(j).locator('button').nth(+option).click()
  }
  await click(b, 'Check answer')
  await click(b, 'Back to course')
  await click(b, 'Sync')
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  const download = b.waitForEvent('download')
  await click(b, 'Export')
  const path = await (await download).path()
  await click(b, 'Sign out')
  await b.getByText(/Signed out/).waitFor()
  await click(b, 'Close')
  await b.goto(url + '#practice/distributed-systems')
  await b.getByText(/1 of 96/).waitFor()
  // Reproduce a late Google Identity load while importing a backup in a fresh profile.
  let release
  const pending = new Promise((resolve) => {
    release = resolve
  })
  const third = await openDevice(pending)
  await click(third, 'Sign in')
  const input = third.getByLabel('Google web client ID')
  if (await input.count()) await input.fill('1234-test.apps.googleusercontent.com')
  await third.locator('#restore').setInputFiles(path)
  await third.getByText(/Backup merged/).waitFor()
  release()
  await third.getByRole('button', { name: 'Continue with Google', exact: true }).waitFor()
  assert.equal(await third.getByText(/Backup merged/).isVisible(), true)
  await click(third, 'Close')
  await third.goto(url + '#practice/distributed-systems')
  await third.getByText(/1 of 96/).waitFor()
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
  await third.locator('.row').getByText('Challenge · Trace the Whole Answer').waitFor()
  await click(third, 'Operating Systems')
  await third.getByText(/1 of 144/).waitFor()
  await third.locator('.row').getByText('Challenge · From Keystroke to Disk').waitFor()
  await click(third, 'Computer Architecture')
  await third.getByText(/1 of 160/).waitFor()
  await third.locator('.row').getByText('Challenge · From Bits to a Result').waitFor()
  await click(third, 'CS Concepts for Technical Interviews')
  await third.getByText(/1 of 112/).waitFor()
  await third.locator('.row').getByText('Challenge · Round eight · The last ticket').waitFor()
  await click(third, 'System Design Interviews')
  await third.getByText(/1 of 64/).waitFor()
  await third.locator('.row').getByText('Challenge · A noisy tenant').waitFor()
  await click(third, 'AI Agents and Agentic Systems')
  await third.getByText(/1 of 64/).waitFor()
  await third.locator('.row').getByText('Challenge · Release review').waitFor()
  await click(third, 'Databases & Management')
  await third.getByText(/1 of 80/).waitFor()
  await third.locator('.row').getByText('Challenge · Regional outage').waitFor()
  assert.equal(files.size, 2)
  assert.deepEqual(errors, [])
  console.log(
    'PASS two isolated browser profiles, mocked OAuth and Drive, all ten courses merged, automatic and manual sync, third-profile offline backup',
    writes,
  )
} finally {
  await chrome.close()
}
