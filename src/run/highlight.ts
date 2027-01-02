import type { Lang } from './model'

// Splits code into colored pieces, line by line.
export type Piece = [kind: '' | 'c' | 's' | 'n' | 'k' | 'f' | 'v', text: string]
const words = (s: string) => new Set(s.split(' '))
const keys: Record<
  Exclude<Lang, 'threads' | 'gpu' | 'flow' | 'cluster' | 'shapes' | 'steps' | 'hall'>,
  Set<string>
> = {
  python: words(
    'and as assert async await break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return True False try while with yield',
  ),
  js: words(
    'async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield',
  ),
  sql: words(
    'select from where and or not in is null join left right inner outer on group by order having limit offset as distinct insert into values update set delete create table index unique primary key references begin commit rollback transaction union all exists between like case when then else end asc desc with recursive over partition explain query plan check default view trigger savepoint to release integer text real',
  ),
  c: words(
    'int char long short float double void unsigned signed struct const static bool size_t uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t typedef enum if else for while do switch case default break continue return sizeof NULL true false __global__ __device__ __host__ __shared__ __constant__ nullptr new auto',
  ),
  shell: words('for in do done if then else fi while exit export cd'),
  html: words(''),
  minnow: words('let fn return if else while repeat true false'),
  docker: words(
    'FROM AS RUN COPY ADD WORKDIR CMD ENTRYPOINT ENV ARG EXPOSE USER HEALTHCHECK LABEL VOLUME STOPSIGNAL SHELL',
  ),
  yaml: words('true false null yes no'),
}
const rules: Record<
  Exclude<Lang, 'threads' | 'gpu' | 'flow' | 'cluster' | 'shapes' | 'steps' | 'hall'>,
  RegExp
> = {
  docker:
    /(^\s*#.*)|("(?:\\.|[^"\\\n])*"?|'[^'\n]*'?)|((?<![\w.:/@-])\d+(?![\w.-]))|([A-Za-z_][\w-]*)/gm,
  yaml: /((?<=^|\s)#.*)|("(?:\\.|[^"\\\n])*"?|(?<![\w])'[^'\n]*'?)|((?<![\w.:/-])\d[\d.]*(?:m|Ki|Mi|Gi|%|s)?(?![\w.:-]))|([A-Za-z_][\w./-]*)/gm,
  python:
    /(#.*)|([fr]?"""[^]*?"""|[fr]?"(?:\\.|[^"\\\n])*"?|[fr]?'(?:\\.|[^'\\\n])*'?)|(\b\d[\d_.]*(?:e[-+]?\d+)?\b)|([A-Za-z_]\w*)/g,
  js: /(\/\/.*|\/\*[^]*?(?:\*\/|$))|(`(?:\\.|[^`\\])*`?|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b(?:0x[\da-f]+|\d[\d_.]*(?:e[-+]?\d+)?)n?\b)|([A-Za-z_$][\w$]*)/gi,
  sql: /(--.*|\/\*[^]*?(?:\*\/|$))|('(?:''|[^'])*'?)|(\b\d[\d.]*\b)|([A-Za-z_]\w*)/g,
  c: /(\/\/.*|\/\*[^]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b(?:0x[\da-f]+|\d[\d.]*(?:e[-+]?\d+)?)[ulf]*\b)|(#\s*\w+|[A-Za-z_]\w*)/gi,
  shell:
    /((?<=^|\s)#.*)|("(?:\\.|[^"\\])*"?|'[^']*'?)|((?<![\w.-])\d+(?![\w.-]))|(\$\{?\w+\}?|[A-Za-z_][\w-]*)/gm,
  minnow: /(\/\/.*)|("[^"\n]*"?)|(\b\d+\b)|([A-Za-z_]\w*)/g,
  html: /(<!--[^]*?(?:-->|$)|\/\*[^]*?(?:\*\/|$)|(?<=^|\s)\/\/.*)|("[^"\n]*"?|'[^'\n]*'?)|((?<![\w-])\d[\d.]*(?:px|em|rem|%|fr|ms|s|vw|vh)?(?![\w-]))|(<\/?[\w-]+|\/?>|[A-Za-z][\w-]*(?=\s*[:=]))/gm,
}
export function pieces(code: string, of: Lang): Piece[][] {
  const lang =
    of === 'threads' || of === 'cluster' || of === 'shapes' || of === 'steps' || of === 'hall'
      ? 'python'
      : of === 'gpu'
        ? 'c'
        : of === 'flow'
          ? 'yaml'
          : of
  const out: Piece[][] = [[]]
  const push = (kind: Piece[0], text: string) =>
    text.split('\n').forEach((s, i) => {
      if (i) out.push([])
      if (s) out.at(-1)!.push([kind, s])
    })
  let at = 0
  for (const m of code.matchAll(rules[lang])) {
    push('', code.slice(at, m.index))
    at = m.index + m[0].length
    const w = m[4]
    push(
      m[1]
        ? 'c'
        : m[2]
          ? 's'
          : m[3]
            ? 'n'
            : lang === 'html'
              ? w[0] === '<' || w.endsWith('>')
                ? 'k'
                : 'f'
              : lang === 'yaml' && /^:(\s|$)/.test(code.slice(at, at + 2))
                ? 'f'
                : w[0] === '$' && lang === 'shell'
                  ? 'v'
                  : w[0] === '#' || keys[lang].has(lang === 'sql' ? w.toLowerCase() : w)
                    ? 'k'
                    : /^\s*\(/.test(code.slice(at, at + 3))
                      ? 'f'
                      : '',
      m[0],
    )
  }
  push('', code.slice(at))
  return out
}
