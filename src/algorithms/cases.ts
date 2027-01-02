import { nice, type Case } from '../interview/model.ts'
import { final } from './talks/final.ts'
import { first } from './talks/first.ts'
import { middle } from './talks/middle.ts'

// Fourteen interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
export const cases: Case[] = nice([...first, ...middle, ...final])
