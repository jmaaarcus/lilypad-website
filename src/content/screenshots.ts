export interface Shot {
  file: string;
  width: number;
  height: number;
  alt: string;
}

const windowSize = { width: 2360, height: 1560 };

export const SHOTS = {
  hero: {
    ...windowSize,
    file: "mac-notebook.webp",
    alt: "Handwritten notes on travelling waves with a labelled diagram and an audio recording in Lilypad for Mac",
  },
  pdf: {
    width: 2360,
    height: 1330,
    file: "mac-pdf-reader.webp",
    alt: "A physics PDF about light passing through a prism, with the chapter outline open on the left",
  },
  split: {
    ...windowSize,
    file: "mac-split-view.webp",
    alt: "A lesson on water waves beside a handwritten calculation of wave speed in Split View",
  },
  stem: {
    ...windowSize,
    file: "mac-geometry.webp",
    alt: "Lilypad’s shape editor showing the intersection of a plane and a pyramid in 3D",
  },
} satisfies Record<string, Shot>;
