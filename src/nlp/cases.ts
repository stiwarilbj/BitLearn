import { sampleCases } from '../sims/samples.ts'
import { nlpLessons, nlpUnits } from './course.ts'
import { briefs } from './briefs.ts'
import * as tools from './experiments.ts'
export const { cases, homes } = sampleCases(nlpUnits, nlpLessons, briefs, tools)
