import { sampleCases } from '../sims/samples.ts'
import { qaLessons, qaUnits } from './course.ts'
import { briefs } from './briefs.ts'
import * as tools from './experiments.ts'
export const { cases, homes } = sampleCases(qaUnits, qaLessons, briefs, tools)
