// Replaying the same event log makes every experiment reversible, including lost replies.
export type Experiment = {
  name: string
  goal: string
  buttons: string[]
  labels: string[]
  values: string[]
  result: string
  success: boolean
}
function board(
  name: string,
  goal: string,
  actions: string,
  labels: string,
  values: (string | number)[],
  result: string,
  success: boolean,
): Experiment {
  return {
    name,
    goal,
    buttons: actions.split('|'),
    labels: labels.split('|'),
    values: values.map(String),
    result,
    success,
  }
}
export function replay(unit: number, log: number[]): Experiment {
  switch (unit) {
    case 0: {
      let latest = 1,
        edge = 1,
        ttl = 3,
        seen = 0,
        stale = false
      for (const a of log) {
        if (a === 0) latest++
        if (a === 1) {
          if (!ttl) {
            edge = latest
            ttl = 3
          }
          seen = edge
          stale ||= seen !== latest
        }
        if (a === 2) ttl = Math.max(0, ttl - 1)
        if (a === 3) ttl = 0
      }
      return board(
        'Outdated redirect',
        'Edit the destination, catch a stale read, then make a new scan reach the current version. Each fill lasts 3 ticks.',
        'Edit target|Scan link|Tick +1|Purge edge',
        'Origin|Edge|Last scan',
        ['v' + latest, ttl ? 'v' + edge + ' · ' + ttl + ' left' : 'Empty', seen ? 'v' + seen : 'None'],
        seen && seen !== latest
          ? 'The viewer has an old destination. A purge affects the next read.'
          : stale
            ? 'The old address was served once. Check the current version.'
            : 'Edits change only the origin. The edge reuses its copy until expiry.',
        stale && seen === latest,
      )
    }
    case 1: {
      let inbox = 0,
        pending = 0,
        source = 0,
        shown = 0,
        merge = false,
        lag = false
      for (const a of log) {
        if (a === 0) {
          source++
          pending += 1000
        }
        if (a === 1) {
          pending = Math.max(0, pending - 250)
          inbox = source - Math.ceil(pending / 1000)
        }
        if (a === 2) merge = !merge
        if (a === 3) {
          shown = merge ? source : inbox
          lag ||= shown < source
        }
      }
      return board(
        'A celebrity posts',
        'Open a feed before a batch of 1,000 inbox writes finishes. Then show the new post without draining the queue. The reader is last in each batch.',
        'Publish|Write 250|Toggle merge|Open feed',
        'Latest post|Pending writes|Reader sees',
        [source, pending, shown],
        merge
          ? 'Merge on read is on. One extra lookup can recover a missing post.'
          : 'Only the materialized inbox is visible. Publishing adds work for every follower.',
        lag && shown === source && pending > 0,
      )
    }
    case 2: {
      const got = new Set<number>()
      let gaps = false,
        dups = 0
      for (const a of log) {
        if (got.has(a)) dups++
        got.add(a)
        gaps ||= got.has(1) && !got.has(0)
      }
      let cursor = 41
      while (got.has(cursor - 41)) cursor++
      return board(
        'The missing message',
        'Deliver 43 before 42, repeat a delivery and repair the gap through 44. The device starts with history through 41.',
        'Receive 42|Receive 43|Receive 44',
        'Seen IDs|Cursor|Duplicates',
        [
          [...got]
            .sort()
            .map((n) => n + 42)
            .join(', ') || 'None',
          cursor,
          dups,
        ],
        cursor < 41 + got.size
          ? 'The device buffers newer arrivals until the gap closes.'
          : 'Only a continuous prefix can advance the cursor. Replays reuse the same ID.',
        gaps && dups > 0 && cursor === 44,
      )
    }
    case 3: {
      let buffer = 4,
        speed = 8,
        stall = 0,
        low = 0,
        high = 0
      for (const a of log) {
        if (a === 2) {
          speed = speed === 8 ? 2 : 8
          continue
        }
        const wait = (a === 0 ? 8 : 32) / speed
        stall += Math.max(0, wait - buffer)
        buffer = Math.max(0, buffer - wait) + 4
        if (speed === 2 && a === 0) low++
        if (speed === 8 && a === 1) high++
      }
      return board(
        'Keep the film playing',
        'Download a 4 second HD segment on fast Wi-Fi and a smaller one on a slow link with no stalls. The buffer starts at 4 seconds.',
        'Fetch 2 Mbps|Fetch 8 Mbps|Switch link',
        'Connection|Buffered|Stalled',
        [speed + ' Mbps', buffer + ' s', stall + ' s'],
        `The next HD segment takes ${32 / speed} seconds to fetch. Playback consumes the buffer while it downloads.`,
        !!low && !!high && !stall,
      )
    }
    case 4: {
      let seat = 'Free',
        funds = 'None',
        late = false
      for (const a of log) {
        if (a === 0 && seat === 'Free' && funds === 'None') {
          seat = 'A'
          funds = 'Pending'
        }
        if (a === 1 && seat === 'A') seat = 'Free'
        if (a === 2 && seat === 'Free') seat = 'B'
        if (a === 3 && funds === 'Pending') {
          late = seat === 'B'
          funds = seat === 'A' ? 'Paid' : 'Refund due'
          if (seat === 'A') seat = 'Sold to A'
        }
        if (a === 4 && funds === 'Refund due') funds = 'Refunded'
      }
      return board(
        'The late charge',
        'Hold for A, let the hold expire and move the seat to B. Process A’s late payment without disturbing B.',
        'Hold A|Expire A|Hold B|Charge A|Refund A',
        'Seat owner|Payment A|Refunds',
        [seat, funds, funds === 'Refunded' ? 1 : 0],
        funds === 'Refund due'
          ? 'The payment is real, but A no longer owns the hold. Record compensation.'
          : 'Only the current hold token can confirm a seat. Repeated refunds are ignored.',
        late && funds === 'Refunded' && seat === 'B',
      )
    }
    case 5: {
      let sent = 0,
        receipt = false,
        uncertain = false
      for (const a of log) {
        if (a === 0 && !sent) {
          sent++
          uncertain = true
        }
        if (a === 1 && !receipt) {
          sent++
          receipt = true
        }
        if (a === 2 && sent) receipt = true
      }
      return board(
        'A lost receipt',
        'Simulate a text that went through without a receipt. Confirm the outcome with one delivery. Compare a blind retry.',
        'Lose receipt|Blind retry|Check status',
        'Provider sends|Local status|Duplicates',
        [sent, receipt ? 'Confirmed' : sent ? 'Unknown' : 'Ready', Math.max(0, sent - 1)],
        sent > 1
          ? 'The second attempt went through too. Undo and reconcile first.'
          : receipt
            ? 'The provider confirms a successful send. Further retries stop.'
            : 'A timeout can leave the actual outcome unknown.',
        uncertain && sent === 1 && receipt,
      )
    }
    case 6: {
      let live = 0,
        accepted = 0,
        rejected = 0,
        expired = false
      for (const a of log) {
        if (accepted) break
        if (a === 0 && !live) live = expired ? 2 : 1
        if (a === 1 && live === 1) {
          live = 0
          expired = true
        }
        if (a >= 2) {
          if (live === a - 1) accepted = live
          else if (live === 2 && a === 2) rejected++
        }
      }
      return board(
        'An offer in flight',
        'Send offer 1, expire it and issue a replacement. Reject the old reply before the current one arrives.',
        'Offer driver|Expire first|Accept #1|Accept #2',
        'Active token|Late rejects|Assigned',
        [accepted || !live ? 'None' : '#' + live, rejected, accepted ? '#' + accepted : 'No'],
        accepted
          ? 'Assignment is final. Later messages cannot take the driver.'
          : 'Compare each reply with the active token before assigning the driver.',
        accepted === 2 && rejected > 0,
      )
    }
    default: {
      let free = 6,
        bad = 0,
        health = 0,
        limit = false,
        drops = 0
      for (const a of log) {
        if (a === 2) limit = true
        if (a === 0) {
          const used = Math.min(free, limit ? Math.max(0, 4 - bad) : 6)
          bad += used
          free -= used
          drops += 6 - used
        }
        if (a === 1) {
          const used = Math.min(free, 2)
          health += used
          free -= used
          drops += 2 - used
        }
      }
      return board(
        'Protect the alarm',
        'An unbounded label burst arrives before two health series. Keep both health series within six total slots. Undo and try a quota.',
        'Burst of six|Send health|Cap tenant at four',
        'Tenant series|Health series|Dropped',
        [bad, health, drops],
        limit
          ? 'The quota applies to new allocations. Existing series still occupy memory.'
          : 'Capacity is first come, first served. Missing health reports can conceal an incident.',
        limit && bad === 4 && health === 2 && log.indexOf(0) < log.indexOf(1),
      )
    }
  }
}
