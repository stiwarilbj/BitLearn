import { sampleCases } from '../sims/samples.ts'
import { picksLessons, picksUnits } from './course.ts'
import { briefs } from './briefs.ts'
import * as tools from './experiments.ts'
export const { cases, homes } = sampleCases(picksUnits, picksLessons, briefs, tools)
