import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, DownloadSimple, Minus, Plus } from '@phosphor-icons/react'
import { useBook } from './useBook'
import { downloadName, type Reading } from './reading'
import './reader.css'

type Props = {
  writing: Reading
  page: number
  changePage: (page: number) => void
  motion: boolean
  close: () => void
}
const zoomLevels = [1, 1.35, 1.8, 2.4, 3]

export function Reader({ writing, page, changePage, motion, close }: Props) {
  const root = useRef<HTMLElement>(null)
  const [level, setLevel] = useState(0)
  const zoom = zoomLevels[level]
  const { stage, canvas, count, first, last, layout, busy, text, problem, reload } = useBook(
    writing,
    page,
    zoom,
    motion,
  )
  const touch = useRef<{ x: number; y: number; left: number; top: number } | null>(null)

  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    root.current!.focus({ preventScroll: true })
    const title = document.title
    document.title = writing.shortTitle + ' · ' + title
    return () => {
      history.scrollRestoration = previous
      document.title = title
    }
  }, [writing])

  function go(n: number) {
    if (!Number.isFinite(n)) return
    const next = Math.max(1, Math.min(count, Math.floor(n)))
    if (next !== page) changePage(next)
  }

  function step(delta: number) {
    if (delta < 0 && first > 1) go(first - layout.columns)
    if (delta > 0 && last < count) go(last + 1)
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'ArrowRight' || event.key === 'PageDown') step(1)
    else if (event.key === 'ArrowLeft' || event.key === 'PageUp') step(-1)
    else if (event.key === 'Home') go(1)
    else if (event.key === 'End') go(count)
    else return
    event.preventDefault()
  }

  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function begin(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) {
      touch.current = null
      return
    }
    const viewport = stage.current!
    touch.current = {
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function pan(event: PointerEvent<HTMLCanvasElement>) {
    const origin = touch.current
    if (!origin || level === 0 || event.pointerType !== 'mouse') return
    stage.current!.scrollTo(
      origin.left + origin.x - event.clientX,
      origin.top + origin.y - event.clientY,
    )
  }
  function end(event: PointerEvent<HTMLCanvasElement>) {
    const origin = touch.current
    touch.current = null
    if (!origin || level !== 0) return
    const dx = event.clientX - origin.x,
      dy = event.clientY - origin.y
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1)
    else if (Math.hypot(dx, dy) < 8) {
      const rect = event.currentTarget.getBoundingClientRect()
      const lastUnpaired = layout.columns === 2 && first === last
      step(!lastUnpaired && event.clientX > rect.left + rect.width / 2 ? 1 : -1)
    }
  }

  return (
    <main
      className="reader"
      ref={root}
      tabIndex={-1}
      aria-label={'Read ' + writing.title}
      style={{ backgroundColor: writing.color }}
    >
      <div className="reader-top">
        <button className="reader-back" type="button" onClick={close} aria-label="Back">
          <ArrowLeft weight="bold" size={21} />
          <span>Back</span>
        </button>
        <strong>{writing.shortTitle}</strong>
        <div className="reader-tools">
          <button
            type="button"
            onClick={() => setLevel(level - 1)}
            disabled={!level}
            aria-label="Zoom out"
          >
            <Minus weight="bold" />
          </button>
          <button
            className="zoom-reset"
            type="button"
            onClick={() => setLevel(0)}
            title="Fit to page"
            aria-label="Fit to page"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setLevel(level + 1)}
            disabled={level === zoomLevels.length - 1}
            aria-label="Zoom in"
          >
            <Plus weight="bold" />
          </button>
          <a
            href={writing.pdf}
            download={downloadName(writing)}
            aria-label="Download PDF"
            title="Download PDF"
          >
            <DownloadSimple weight="bold" size={22} />
          </a>
        </div>
      </div>
      <div className="reader-stage" ref={stage} aria-busy={!problem && busy}>
        {problem ? (
          <div role="alert" className="reader-message">
            <p>This PDF didn’t load.</p>
            <button type="button" onClick={reload}>
              Try again
            </button>
            <a href={writing.pdf} download={downloadName(writing)}>
              Download PDF
            </a>
          </div>
        ) : (
          <>
            {text === undefined && busy && (
              <p className="reader-loading" role="status">
                Opening the PDF…
              </p>
            )}
            <canvas
              ref={canvas}
              className={level ? 'zoomed' : ''}
              style={{ width: layout.width, height: layout.height }}
              onPointerDown={begin}
              onPointerMove={pan}
              onPointerUp={end}
              onPointerCancel={() => {
                touch.current = null
              }}
              aria-hidden="true"
            />
            <div className="reader-text" lang={writing.language}>{text}</div>
          </>
        )}
      </div>
      <div className="reader-bottom">
        <button type="button" aria-label="Previous page" disabled={first <= 1} onClick={() => step(-1)}>
          <ArrowLeft weight="bold" size={21} />
        </button>
        <span className="reader-position" role="status" aria-atomic="true">
          Page {first}{first !== last && '-' + last}/{count}
        </span>
        <button type="button" aria-label="Next page" disabled={last >= count} onClick={() => step(1)}>
          <ArrowRight weight="bold" size={21} />
        </button>
      </div>
    </main>
  )
}
