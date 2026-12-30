import { CaretDown, Check, Tag, X } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Link, useLocation } from "react-router";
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
    <Section id="pricing" icon={Tag} eyebrow="Pricing" title="Start with three free notebooks." lead="Use Free for as long as you like. Choose a Pro pass for one month, three months or a year.">
        <div className="mt-6 flex">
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
    <div role="radiogroup" aria-label="Mac pass length" onKeyDown={onKey} className="billing-options grid w-full max-w-md grid-cols-3">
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
            className="relative flex flex-col items-center justify-center rounded-full px-0.5 py-2 text-center sm:px-3"
          >
            {active && <motion.span layoutId="billing-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
            <span className="relative text-xs font-medium sm:text-sm">{period.label}</span>
            <span className={`relative text-xs ${active ? "text-white" : "text-ink-3"}`}>{period.save ? <>Save {period.save}%<span className="sr-only"> on Mac</span></> : "1 month"}</span>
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
      className="grid min-w-0 rounded-card p-5 sm:p-7 lg:p-8"
    >
      <h3 id={`${id}-plan-title`} className="text-2xl font-semibold tracking-tight">{name}</h3>
      <dl className="my-3 grid gap-2" aria-live="polite" aria-atomic="true">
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
      <h4 className="border-t border-line pt-3 text-sm font-semibold">
        {id === "free" ? "Included with Free" : "Everything in Free, plus"}
      </h4>
      <ul className="grid content-start gap-2 pt-3">
        {features.map(feature => (
          <li key={feature} className="flex items-start gap-2 text-[0.93rem] leading-normal text-ink-2">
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

function FreeVsPro() {
  const { hash } = useLocation();
  return (
    <details id="compare" className="mt-7" open={hash === "#compare"}>
      <summary className="flex cursor-pointer items-center justify-between gap-3 border-t border-line pt-5">
        <h3 className="title-card">Compare Free and Pro on Mac</h3>
        <CaretDown size={22} weight="bold" aria-hidden />
      </summary>
      <div className="plan-comparison mt-4">
        {FREE_VS_PRO.map((group) => (
          <table key={group.title} aria-label={group.title}>
            <thead>
              <tr>
                <th scope="col">{group.title}</th>
                <th scope="col">Free</th>
                <th scope="col">Pro</th>
              </tr>
            </thead>
            <tbody>
              {group.rows.map((row) => (
                <tr key={row.label} className="border-t border-line/70">
                  <th scope="row">{row.label}</th>
                  <td><Mark value={row.free} label={row.label} /></td>
                  <td><Mark value={row.pro} label={row.label} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </details>
  );
}
