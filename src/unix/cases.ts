import { sampleCases } from '../sims/samples.ts'
import { unixLessons, unixUnits } from './course.ts'
import { briefs } from './briefs.ts'
import * as tools from './experiments.ts'
export const { cases, homes } = sampleCases(unixUnits, unixLessons, briefs, tools)
