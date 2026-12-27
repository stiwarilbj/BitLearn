import { empty, merge, validate, type Progress } from './progress.ts'
const scope = 'https://www.googleapis.com/auth/drive.appdata'
export const clientPattern = /^\d+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/
interface Authorization {
  access_token: string
  expires_in: number
  error?: string
}
interface TokenClient {
  requestAccessToken: () => void
}
declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (o: {
            client_id: string
            scope: string
            include_granted_scopes: false
            callback: (t: Authorization) => void
            error_callback: () => void
          }) => TokenClient
        }
      }
    }
  }
}
export function loadIdentity() {
  return new Promise<void>((resolve, reject) => {
    if (window.google?.accounts.oauth2) return resolve()
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      reject(Error('Connect to the internet to sign in and sync the progress saved on this device'))
    }
    document.head.appendChild(script)
  })
}
export function authorize(client_id: string) {
  return new Promise<Authorization>((resolve, reject) => {
    if (!window.google || !clientPattern.test(client_id))
      return reject(Error('Check the OAuth web client ID'))
    const fail = () => reject(Error('Sign-in was canceled or blocked, but you can continue offline'))
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id,
      scope,
      include_granted_scopes: false,
      callback: (t) => (t.access_token ? resolve(t) : fail()),
      error_callback: fail,
    })
    client.requestAccessToken()
  })
}
// Separate files prevent a second computer from overwriting this device's offline edits.
export async function synchronize(token: string, progress: Progress, device: string) {
  async function call(endpoint: string, options: RequestInit = {}) {
    const response = await fetch('https://www.googleapis.com/' + endpoint, {
      ...options,
      headers: { ...options.headers, Authorization: 'Bearer ' + token },
    })
    if (!response.ok)
      throw Error(
        response.status === 401
          ? 'Session expired, so sign in again to sync'
          : 'Sync failed, and your progress stays on this device while you check your connection, Drive access and API configuration',
      )
    return response.json()
  }
  const files: { id: string; name: string }[] = []
  let page = ''
  do {
    const query = new URLSearchParams({
      spaces: 'appDataFolder',
      q: "trashed = false and name contains 'bitlearn-ml-v1-'",
      fields: 'nextPageToken,files(id,name)',
      pageSize: '100',
      ...(page ? { pageToken: page } : {}),
    })
    const result = await call('drive/v3/files?' + query)
    files.push(...result.files)
    page = result.nextPageToken
  } while (page)
  const name = 'bitlearn-ml-v1-' + device + '.json'
  const mine = files.find((f) => f.name === name)
  let combined = merge(empty(), progress)
  for (const file of files)
    combined = merge(
      combined,
      validate(await call('drive/v3/files/' + encodeURIComponent(file.id) + '?alt=media')),
    )
  const body = JSON.stringify(combined)
  if (mine)
    await call('upload/drive/v3/files/' + encodeURIComponent(mine.id) + '?uploadType=media&fields=id', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
  else {
    const boundary = 'bitlearn_' + crypto.randomUUID()
    const payload =
      '--' +
      boundary +
      '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify({ name, parents: ['appDataFolder'] }) +
      '\r\n--' +
      boundary +
      '\r\nContent-Type: application/json\r\n\r\n' +
      body +
      '\r\n--' +
      boundary +
      '--'
    await call('upload/drive/v3/files?uploadType=multipart&fields=id', {
      method: 'POST',
      headers: { 'Content-Type': 'multipart/related; boundary=' + boundary },
      body: payload,
    })
  }
  return combined
}
