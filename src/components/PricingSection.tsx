import { Check, Question, Tag, X } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { Faq, type FaqItem } from "./Faq";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import {
  FREE_FEATURES,
  FREE_VS_PRO,
  PERIODS,
  PRO_FEATURES,
  type PeriodId,
} from "../content/pricing";

export function PricingSection() {
  const [period, setPeriod] = useState<PeriodId>("yearly");

  const selected = PERIODS.find(item => item.id === period)!;
  const featureCount = Math.max(FREE_FEATURES.length, PRO_FEATURES.length);

  return (
    <Section id="pricing" tone="orange" icon={Tag} eyebrow="Pricing" title="Start with three free notebooks." lead="Use Free for as long as you like. Choose a Pro pass for one month, three months or a year.">
        <div className="mt-10 flex md:mt-12">
          <BillingToggle value={period} onChange={setPeriod} />
        </div>

        <Reveal className="mt-4">
          <div className="plan-grid" style={{ "--features": featureCount } as CSSProperties}>
            <PlanCard id="free" name="Free" mac="0 VND" features={FREE_FEATURES} />
            <PlanCard id="pro" name="Pro" mac={selected.macPrice}
                      duration={selected.duration} features={PRO_FEATURES} />
          </div>
        </Reveal>

        <div className="mt-5 space-y-2 text-sm leading-relaxed text-ink-2">
          <p>Pay once with VietQR on Mac. Your pass ends after the period you choose. There’s no automatic renewal.</p>
          <p>Savings compare Mac passes with the same number of one-month passes.{" "}
            <Link to="/terms#3-free-plan-lilypad-pro-and-billing" className="text-accent underline underline-offset-4">Billing and refunds</Link>
          </p>
        </div>

        <FreeVsPro />
    </Section>
  );
}

export function PricingFaqSection() {
  return (
    <Section id="good-to-know" tone="indigo" icon={Question} eyebrow="Questions" title="Before you choose." lead="What a Pro pass covers and what happens when it ends." edge="end">
      <div className="mt-10 md:mt-12"><Faq items={PRICING_FAQ} /></div>
    </Section>
  );
}

