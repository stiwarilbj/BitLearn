// Typographic quotes, except in `code`, where a curly quote would break the command.
export function curly(s: string) {
  const codes = s.match(/`[^`]*`/g) ?? []
  let i = 0
  return s
    .replace(/`[^`]*`/g, '\u0000')
    .replace(/((?:^|[\s([|=])\*{0,2})"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’')
    .replace(/\u0000/g, () => codes[i++])
}
