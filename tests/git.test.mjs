// The practice git of the course on version control, line by line against what git 2.43 answered. The
// recordings hold a small repository with two songs, and later three people with a server between them.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { real, replay } from './git-replay.mjs'

for (const name of Object.keys(real.runs))
  test(`git answers like the real one: ${name}`, () => {
    for (const x of replay(name)) assert.deepEqual(x.got, x.want, x.line)
  })
