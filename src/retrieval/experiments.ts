import data from './examples.json' with { type: 'json' }
import { samples } from '../sims/samples.ts'
export { name, plot } from '../sims/samples.ts'
export type Example = (typeof data)[number]
export const { examples, target, experiment, frame } = samples(data, 'irStudio', 'retrievalFrame')
