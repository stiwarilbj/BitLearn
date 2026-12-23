export const terms: Record<string, string> = {
  'critical path':
    'The longest chain of dependent work that must finish before a response can be returned.',
  cache: 'A reusable copy of data kept close to the place it is read.',
  ttl: 'Time to live. The time a copy may be used before a freshness check or replacement is required.',
  'fan-out': 'Turning one event into work for many recipients.',
  'hybrid feed':
    'A feed that combines prepared inbox entries with posts retrieved when someone opens the feed.',
  cursor: 'A bookmark that identifies the boundary for the next page of results.',
  websocket: 'A persistent connection over which either endpoint can send messages.',
  'idempotency key': 'A stable label that lets a service recognize repeated attempts at one operation.',
  lease: 'A time-limited grant that ends unless it is renewed.',
  cdn: 'A content delivery network serves cached objects from locations near viewers.',
  'conditional write':
    'A storage update that takes effect only if a condition still holds when applied.',
  outbox: 'A table of events to publish, committed together with the business change.',
  shard: 'A partition with responsibility for a subset of the data.',
  'token bucket':
    'A rate limiter that spends stored credit on requests and replenishes it at a fixed rate.',
  cardinality: 'The number of distinct values or combinations observed in a set.',
  watermark:
    'A progress estimate for event time. Earlier records arriving later may require special handling.',
}
