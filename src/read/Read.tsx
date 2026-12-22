import { useState } from 'react'
import { Figure, VisualDemo } from '../llm/Visual'
import { glossary } from './glossary'
import { Illustration } from './Art'
import { Live } from './Live'
import type { Page, Show } from './model'
import './read.css'

// Inline marks: [[term]] or [[shown text|term]], **strong**, *emphasis* and `token`.
const marks = /(\[\[.+?\]\]|\*\*.+?\*\*|\*.+?\*|`.+?`)/
function Paragraph({ text }: { text: string }) {
  const [open, toggle] = useState('')
  return (
    <>
      <p>
        {text.split(marks).map((s, i) => {
          if (i % 2 === 0) return s
          if (s.startsWith('**')) return <strong key={i}>{s.slice(2, -2)}</strong>
          if (s.startsWith('*')) return <em key={i}>{s.slice(1, -1)}</em>
          if (s.startsWith('`')) return <code key={i}>{s.slice(1, -1)}</code>
          const [shown, term = shown] = s.slice(2, -2).split('|')
          const key = term.toLowerCase()
          return (
            <button
              key={i}
              className="rd-term"
              aria-expanded={open === key}
              onClick={() => toggle(open === key ? '' : key)}
            >
              {shown}
            </button>
          )
        })}
      </p>
      {open && (
        <p className="rd-meaning" role="status">
          <b>{open[0].toUpperCase() + open.slice(1)}</b> {glossary[open]}
        </p>
      )}
    </>
  )
}
function Picture({ show }: { show: Show }) {
  if ('art' in show)
    return (
      <div className={'rd-art rd-' + show.art + '-wrap'}>
        <Illustration a={show} />
      </div>
    )
  if ('widget' in show) return <Live w={show} />
  if ('mode' in show) return <VisualDemo d={show} />
  return (
    <div className="lm-demo">
      <Figure frame={show} />
    </div>
  )
}
export const Prose = ({ text }: { text: string }) => (
  <div className="rd-prose">
    {text.split(/\n\s*\n/).map((t, i) => (
      <Paragraph key={i} text={t.replace(/\s+/g, ' ').trim()} />
    ))}
  </div>
)
export function Reading({ page }: { page: Page }) {
  return (
    <article className="rd-page">
      {page.show && <Picture show={page.show} />}
      <h1>{page.title}</h1>
      <Prose text={page.text} />
    </article>
  )
}
