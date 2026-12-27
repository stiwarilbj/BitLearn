import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, Settings, Upload, UserRound } from 'lucide-react'
import { loadIdentity, authorize, clientPattern, synchronize } from './drive'
import { merge, validate, type Progress } from './progress'
type Props = { page: string; p: Progress; add: (incoming: Progress) => void }
const buildId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
const profileLinks = [
  ['profile', 'Profile', UserRound],
  ['settings', 'Settings', Settings],
] as const

export function ProfileMenu({ page }: { page: string }) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Node && !menu.current?.contains(e.target)) close()
    }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('hashchange', close)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('hashchange', close)
    }
  }, [open])
  return (
    <div
      className="profile-menu"
      ref={menu}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        className="profile-trigger"
        ref={trigger}
        aria-expanded={open}
        aria-controls="profile-links"
        onClick={() => setOpen(!open)}
      >
        <UserRound size={18} />
        Profile
        <ChevronDown size={16} />
      </button>
      <div className="profile-links" id="profile-links" hidden={!open}>
        {profileLinks.map(([path, label, Icon]) => (
          <a
            key={path}
            href={'#' + path}
            aria-current={page === path ? 'page' : undefined}
            onClick={() => {
              setOpen(false)
              if (page === path) trigger.current?.focus()
            }}
          >
            <Icon size={18} />
            {label}
          </a>
        ))}
      </div>
    </div>
  )
}

export function Account({ page, p, add }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const restore = useRef<HTMLInputElement>(null)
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
  const [retry, repeat] = useState(0)
  const syncing = useRef(false)
  const latest = useRef(p)
  const synced = useRef('')
  const valid = clientPattern.test(id)
  const settings = page === 'settings'
  useEffect(() => {
    heading.current?.focus()
  }, [page])
  useEffect(() => {
    latest.current = p
  }, [p])
  useEffect(() => {
    if (settings && valid && !ready)
      loadIdentity()
        .then(() => {
          prepare(true)
          notify('')
        })
        .catch((e) => notify(e.message))
  }, [settings, valid, ready, retry])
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
  if (page === 'profile')
    return (
      <main className="page account-page">
        <h1 ref={heading} tabIndex={-1}>
          Profile
        </h1>
        <section className="account-panel" aria-labelledby="profile-progress">
          <h2 id="profile-progress">Your learning progress</h2>
          <dl className="profile-stats">
            <div>
              <dt>Lessons completed</dt>
              <dd>{Object.values(p.work).filter((lesson) => lesson.finished).length}</dd>
            </div>
            <div>
              <dt>Bookmarks</dt>
              <dd>{Object.values(p.stars).filter((star) => star > 0).length}</dd>
            </div>
          </dl>
        </section>
        <section className="account-panel" aria-labelledby="profile-drive">
          <h2 id="profile-drive">Google Drive</h2>
          <p>{token ? 'Your Google Drive is connected' : 'Your Google Drive is not connected'}</p>
          <a className="account-link" href="#settings">
            Manage settings
          </a>
        </section>
      </main>
    )
  if (!settings) return null
  return (
    <main className="page account-page">
      <h1 ref={heading} tabIndex={-1}>
        Settings
      </h1>
      <section className="account-panel" aria-labelledby="settings-drive">
        <h2 id="settings-drive">Google Drive sync</h2>
        <p>Sync your lesson progress and bookmarks through BitLearn’s private folder in Google Drive</p>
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
                  Use the public web client ID for this site and keep your client secret private{' '}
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
            <div className="actions">
              <button disabled={!valid} onClick={() => (ready ? connect() : repeat((n) => n + 1))}>
                {valid && !ready ? 'Load Google sign-in' : 'Continue with Google'}
              </button>
            </div>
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
                notify('You signed out and your progress stays in this browser')
              }}
            >
              Sign out
            </button>
          </div>
        )}
        <div className="small" role="status">
          {message}
        </div>
      </section>
      <section className="account-panel" aria-labelledby="settings-backup">
        <h2 id="settings-backup">Offline backup</h2>
        <p>Transfer a backup between computers to merge your progress and keep your completed lessons</p>
        <div className="actions">
          <button onClick={backup}>
            <Download />
            Export
          </button>
          <button onClick={() => restore.current?.click()}>
            <Upload />
            Import
          </button>
        </div>
        <div className="small" role="status">
          {backupMessage}
        </div>
        <input
          hidden
          ref={restore}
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
              reportBackup('Backup merged with local progress')
            } catch {
              reportBackup('Choose a valid BitLearn progress file')
            }
          }}
        />
      </section>
    </main>
  )
}
