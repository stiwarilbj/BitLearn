// Small deterministic machines. No operating system calls leave the browser.
export function readPlan(size: number, buffer: number, cap: number) {
  let left = size
  const returns: number[] = []
  while (left > 0) {
    const n = Math.min(buffer, cap, left)
    if (n <= 0) throw new RangeError('Read limits must be positive')
    returns.push(n)
    left -= n
  }
  return [...returns, 0]
}
export type Child = { pid: number; image: string; status: number | null }
export function family(children: Child[], command: string, pid: number) {
  if (command === 'fork') return [...children, { pid, image: 'shell', status: null }]
  if (command === 'wait') return children.filter((c) => c.pid !== pid || c.status === null)
  return children.map((c) =>
    c.pid !== pid || c.status !== null
      ? c
      : command === 'exec'
        ? { ...c, image: 'worker' }
        : { ...c, status: command === 'fail' ? 7 : 0 },
  )
}
export function handles(offsets: number[], shared: boolean, fd: number) {
  const next = Math.min(12, offsets[fd] + 3)
  return offsets.map((value, i) => (shared || i === fd ? next : value))
}
export function file(names: number, readers: number) {
  return names ? 'Named' : readers ? 'Held open' : 'Released'
}
export const emptyPipe = {
  queue: '',
  writers: 2,
  next: 0,
  message: 'Two writers share a six-byte pipe.',
}
export function pipe(state: typeof emptyPipe, action: string) {
  const { queue, writers, next } = state
  if (action === 'Close writer')
    return {
      ...state,
      writers: Math.max(0, writers - 1),
      message:
        writers === 1 ? 'No writers remain. Read to drain the pipe.' : 'One write end is still open.',
    }
  if (action === 'Send pair') {
    if (!writers || queue.length > 4)
      return {
        ...state,
        message: writers
          ? 'Blocked. Read to free two slots, then send again.'
          : 'Both write ends have closed.',
      }
    const pair = String.fromCharCode(65 + (next % 26), 65 + ((next + 1) % 26))
    return { ...state, queue: queue + pair, next: next + 2, message: 'Wrote ' + pair + ' together.' }
  }
  if (!queue)
    return {
      ...state,
      message: writers
        ? 'Waiting. A writer can still send more data.'
        : 'EOF. No data and no writers remain.',
    }
  return {
    ...state,
    queue: queue.slice(2),
    message: 'Read ' + queue.slice(0, 2) + '. The remaining bytes move forward.',
  }
}
// A weighted virtual-time illustration, independent of Linux scheduler version.
export function service(a: number, b: number, count: number, sleep: boolean) {
  let left = 0,
    right = 0
  const schedule = Array.from({ length: count }, (_, i) => {
    if ((sleep && i >= 4 && i < 10) || left * b <= right * a) {
      left++
      return 'A'
    }
    right++
    return 'B'
  })
  return { left, right, schedule }
}
export function memory(written: number[], index: number) {
  return written.includes(index) ? written : [...written, index]
}
export const socket = {
  bytes: 0,
  pending: false,
  turns: 0,
  report: 'Push a burst to make the socket readable.',
}
export function notify(s: typeof socket, action: string, edge: boolean) {
  if (action === 'Push 8 bytes')
    return { ...s, bytes: s.bytes + 8, pending: true, report: 'Data arrived. One callback is ready.' }
  if (action === 'Wait again')
    return {
      ...s,
      report: s.pending
        ? 'Ready. Run the next callback.'
        : s.bytes
          ? 'Stalled. Bytes remain without a pending event.'
          : 'Idle. The queue is empty.',
    }
  const bytes = action === 'Drain to EAGAIN' ? 0 : Math.max(0, s.bytes - 3)
  return {
    bytes,
    turns: s.turns + 1,
    pending: !edge && bytes > 0,
    report: bytes
      ? edge
        ? 'No new edge is guaranteed. Try waiting again.'
        : 'Level readiness schedules another callback.'
      : 'Drained. A further read would return EAGAIN.',
  }
}
export const permissions = (request: number, mask: number) => request & ~mask & 511
export function quota(workers: number, budget: number, elapsed: number) {
  const active = Math.min(100, budget / workers)
  const periods = Math.floor(elapsed / 100),
    phase = elapsed % 100
  const runtime = periods * active + Math.min(active, phase)
  return { active, spent: runtime * workers, waiting: elapsed - runtime, phase }
}