function BillingToggle({ value, onChange }: { value: PeriodId; onChange: (period: PeriodId) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = PERIODS.findIndex((period) => period.id === value);

  const onKey = (event: KeyboardEvent) => {
    const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    const next = (index + direction + PERIODS.length) % PERIODS.length;
    onChange(PERIODS[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label="Mac pass length" onKeyDown={onKey} className="grid w-full max-w-md grid-cols-3 rounded-[10px] border border-line bg-surface-2 p-1">
      {PERIODS.map((period, itemIndex) => {
        const active = period.id === value;
        return (
          <button
            key={period.id}
            ref={(element) => { refs.current[itemIndex] = element; }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(period.id)}
            className="relative flex flex-col items-center justify-center rounded-[8px] px-0.5 py-2 text-center sm:px-3"
          >
            {active && <motion.span layoutId="billing-pill" className="absolute inset-0 rounded-[8px] border border-line bg-surface shadow-soft" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
            <span className="relative text-xs font-semibold text-ink sm:text-sm">{period.label}</span>
            <span className={`relative text-xs ${active && period.save ? "font-medium text-tone" : "text-ink-3"}`}>{period.save ? <>Save {period.save}%<span className="sr-only"> on Mac</span></> : "1 month"}</span>
          </button>
        );
      })}
    </div>
  );
}

function PlanCard({ id, name, mac, duration, features }: {
  id: "free" | "pro"; name: string; mac: string; duration?: string; features: readonly string[];
}) {
  const reduce = useReducedMotion();
  const prices = [["Mac", mac]] as const;

  return (
    <article
      aria-labelledby={`${id}-plan-title`}
      className="grid min-w-0 rounded-card border border-line bg-surface p-5 sm:p-7 lg:p-8"
    >
      <h3 id={`${id}-plan-title`} className="text-2xl font-semibold tracking-tight">{name}</h3>
      <dl className="my-5 grid gap-3" aria-live="polite" aria-atomic="true">
        {prices.map(([platform, price]) => (
          <div key={platform} className="flex items-baseline justify-between gap-2">
            <dt className="shrink-0 text-sm text-ink-2">{platform}</dt>
            <dd className="flex flex-wrap items-baseline justify-end gap-x-1.5 text-right">
              <motion.span
                key={price}
                className="whitespace-nowrap text-lg font-semibold tracking-tight tabular-nums sm:text-xl lg:text-2xl"
                initial={reduce ? false : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
              >
                {price}
              </motion.span>
              {duration && <span className="whitespace-nowrap text-sm text-ink-2">/ {duration}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <h4 className="border-t border-line pt-5 text-sm font-semibold">
        {id === "free" ? "Included with Free" : "Everything in Free, plus"}
      </h4>
      <ul className="grid content-start gap-3 pt-4">
        {features.map(feature => (
          <li key={feature} className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-ink-2">
            <span className="check mt-0.5"><Check size={12} weight="bold" aria-hidden="true" /></span>
            {feature}
          </li>
        ))}
      </ul>
    </article>
  );
}

function Mark({ value, label }: { value: boolean | string; label: string }) {
  if (value === true) return <span className="check"><Check size={12} weight="bold" aria-hidden="true" /><span className="sr-only">{label}: included</span></span>;
  if (value === false) return <span className="inline-flex text-ink-3/70"><X size={15} aria-hidden="true" /><span className="sr-only">{label}: not included</span></span>;
  return <span className="tabular-nums">{value}</span>;
}

function TableShell({ label, children, hint }: { label: string; children: ReactNode; hint: string }) {
  return (
    <>
      <div className="table-card mt-4 w-full overflow-x-auto" tabIndex={0} role="region" aria-label={label}>{children}</div>
      <p className="mt-2 text-xs text-ink-3 md:hidden">{hint}</p>
    </>
  );
}

function FreeVsPro() {
  return (
    <Reveal className="mt-12">
      <h3 className="title-card">Compare Free and Pro</h3>
      <TableShell label="Free and Pro plan comparison" hint="Swipe sideways to compare plans.">
        <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
          <caption className="sr-only">Features and limits in the Free and Lilypad Pro plans</caption>
          <thead>
            <tr className="text-ink-3">
              <th scope="col" className="px-5 py-3 font-medium">Feature</th>
              <th scope="col" className="w-40 px-4 py-3 text-center font-medium">Free</th>
              <th scope="col" className="w-40 px-4 py-3 text-center font-medium">Pro</th>
            </tr>
          </thead>
          <tbody>
            {FREE_VS_PRO.flatMap((group) => group.rows).map((row) => (
              <tr key={row.label} className="border-t border-line/70">
                <th scope="row" className="px-5 py-2.5 font-medium text-ink">{row.label}</th>
                <td className="px-4 py-2.5 text-center"><Mark value={row.free} label={row.label} /></td>
                <td className="px-4 py-2.5 text-center"><Mark value={row.pro} label={row.label} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableShell>
    </Reveal>
  );
}

const PRICING_FAQ: FaqItem[] = [
  {
    q: "How do I buy Pro on Mac?",
    a: "Open Settings, choose Plan, then pick a pass. Click Pay with VietQR and scan the code in your banking app. Check the amount and transfer details before you confirm. Once the transfer is verified, Pro appears in your account.",
  },
  {
    q: "Do I need to buy Pro twice?",
    a: "One active plan covers compatible devices signed in to the same Lilypad account. If Pro is missing, choose Restore Purchases under Settings → Plan. If you’ve already paid, contact support before making another payment.",
  },
  {
    q: "Will I be charged again?",
    a: "A VietQR pass ends on the date shown in Settings. Buy another only when you want to. An App Store subscription purchased on iPad renews through Apple unless you cancel it in Apple’s subscription settings. Opening Lilypad on another device doesn’t change your billing.",
  },
  {
    q: "What happens to my work when Pro ends?",
    a: "You can still read and export your notebooks. The Free limits apply again, so you can edit the first 20 pages of each notebook. Your other pages stay in place.",
  },
  {
    q: "Which Macs can run Lilypad?",
    a: "You’ll need an Apple silicon Mac with macOS 15 or later. Sign in with Apple to open your library.",
  },
  {
    q: "Is Lilypad available on iPad?",
    a: (
      <>
        The iPad app is awaiting App Store release. Planned US subscription prices are {PERIODS[0].price} per month, {PERIODS[1].price} per quarter and {PERIODS[2].price} per year. Apple will show your local price before purchase. Test purchases don’t carry over to the public Mac app.
      </>
    ),
  },
  {
    q: "Where are my notebooks stored?",
    a: (
      <>
        Lilypad saves your work on your device. Compatible versions can sync through your private iCloud database. See the{" "}
        <Link to="/privacy" className="text-accent underline underline-offset-4">Privacy Policy</Link>.
      </>
    ),
  },
];
