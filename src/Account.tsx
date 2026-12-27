import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Cloud, Download, Upload, X } from 'lucide-react'
import { loadIdentity, authorize, clientPattern, synchronize } from './drive'
import { merge, validate, type Progress } from './progress'
type Props = { p: Progress; add: (incoming: Progress) => void }
const buildId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
function isBackdrop({ target, currentTarget, clientX, clientY }: MouseEvent<HTMLDialogElement>) {
  if (target !== currentTarget) return false
  const { left, right, top, bottom } = currentTarget.getBoundingClientRect()
  return clientX < left || clientX >= right || clientY < top || clientY >= bottom
}
export function Account({ p, add }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const pressedBackdrop = useRef(false)
  const [id, client] = useState(() => {
    try {
      return buildId || localStorage.getItem('bitlearn.client') || ''
    } catch {
      return buildId
    }
  })
  const [token, auth] = useState('')
  const [ready, prepare] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, notify] = useState('')
  // Loading Google Identity can finish after an offline import.
  const [backupMessage, reportBackup] = useState('')
  const [open, setOpen] = useState(false)
  const [retry, repeat] = useState(0)
  const syncing = useRef(false)
  const latest = useRef(p)
  const synced = useRef('')
  const valid = clientPattern.test(id)
  useEffect(() => {
    latest.current = p
  }, [p])
  useEffect(() => {
    if (open && valid && !ready)
      loadIdentity()
        .then(() => {
          prepare(true)
          notify('')
        })
        .catch((e) => notify(e.message))
  }, [open, valid, ready, retry])
  async function sync(key: string) {
    if (syncing.current) return
    syncing.current = true
    setBusy(true)
    notify('Syncing…')
    try {
      const device = localStorage.getItem('bitlearn.device') || crypto.randomUUID()
      localStorage.setItem('bitlearn.device', device)
      const sent = latest.current
      const result = await synchronize(key, sent, device)
      synced.current = sent === latest.current ? JSON.stringify(merge(sent, result)) : ''
      add(result)
      notify('Synced with Google Drive at ' + new Date().toLocaleTimeString())
    } catch (e) {
      notify((e as Error).message)
      if ((e as Error).message.includes('expired')) auth('')
    } finally {
      setBusy(false)
      syncing.current = false
    }
  }
  useEffect(() => {
    if (!token) return
    const again = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) void sync(token)
    }
    window.addEventListener('online', again)
    document.addEventListener('visibilitychange', again)
    const timer =
      JSON.stringify(p) !== synced.current ? window.setTimeout(() => void sync(token), 3500) : undefined
    return () => {
      clearTimeout(timer)
      window.removeEventListener('online', again)
      document.removeEventListener('visibilitychange', again)
    }
  }, [p, token])
  async function connect() {
    try {
      const answer = await authorize(id)
      if (!buildId) localStorage.setItem('bitlearn.client', id)
      auth(answer.access_token)
      void sync(answer.access_token)
    } catch (e) {
      notify((e as Error).message)
    }
  }
  function backup() {
    const a = document.createElement('a')
    a.download = 'BitLearn-progress.json'
    a.href = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' }))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <>
      <button
        className="sign"
        onClick={() => {
          setOpen(true)
          dialog.current?.showModal()
        }}
      >
        {token ? (
          <>
            <Cloud size={18} />
            Sync
          </>
        ) : (
          'Sign in'
        )}
      </button>
      <dialog
        ref={dialog}
        onPointerDown={(e) => {
          pressedBackdrop.current = e.isPrimary && e.button === 0 && isBackdrop(e)
        }}
        onClick={(e) => {
          if (pressedBackdrop.current && isBackdrop(e)) e.currentTarget.close()
          pressedBackdrop.current = false
        }}
        onClose={() => {
          pressedBackdrop.current = false
          setOpen(false)
          reportBackup('')
        }}
        aria-labelledby="save"
      >
        <button className="close" aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2 id="save">Keep your progress</h2>
        <p>
          Lessons save on this browser. Connect Google to merge this device’s progress and bookmarks with
          BitLearn’s private folder in your Drive.
        </p>
        {!token ? (
          <>
            {!buildId && (
              <details
                open={!valid}
                onToggle={(e) => {
                  if (!valid) e.currentTarget.open = true
                }}
              >
                <summary>Google setup</summary>
                <p className="small">
                  Add your public web client ID for this site. Never enter a client secret.{' '}
                  <a
                    href="https://github.com/stiwarilbj/BitLearn#google-sync"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Setup guide
                  </a>
                </p>
                <input
                  aria-label="Google web client ID"
                  value={id}
                  onChange={(e) => client(e.target.value.trim())}
                  placeholder="….apps.googleusercontent.com"
                />
              </details>
            )}
            <button
              className="pill"
              disabled={!valid}
              onClick={() => (ready ? connect() : repeat((n) => n + 1))}
            >
              {valid && !ready ? 'Load Google sign-in' : 'Continue with Google'}
            </button>
          </>
        ) : (
          <div className="actions">
            <button disabled={busy} onClick={() => sync(token)}>
              Sync now
            </button>
            <button
              disabled={busy}
              onClick={() => {
                auth('')
                notify('Signed out. Progress stays on this browser.')
              }}
            >
              Sign out
            </button>
          </div>
        )}
        <div className="small" role="status">
          {message}
        </div>
        <hr />
        <h3>Offline backup</h3>
        <p>Move a copy between computers. Importing keeps your completed lessons.</p>
        <div className="actions">
          <button onClick={backup}>
            <Download />
            Export
          </button>
          <button onClick={() => document.getElementById('restore')?.click()}>
            <Upload />
            Import
          </button>
        </div>
        <div className="small" role="status">
          {backupMessage}
        </div>
        <input
          hidden
          type="file"
          accept="application/json,.json"
          id="restore"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            try {
              if (file.size > 500000) throw Error()
              add(validate(JSON.parse(await file.text())))
              reportBackup('Backup merged with local progress.')
            } catch {
              reportBackup('Choose a valid BitLearn progress file.')
            }
          }}
        />
      </dialog>
    </>
  )
}
