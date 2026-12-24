import assert from 'node:assert/strict'
import { moves, interviews } from './moves.mjs'
export async function exerciseSim(p, id, title, a) {
  await p.locator('.sim .sim-wait').waitFor({ state: 'detached' })
  await p.locator('.sim button, .sim input').first().waitFor()
  const done = p.locator('.sim-goal.done')
  if (a.reach) assert.equal(await done.count(), 0, 'is solved before the reader starts')
  const steps = moves[id + ' ' + title] ?? interviews[title]
  assert(steps || !a.reach, 'has no recorded solution')
  for (const step of (steps ?? '').split(' > ').filter(Boolean)) {
    // Some models measure the reader or play a short film, and need a moment.
    const pause = step.match(/^wait (\d+)$/)
    if (pause) {
      await p.waitForTimeout(+pause[1])
      continue
    }
    const missing = await p.locator('.sim').evaluate((box, step) => {
      // The pointer passes over a place, without a click.
      if (step.startsWith('glide ')) {
        const stage = box.querySelector('.hc-drag svg'),
          [x, y] = step.slice(6).split(',').map(Number),
          r = stage.getBoundingClientRect()
        const at = { clientX: r.left + r.width * x, clientY: r.top + r.height * y }
        stage.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, ...at }))
        return ''
      }
      const plain = (s) => (s ?? '').replace(/\s+/g, ' ').trim()
      const names = (e) => [e.getAttribute('aria-label'), e.textContent].map(plain)
      const pick = (all, name) =>
        all.find((e) => names(e).includes(name)) ??
        all.find((e) => names(e).some((n) => n.startsWith(name))) ??
        all.find((e) => names(e).some((n) => n.includes(name)))
      box.querySelectorAll('details').forEach((d) => (d.open = true))
      if (step[0] === '@') {
        const [x, y] = step.slice(1).split(',').map(Number),
          stage = box.querySelector('.sim-stage')
        stage.scrollIntoView({ block: 'center' })
        const r = stage.getBoundingClientRect()
        const at = { clientX: r.left + r.width * x, clientY: r.top + r.height * y }
        const under = document.elementFromPoint(at.clientX, at.clientY)
        ;(stage.contains(under) ? under : stage).dispatchEvent(
          new MouseEvent('click', { bubbles: true, ...at }),
        )
        return ''
      }
      const [, name, value] = step.match(/^([^=~]+?)(?:=([^]*)|~[^]*)?$/) ?? []
      if (value !== undefined || step.includes('~')) {
        const fields = [...box.querySelectorAll('input, select, textarea')]
        const field =
          fields.find((e) => plain(e.getAttribute('aria-label')) === name) ??
          fields.find((e) => plain(e.closest('label')?.textContent).startsWith(name))
        if (!field) return name
        const [, old, next] = step.split('~')
        if (old !== undefined && !field.value.includes(old)) return 'the text ' + old
        const text = old === undefined ? value : field.value.replace(old, () => next)
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, text)
        field.dispatchEvent(
          new Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }),
        )
        return ''
      }
      const [, scope, label, times = 1] = step.match(/^(?:([^/]+)\/)?(.*?)(?:\*(\d+))?$/)
      const root = scope ? box.querySelector(`[aria-label="${scope}"]`) : box
      if (!root) return scope
      return new Promise((done) => {
        const press = (k) => {
          if (k >= +times) return done('')
          const e = pick([...root.querySelectorAll('button:enabled, [role=button]')], label)
          // A button may switch itself off when there is nothing left to do.
          if (!e) return done(k ? '' : label)
          e.dispatchEvent(new MouseEvent('click', { bubbles: true }))
          requestAnimationFrame(() => press(k + 1))
        }
        press(0)
      })
    }, step)
    assert(!missing, 'has nothing called “' + missing + '”')
    await p.waitForTimeout(60)
  }
  if (a.reach) await done.waitFor({ timeout: 12000 }).catch(() => assert.fail('goal not reached'))
  const text = await p.locator('.sim').textContent()
  assert(!/undefined|NaN/.test(text), 'shows a broken number')
}
