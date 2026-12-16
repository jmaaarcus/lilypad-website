export type PeriodId = "monthly" | "quarterly" | "yearly";

const plans = [
  { id: "monthly", label: "Monthly", duration: "month", months: 1, usCents: 119, macVnd: 29000 },
  { id: "quarterly", label: "Quarterly", duration: "quarter", months: 3, usCents: 319, macVnd: 79000 },
  { id: "yearly", label: "Yearly", duration: "year", months: 12, usCents: 1099, macVnd: 249000 },
] as const;

export const PERIODS = plans.map(plan => {
  const monthlyTotal = plans[0].usCents * plan.months;
  return {
    ...plan,
    price: `$${(plan.usCents / 100).toFixed(2)}`,
    macPrice: `${plan.macVnd.toLocaleString("en-US")} VND`,
    // Only claim whole percentages saved against the monthly US iPad price.
    save: Math.floor(100 * (monthlyTotal - plan.usCents) / monthlyTotal),
  };
});

export const YEARLY_PRICE = PERIODS.find(plan => plan.id === "yearly")!.price;

// Reserved for the future in-app release.
const showAICredits = false;

export const FREE_FEATURES = [
  "3 notebooks and 1 whiteboard",
  "Edit the first 20 pages of each notebook",
  "All writing tools and 2D shapes",
  "PDF markup, text search and outlines",
  "Presentation mode and full PDF export",
];

export const PRO_FEATURES = [
  "Unlimited notebooks and whiteboards",
  "Edit every page in every notebook",
  "Two notebooks side by side in Split View",
  "Lecture audio linked to your handwriting",
  "Interactive geometry and 3D shapes",
  ...(showAICredits ? ["300 AI credits each month"] : []),
];

type Cell = boolean | string;
export interface CompareGroup { title: string; rows: { label: string; free: Cell; pro: Cell }[] }

export const FREE_VS_PRO: CompareGroup[] = [
  {
    title: "Writing and Files",
    rows: [
      { label: "Notebooks", free: "3", pro: "Unlimited" },
      { label: "Editable pages per notebook", free: "20", pro: "Unlimited" },
      { label: "Whiteboards", free: "1", pro: "Unlimited" },
      { label: "All writing tools", free: true, pro: true },
      { label: "PDF import and annotation", free: true, pro: true },
      { label: "Export", free: true, pro: true },
      { label: "Search selectable PDF text (match case, regex)", free: true, pro: true },
      { label: "Automatic outlines for PDFs with selectable text", free: true, pro: true },
      { label: "Presentation mode", free: true, pro: true },
    ],
  },
  {
    title: "Pro Tools",
    rows: [
      { label: "Split View (two notebooks side by side)", free: false, pro: true },
      { label: "Audio recording linked to handwriting", free: false, pro: true },
      { label: "Interactive geometry and 3D shapes", free: false, pro: true },
      ...(showAICredits ? [{ label: "AI credits each month", free: false, pro: "300" }] : []),
    ],
  },
];

// best lists only the columns with a clear advantage for that row. Neutral rows are intentionally unhighlighted.
export const COMPETITORS = ["Lilypad Pro", "Goodnotes Essential", "Notability Plus", "CollaNote Premium"] as const;
export const COMPETITOR_ROWS: { label: string; values: Cell[]; best?: number[] }[] = [
  { label: "US iPad price", values: [`${YEARLY_PRICE}/yr`, "$11.99/yr", "$19.99/yr", "$13.90 one-time"] },
  { label: "Shorter plans", values: ["Monthly, quarterly", false, false, false], best: [0] },
  { label: "Free tier", values: ["3 notebooks + 1 whiteboard", "3 files", "5 notes", "10 pages/note"] },
  { label: "Sync", values: ["iCloud", "iCloud", "Notability Cloud", "iCloud"] },
  { label: "Account needed", values: ["Sign in with Apple", "For cloud features", "For cloud", "For collaboration"] },
  { label: "Automatic PDF headings", values: [true, false, false, false], best: [0] },
  { label: "Regex Find", values: [true, false, false, false], best: [0] },
  { label: "Split View", values: [true, true, "Multi-note", false] },
  { label: "Audio synced to ink", values: [true, false, true, true] },
  { label: "Geometry and 3D shapes", values: [true, false, false, false], best: [0] },
  { label: "Handwriting search", values: ["-", true, true, false], best: [1, 2] },
  { label: "AI features", values: [false, "Basic", "Limited", "AI pen/chat"], best: [1, 2, 3] },
];
export const COMPETITOR_NOTE = "Prices are US iPad references. Check the App Store for your local price. CollaNote is a one-time purchase. Competitor details checked November 2026.";
