import { sampleCases } from '../sims/samples.ts'
import { robotLessons, robotUnits } from './course.ts'
import { briefs } from './briefs.ts'
import * as tools from './experiments.ts'
export const { cases, homes } = sampleCases(robotUnits, robotLessons, briefs, tools)
