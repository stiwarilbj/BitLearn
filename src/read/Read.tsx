import { Fragment } from 'react'
import { Picture } from './Picture'
import { Paragraph, paragraphs } from './Text'
import { StillPart } from './Still'
import { TouchPart } from './Touch'
import type { Page } from './model'
import './read.css'
import './still.css'

export function Reading({ page, level = 1 }: { page: Page; level?: 1 | 2 }) {
  const below =
    (page.show && 'database' in page.show && page.show.database === 'sql') ||
    (page.show && 'design' in page.show && page.show.design !== 'path')
  const Title = level === 1 ? 'h1' : 'h2'
  const text = paragraphs(page.text)
  const after = Math.min(page.at ?? 1, text.length)
  return (
    <article className="rd-page">
      {!below && page.show && <Picture show={page.show} />}
      <Title>{page.title}</Title>
      <div className="rd-prose">
        {text.map((t, i) => (
          <Fragment key={i}>
            <Paragraph text={t} />
            {page.act && i === after - 1 && <TouchPart a={page.act} />}
            {page.still && i === after - 1 && <StillPart a={page.still} />}
          </Fragment>
        ))}
      </div>
      {below && page.show && <Picture show={page.show} />}
    </article>
  )
}
