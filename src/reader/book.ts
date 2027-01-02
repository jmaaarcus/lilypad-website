export type Sheet = { image: HTMLCanvasElement; text: string }
export type Spread = { first: number; left: Sheet; right?: Sheet }

export function pageRange(page: number, count: number, columns: number) {
  const n = Math.max(1, Math.min(count, Math.trunc(page)))
  const first = n - ((n - 1) % columns)
  return { first, last: Math.min(first + columns - 1, count) }
}

export function bookColumns(width: number, height: number, count: number, touch: boolean) {
  // A single sheet never needs a blank facing page. Zoom preserves page grouping.
  return count === 1 || width < 640 || (touch && height < 460 && width <= 1024) ? 1 : 2
}

export function layoutBook(
  width: number,
  height: number,
  aspect: number,
  zoom: number,
  density: number,
  columns: number,
) {
  const margin = width < 560 ? 12 : 24
  // Fit phones to the available width and allow vertical scrolling in landscape.
  // A spread fits both axes, including the extra height of the turning sheet.
  const available = width - 2 * margin
  const fit = columns === 1 && width < 1024
    ? available
    : Math.min(available / columns, (height / 1.1) * aspect)
  const paper = Math.max(1, Math.floor(fit * zoom))
  const w = columns * paper + 2 * margin
  const h = zoom === 1 ? Math.ceil((paper / aspect) * 1.1) : Math.round(paper / aspect) + 2 * margin
  // Keep both the PDF rasters and the compositing canvas within mobile memory limits.
  const pixelRatio = Math.min(Math.max(1.5, density), 3600 / Math.max(w, h), 2200 / paper)
  const pixels = Math.max(1, Math.floor(paper * pixelRatio))
  return { columns, paper, width: w, height: h, aspect, pixels, pixelRatio }
}

export type Layout = ReturnType<typeof layoutBook>
type Context = CanvasRenderingContext2D

function paper(ctx: Context, sheet: Sheet | undefined, x: number, w: number, h: number, side: number) {
  if (!sheet) return
  const y = -h / 2
  ctx.save()
  ctx.shadowColor = '#19304a38'
  ctx.shadowBlur = w * 0.038
  ctx.shadowOffsetY = w * 0.021
  ctx.fillStyle = '#dedbd4'
  ctx.fillRect(x, y, w, h + Math.max(2, 0.007 * w))
  ctx.restore()
  ctx.drawImage(sheet.image, x, y, w, h)
  if (side) {
    const binding = side < 0 ? x + w : x
    const shade = ctx.createLinearGradient(binding, 0, binding + side * w * 0.07, 0)
    shade.addColorStop(0, '#19161031')
    shade.addColorStop(0.26, '#251c1410')
    shade.addColorStop(1, '#251c1400')
    ctx.fillStyle = shade
    ctx.fillRect(x, y, w, h)
  }
}

// Bend the sheet along its spine. Each strip has a fixed arc length in 3D,
// with its projected width determining which face of the sheet is visible.
function turn(ctx: Context, front: Sheet, back: Sheet | undefined, w: number, h: number, t: number) {
  const steps = Math.min(180, Math.ceil(w / 5))
  const lift = Math.sin(Math.PI * t)
  const bend = 1.62 * lift
  const angle = Math.PI * t
  let x = 0,
    z = 0,
    prev = 0
  for (let i = 0; i < steps; i++) {
    const u = (i + 0.5) / steps
    const theta = angle + bend * (0.5 - u)
    x += Math.cos(theta) / steps
    z += Math.sin(theta) / steps
    const perspective = 1 / (1 - z / 12)
    const edge = x * w * perspective
    const reverse = edge < prev
    const bitmap = reverse ? back?.image : front.image
    const left = Math.floor(Math.min(prev, edge))
    const width = Math.ceil(Math.max(prev, edge)) - left
    prev = edge
    if (!bitmap || width <= 0) continue
    const srcWidth = bitmap.width / steps
    const srcX = (reverse ? steps - i - 1 : i) * srcWidth
    const height = h * perspective
    ctx.drawImage(bitmap, srcX, 0, srcWidth, bitmap.height, left, -height / 2, width, height)
    const shade = (0.04 + 0.19 * (1 - Math.abs(Math.cos(theta))) + 0.07 * (1 - u)) * lift
    ctx.fillStyle = 'rgba(33,28,23,' + shade + ')'
    ctx.fillRect(left, -height / 2, width, height)
  }
}

function offset(spread: Spread) {
  // Center a single page, including the last page of an odd-length document.
  return spread.right ? 0 : 0.5
}

export function drawBook(ctx: Context, layout: Layout, before: Spread, after = before, progress = 1) {
  const w = layout.pixels,
    h = Math.round(w / layout.aspect)
  const { width, height } = ctx.canvas
  ctx.clearRect(0, 0, width, height)
  ctx.save()
  const backward = before.first > after.first
  const a = backward ? after : before
  const b = backward ? before : after
  const p = backward ? 1 - progress : progress
  const ease = (1 - Math.cos(Math.PI * p)) / 2
  const spine = offset(a) + (offset(b) - offset(a)) * ease
  ctx.translate(Math.round(width / 2 + w * spine), h / 2 + Math.floor((height - h) / 2))
  if (p <= 0 || p >= 1 || a.first === b.first) {
    const still = p < 1 ? a : b
    paper(ctx, still.left, -w, w, h, still.right ? -1 : 0)
    paper(ctx, still.right, 0, w, h, 1)
  } else if (!a.right) {
    // On phones the turning page lifts off the next page at the left edge.
    ctx.translate(-w, 0)
    paper(ctx, b.left, 0, w, h, 0)
    turn(ctx, a.left, undefined, w, h, ease * 0.64)
  } else {
    paper(ctx, a.left, -w, w, h, -1)
    paper(ctx, b.right, 0, w, h, 1)
    const shadow = ctx.createLinearGradient(-w, 0, w, 0)
    shadow.addColorStop(0, 'transparent')
    shadow.addColorStop(0.5, 'rgba(16,15,24,' + 0.24 * Math.sin(ease * Math.PI) + ')')
    shadow.addColorStop(1, 'transparent')
    ctx.fillStyle = shadow
    ctx.fillRect(-w, -h / 2, w, h)
    if (b.right) ctx.fillRect(0, -h / 2, w, h)
    turn(ctx, a.right, b.left, w, h, ease)
  }
  ctx.restore()
}
