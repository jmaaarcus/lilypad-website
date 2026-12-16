import { Check, Question, Tag, X } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { Faq, type FaqItem } from "./Faq";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import {
  COMPETITORS,
  COMPETITOR_NOTE,
  COMPETITOR_ROWS,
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
    <Section id="pricing" tone="orange" icon={Tag} eyebrow="Pricing" title="Start with three free notebooks." lead="Go Pro for unlimited pages, Split View, audio and 3D geometry.">
        <div className="mt-10 flex md:mt-12">
          <BillingToggle value={period} onChange={setPeriod} />
        </div>

        <Reveal className="mt-4">
          <div className="plan-grid" style={{ "--features": featureCount } as CSSProperties}>
            <PlanCard id="free" name="Free" ipad="$0" mac="0 VND" features={FREE_FEATURES} />
            <PlanCard id="pro" name="Pro" ipad={selected.price} mac={selected.macPrice}
                      duration={selected.duration} features={PRO_FEATURES} />
          </div>
        </Reveal>

        <div className="mt-5 space-y-2 text-sm leading-relaxed text-ink-2">
          <p>One Pro purchase covers compatible devices signed in to the same Lilypad account.</p>
          <p>iPad subscriptions renew automatically. Prices and savings use US App Store rates, with savings measured against monthly payments. The App Store shows your local price.</p>
          <p>On Mac, pay once with VietQR. Your pass ends after the period you choose.{" "}
            <Link to="/terms#3-free-plan-lilypad-pro-and-billing" className="text-accent underline underline-offset-4">Billing and refunds</Link>
          </p>
        </div>

        <FreeVsPro />
        <Competitors />
    </Section>
  );
}

export function PricingFaqSection() {
  return (
    <Section id="good-to-know" tone="indigo" icon={Question} eyebrow="Questions" title="Before you choose." lead="How Pro works across devices and what happens if you cancel." edge="end">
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
    <div role="radiogroup" aria-label="Billing period" onKeyDown={onKey} className="grid w-full max-w-md grid-cols-3 rounded-[10px] border border-line bg-surface-2 p-1">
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
            <span className={`relative text-xs ${active && period.save ? "font-medium text-tone" : "text-ink-3"}`}>{period.save ? <>Save {period.save}%<span className="sr-only"> on iPad</span></> : "1 month"}</span>
          </button>
        );
      })}
    </div>
  );
}

function PlanCard({ id, name, ipad, mac, duration, features }: {
  id: "free" | "pro"; name: string; ipad: string; mac: string; duration?: string; features: readonly string[];
}) {
  const reduce = useReducedMotion();
  const prices = [["iPad (US)", ipad], ["Mac", mac]] as const;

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

function Competitors() {
  return (
    <Reveal className="mt-12">
      <h3 id="competitors-title" className="title-card">How Lilypad compares on iPad</h3>
      <TableShell label="Competitor comparison table, scrolls horizontally" hint="Swipe sideways to compare the columns.">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <caption className="sr-only">Lilypad Pro compared with Goodnotes Essential, Notability Plus and CollaNote Premium</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-[1] w-[22%] bg-surface-2 px-5 py-3"><span className="sr-only">Feature</span></th>
              {COMPETITORS.map((competitor, index) => (
                <th key={competitor} scope="col" className={`whitespace-nowrap px-4 py-3 font-semibold ${index === 0 ? "text-tone" : "text-ink"}`}>{competitor}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPETITOR_ROWS.map((row) => (
              <tr key={row.label} className="border-t border-line/70">
                <th scope="row" className="sticky left-0 z-[1] bg-surface px-5 py-2.5 font-medium text-ink">{row.label}</th>
                {row.values.map((value, index) => {
                  const best = row.best?.includes(index) ?? false;
                  return (
                    <td key={index} className={`px-4 py-2.5 ${best ? "bg-[color-mix(in_srgb,var(--tone)_9%,white)] font-medium text-ink" : "text-ink-2"}`}>
                      {value === true ? <Mark value label="Yes" /> : value === false || value === "-" ? <span className="text-ink-3" aria-label="Not available">-</span> : value}
                      {best && <span className="sr-only">Clear advantage</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </TableShell>
      <p className="mt-3 max-w-[70ch] text-sm text-ink-3">{COMPETITOR_NOTE}</p>
    </Reveal>
  );
}

const PRICING_FAQ: FaqItem[] = [
  {
    q: "Do I need to buy Pro again on Mac?",
    a: "No. Sign in with the Lilypad account you used to buy Pro. If your active plan is missing, try Restore Purchases on iPad or contact support before paying again. Test purchases do not unlock the public Mac app.",
  },
  {
    q: "How does billing work?",
    a: "On Mac, scan the VietQR code in Lilypad to pay for one month, three months or a year. There’s no automatic renewal. On iPad, the App Store shows your local price before you confirm. Your subscription renews automatically until you cancel.",
  },
  {
    q: "How do I cancel Pro?",
    a: "A Mac pass ends automatically. For an iPad subscription, open Settings on your iPad, tap your name, then Subscriptions and Lilypad Pro. Turn off auto-renew at least 24 hours before the current period ends.",
  },
  {
    q: "What happens to my notebooks if Pro ends?",
    a: "You keep your notebooks and can still read and export every page. Free plan editing limits return and Pro tools become unavailable.",
  },
  {
    q: "Can I try Pro before subscribing?",
    a: "Pro doesn't have a free trial. The free plan has no time limit, so you can keep using 3 notebooks and 1 whiteboard for as long as you like.",
  },
  {
    q: "Which devices can run Lilypad?",
    a: "Lilypad runs on iPad with iPadOS 18 or later and on Apple silicon Macs with macOS 15 or later. You can download the Mac app from the top of this page. There’s no iPhone version.",
  },
  {
    q: "Where are my notebooks stored?",
    a: (
      <>
        Your notebooks are stored on your device. Compatible versions sync through your private iCloud database. The iPad 1.0 release (build 7) uses an older format and can’t sync directly with this Mac release. You can read more in the{" "}
        <Link to="/privacy" className="text-accent underline underline-offset-4">Privacy Policy</Link>.
      </>
    ),
  },
];
