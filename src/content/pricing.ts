export type PeriodId = "monthly" | "quarterly" | "yearly";

const plans = [
  { id: "monthly", label: "Monthly", duration: "month", months: 1, usCents: 119, macVnd: 29000 },
  { id: "quarterly", label: "Quarterly", duration: "quarter", months: 3, usCents: 319, macVnd: 79000 },
  { id: "yearly", label: "Yearly", duration: "year", months: 12, usCents: 1099, macVnd: 249000 },
] as const;

export const PERIODS = plans.map(plan => {
  const monthlyTotal = plans[0].macVnd * plan.months;
  return {
    ...plan,
    price: `$${(plan.usCents / 100).toFixed(2)}`,
    macPrice: `${plan.macVnd.toLocaleString("en-US")} VND`,
    // Compare one Mac pass with the same number of one-month passes.
    save: Math.floor(100 * (monthlyTotal - plan.macVnd) / monthlyTotal),
  };
});

// Reserved for the future in-app release.
const showAICredits = false;

export const FREE_FEATURES = [
  "3 notebooks and 1 infinite whiteboard",
  "Edit the first 20 pages of each notebook",
  "Read and export every page of a PDF",
  "Work on two pages of one notebook at once",
  "Build 3D models with the Interactive Shape Pack",
];

export const PRO_FEATURES = [
  "Unlimited notebooks and whiteboards",
  "Edit every page in every notebook",
  "Two notebooks side by side in Split View",
  "Record lectures as you write and replay them from your notes",
  "Draw 3D solids directly on the page with Shapes",
  ...(showAICredits ? ["300 AI credits each month"] : []),
];

type Cell = boolean | string;
type CompareRow = { label: string; free: Cell; pro: Cell };
export interface CompareGroup { title: string; rows: CompareRow[] }

const both = (label: string): CompareRow => ({ label, free: true, pro: true });
const proOnly = (label: string): CompareRow => ({ label, free: false, pro: true });

export const FREE_VS_PRO: CompareGroup[] = [
  {
    title: "Library",
    rows: [
      { label: "Notebooks", free: "3", pro: "Unlimited" },
      { label: "Infinite whiteboards", free: "1", pro: "Unlimited" },
      { label: "Editable pages per notebook", free: "First 20", pro: "All pages" },
      both("Folders, favorites, and Trash"),
      both("iCloud sync across devices"),
    ],
  },
  {
    title: "Reading and PDFs",
    rows: [
      both("Two Page mode for facing pages in one notebook"),
      proOnly("Split View for two notebooks side by side"),
      both("Read and export every page of a PDF"),
      both("Annotate PDFs, widen margins, and insert pages"),
      both("Case-sensitive and regex search in selectable PDF text"),
      both("Bookmarks and automatic outlines for structured PDFs"),
      both("Refresh a linked PDF when the source file changes"),
    ],
  },
  {
    title: "Writing and drawing",
    rows: [
      both("Pens, highlighters, and scribble to erase"),
      both("Freeform and rectangular lasso selection"),
      both("Text, sticky notes, and image cropping"),
      both("Ruler, protractor, and 2D shapes"),
      proOnly("Draw 3D solids on the page with the Shapes tool"),
      both("Whiteboard flowcharts and connectors"),
    ],
  },
  {
    title: "Optional Packs",
    rows: [
      both("Dictionary lookups and translation for selected PDF text"),
      both("Build, rotate, and measure 3D models in Interactive Shape"),
      both("Explore figures, tables, and references in Paper Explorer"),
      both("Find sources and discover related papers"),
      proOnly("Ask Assistant about a selected passage (uses credits)"),
      ...(showAICredits ? [{ label: "AI credits each month", free: false, pro: "300" }] : []),
    ],
  },
  {
    title: "Audio and sharing",
    rows: [
      both("Import and play audio"),
      proOnly("Record audio linked to your handwriting"),
      both("Present a notebook or whiteboard"),
      both("Export selected pages as PDF, PNG, or JPEG"),
      both("Share editable Lilypad files (.llpd) with recordings"),
    ],
  },
];
