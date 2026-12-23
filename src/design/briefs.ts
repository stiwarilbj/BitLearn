// These are fictional product requirements. Each question reveals new information.
export const briefs = [
  [
    [
      'Can owners edit a link?',
      'Yes. Only the owner may update it. Printed links live for years, and takedowns must reach every serving location within one minute.',
    ],
    [
      'How uneven is the traffic?',
      'Plan for 6,000 scans per second at launch, 20 creations per second and a single link receiving half the scans. Aim for 99% of redirects under 100 ms.',
    ],
    [
      'How accurate must counts be?',
      'Counts appear in a dashboard within five minutes. They are estimates for promoters. They never determine a bill.',
    ],
  ],
  [
    [
      'What kind of feed?',
      'Start with the newest eligible posts first. Return 25 at a time and let people scroll without losing their place.',
    ],
    [
      'How large is the audience?',
      'A typical writer has 300 followers. One public account has one million. The busiest minute sees 2,400 feed opens each second.',
    ],
    [
      'Can old items linger?',
      'New items can take ten seconds to arrive. Private items must disappear from future reads as soon as permission changes.',
    ],
  ],
  [
    [
      'What ordering is required?',
      'One consistent order per room. A message may reach different devices at different times. Every device must eventually reconstruct the same room log.',
    ],
    [
      'What is the load?',
      'Expect 48,000 open connections, 400 new messages per second and rooms of up to 500 people. Keep the last 30 days of history available.',
    ],
    [
      'What does sent mean?',
      'The sender may disconnect after confirmation without losing the message. A separate signal reports arrival on a recipient device.',
    ],
  ],
  [
    [
      'Is the premiere live?',
      'No. Each film is uploaded ahead of time. Publish only verified versions, with at least two playback qualities.',
    ],
    [
      'How many viewers arrive?',
      'At the peak, 8,000 people each watch at an average 4 Mbps. That is 32 Gbps, or 4,000 MB/s before overhead.',
    ],
    [
      'What would viewers notice?',
      'Target startup under two seconds for 95% of plays. A temporary reduction in quality is preferable to freezing during a scene.',
    ],
  ],
  [
    [
      'Can fans choose exact seats?',
      'Yes. Families can reserve up to four neighboring seats as one group. Holds last four minutes and payment may arrive late.',
    ],
    [
      'How big is the sale?',
      'There are 50,000 seats and 100,000 waiting fans. The ticket store supports 300 reservation attempts per second per writer.',
    ],
    [
      'Which guarantee wins?',
      'One final owner per seat, even during an outage. It is acceptable to pause admission. Keep an auditable record of every charge and refund.',
    ],
  ],
  [
    [
      'How urgent are updates?',
      'Locker codes expire after two minutes. Routine location updates can wait ten minutes or be replaced by newer information.',
    ],
    [
      'What are the limits?',
      'Expect 1,500 updates per second at peak. One text provider permits 40 requests per second with 120 saved burst tokens.',
    ],
    [
      'Can we assume delivery?',
      'Provider acceptance does not prove delivery. Reconcile uncertain sends when the provider supports status lookup and avoid sending obsolete codes.',
    ],
  ],
  [
    [
      'How do we choose a driver?',
      'Minimize estimated pickup time on open roads. Discard observations over ten seconds old. An offer stays valid for twelve seconds.',
    ],
    [
      'What is the peak?',
      'A busy minute includes 450 new trips per second. The full routing service supports 500 route checks per second per worker.',
    ],
    [
      'Can offers overlap?',
      'Drivers may receive only one active reservation. A rider can have at most one confirmed driver. A stale acceptance cannot displace a newer reservation.',
    ],
  ],
  [
    [
      'How fresh must data be?',
      'Show provisional one-minute buckets. Late arrivals can revise the last five minutes, and stale reports must be visibly marked.',
    ],
    [
      'What will we store?',
      'Collect per-route counts and latency histograms. Keep detailed data for seven days and hourly summaries for a year. Order IDs belong in logs.',
    ],
    [
      'What degrades first?',
      'Drop excess tenant dimensions before losing the fleet health feed. Record how much was dropped and which dashboards might be incomplete.',
    ],
  ],
]
