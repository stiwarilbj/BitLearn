import { sampleCases } from '../sims/samples.ts'
import { rlLessons, rlUnits } from './course.ts'
import { briefs } from './briefs.ts'
import * as tools from './experiments.ts'
export const { cases, homes } = sampleCases(rlUnits, rlLessons, briefs, tools)
