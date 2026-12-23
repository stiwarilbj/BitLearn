import { ArrowLeft } from 'lucide-react'
import { courses } from '../courses'
import { sims, type Sim, type SimName } from './model'
import { SimView } from './Sim'
import { starts } from './starts'

export const isSim = (slug?: string): slug is string =>
  !!slug?.startsWith('sim-') && Object.hasOwn(sims, slug.slice(4))
// The simulators on their own: a list, and one page for each.
export function Gallery({ slug }: { slug?: string }) {
  const name = slug?.slice(4) as SimName
  if (!isSim(slug))
    return (
      <section className="page">
        <a className="maplink" href="#labs">
          <ArrowLeft />
          All labs
        </a>
        <h1>Simulators</h1>
        <p>Build it, break it and see what happens. Nothing here affects your progress.</p>
        {courses.map((c) => (
          <section key={c.path}>
            <h2>{c.title}</h2>
            <div className="sim-gallery">
              {(Object.keys(sims) as SimName[])
                .filter((k) => sims[k].course === c.title)
                .map((k) => (
                  <a key={k} href={'#labs/sim-' + k}>
                    <b>{sims[k].name}</b>
                    <span>{sims[k].about}</span>
                  </a>
                ))}
            </div>
          </section>
        ))}
      </section>
    )
  return (
    <section className="page labpage">
      <a className="maplink" href="#labs/simulators">
        <ArrowLeft />
        All simulators
      </a>
      <h1>{sims[name].name}</h1>
      <p>{sims[name].about}</p>
      <div className="rd-touch sim-alone">
        <SimView open key={name} a={{ touch: 'sim', sim: name, set: starts[name] } as Sim} />
      </div>
    </section>
  )
}
