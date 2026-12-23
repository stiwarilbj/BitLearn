// Each hop names a component, the observable event and the concrete record on the wire.
type Trace = [name: string, ...hops: [node: number, wire: string, explanation: string][]]
export const diagrams: { nodes: string[]; paths: Trace[] }[] = [
  {
    nodes: ['Browser', 'Edge', 'Resolver', 'Dashboard', 'Scan queue', 'Link store'],
    paths: [
      [
        'Cold scan',
        [0, 'GET /tour', 'A printed link contains the alias alone.'],
        [1, 'tour · miss', 'No fresh copy exists at this location.'],
        [2, 'resolve(tour)', 'The resolver owns expiry and visibility checks.'],
        [5, 'tour → /arena · v7', 'Read the current mapping by its unique alias.'],
        [2, 'location = /arena', 'Build the redirect from the authoritative record.'],
        [1, 'cache v7 · 30 s', 'Bound edge reuse and keep browser caching disabled for editable links.'],
        [0, '302 → /arena', 'The browser can follow the target before counting finishes.'],
      ],
      [
        'Warm scan',
        [0, 'GET /tour', 'A second fan scans the sign.'],
        [1, 'tour · hit v7', 'Check that the cached value is still fresh.'],
        [0, '302 → /arena', 'The mapping store sees no read for this hit.'],
      ],
      [
        'Count later',
        [1, 'scan 871 · tour', 'An edge publishes an independent visit event.'],
        [4, 'partition 3 · offset 12', 'A consumer can catch up after a restart.'],
        [3, 'tour · visits +1', 'Record event 871 and its increment together so replay is safe.'],
      ],
    ],
  },
  {
    nodes: ['Author', 'Post API', 'Post store', 'Reader', 'Home feed', 'Inbox worker'],
    paths: [
      [
        'Publish',
        [0, 'POST /posts', 'One author creates a new post.'],
        [1, 'author 7 · post 84', 'Validate the author and allocate an ID.'],
        [2, 'post 84 + event 84', 'Keep the post and its publication intent together.'],
        [5, 'followers of 7', 'Expand small audiences in the background.'],
        [4, 'inbox(9,84)', 'A unique reader and post pair makes replay safe.'],
      ],
      [
        'Celebrity read',
        [3, 'GET /home?after=93', 'Continue from the last stable boundary.'],
        [4, 'inbox for reader 9', 'Use prepared references as a starting point.'],
        [1, 'GET /authors/7/recent', 'Batch requests for popular accounts at the post API.'],
        [2, 'recent posts by 7', 'Fetch popular authors whose writes skip expansion.'],
        [1, 'post IDs 84, 79', 'Return recent IDs and candidate timestamps.'],
        [
          4,
          'merge · check visibility',
          'Merge ordered candidates, remove duplicate IDs and enforce current access.',
        ],
        [3, 'posts 84, 79 · next 79', 'Return a bounded page and its continuation token.'],
      ],
    ],
  },
  {
    nodes: ['Client', 'Gateway', 'Room log', 'Phone', 'Live router', 'Session index'],
    paths: [
      [
        'Send',
        [0, 'POST /rooms/6/messages', 'Include a stable client token with the send.'],
        [1, 'sender 3 · key m7', 'Authenticate and route by room ID.'],
        [2, 'room 6 · seq 43 · key m7', 'Append under a unique sender and key constraint.'],
        [1, 'committed 43', 'A repeated key returns the previous sequence.'],
        [0, 'accepted · 43', 'Acceptance says nothing about the recipient’s connection.'],
      ],
      [
        'Push',
        [2, 'room 6 · event 43', 'The committed entry is ready to stream.'],
        [5, 'device 12 → gateway B', 'Locate a live connection for the device.'],
        [4, 'push 43 via B', 'The router attempts delivery. A lost connection leaves history intact.'],
        [3, 'cursor 41 · buffer 43', 'Do not skip the missing message at 42.'],
      ],
      [
        'Rejoin',
        [3, 'resume after 41', 'Supply the last continuous sequence on this phone.'],
        [4, 'GET /rooms/6?after=41', 'The device requests history through the live router.'],
        [1, 'check membership', 'Rejoining a socket cannot bypass a room permission change.'],
        [2, 'events 42, 43', 'Read the missing suffix from the durable log.'],
      ],
    ],
  },
  {
    nodes: ['Uploader', 'Parts API', 'Original', 'Player', 'CDN', 'Encode + store'],
    paths: [
      [
        'Prepare film',
        [0, 'PUT /uploads/8/part/5', 'Resume by sending only missing numbered parts.'],
        [1, 'complete · 5 of 5', 'Verify the set before committing the upload.'],
        [2, 'film 8 · source v3', 'Use an immutable source for repeatable work.'],
        [5, 'v3 · low, high', 'Encode aligned variants before advertising them.'],
        [4, 'v3/index.m3u8', 'Publish the playable manifest after segment verification.'],
      ],
      [
        'Playback',
        [3, 'GET /v3/low/2', 'The player chooses the next piece based on its buffer.'],
        [4, 'cold · v3/low/2', 'The edge fetches missing bytes once for waiting viewers.'],
        [5, 'read encoded output', 'Reuse an already encoded segment from output storage.'],
        [4, 'store 4 s segment', 'Cache by version, variant and sequence.'],
        [3, 'append segment 2', 'The decoder can play the new piece while another downloads.'],
      ],
    ],
  },
  {
    nodes: ['Fan', 'Order API', 'Seat store', 'Inbox', 'Outbox', 'Payment'],
    paths: [
      [
        'Book A12',
        [0, 'POST /holds · A12', 'The seat map is advisory.'],
        [1, 'admit session 29', 'Check the session token before contending for a seat.'],
        [2, 'A12 · token 91 · held', 'Only one conditional update from free can succeed.'],
        [5, 'authorize order 65', 'Hold funds without keeping a database lock.'],
        [2, 'verify token 91', 'Commit the pending sale against the current hold before capture.'],
        [5, 'capture order 65', 'Retry only under the same provider operation key.'],
        [2, 'order 65 · paid', 'Store the confirmed order and its delivery intent atomically.'],
        [
          1,
          'poll committed intents',
          'The order service polls its store after commit. A restart can continue the same poll.',
        ],
        [4, 'receipt 65', 'Publish committed intents to a retryable worker.'],
        [3, 'ticket A12', 'A mail retry must not create another ticket.'],
      ],
      [
        'Late charge',
        [5, 'payment 65 · collected', 'An old callback arrives after the hold expired.'],
        [2, 'current token 92', 'The paid buyer no longer owns the seat. Preserve the new hold.'],
        [5, 'refund 65', 'Reconcile compensation by its stable operation ID.'],
      ],
    ],
  },
  {
    nodes: ['Order API', 'Outbox', 'Dispatcher', 'Customer', 'Provider', 'Worker'],
    paths: [
      [
        'Parcel update',
        [0, 'parcel 17 · v5', 'The courier reports delivery.'],
        [1, 'event 17/5', 'Store the event in the order transaction.'],
        [2, '17/5 · customer 3', 'Resolve eligible channels and suppress obsolete updates.'],
        [5, '17/5/3/text', 'Check consent, expiry and rate budget just before sending.'],
        [4, 'receipt 28', 'Record provider acceptance separately from device delivery.'],
        [3, 'delivered', 'Only report the strongest status actually observed.'],
      ],
      [
        'Missing receipt',
        [5, 'send key 17/5/3/text', 'A timeout does not reveal whether the provider accepted the send.'],
        [4, 'status by key', 'Look up the original operation if the provider supports reconciliation.'],
        [
          5,
          'receipt 28 · accepted',
          'Store acceptance to suppress retries. Otherwise keep the outcome uncertain.',
        ],
      ],
    ],
  },
  {
    nodes: ['Rider', 'Matcher', 'Cell index', 'Driver', 'Trip store', 'Router'],
    paths: [
      [
        'Find driver',
        [0, 'POST /trips', 'Send pickup and destination.'],
        [1, 'pickup cell C2', 'Limit candidate generation to a local area first.'],
        [2, 'C2 + neighbors', 'Deduplicate candidates and discard stale positions.'],
        [5, 'ETAs · 9 min, 4 min', 'Rank the shortlist by travel time on open roads.'],
        [4, 'driver 7 · token 11', 'Conditionally reserve the best available driver.'],
        [3, 'offer 11', 'Send a deadline and generation with the offer.'],
      ],
      [
        'Late reply',
        [3, 'accept 11', 'The original offer reached the phone late.'],
        [4, 'active token 12', 'Reject the old generation without releasing the replacement.'],
        [
          3,
          'offer expired',
          'The phone returns to an available state only if no newer reservation exists.',
        ],
      ],
    ],
  },
  {
    nodes: ['Agents', 'Quota gate', 'Stream', 'Dashboard', 'Series store', 'Aggregator'],
    paths: [
      [
        'Ingest',
        [0, 'POST /samples · batch 41', 'Buffer measurements until the size or age threshold is met.'],
        [1, 'tenant 7 · route /pay', 'Bound label combinations before allocating state.'],
        [2, 'partition 7 · offset 81', 'An ordered position supports replay after restarts.'],
        [5, 'minute 12.01 · count +3', 'Assign by observation time and guard against replay.'],
        [4, 'shop 7 · minute 12.01', 'Write a versioned aggregate by series and time.'],
        [3, 'errors / attempts', 'Report freshness and missing data alongside the rate.'],
      ],
      [
        'Late data',
        [2, 'event 12.01 · arrives 12.03', 'A disconnected store sends buffered observations.'],
        [5, 'window 12.01 · revision 2', 'Update the original minute when lateness policy permits.'],
        [
          4,
          'replace revision 1',
          'A version check prevents a delayed old rollup overwriting the correction.',
        ],
        [3, 'corrected report', 'Display the revised bucket and mark the correction.'],
      ],
    ],
  },
]
