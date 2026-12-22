import type { Board } from '../model.ts'
import { board } from '../../read/model.ts'

// The course’s own boards, written in one line: row('4 2 6', [1]) lights up index 1.
const draw =
  (kind: Board['kind'], more: Partial<Board> = {}) =>
  (s: string, lit: number[] = [], order = false) =>
    board({ kind, cells: s.split(' '), caption: '', ...more }, lit, order)
export const row = draw('row')
export const tall = draw('bars')
export const tree = draw('tree')
export const chain = draw('links')
export const spans = draw('intervals')
export const squares = (columns: number, s: string, lit?: number[], order?: boolean) =>
  draw('grid', { columns })(s, lit, order)
// Edges are pairs of indices: net('A B C D', '01 12').
export const net = (s: string, edges: string, lit?: number[], order?: boolean, directed = false) =>
  draw('graph', { edges: edges.split(' ').filter(Boolean), directed })(s, lit, order)
