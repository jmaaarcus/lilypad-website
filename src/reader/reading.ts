import { useEffect, useRef, useState, type MouseEvent } from 'react'

export type Reading = {
  section: 'writing' | 'resource' | 'sample'
  slug: string
  title: string
  shortTitle: string
  pages: number
  language: string
  pdf: string
  color: string
  returnTo?: string
  mixedSizes?: boolean
}

export function readingLink(writing: Reading, page = 1) {
  return '#' + writing.section + '/' + writing.slug + (page > 1 ? '/' + page : '')
}

export function downloadName(item: Reading) {
  if (item.section === 'resource') return item.title + '.pdf'
  return (item.section === 'writing' ? 'Anh-Quoc-' : '') + item.slug + '.pdf'
}

function resolveReading(library: Reading[], hash: string) {
  const match = /^#(writing|resource|sample)\/([a-z0-9-]+)(?:\/(\d+))?$/.exec(hash)
  if (!match) return null
  const writing = library.find(item => item.section === match[1] && item.slug === match[2])
  return writing ? { writing, page: Math.max(1, Math.min(writing.pages, Number(match[3]) || 1)) } : null
}

export function useReadingRoute(library: Reading[]) {
  const [reading, setReading] = useState(() => resolveReading(library, location.hash))
  const trigger = useRef<HTMLAnchorElement | null>(null)
  useEffect(() => {
    const sync = () => setReading(resolveReading(library, location.hash))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [library])

  useEffect(() => {
    if (reading || !trigger.current) return
    trigger.current.focus({ preventScroll: true })
    trigger.current = null
  }, [reading])

  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.currentTarget
    const next = resolveReading(library, link.hash)
    if (!next) return
    event.preventDefault()
    trigger.current = link
    history.pushState({ ...history.state, fromWritingList: true }, '', link.hash)
    setReading(next)
  }

  function close() {
    if (!reading) return
    if (history.state?.fromWritingList) history.back()
    else {
      const section = reading.writing.returnTo ?? reading.writing.section
      history.replaceState(history.state, '', '#' + section)
      setReading(null)
      requestAnimationFrame(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
      })
    }
  }

  function changePage(page: number) {
    if (!reading) return
    history.replaceState(history.state, '', readingLink(reading.writing, page))
    setReading({ ...reading, page })
  }

  return { reading, open, close, changePage }
}
