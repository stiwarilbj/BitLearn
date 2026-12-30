import { sampleCases } from '../sims/samples.ts'
import { vectorsLessons, vectorsUnits } from './course.ts'
import { briefs } from './briefs.ts'
import * as tools from './experiments.ts'
export const { cases, homes } = sampleCases(vectorsUnits, vectorsLessons, briefs, tools)
