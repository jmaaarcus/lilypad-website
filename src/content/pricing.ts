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

type CompareRow = { label: string; free: boolean | string; pro: boolean | string };

const both = (label: string): CompareRow => ({ label, free: true, pro: true });
const proOnly = (label: string): CompareRow => ({ label, free: false, pro: true });

export const FREE_VS_PRO: CompareRow[] = [
  { label: "Notebooks", free: "3", pro: "Unlimited" },
  { label: "Infinite whiteboards", free: "1", pro: "Unlimited" },
  { label: "Editable pages per notebook", free: "First 20", pro: "All pages" },
  both("Pens, highlighters, lasso and PDF markup"),
  both("Two Page mode, PDF search and export"),
  both("Dictionary, Paper Explorer and Interactive Shape"),
  both("iCloud sync and notebook sharing"),
  both("Import and play audio"),
  proOnly("Split View with two notebooks"),
  proOnly("Record lectures linked to handwriting"),
  proOnly("Draw 3D shapes directly on a page"),
  proOnly("Ask Assistant about a passage (uses credits)"),
];
