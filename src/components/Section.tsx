import type { Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type SectionProps = {
  id: string;
  icon: Icon;
  eyebrow: string;
  title: string;
  lead: string;
  children: ReactNode;
};

export function Section({ id, icon: IconMark, eyebrow, title, lead, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="page product-section">
      <Reveal className="section-heading">
        <p className="eyebrow"><IconMark size={22} weight="bold" aria-hidden="true" /> {eyebrow}</p>
        <h2 id={`${id}-title`} className="display title-section">{title}</h2>
        <p className="lede">{lead}</p>
      </Reveal>
      {children}
    </section>
  );
}
