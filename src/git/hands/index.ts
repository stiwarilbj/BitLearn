import type { Page } from '../../read/model.ts'
import songs from './songs.ts'

// The two hands-on pages of every lesson
export const tries: Record<number, [Page, Page]> = { ...songs }
