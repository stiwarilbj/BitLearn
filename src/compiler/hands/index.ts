import type { Page } from '../../read/model.ts'
import bottom from './bottom.ts'
import draft from './draft.ts'
import hurry from './hurry.ts'
import know from './know.ts'
import less from './less.ts'
import light from './light.ts'
import machine from './machine.ts'
import names from './names.ts'
import running from './running.ts'
import sentences from './sentences.ts'
import top from './top.ts'
import trust from './trust.ts'
import types from './types.ts'
import words from './words.ts'

export const tries: Record<number, [Page, Page]> = {
  ...light,
  ...words,
  ...sentences,
  ...top,
  ...bottom,
  ...names,
  ...types,
  ...draft,
  ...know,
  ...less,
  ...hurry,
  ...machine,
  ...running,
  ...trust,
}
