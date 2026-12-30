export interface Shot {
  file: string;
  width: number;
  height: number;
  alt: string;
}

const windowSize = { width: 2880, height: 1608 };

export const SHOTS = {
  hero: {
    ...windowSize,
    file: "mac-leaf-venation.webp?v=botany",
    alt: "Leaf venation in Lilypad for Mac, with a magnified vein network and handwritten notes on xylem and phloem",
  },
  outline: {
    ...windowSize,
    file: "mac-leaf-anatomy.webp?v=botany",
    alt: "An annotated leaf cross section beside a handwritten table of cell layers in Lilypad for Mac",
  },
  split: {
    ...windowSize,
    file: "mac-guard-cells.webp?v=botany",
    alt: "Guard cells around an open stoma, drawn in Lilypad for Mac",
  },
  closed: {
    ...windowSize,
    file: "mac-closed-stoma.webp?v=botany",
    alt: "Guard cells losing water as the stoma closes, drawn in Lilypad for Mac",
  },
  chloroplast: {
    ...windowSize,
    file: "mac-chloroplast.webp?v=botany",
    alt: "Cutaway drawing of a chloroplast showing the envelope, stacks of thylakoids, lamellae and stroma",
  },
  transport: {
    ...windowSize,
    file: "mac-electron-transport.webp?v=botany",
    alt: "Color-coded electron and proton transport across a thylakoid membrane during the light reactions",
  },
  calvin: {
    ...windowSize,
    file: "mac-calvin-cycle.webp?v=botany",
    alt: "Handwritten Calvin cycle with carbon counts and the ATP and NADPH used to produce one net G3P",
  },
} satisfies Record<string, Shot>;
