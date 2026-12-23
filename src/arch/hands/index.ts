import alu from './alu.ts'
import binary from './binary.ts'
import branches from './branches.ts'
import caches from './caches.ts'
import calls from './calls.ts'
import clocks from './clocks.ts'
import coherence from './coherence.ts'
import design from './design.ts'
import dram from './dram.ts'
import floats from './floats.ts'
import gates from './gates.ts'
import instructions from './instructions.ts'
import ordering from './ordering.ts'
import performance from './performance.ts'
import pipelines from './pipelines.ts'
import policies from './policies.ts'
import processor from './processor.ts'
import reorder from './reorder.ts'
import translation from './translation.ts'
import vectors from './vectors.ts'

export const tries = {
  ...alu,
  ...binary,
  ...branches,
  ...caches,
  ...calls,
  ...clocks,
  ...coherence,
  ...design,
  ...dram,
  ...floats,
  ...gates,
  ...instructions,
  ...ordering,
  ...performance,
  ...pipelines,
  ...policies,
  ...processor,
  ...reorder,
  ...translation,
  ...vectors,
}
