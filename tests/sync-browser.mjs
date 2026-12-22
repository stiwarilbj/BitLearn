import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const files = new Map(),
  writes = [],
  errors = []
const chrome = await chromium.launch({ channel: 'chrome' })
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
  await click(a, 'Start course')
  await click(a, 'Width')
  await click(a, 'Bookmark lesson')
  await click(a, 'Check answer')
  await click(a, 'Continue')
  await a.getByRole('slider').fill('5')
  await click(a, 'Check answer')
  await click(a, 'Back to course')
  await sign(a)
  const b = await openDevice()
  await sign(b)
  await click(b, 'Continue course')
  await b.getByText('Features and Labels').waitFor()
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
  // Resume a partially solved Systems lesson on the other device, then merge it back.
  await click(b, 'Close')
  await b.goto(url + '#lesson/108')
  await click(b, 'Read your writes')
  await click(b, 'Check answer')
  await click(b, 'Continue')
  await b.locator('.machines button').nth(2).click()
  await click(b, 'Bookmark lesson')
  await click(b, 'Exit lesson')
  await click(b, 'Sync')
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(a, 'Close')
  await a.goto(url + '#distributed-systems')
  await click(a, 'Continue course')
  await a.waitForURL(url + '#lesson/108')
  assert.equal(await a.locator('.machines button').nth(2).getAttribute('aria-pressed'), 'true')
  await click(a, 'Check answer')
  await click(a, 'Back to course')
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
  // A long DSA traversal should survive sync, while custom code stays on its device.
  await a.goto(url + '#lesson/227')
  await click(a, 'After its left subtree')
  await click(a, 'Check answer')
  await click(a, 'Continue')
  for (const i of [3, 1, 4, 0, 5, 2]) await a.locator('button.dsa-cell').nth(i).click()
  await click(a, 'Explore Python')
  await a.getByLabel('Python code').fill('# local draft only')
  await click(a, 'Bookmark lesson')
  await click(a, 'Exit lesson')
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Close')
  await b.goto(url + '#dsa-to-pass-interviews')
  await click(b, 'Continue course')
  await b.waitForURL(url + '#lesson/227')
  await b.locator('.dsa-selection').waitFor()
  assert.equal(await b.locator('.dsa-cell[aria-pressed=true]').count(), 6)
  await click(b, 'Explore Python')
  assert.match(await b.getByLabel('Python code').inputValue(), /^def solve/)
  await click(b, 'Check answer')
  await click(b, 'Back to course')
  await click(b, 'Sync')
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  // Transfer the last language challenge in progress, then finish it on the other device.
  await click(a, 'Close')
  await a.goto(url + '#lesson/400')
  await click(a, 'Compare ordinary retrieval with the correct passage supplied directly')
  await click(a, 'Check answer')
  await click(a, 'Continue')
  for (const i of [2, 4, 5, 1, 3, 0]) await a.locator('.lm-piece').nth(i).click()
  await click(a, 'Bookmark lesson')
  await click(a, 'Exit lesson')
  await click(a, 'Sync')
  await click(a, 'Sync now')
  await a.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Sync now')
  await b.getByText(/Synced with Google Drive/).waitFor()
  await click(b, 'Close')
  await b.goto(url + '#large-language-models')
  await click(b, 'Continue course')
  await b.waitForURL(url + '#lesson/400')
  await b.locator('.lm-work').waitFor()
  assert.equal(await b.locator('.lm-piece[aria-pressed=true]').count(), 6)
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
  assert.equal(files.size, 2)
  assert.deepEqual(errors, [])
  console.log(
    'PASS two isolated browser profiles, mocked OAuth and Drive, all four courses merged, automatic and manual sync, third-profile offline backup',
    writes,
  )
} finally {
  await chrome.close()
}
