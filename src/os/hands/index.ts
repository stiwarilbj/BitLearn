import addresses from './addresses.ts'
import allocation from './allocation.ts'
import cores from './cores.ts'
import deadlock from './deadlock.ts'
import devices from './devices.ts'
import diagnosis from './diagnosis.ts'
import disks from './disks.ts'
import files from './files.ts'
import isolation from './isolation.ts'
import journal from './journal.ts'
import kernel from './kernel.ts'
import locks from './locks.ts'
import paging from './paging.ts'
import pipes from './pipes.ts'
import processes from './processes.ts'
import scheduling from './scheduling.ts'
import tables from './tables.ts'
import threads from './threads.ts'

export const tries = {
  ...addresses,
  ...allocation,
  ...cores,
  ...deadlock,
  ...devices,
  ...diagnosis,
  ...disks,
  ...files,
  ...isolation,
  ...journal,
  ...kernel,
  ...locks,
  ...paging,
  ...pipes,
  ...processes,
  ...scheduling,
  ...tables,
  ...threads,
}
