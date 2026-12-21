import { useRef, useState, useEffect } from 'react'

interface Model {
  availability(): Promise<string>
  create(options: {
    signal: AbortSignal
    monitor: (monitor: EventTarget) => void
  }): Promise<{ prompt: (query: string) => Promise<string>; destroy: () => void }>
}
export function Tutor({ question, why }: { question: string; why: string }) {
  const model = (window as Window & { LanguageModel?: Model }).LanguageModel
  const [reply, set] = useState('')
  const [download, confirm] = useState(false)
  const [busy, wait] = useState(false)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  if (!model) return null
  async function explain(engine: Model) {
    const task = new AbortController()
    controller.current = task
    wait(true)
    try {
      const availability = await engine.availability()
      if (availability === 'unavailable') {
        set('The on-device model is unavailable. You can still use the worked explanation above.')
        return
      }
      if (availability !== 'available' && !download) {
        confirm(true)
        set('Your browser needs to download its on-device model first. This can take several GB.')
        return
      }
      set('Preparing your local tutor…')
      const session = await engine.create({
        signal: task.signal,
        monitor: (m) =>
          m.addEventListener('downloadprogress', (e) =>
            set('Preparing model · ' + Math.round((e as ProgressEvent).loaded * 100) + '%'),
          ),
      })
      try {
        set('Writing a second explanation…')
        const answer = await session.prompt(
          'Explain this machine learning concept in two short plain English sentences, using a concrete analogy. Preserve the facts in the course explanation. No Markdown. Question: ' +
            question +
            ' Course explanation: ' +
            why,
        )
        set(answer + ' · Generated on this device. Check against the lesson.')
      } finally {
        session.destroy()
      }
    } catch {
      set('The model could not run. The worked explanation is still available.')
    } finally {
      wait(false)
    }
  }
  return (
    <div className="tutor">
      <button disabled={busy} onClick={() => explain(model)}>
        {download ? 'Use on-device model' : 'Explain another way with local AI'}
      </button>
      {reply && (
        <p className="small" role="status">
          {reply}
        </p>
      )}
    </div>
  )
}
