import { useState, useRef, useMemo, useLayoutEffect } from 'react'
import { Slide, Pick } from '../sims/kit'
import { filters, processFrame, presets, type Filter } from './filter'

const width = 240,
  height = 144
function fresh() {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')!
}
function shore() {
  const c = fresh()
  const sky = c.createLinearGradient(0, 0, 0, 113)
  sky.addColorStop(0, '#384594')
  sky.addColorStop(0.58, '#e393ac')
  sky.addColorStop(1, '#ffcd75')
  c.fillStyle = sky
  c.fillRect(0, 0, width, height)
  function polygon(fill: string, ...points: number[][]) {
    c.fillStyle = fill
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
    c.fill()
  }
  c.fillStyle = '#ffedac'
  c.beginPath()
  c.arc(66, 64, 24, 0, Math.PI * 2)
  c.fill()
  for (let i = 0; i < 34; i++) c.fillRect((i * 73) % width, (i * i * 131) % 42, (i % 2) + 1, 1)
  polygon('#7f5795', [0, 112], [0, 73], [35, 96], [102, 70], [166, 107], [240, 51], [240, 115])
  c.fillStyle = '#4856a1'
  c.fillRect(0, 104, 240, 40)
  for (let i = 0; i < 32; i++) {
    c.fillStyle = i % 2 ? '#e2a6ae' : '#9d84bd'
    c.fillRect((i * 89) % width, 106 + ((i * 47) % 36), 4 + (i % 18), 1)
  }
  polygon('#ffefbd88', [158, 40], [0, 12], [0, 60])
  polygon('#202553', [96, 122], [143, 99], [210, 92], [240, 80], [240, 125])
  polygon('#fff1d0', [141, 106], [152, 45], [177, 45], [189, 106])
  polygon('#e14e48', [145, 84], [148, 65], [181, 65], [185, 84])
  c.fillStyle = '#242452'
  c.fillRect(147, 43, 35, 6)
  c.fillRect(151, 27, 27, 17)
  c.fillRect(160, 91, 10, 15)
  c.fillStyle = '#ffeb85'
  c.fillRect(154, 30, 21, 11)
  polygon('#bc3348', [145, 28], [165, 14], [184, 28])
  return c.getImageData(0, 0, width, height).data
}
const help = {
  Kernel:
    'Each cell multiplies a neighbor in the original. Divide by the sum of weights, or one if it cancels. Borders repeat. Try making the center negative.',
  Edges:
    'Sobel compares opposite sides of a 3 × 3 patch. Raise the gradient cutoff to isolate the strongest outlines.',
  Mask: 'White marks pixels with weighted brightness at or above the cutoff. Separate the beam from the sky.',
  Dilate: 'Any white neighbor turns the center white. Grow the mask until the beam touches the tower.',
  Erode: 'Every neighbor must be white. Watch thin highlights disappear before the sun.',
  Sample: 'Each block takes its top-left pixel. Find where the little stars start to disappear.',
  Posterize: 'Round each channel to an evenly spaced level. Look for new bands in the sunset.',
}
export function Photo() {
  const [image, setImage] = useState(shore),
    [mode, setMode] = useState<Filter>('Edges')
  const [weights, edit] = useState(presets.Blur),
    [cut, setCut] = useState(115),
    [radius, setRadius] = useState(1),
    [split, setSplit] = useState(120)
  const [pos, inspect] = useState([164, 35]),
    [error, setError] = useState('')
  const [x, y] = pos,
    at = 4 * (x + y * width)
  const view = useRef<HTMLCanvasElement>(null)
  const version = useRef(0)
  const output = useMemo(
    () => processFrame(image, width, mode, weights, cut, radius),
    [image, mode, weights, cut, radius],
  )
  useLayoutEffect(() => {
    const ctx = view.current!.getContext('2d')!
    ctx.putImageData(new ImageData(image, width), 0, 0)
    if (split < width)
      ctx.putImageData(new ImageData(output, width), 0, 0, split, 0, width - split, height)
  }, [image, output, split])
  const pixel = (v: Uint8ClampedArray) => Array.from(v.slice(at, at + 3)).join(', ')
  async function open(file: File) {
    const request = ++version.current
    try {
      const bitmap = await createImageBitmap(file)
      const c = fresh(),
        scale = Math.min(width / bitmap.width, height / bitmap.height)
      const w = bitmap.width * scale,
        h = bitmap.height * scale
      c.fillRect(0, 0, width, height)
      c.drawImage(bitmap, (width - w) / 2, (height - h) / 2, w, h)
      bitmap.close()
      if (request === version.current) {
        setImage(c.getImageData(0, 0, width, height).data)
        setError('')
      }
    } catch {
      if (request === version.current) setError('Try a PNG or JPEG image.')
    }
  }
  return (
    <div className="nn-lab">
      <Pick
        label="Operation"
        value={mode}
        set={(m) => {
          setMode(m)
          setRadius(m === 'Sample' ? 6 : m === 'Posterize' ? 3 : 1)
        }}
        options={filters.map((f) => [f, f] as const)}
      />
      <div className="cv-photo">
        <div className="cv-space">
          <b>Original</b>
          <b>{mode}</b>
        </div>
        <div style={{ position: 'relative' }}>
          <canvas
            aria-label="Split image preview. Select a pixel or use the column and row controls."
            ref={view}
            width={width}
            height={height}
            onClick={(event) => {
              const bounds = event.currentTarget.getBoundingClientRect()
              inspect([
                Math.min(width - 1, Math.floor((width * (event.clientX - bounds.left)) / bounds.width)),
                Math.min(
                  height - 1,
                  Math.floor((height * (event.clientY - bounds.top)) / bounds.height),
                ),
              ])
            }}
          />
          <i style={{ left: (split / width) * 100 + '%' }} />
          <em style={{ left: ((x + 0.5) / width) * 100 + '%', top: ((y + 0.5) / height) * 100 + '%' }} />
        </div>
        <Slide
          label="Reveal original"
          max={width}
          value={split}
          set={setSplit}
          show={Math.round((100 * split) / width) + '%'}
        />
        <div className="cv-space" aria-live="polite">
          <span>RGB {pixel(image)}</span>
          <span>{pixel(output)}</span>
        </div>
      </div>
      <small>{help[mode]}</small>
      {mode === 'Kernel' ? (
        <>
          <div className="nn-bar">
            {Object.entries(presets).map(([label, arr]) => (
              <button
                key={label}
                className="sim-do"
                aria-pressed={arr === weights}
                onClick={() => edit(arr)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="cv-grid">
            {weights.map((w, k) => (
              <input
                type="number"
                min={-16}
                max={16}
                key={k}
                value={w}
                aria-label={'Weight ' + (k + 1)}
                onChange={(ev) =>
                  edit(
                    weights.map((v, i) =>
                      i === k ? Math.max(-16, Math.min(16, Number(ev.target.value))) : v,
                    ),
                  )
                }
              />
            ))}
          </div>
        </>
      ) : (
        mode !== 'Sample' &&
        mode !== 'Posterize' && <Slide label="Cutoff" value={cut} max={255} set={setCut} />
      )}
      {['Dilate', 'Erode', 'Sample', 'Posterize'].includes(mode) && (
        <Slide
          label={mode === 'Sample' ? 'Block width' : mode === 'Posterize' ? 'Levels' : 'Radius'}
          value={radius}
          min={1}
          max={mode === 'Sample' ? 24 : mode === 'Posterize' ? 15 : 4}
          set={setRadius}
          show={String(radius + Number(mode === 'Posterize'))}
        />
      )}
      <details>
        <summary>
          Inspect pixel ({x}, {y}) or open a local image
        </summary>
        <Slide label="Pixel column" value={x} set={(u) => inspect([u, y])} max={width - 1} />
        <Slide label="Pixel row" value={y} set={(v) => inspect([x, v])} max={height - 1} />
        <p>Images stay in this tab. The preview fits into 240 × 144 pixels with black padding.</p>
        <input
          type="file"
          aria-label="Local image"
          accept="image/png,image/jpeg,image/webp"
          onChange={(ev) => {
            const f = ev.currentTarget.files?.[0]
            if (f) void open(f)
            ev.currentTarget.value = ''
          }}
        />
        <button
          className="sim-do"
          onClick={() => {
            version.current++
            setImage(shore())
            setError('')
          }}
        >
          Restore lighthouse
        </button>
        {error && <p role="alert">{error}</p>}
      </details>
    </div>
  )
}
