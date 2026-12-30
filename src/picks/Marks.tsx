// Small cover illustrations live with the lazy-loaded studio.
const drawings = [
  <>
    <path fill="#ffdb59" d="M16 18a8 8 0 1 1 4 4l-3 3h-4v4H6v-6z" />
    <circle cx="25" cy="11" r="2" fill="white" />
  </>,
  <>
    <path fill="#fdf2c9" d="M7 30V7h21v23M3 30h30" />
    <path fill="#ff6858" d="M9 30V7l14-3v29z" />
    <circle cx="19" cy="19" r="1" />
  </>,
  <>
    <path d="M22 23l8 8" strokeWidth="7" />
    <path d="M22 23l8 8" stroke="#fc8d65" strokeWidth="3" />
    <circle cx="14" cy="14" r="10.5" fill="#c0edff" />
    <path d="M8 14q1-5 6-6" stroke="white" strokeWidth="3" />
    <path d="M16 14v5m-2-3h4" />
  </>,
  <>
    <path d="M12 25l-6 7m18-7 6 7M10 30h16" />
    <rect x="7" y="4" width="22" height="22" rx="5" fill="#fff5e7" />
    <rect x="10" y="8" width="16" height="8" rx="1" fill="#62b7da" />
    <path d="M18 8v8M12 21h1m10 0h1" strokeWidth="3" />
  </>,
  <>
    <circle cx="9" cy="10" r="5" fill="#ffcf4b" />
    <path d="M2 29l10-15 4 5 6-12 12 22z" fill="#5684b0" />
    <path d="M16 19l6-12 6 11-4-2-2 4-3-4z" fill="white" />
  </>,
  <>
    <path d="M18 18v14m0-1Q7 30 6 22q10 0 12 9zm0 0q11-1 12-9-10 0-12 9" fill="#72dda9" />
    <path fill="#fff2fb" d="M18 8c8-11 15 0 6 4 10 6 0 13-6 5-7 8-16 1-6-5-9-4-2-15 6-4z" />
    <circle cx="18" cy="12" r="3" fill="#ffd34b" />
  </>,
  <>
    <path fill="white" d="M3 24l9-18 5 7 6-8 10 19z" />
    <path fill="#55c6eb" d="M3 24h30l-6 7H10zM12 6l1 10 4-3 3 11" />
  </>,
  <>
    <path fill="#ffdb68" d="M4 30V9l5 3 4-3v9h10V5l4 3 5-3v25z" />
    <path fill="#fff6e1" d="M14 30v-5a4 4 0 0 1 8 0v5zM8 18h1m18-3h1" />
  </>,
  <>
    <path d="M18 4v16H6z" fill="#fff8e9" />
    <path d="M22 10v10h9zM4 23h28l-6 7H11z" fill="#ff926c" />
    <path d="M2 30q4-4 8 0t8 0 8 0 8 0" stroke="#164581" fill="none" />
  </>,
  <>
    <circle cx="18" cy="18" r="11" fill="#ffc15a" />
    <path d="M8 16C-9 32 18 25 29 17Q40 8 26 10" fill="none" />
    <circle cx="29" cy="5" r="2" fill="white" />
  </>,
]
export function BookMark({ id }: { id: number }) {
  return (
    <svg
      viewBox="0 0 36 36"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeWidth="2"
      fill="none"
      aria-hidden
    >
      {drawings[id]}
    </svg>
  )
}
export function Heart({ size, fill }: { size: number; fill: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden>
      <path
        d="M10 17C-7 6 6-2 10 5c4-7 17 1 0 12z"
        stroke="currentColor"
        strokeWidth="1.7"
        fill={fill}
        strokeLinejoin="round"
      />
    </svg>
  )
}
