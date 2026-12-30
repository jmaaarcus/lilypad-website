export interface Shot {
  file: string;
  width: number;
  height: number;
  alt: string;
}

const windowSize = { width: 2880, height: 1460 };

export const SHOTS = {
  hero: {
    ...windowSize,
    file: "mac-leaf-venation.webp?v=dotted",
    alt: "Leaf venation in Lilypad for Mac, with a magnified vein network and handwritten notes on xylem and phloem",
  },
  chloroplast: {
    ...windowSize,
    file: "mac-chloroplast.webp?v=dotted",
    alt: "Cutaway drawing of a chloroplast showing the envelope, stacks of thylakoids, lamellae and stroma",
  },
  transport: {
    ...windowSize,
    file: "mac-electron-transport.webp?v=dotted",
    alt: "Color-coded electron and proton transport across a thylakoid membrane during the light reactions",
  },
  calvin: {
    ...windowSize,
    file: "mac-calvin-cycle.webp?v=dotted",
    alt: "Handwritten Calvin cycle with carbon counts and the ATP and NADPH used to produce one net G3P",
  },
} satisfies Record<string, Shot>;
