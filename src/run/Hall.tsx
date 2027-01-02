import { ArrowRight, Ear } from 'lucide-react'
import type { Hall } from './model'

// The hallway: every message with what the listener makes of it, and in the end, what the listener knows.
const coded = (s: string) => /(^|[+ ])[\da-f]{4} [\da-f]{4}/.test(s) || /^“?[\da-f]{24}/.test(s)
export function HallView({ h }: { h: Hall }) {
  return (
    <section className="run-hall" aria-label="The hallway">
      <ol>
        {h.rows.map(([kind, who, to, text, note, tone, instead], i) => (
          <li key={i} data-kind={kind} data-tone={tone || undefined}>
            {kind === 'send' ? (
              <>
                <p className="hall-way">
                  <b>{who}</b>
                  <ArrowRight aria-label="to" />
                  <b>{to}</b>
                </p>
                <p className="hall-note" data-code={coded(text) || undefined}>
                  {text}
                </p>
                <p className="hall-ear">
                  <Ear aria-hidden="true" />
                  <span>The listener {note}</span>
                </p>
                {instead && (
                  <p className="hall-instead">
                    What arrives: <span data-code={coded(instead) || undefined}>{instead}</span>
                  </p>
                )}
              </>
            ) : kind === 'act' ? (
              <p className="hall-ear">
                <Ear aria-hidden="true" />
                <span>{text}</span>
              </p>
            ) : (
              <p>
                <b>{who}:</b> {text}
              </p>
            )}
          </li>
        ))}
      </ol>
      {h.rows.some((r) => r[0] === 'send') && (
        <p className="hall-end" data-tone={h.reads.length ? 'bad' : 'good'}>
          <Ear aria-hidden="true" />
          <span>
            <b>The listener knows:</b> {h.reads.length ? h.reads.join(', ') : 'nothing'}
          </span>
        </p>
      )}
    </section>
  )
}
