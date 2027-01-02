import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs'
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import type { RenderTask } from 'pdfjs-dist'
import type { Sheet } from './book'

GlobalWorkerOptions.workerSrc = worker

export function openPdf(url: string, mixedSizes = false) {
  const task = getDocument({ url, useWasm: false })
  const cache = new Map<string, Promise<Sheet>>()
  const running = new Set<RenderTask>()
  let closed = false

  const ready = task.promise.then(async (pdf) => {
    // The handwritten notebook alternates landscape and portrait spreads.
    // Leave long, uniform papers lazy so opening only needs the first page.
    const aspects = await Promise.all(Array.from({ length: mixedSizes ? pdf.numPages : 1 }, async (_, i) => {
      const page = await pdf.getPage(i + 1)
      const size = page.getViewport({ scale: 1 })
      return size.width / size.height
    }))
    return { count: pdf.numPages, aspects }
  })

  async function render(number: number, pixels: number) {
    const pdf = await task.promise
    const page = await pdf.getPage(number)
    if (closed) throw new Error('Reader closed')
    const base = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: pixels / base.width })
    const image = document.createElement('canvas')
    image.width = pixels
    image.height = Math.round(viewport.height)
    const painting = page.render({ canvas: image, viewport })
    running.add(painting)
    try {
      await painting.promise
      const text = (await page.getTextContent()).items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
      return { image, text }
    } finally {
      running.delete(painting)
      page.cleanup()
    }
  }

  function sheet(number: number, pixels: number) {
    const key = number + ':' + pixels
    const hit = cache.get(key)
    if (hit) cache.delete(key)
    const value =
      hit ??
      render(number, pixels).catch((error) => {
        cache.delete(key)
        throw error
      })
    cache.set(key, value)
    const limit = pixels > 1500 ? 2 : 4
    while (cache.size > limit) cache.delete(cache.keys().next().value!)
    return value
  }

  return {
    ready,
    sheet,
    destroy() {
      closed = true
      running.forEach((job) => job.cancel())
      cache.clear()
      void task.destroy()
    },
  }
}
export type Source = ReturnType<typeof openPdf>
