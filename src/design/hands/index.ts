import chat from './chat.ts'
import feed from './feed.ts'
import links from './links.ts'
import metrics from './metrics.ts'
import notify from './notify.ts'
import rides from './rides.ts'
import tickets from './tickets.ts'
import video from './video.ts'

export const tries = {
  ...chat,
  ...feed,
  ...links,
  ...metrics,
  ...notify,
  ...rides,
  ...tickets,
  ...video,
}
