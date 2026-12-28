import commit from './commit.ts'
import copies from './copies.ts'
import events from './events.ts'
import failure from './failure.ts'
import history from './history.ts'
import load from './load.ts'
import liars from './liars.ts'
import merge from './merge.ts'
import nobody from './nobody.ts'
import quorums from './quorums.ts'
import raft from './raft.ts'
import shards from './shards.ts'
import tickets from './tickets.ts'
import time from './time.ts'

export const tries = {
  ...commit,
  ...copies,
  ...events,
  ...failure,
  ...history,
  ...load,
  ...liars,
  ...merge,
  ...nobody,
  ...quorums,
  ...raft,
  ...shards,
  ...tickets,
  ...time,
}
