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
    file: "mac-leaf-venation.webp",
    alt: "Leaf venation in Lilypad for Mac, with a magnified vein network and handwritten notes on xylem and phloem",
  },
  outline: {
    ...windowSize,
    height: 1452,
    file: "mac-leaf-anatomy.webp",
    alt: "A labeled leaf cross section and a magnified stoma beside the seven-page photosynthesis outline",
  },
  split: {
    ...windowSize,
    file: "mac-guard-cells.webp",
    alt: "Two Lilypad notebooks comparing the guard cells of an open and a closed stoma in Split View",
  },
  chloroplast: {
    ...windowSize,
    file: "mac-chloroplast.webp",
    alt: "Cutaway drawing of a chloroplast showing the envelope, stacks of thylakoids, lamellae and stroma",
  },
  transport: {
    ...windowSize,
    file: "mac-electron-transport.webp",
    alt: "Color-coded electron and proton transport across a thylakoid membrane during the light reactions",
  },
  calvin: {
    ...windowSize,
    file: "mac-calvin-cycle.webp",
    alt: "Handwritten Calvin cycle with carbon counts and the ATP and NADPH used to produce one net G3P",
  },
} satisfies Record<string, Shot>;
