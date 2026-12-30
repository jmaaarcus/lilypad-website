import { Check, Tag, X } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router";
import { FREE_VS_PRO, PERIODS, type PeriodId } from "../content/pricing";

export function PricingSection() {
  const [period, setPeriod] = useState<PeriodId>("yearly");
  const selected = PERIODS.find(item => item.id === period)!;

  return (
    <section id="pricing" className="page product-section" aria-labelledby="pricing-title">
      <div className="pricing-heading">
        <div>
          <p className="eyebrow"><Tag size={22} weight="bold" aria-hidden /> Pricing</p>
          <h2 id="pricing-title" className="display title-section">Free or Pro?</h2>
        </div>
        <BillingToggle value={period} onChange={setPeriod} />
      </div>
      <div id="compare" className="plan-comparison">
        <table aria-label="Free and Pro on Mac">
          <colgroup><col /><col className="free-column" /><col className="pro-column" /></colgroup>
          <thead>
            <tr>
              <th scope="col">Lilypad for Mac</th>
              <th scope="col" id="free-plan-title">Free <small>0 VND</small></th>
              <th scope="col" id="pro-plan-title">Pro
                <small aria-live="polite" aria-atomic="true">
                  <span>{selected.macPrice}</span> / {selected.duration}
                </small>
              </th>
            </tr>
          </thead>
          <tbody>
            {FREE_VS_PRO.map(row => (
              <tr key={row.label} className="border-t border-line/70">
                <th scope="row">{row.label}</th>
                <td><Mark value={row.free} label="Free" /></td>
                <td><Mark value={row.pro} label="Pro" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-ink-2">
        Pay once with VietQR. No auto-renewal. Savings are compared with monthly passes.{" "}
        <Link to="/terms#3-free-plan-lilypad-pro-and-billing" className="text-accent underline underline-offset-4">Billing and refunds</Link>
      </p>
    </section>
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

function Mark({ value, label }: { value: boolean | string; label: string }) {
  if (value === true) return <span className="check"><Check size={12} weight="bold" aria-hidden="true" /><span className="sr-only">{label}: included</span></span>;
  if (value === false) return <span className="inline-flex text-ink-3/70"><X size={15} aria-hidden="true" /><span className="sr-only">{label}: not included</span></span>;
  return <span className="tabular-nums">{value}</span>;
}
