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
  "3 notebooks and 1 whiteboard",
  "Edit the first 20 pages of each notebook",
  "Pens, highlighters and 2D shapes",
  "PDF markup, text search and outlines",
  "Presentation mode and PDF export",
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
      { label: "Pens and highlighters", free: true, pro: true },
      { label: "PDF import and annotation", free: true, pro: true },
      { label: "Export", free: true, pro: true },
      { label: "Search selectable PDF text (match case, regex)", free: true, pro: true },
      { label: "Automatic outlines for structured PDFs", free: true, pro: true },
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
