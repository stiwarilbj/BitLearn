export const rounds = [
  {
    title: 'A URL Shortener',
    name: 'Linklet',
    slug: 'short-links',
    brief:
      'Design short links for a concert promoter. Fans scan the same printed code, but the promoter can update the destination.',
    path: ['Scan', 'Edge cache', 'Link store'],
    unit: 'lookups/s',
    base: 1200,
    rate: 350,
    relief: 80,
    lever: 'Cache hits',
    twist: 'A canceled show must disappear within one minute. What can you still cache?',
    pitch:
      'Keep the mapping in a durable store indexed by slug. Cache reads close to fans, bound freshness by the removal deadline and purge on edits. Recheck access before serving stale entries. Capacity-test a cold cache before launch.',
  },
  {
    title: 'A Social Feed',
    name: 'Ripple',
    slug: 'social-feed',
    brief:
      'Build a home feed for a campus network. Most users follow classmates, and almost everyone follows the athletics account.',
    path: ['Feed opens', 'Timeline cache', 'Post readers'],
    unit: 'reads/s',
    base: 2400,
    rate: 500,
    relief: 60,
    lever: 'Prebuilt reads',
    twist:
      'The team wins a final and one author gains a million followers. Does your write path survive?',
    pitch:
      'Append the original post once. Queue inbox updates for ordinary authors and merge celebrity posts on read. Use a stable cursor, recheck visibility at delivery and measure both publish lag and read latency.',
  },
  {
    title: 'Group Chat',
    name: 'Lantern',
    slug: 'group-chat',
    brief:
      'Design a chat service for traveling teams. Members often lose signal and expect the same history on a phone and a laptop.',
    path: ['Messages', 'Online delivery', 'Catch-up queue'],
    unit: 'events/s',
    base: 1800,
    rate: 400,
    relief: 50,
    lever: 'Delivered live',
    twist: 'A gateway restarts just after accepting a send. How does the sender know what happened?',
    pitch:
      'Assign a client token, append once per token to a durable room log, then acknowledge. Reconnect from each device’s last continuous sequence. Deliveries can repeat, so merge by message ID and monitor the oldest gap.',
  },
  {
    title: 'Video on Demand',
    name: 'Reel',
    slug: 'video-streaming',
    brief:
      'Build video playback for an online festival. Viewers arrive together for a premiere, on connections that vary minute by minute.',
    path: ['Players', 'Regional CDN', 'Origin'],
    unit: 'MB/s',
    base: 3200,
    rate: 600,
    relief: 80,
    lever: 'Edge hits',
    twist:
      'Most viewers jump to the same scene. Which measurements distinguish a cold edge from poor connections?',
    pitch:
      'Upload in resumable parts, encode aligned segments, then publish a versioned manifest. Compare edge misses and origin bytes with per-region buffer stalls. Warm popular segments and keep lower bitrates available.',
  },
  {
    title: 'Concert Ticket Sales',
    name: 'Encore',
    slug: 'ticket-sales',
    brief:
      'Sell reserved seats for a stadium concert. Thousands of fans arrive together, and two buyers must never own the same seat.',
    path: ['Attempts', 'Waiting room', 'Seat writers'],
    unit: 'attempts/s',
    base: 2000,
    rate: 300,
    relief: 70,
    lever: 'Held at gate',
    twist: 'Payment succeeded just as the hold expired. What do you tell each customer?',
    pitch:
      'Let one transactional seat record decide ownership. Check the hold token and expiry before capture when possible. If money moved without a valid seat, record a refund and reconcile it by payment ID. Show pending until verified.',
  },
  {
    title: 'Notification Delivery',
    name: 'Beacon',
    slug: 'notifications',
    brief:
      'Send parcel updates over push, email and text. Customers set quiet hours and some updates become useless after delivery.',
    path: ['Updates', 'Coalescer', 'Send workers'],
    unit: 'jobs/s',
    base: 1500,
    rate: 250,
    relief: 60,
    lever: 'Redundant jobs',
    twist: 'The text provider times out during a storm. Can you promise one message per person?',
    pitch:
      'Persist intent with the order change. Recheck consent before sending, deduplicate by event and channel, and reconcile ambiguous sends with the provider. Bound retries by expiry. A provider receipt alone cannot prove a person read a message.',
  },
  {
    title: 'Ride Dispatch',
    name: 'Hail',
    slug: 'ride-dispatch',
    brief:
      'Match riders to nearby drivers at a busy airport. Drivers keep moving and an offer can expire while the phone is offline.',
    path: ['Candidates', 'Cell filter', 'Route engine'],
    unit: 'routes/s',
    base: 2800,
    rate: 500,
    relief: 70,
    lever: 'Pruned routes',
    twist:
      'A freeway closure splits the airport. How do you avoid assigning a nearby driver who is twenty minutes away?',
    pitch:
      'Use fresh cells for candidate generation, include adjacent cells, then compare road travel times for a small set. Reserve a driver with a conditional write and a deadline. Track missed pickups and expand the search when needed.',
  },
  {
    title: 'A Metrics Pipeline',
    name: 'Pulse',
    slug: 'metrics-pipeline',
    brief:
      'Build live dashboards and alerts for a fleet of online stores. Engineers need fast incident detection and long-term trend reports.',
    path: ['Samples', 'Local rollups', 'Ingest nodes'],
    unit: 'samples/s',
    base: 3600,
    rate: 600,
    relief: 60,
    lever: 'Samples combined',
    twist:
      'One tenant adds a unique order ID to every measurement. How do you protect other tenants and keep alerts useful?',
    pitch:
      'Cap active series per tenant, route order detail to logs and keep low-cardinality error counters on a reserved path. Check data age alongside error rate. Surface gaps explicitly, then replay buffered events with stable IDs.',
  },
]
export const designUnits = rounds.map((r) => r.title)
export const designLinks = [[1, 3, 4], [2, 5], [5, 6], [7], [5, 6], [7], [7], []]
export const labIndex = (slug?: string) => rounds.findIndex((r) => r.slug === slug)
export function traffic(
  unit: number,
  demand: number,
  reduction: number,
  nodes: number,
  outage: boolean,
) {
  const { rate } = rounds[unit]
  const work = Math.round((demand * (100 - reduction)) / 100)
  const active = Math.max(0, nodes - Number(outage))
  const capacity = active * rate
  return {
    work,
    active,
    capacity,
    served: Math.min(capacity, work),
    excess: Math.max(0, work - capacity),
  }
}
