import { nice, type Case } from '../interview/model.ts'
import { one } from './talks/one.ts'
import { three } from './talks/three.ts'
import { two } from './talks/two.ts'

// Nine interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
export const cases: Case[] = nice([...one, ...two, ...three])
