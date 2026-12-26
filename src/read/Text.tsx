import { createContext, use, useState, type ReactNode } from 'react'

// Definitions belong to the open course, because words like "page" mean different things.
export const Terms = createContext<Record<string, string>>({})

// Inline marks: [[term]] or [[shown text|term]], **strong**, *emphasis* and `code`.
// The star in the name of the search A* doesn't start an emphasis.
const marks = /(\bA\*|\[\[.+?\]\]|\*\*.+?\*\*|`.+?`|\*.+?\*)/
// Punctuation right after a button stays on the same line as the button.
export const stop = (s: string) => s.match(/^[.,:;?!’”)]+/)?.[0] ?? ''
// A long command breaks at its spaces, and never behind the dash of an option. The pieces are <bdi>,
// since many drawings have rules of their own for a <span>.
export const words = (s: string) =>
  s.split(/( )/).map((w, i) => (
    <bdi key={i} className={w.length < 23 && w !== ' ' ? 'rd-word' : undefined}>
      {w}
    </bdi>
  ))
function render(text: string, term: (shown: string, key: string, i: number) => ReactNode) {
  const parts = text.split(marks)
  return parts.map((s, i) => {
    if (i % 2 === 0) return parts[i - 1]?.startsWith('[[') ? s.slice(stop(s).length) : s
    if (s === 'A*') return s
    if (s.startsWith('**')) return <strong key={i}>{s.slice(2, -2)}</strong>
    if (s.startsWith('*')) return <em key={i}>{s.slice(1, -1)}</em>
    if (s.startsWith('`'))
      return (
        <code key={i} className={s.length < 23 ? 'rd-whole' : undefined}>
          {words(s.slice(1, -1))}
        </code>
      )
    const [shown, name = shown] = s.slice(2, -2).split('|')
    return (
      <span key={i} className="rd-glue">
        {term(shown, name.toLowerCase(), i)}
        {stop(parts[i + 1])}
      </span>
    )
  })
}
// Only the `code` in a text, for drawings in which a star is a star
export const Coded = ({ text }: { text: string }) => (
  <>
    {text.split(/(`[^`]+`)/).map((s, i) =>
      i % 2 ? (
        <code key={i} className={s.length < 23 ? 'rd-whole' : undefined}>
          {words(s.slice(1, -1))}
        </code>
      ) : (
        s
      ),
    )}
  </>
)
export const Inline = ({ text }: { text: string }) => <>{render(text, (shown) => shown)}</>

export function Paragraph({ text }: { text: string }) {
  const [open, toggle] = useState('')
  const terms = use(Terms)
  return (
    <>
      <p>
        {render(text, (shown, key, i) => (
          <button
            key={i}
            className="rd-term"
            aria-expanded={open === key}
            onClick={() => toggle(open === key ? '' : key)}
          >
            {shown}
          </button>
        ))}
      </p>
      {open && (
        <p className="rd-meaning" role="status">
          <b>{open[0].toUpperCase() + open.slice(1)}</b> {terms[open]}
        </p>
      )}
    </>
  )
}
export const paragraphs = (text: string) =>
  text.split(/\n\s*\n/).map((t) => t.replace(/\s+/g, ' ').trim())
export const Prose = ({ text }: { text: string }) => (
  <div className="rd-prose">
    {paragraphs(text).map((t, i) => (
      <Paragraph key={i} text={t} />
    ))}
  </div>
)
