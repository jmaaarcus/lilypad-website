import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { drawBook, layoutBook, pageRange, bookColumns, type Spread, type Layout } from './book'
import type { Source } from './pdf'
import type { Reading } from './reading'

export function useBook(item: Reading, page: number, zoom: number, motion: boolean) {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const shown = useRef<{ layout: Layout; spread: Spread } | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [doc, setDoc] = useState<{ source: Source; count: number; aspects: number[] }>()
  const [problem, setProblem] = useState(false)
  const [painted, setPainted] = useState<{ layout: Layout; first: number; text: string }>()
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    let source: Source | undefined
    import('./pdf')
      .then(async ({ openPdf }) => {
        if (!active) return
        source = openPdf(item.pdf, item.mixedSizes)
        const info = await source.ready
        if (active) setDoc({ source, ...info })
      })
      .catch(() => {
        if (active) setProblem(true)
      })
    return () => {
      active = false
      source?.destroy()
    }
  }, [item, retry])

  useLayoutEffect(() => {
    const node = stage.current!
    const measure = () => setSize({ width: node.clientWidth, height: node.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const count = doc?.count ?? item.pages
  const columns = bookColumns(size.width, size.height, count, window.matchMedia('(any-pointer: coarse)').matches)
  const { first, last } = pageRange(page, count, columns)
  const layouts = useMemo(() => (doc?.aspects ?? [1 / Math.SQRT2]).map(aspect =>
    layoutBook(size.width, size.height, aspect, zoom, window.devicePixelRatio || 1, columns)
  ), [doc, size.width, size.height, zoom, columns])
  const layout = layouts[first - 1] ?? layouts[0]

  // Do not stretch the old canvas to a new orientation while PDF.js is rendering.
  const visible = painted?.layout ?? layout
  const busy = painted?.layout !== layout || painted.first !== first
  useLayoutEffect(() => {
    const node = stage.current!
    // On zoom, keep the requested page in view instead of centering the spine.
    const overflow = Math.max(0, visible.width - node.clientWidth)
    const side = first === last ? 0 : page === last ? 1 : -1
    node.scrollLeft = Math.max(0, Math.min(overflow, (overflow + side * visible.paper) / 2))
    node.scrollTop = 0
  }, [visible, first, last, page])

  useEffect(() => {
    if (!doc || !size.width || !size.height || problem) return
    const { source } = doc
    let active = true
    let frame = 0,
      prefetch = 0
    async function paint() {
      const pixels = Math.max(720, layout.pixels)
      const [start, end] = await Promise.all([
        source.sheet(first, pixels),
        last !== first ? source.sheet(last, pixels) : undefined,
      ])
      if (!active) return
      const next: Spread = { first, left: start, right: end }
      const node = canvas.current!
      const ctx = node.getContext('2d')
      if (!ctx) throw new Error('Canvas unavailable')
      const current = shown.current
      const animate =
        current && current.layout.aspect === layout.aspect && current.layout.width === layout.width &&
        current.layout.height === layout.height && motion && zoom === 1 && current.spread.first !== first
      const width = Math.round(layout.width * layout.pixelRatio)
      const height = Math.round(layout.height * layout.pixelRatio)
      if (node.width !== width) node.width = width
      if (node.height !== height) node.height = height
      const startTime = performance.now()
      function tick(now: number) {
        if (!active) return
        const t = animate ? Math.min(1, Math.max(0, (now - startTime) / 630)) : 1
        drawBook(ctx!, layout, current?.spread ?? next, next, t)
        if (t < 1) {
          frame = requestAnimationFrame(tick)
          return
        }
        shown.current = { layout, spread: next }
        setPainted({ layout, first, text: [start.text, end?.text].filter(Boolean).join('\n') })
        if (last < count && zoom === 1 && pixels <= 1500) {
          prefetch = window.setTimeout(() => {
            const range = pageRange(last + 1, count, layout.columns)
            const nextPixels = Math.max(720, (layouts[range.first - 1] ?? layouts[0]).pixels)
            if (nextPixels > 1500) return
            for (let i = range.first; i <= range.last; i++) void source.sheet(i, nextPixels).catch(() => {})
          }, 250)
        }
      }
      tick(startTime)
    }
    // Coalesce repeated size changes and fast page skips.
    const timer = window.setTimeout(
      () => {
        paint().catch(() => {
          if (active) setProblem(true)
        })
      },
      shown.current?.layout === layout ? 0 : 60,
    )
    return () => {
      active = false
      clearTimeout(timer)
      clearTimeout(prefetch)
      cancelAnimationFrame(frame)
    }
  }, [doc, size.width, size.height, count, first, last, layout, layouts, motion, zoom, problem])

  function reload() {
    shown.current = null
    setPainted(undefined)
    setDoc(undefined)
    setProblem(false)
    setRetry((value) => value + 1)
  }

  return {
    stage, canvas, count, first, last, layout: visible, busy, text: painted?.text,
    problem, reload,
  }
}
