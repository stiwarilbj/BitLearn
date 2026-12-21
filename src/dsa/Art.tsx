import type { Interview } from './model'

const palette = ['#55d89a', '#69b3ff', '#ffd13e', '#ff8675', '#b6a0ff']
export function InterviewArt({ lesson }: { lesson: Interview }) {
  const i = lesson.id - 185
  const fill = (n: number) => palette[(n + i) % palette.length]
  const rect = (x: number, y: number, w: number, h: number, j: number) => (
    <rect key={j} x={x} y={y} width={w} height={h} rx={4} fill={fill(j)} />
  )
  const dot = (x: number, y: number, j: number) => (
    <g key={j}>
      <circle cx={x} cy={y} r="10" fill={fill(j)} />
      <circle cx={x - 3} cy={y - 3} r="2.7" fill="#fff" stroke="none" />
    </g>
  )
  const kind = lesson.board.kind
  const variant =
    kind === 'row'
      ? i % 4
      : kind === 'bars'
        ? 4
        : kind === 'tree' || kind === 'graph'
          ? 5
          : kind === 'grid'
            ? 6
            : kind === 'links'
              ? 2
              : 7
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 108 86"
      className="art dsa-art"
      stroke="#141418"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="3.2"
    >
      <g transform={i % 2 ? 'rotate(5 54 43)' : 'rotate(-5 54 43)'}>
        {variant === 0 ? (
          <>
            <path d="M22 25V15H86V25" fill="none" />
            {[0, 1, 2].map((j) => rect(10 + 31 * j, 32, 26, 32, j))}
            <path d="m17 47 5 5 7-10m50 5 5 5 7-10" fill="none" />
          </>
        ) : variant === 1 ? (
          <>
            {[0, 1, 2].map((j) => rect(16 + j * 4, 18 + j * 15, 65, 23, j))}
            <path d="M28 26h18M32 41h18M36 58h18" />
          </>
        ) : variant === 2 ? (
          <>
            <path d="m22 48 32-27 32 27-32 18Z" fill="none" />
            {dot(21, 48, 0)}
            {dot(54, 20, 1)}
            {dot(87, 48, 2)}
            {dot(54, 66, 3)}
          </>
        ) : variant === 3 ? (
          <>
            <path d="M21 12v58h72M21 60l21-22 20 10 24-30" fill="none" />
            {dot(42, 38, 0)}
            {dot(62, 48, 1)}
            {dot(86, 18, 2)}
          </>
        ) : variant === 4 ? (
          <>
            {[27, 48, 36, 59].map((h, j) => rect(14 + 21 * j, 72 - h, 16, h, j))}
            <path d="M10 73h88" />
          </>
        ) : variant === 5 ? (
          <>
            <path d="m18 67 16-25 20-25 22 25 14 25M34 42l18 25" fill="none" />
            {dot(54, 17, 0)}
            {dot(34, 42, 1)}
            {dot(76, 42, 2)}
            {dot(18, 67, 3)}
            {dot(52, 67, 4)}
            {dot(90, 67, 5)}
          </>
        ) : variant === 6 ? (
          <>
            {Array.from({ length: 9 }, (_, j) =>
              rect(22 + 22 * (j % 3), 10 + 22 * Math.floor(j / 3), 19, 19, j),
            )}
          </>
        ) : (
          <>{[0, 1, 2].map((j) => rect(10 + 13 * j, 10 + 23 * j, 59, 17, j))}</>
        )}
      </g>
    </svg>
  )
}
