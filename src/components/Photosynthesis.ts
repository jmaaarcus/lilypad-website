// The original landscape and portrait sheets use the same points per unit.
const ink = import.meta.glob<string>("./photosynthesis/*.webp", {
  eager: true, query: "?url", import: "default",
});

export const notebookTitle = "Photosynthesis";
export const pages = [
  "Leaf venation", "Inside a leaf", "Open stoma", "Closed stoma",
  "Chloroplasts", "Electron transport", "Calvin cycle",
].map((title, i) => {
  const path = "./photosynthesis/page-" + (i + 1);
  const portrait = i === 2 || i === 3;
  return {
    title, src: ink[path + ".webp"], thumb: ink[path + "-thumb.webp"],
    width: portrait ? 794 : 1123, height: portrait ? 1123 : 794,
  };
});

export const transportIndex = pages.findIndex(page => page.title === "Electron transport");
