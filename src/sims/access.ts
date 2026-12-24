// Pages that are operated without a mouse, heard instead of seen, or squeezed into a small window.
export type Thing = { name: string; x: number; y: number; w: number; kind: 'link' | 'button' | 'field' }
export const things: Thing[] = [
  { name: 'Home', x: 14, y: 14, w: 62, kind: 'link' },
  { name: 'Shoes', x: 84, y: 14, w: 62, kind: 'link' },
  { name: 'Sale', x: 154, y: 14, w: 62, kind: 'link' },
  { name: 'Help', x: 224, y: 14, w: 62, kind: 'link' },
  { name: 'Cart', x: 324, y: 14, w: 62, kind: 'link' },
  { name: 'Size', x: 210, y: 96, w: 110, kind: 'field' },
  { name: 'Amount', x: 210, y: 142, w: 110, kind: 'field' },
  { name: 'Buy now', x: 210, y: 192, w: 140, kind: 'button' },
  { name: 'Reviews', x: 14, y: 240, w: 90, kind: 'link' },
]
export const buy = 7
// The order in which the Tab key visits a page. Number -1 is the link that skips the menu.
export function tabs(o: { skip: boolean; real: boolean; order: boolean }) {
  const all = o.order ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [5, 0, 8, 1, 6, 2, 4, 3, 7]
  return [...(o.skip ? [-1] : []), ...all.filter((i) => o.real || i !== buy)]
}
export type Walk = { at: number; presses: number; bought: boolean }
export function key(w: Walk, k: 'tab' | 'back' | 'enter', list: number[]): Walk {
  if (w.bought) return w
  const presses = w.presses + 1,
    here = list.indexOf(w.at)
  if (k === 'enter') {
    if (w.at === -1) return { ...w, at: -2, presses }
    return { ...w, presses, bought: w.at === buy }
  }
  // After the skip link, the next stop is the first one in the main part.
  if (w.at === -2) {
    const next = list.filter((i) => i >= 5)
    return { ...w, presses, at: k === 'tab' ? next[0] : -1 }
  }
  const step = k === 'tab' ? here + 1 : here < 0 ? list.length - 1 : here - 1
  return { ...w, presses, at: list[(step + list.length) % list.length] }
}
export const detour = (list: number[]) =>
  Math.round(
    list
      .filter((i) => i >= 0)
      .slice(1)
      .reduce((n, i, k) => {
        const a = things[list.filter((i) => i >= 0)[k]],
          b = things[i]
        return n + Math.hypot(a.x - b.x, a.y - b.y)
      }, 0),
  )

export type Fix = 'alt' | 'button' | 'link' | 'label' | 'heading'
export type Spoken = { what: string; bad: string; good: string; fix?: Fix; head?: 'bad' | 'good' }
// A recipe page, as a screen reader says it, before and after each repair
export const spoken: Spoken[] = [
  { what: 'The title', bad: 'Heading level 1. Pancakes', good: '', head: 'bad' },
  {
    what: 'The photo',
    bad: 'Image. IMG underscore 4 0 7 7 dot jpeg',
    good: 'Image. A stack of pancakes with blueberries',
    fix: 'alt',
  },
  { what: 'The heart', bad: 'Button', good: 'Button. Save this recipe', fix: 'button' },
  {
    what: 'Bold text',
    bad: 'Ingredients',
    good: 'Heading level 2. Ingredients',
    fix: 'heading',
    head: 'good',
  },
  { what: 'A paragraph', bad: '2 cups of flour, 2 eggs, 1 cup of milk', good: '' },
  { what: 'Bold text', bad: 'Steps', good: 'Heading level 2. Steps', fix: 'heading', head: 'good' },
  { what: 'A link', bad: 'Link. Click here', good: 'Link. Video: how to flip a pancake', fix: 'link' },
  { what: 'The field', bad: 'Edit text', good: 'Your comment. Edit text', fix: 'label' },
]
export function heard(fixed: Fix[], jump: boolean) {
  const lines = spoken.map((s) => {
    const done = !!s.fix && fixed.includes(s.fix)
    return {
      ...s,
      text: done ? s.good : s.bad,
      unclear: !!s.fix && !done,
      heading: s.head === 'bad' || (s.head === 'good' && done),
    }
  })
  const list = jump ? lines.filter((l) => l.heading) : lines
  const words = list.reduce((n, l) => n + l.text.split(' ').length, 0)
  return {
    lines: list,
    unclear: lines.filter((l) => l.unclear).length,
    heads: lines.filter((l) => l.heading).length,
    seconds: Math.round(words / 2.6),
  }
}

