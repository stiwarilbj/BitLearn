import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import load from './load.ts'
import sharing from './sharing.ts'
import caching from './caching.ts'
import stores from './stores.ts'
import growth from './growth.ts'
import threats from './threats.ts'
import identity from './identity.ts'
import rights from './rights.ts'
import keys from './keys.ts'
import defense from './defense.ts'
import targets from './targets.ts'
import watch from './watch.ts'
import partners from './partners.ts'
import rollout from './rollout.ts'
import worst from './worst.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  {
    ...load,
    ...sharing,
    ...caching,
    ...stores,
    ...growth,
    ...threats,
    ...identity,
    ...rights,
    ...keys,
    ...defense,
    ...targets,
    ...watch,
    ...partners,
    ...rollout,
    ...worst,
  },
  tries,
)
