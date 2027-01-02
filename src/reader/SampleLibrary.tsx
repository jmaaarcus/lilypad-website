import { createContext, useContext, type ReactNode, type MouseEventHandler } from 'react'
import { BookOpen, DownloadSimple } from '@phosphor-icons/react'
import { Reader } from './Reader'
import { downloadName, readingLink, useReadingRoute, type Reading } from './reading'
import { samples, type Product } from './samples'

const OpenSample = createContext<MouseEventHandler<HTMLAnchorElement> | undefined>(undefined)

export function SampleLibrary({ app, children }: { app: Product; children: ReactNode }) {
  const { reading, open, changePage, close } = useReadingRoute(samples[app])
  return <>
    <OpenSample.Provider value={open}>
      <div inert={!!reading}>{children}</div>
    </OpenSample.Provider>
    {reading && <Reader key={reading.writing.slug} writing={reading.writing} page={reading.page}
      motion={!window.matchMedia('(prefers-reduced-motion: reduce)').matches}
      changePage={changePage} close={close}/>}
  </>
}

type LinkProps = { item: Reading; page?: number; children: ReactNode; className?: string }

export function SampleLink({ item, page, children, className }: LinkProps) {
  const open = useContext(OpenSample)
  return <a className={className} href={readingLink(item, page)} onClick={open}>{children}</a>
}

export function SampleActions({ item, children, page, download = true }: LinkProps & { download?: boolean }) {
  return <span className="sample-links">
    <SampleLink item={item} page={page} className="navlink">
      {children} <BookOpen weight="bold" aria-hidden/>
    </SampleLink>
    {download && <a className="sample-download" href={item.pdf} download={downloadName(item)}
      title="Download PDF" aria-label={'Download PDF · ' + item.title}>
      <DownloadSimple weight="bold" aria-hidden/>
    </a>}
  </span>
}
