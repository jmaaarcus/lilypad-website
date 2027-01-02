import type { Reading } from './reading'

const colors = { yeet: 'var(--apricot)', elan: 'var(--sky)', koala: 'var(--lilac)', lilypad: 'var(--mint)' }
export type Product = keyof typeof colors

function essay(app: Product, title: string, shortTitle: string): Reading {
  const base = app === 'lilypad' ? '/lilypad-website/' : '/tours/' + app + '/'
  return {
    section: 'sample', returnTo: 'essay', slug: app + '-essay', title, shortTitle, pages: 4,
    language: 'en', pdf: base + 'essay.pdf', color: colors[app],
  }
}

export const essays = {
  yeet: essay('yeet', 'Nodal domains of Dirichlet eigenfunctions on the unit disk', 'Nodal domains on a disk'),
  elan: essay('elan', 'What an avoided crossing reveals about a two-level system', 'Avoided crossings'),
  koala: essay('koala', 'Resolving a second-order AB quartet in proton NMR', 'An AB quartet in proton NMR'),
  lilypad: essay('lilypad', 'Cyclic electron flow and the energy budget of carbon fixation', 'Cyclic electron flow'),
}

export const disk: Reading = {
  section: 'sample', returnTo: 'tour', slug: 'disk-spectrum', title: 'Nodal sets on a disk',
  shortTitle: 'Nodal sets on a disk', pages: 1, language: 'en', color: colors.yeet,
  pdf: '/tours/yeet/disk-spectrum.pdf',
}
export const handout: Reading = {
  section: 'sample', returnTo: 'tour', slug: 'ab-spin-system', title: 'A second-order AB quartet',
  shortTitle: 'Problem set and answer key', pages: 2, language: 'en', color: colors.koala,
  pdf: '/tours/koala/AB-spin-system.pdf',
}
export const notebook: Reading = {
  section: 'sample', returnTo: 'features', slug: 'photosynthesis', title: 'Photosynthesis',
  shortTitle: 'Photosynthesis', pages: 7, language: 'en', color: colors.lilypad,
  pdf: '/lilypad-website/Photosynthesis.pdf', mixedSizes: true,
}

// Only known documents for the current app can be selected by a shared URL.
export const samples = {
  yeet: [essays.yeet, disk],
  elan: [essays.elan],
  koala: [essays.koala, handout],
  lilypad: [essays.lilypad, notebook],
}
