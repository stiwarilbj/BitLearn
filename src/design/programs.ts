export const programs = [
  {
    title: 'Age a cache entry',
    intro:
      'Move the edit or change the lifetime. An edge sees the new destination only on a fresh lookup. Count how many scans return the old one after the edit.',
    code: `lifetime = 3
edit_at = 1
expires = 0
stale = 0

for second in range(7):
    origin = "old" if second < edit_at else "new"
    if second >= expires:
        cached = origin
        expires = second + lifetime
    # Count responses that disagree with the origin.
    stale += int(cached != origin)
    print(second, cached)
print("Stale scans", stale)`,
    expected: 'Stale scans 2',
  },
  {
    title: 'Split delivery by audience',
    intro:
      'Change the follower threshold. Compare the inbox writes saved with the extra author lists one reader must merge on a refresh. Assume this reader follows every author.',
    code: `audiences = [30, 200, 50000, 75]
threshold = 1000
writes = 0
extra_lists = 0

for followers in audiences:
    # Large authors stay on the read path.
    if followers > threshold:
        extra_lists += 1
    else:
        writes += followers
print("Inbox writes", writes)
print("Extra lists", extra_lists)`,
    expected: 'Inbox writes 305',
  },
  {
    title: 'Reassemble a conversation',
    intro:
      'Reorder the arrivals or remove a message. Notice how the device releases buffered messages only after the gap closes.',
    code: `arrivals = [43, 43, 44, 42]
cursor = 41
seen = set()

for number in arrivals:
    seen.add(number)
    # Advance only through consecutive messages.
    while cursor + 1 in seen:
        cursor += 1
    print(number, "through", cursor)`,
    expected: '42 through 44',
  },
  {
    title: 'Replay a bandwidth drop',
    intro:
      'Change the second segment to 2 Mbps. The four seconds of playback added after each download cannot prevent stalls that already happened while waiting.',
    code: `link_speeds = [8, 2, 8]
bitrates = [8, 8, 8]
buffer = 4
stalled = 0

for speed, rate in zip(link_speeds, bitrates):
    wait = 4 * rate / speed
    # Playback continues while bytes arrive.
    stalled += max(0, wait - buffer)
    buffer = max(0, buffer - wait) + 4
print("Stall seconds", int(stalled))`,
    expected: 'Stall seconds 12',
  },
  {
    title: 'Reconcile a seat charge',
    intro:
      'Change the active reservation or repeat a callback. The store must remember which payment it settled and which token owns the seat. This models serial processing in one store.',
    code: `active_hold = 92
callbacks = [91, 91, 92]
processed = set()

for token in callbacks:
    # This example has one payment per hold.
    if token in processed:
        continue
    processed.add(token)
    action = "confirm" if token == active_hold else "refund"
    print(token, action)`,
    expected: '92 confirm',
  },
  {
    title: 'Refill a token bucket',
    intro:
      'Try a larger burst or a slower refill. Requests arrive once per second and unused credit carries over up to the bucket size. Track the rejected requests.',
    code: `capacity = 6
tokens = capacity
refill = 2
rejected = 0

for demand in [5, 5, 1, 6]:
    sent = min(demand, tokens)
    rejected += demand - sent
    # Refill before the next second starts.
    tokens = min(capacity, tokens - sent + refill)
print("Rejected", rejected)`,
    expected: 'Rejected 5',
  },
  {
    title: 'Choose by travel time',
    intro:
      'Change the maximum age or the arrival estimates. A fast route calculated from an old location may be a poor choice. See which candidate survives both checks.',
    code: `max_age = 10
# Driver, age of position in seconds, ETA in minutes.
drivers = [("A", 24, 2), ("B", 4, 9), ("C", 8, 5)]
candidates = []

for name, age, minutes in drivers:
    if age <= max_age:
        candidates.append((minutes, name))
if candidates:
    print("Offer to", min(candidates)[1])
else:
    print("Expand search")`,
    expected: 'Offer to C',
  },
  {
    title: 'Merge latency buckets',
    intro:
      'Each store reports counts in the same three disjoint latency buckets. Move requests into the slowest bucket to see when the 99th percentile crosses a boundary.',
    code: `upper_ms = [100, 250, 1000]
shop_a = [90, 10, 0]
shop_b = [700, 180, 20]
total = sum(shop_a) + sum(shop_b)
through = 0

for i in range(3):
    through += shop_a[i] + shop_b[i]
    # Stop at the first bucket covering 99 percent.
    if through * 100 >= total * 99:
        print("Upper bound", upper_ms[i], "ms")
        break`,
    expected: 'Upper bound 1000 ms',
  },
]
