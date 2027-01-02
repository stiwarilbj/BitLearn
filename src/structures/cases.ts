import { nice, type Case } from '../interview/model.ts'
import { near } from './talks/near.ts'
import { tall } from './talks/tall.ts'
import { wide } from './talks/wide.ts'

// Fifteen interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
export const cases: Case[] = nice([...near, ...tall, ...wide])
