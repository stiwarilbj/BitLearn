const palette = ['#8cbcff', '#ffc944', '#74e5a1', '#c4a6ff', '#ff8c72']
export function LanguageArt({ index }: { index: number }) {
  const paint = (i: number) => palette[(i + index) % 5]
  const ball = (x: number, y: number, i: number) => (
    <g key={i}>
      <circle cx={x} cy={y} r={10} fill={paint(i)} />
      <circle cx={x - 3} cy={y - 3} r="2" fill="white" stroke="none" />
    </g>
  )
  const block = (x: number, y: number, w: number, h: number, i: number) => (
    <rect key={i} x={x} y={y} width={w} height={h} rx={5} fill={paint(i)} />
  )
  return (
    <svg
      className="art lm-art"
      aria-hidden
      viewBox="0 0 108 86"
      stroke="#181819"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform={index % 2 ? 'rotate(4 54 43)' : 'rotate(-4 54 43)'}>
        {
          [
            <>
              <path
                fill={paint(3)}
                d="M23 12H83Q95 12 95 25V49Q95 61 82 61H51L28 75V61H23Q12 61 12 50V23Q12 12 23 12Z"
              />
              {[0, 1, 2].map((i) => ball(31 + i * 23, 37, i))}
            </>,
            <>
              {[0, 1, 2].map((i) => block(11 + i * 31, 16, 25, 26, i))}
              <path d="M24 45v10h62V45M54 45v16" fill="none" />
              {block(29, 60, 49, 15, 4)}
            </>,
            <>
              <path d="M18 62L54 21L90 62M54 21V62" fill="none" />
              {ball(54, 20, 1)}
              {[0, 1, 2].map((i) => block(6 + i * 33, 51, 29, 22, i))}
            </>,
            <>
              {[25, 52, 39, 16].map((h, i) => block(11 + 23 * i, 70 - h, 17, h, i))}
              <path d="M9 71h91" />
            </>,
            <>
              <path d="M15 13v57h81M23 19Q39 58 89 61" fill="none" />
              {ball(26, 22, 2)}
              {ball(49, 48, 1)}
              {ball(85, 60, 0)}
            </>,
            <>
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  {block(15 + i * 4, 11 + i * 21, 70, 18, i)}
                  <path d={`M${24 + 4 * i} ${20 + i * 21}h17`} />
                </g>
              ))}
            </>,
            <>
              {Array.from({ length: 9 }, (_, i) =>
                block(23 + (i % 3) * 22, 10 + Math.floor(i / 3) * 22, 19, 19, i),
              )}
            </>,
          ][index % 7]
        }
      </g>
    </svg>
  )
}