export type Way = 'fixed' | 'shrink' | 'flow'
// A page with six cards. `fixed` was drawn for a wide screen, `shrink` squeezes the same columns, and
// `flow` puts as many cards into a row as fit.
export function layout(width: number, way: Way, zoom: number, menu: boolean) {
  const em = 16 * (zoom / 100),
    pad = 16,
    gap = 16
  const page = way === 'fixed' ? Math.max(width, 960) : width
  const least = 14 * em
  const columns =
    way === 'flow'
      ? Math.max(1, Math.floor((page - 2 * pad + gap) / (Math.min(least, page - 2 * pad) + gap)))
      : 3
  const card = (page - 2 * pad - (columns - 1) * gap) / columns
  // The longest word of a card needs this much room.
  const word = 7.2 * em
  const links = 24.5 * em
  const bar = menu && links > page - 2 * pad ? 3 * em : links
  const needs = Math.max(
    page,
    columns * Math.max(card, word) + (columns - 1) * gap + 2 * pad,
    bar + 2 * pad,
  )
  return {
    page,
    columns: Math.min(columns, 6),
    card: Math.round(card),
    spill: Math.max(0, Math.round(needs - width)),
    folded: menu && links > page - 2 * pad,
  }
}

export type Grip = 'right' | 'left' | 'both'
// A phone as a grid of 3 columns and 6 rows. The number says how easy a spot is for the thumb: 2 is
// comfortable, 1 is a stretch, 0 needs a new grip.
export function thumb(column: number, row: number, grip: Grip, large: boolean) {
  const far = (side: number) => {
    const x = Math.abs(column - side) * (large ? 1.18 : 1),
      y = Math.abs(row - 4.3) * (large ? 1.16 : 1)
    // Right next to the palm, the thumb has to bend.
    return Math.hypot(x - 0.7, y) + (x < 0.5 && row > 4 ? 0.5 : 0)
  }
  const d = grip === 'both' ? Math.min(far(0), far(2)) : far(grip === 'right' ? 2 : 0)
  return d < 1.75 ? 2 : d < 3.1 ? 1 : 0
}

export const tongues = {
  en: { name: 'English', tag: 'en-US', words: ['Settings', 'Notifications', 'Save', 'Cancel', 'Share'] },
  de: {
    name: 'German',
    tag: 'de-DE',
    words: ['Einstellungen', 'Benachrichtigungen', 'Speichern', 'Abbrechen', 'Teilen'],
  },
  fi: {
    name: 'Finnish',
    tag: 'fi-FI',
    words: ['Asetukset', 'Ilmoitukset', 'Tallenna', 'Peruuta', 'Jaa'],
  },
  es: {
    name: 'Spanish',
    tag: 'es-ES',
    words: ['Ajustes', 'Notificaciones', 'Guardar', 'Cancelar', 'Compartir'],
  },
  ar: { name: 'Arabic', tag: 'ar-EG', words: ['الإعدادات', 'الإشعارات', 'حفظ', 'إلغاء', 'مشاركة'] },
  ja: { name: 'Japanese', tag: 'ja-JP', words: ['設定', '通知', '保存', 'キャンセル', '共有'] },
}
export type Tongue = keyof typeof tongues
// Roughly how wide a word is, in the width of one average letter
export const wide = (s: string) =>
  [...s].reduce((n, c) => n + (/[぀-ヿ一-鿿]/.test(c) ? 1.9 : /[؀-ۿ]/.test(c) ? 0.85 : 1), 0)
export const fits = (s: string, room: number) => wide(s) <= room
