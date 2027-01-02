import type { ReactNode } from "react";
import { ArrowRight, ArrowUp, ArrowUpRight, DownloadSimple } from "@phosphor-icons/react";
import "./product-guide.css";

const products = {
  yeet: { name: "Yeet", path: "/yeet/", role: "LaTeX editor for Mac and Windows" },
  elan: { name: "Élan", path: "/elan/", role: "Essay writing and citations for Mac" },
  koala: { name: "Koala", path: "/koala/", role: "PDF delivery and tracing on the web" },
  lilypad: { name: "Lilypad", path: "/lilypad-website/", role: "Handwritten notes and PDF markup for Mac" },
};
type App = keyof typeof products;

const titles: Record<App, string> = {
  yeet: "Nodal domains of Dirichlet eigenfunctions on the unit disk",
  elan: "What an avoided crossing reveals about a two-level system",
  koala: "Resolving a second-order AB quartet in proton NMR",
  lilypad: "Cyclic electron flow and the energy budget of carbon fixation",
};

function Essay({ app }: { app: App }) {
  // The Lilypad Pages site also builds independently of the portfolio.
  const base = app === "lilypad" ? products.lilypad.path : "/tours/" + app + "/";
  return (
    <aside id="essay" className="wrap sample-essay" aria-labelledby="essay-title">
      <img width="114" height="161" loading="lazy" src={base + "chapter.png"} alt="" />
      <div className="essay-caption">
        <p>Sample essay · 2 chapters · 4 pages</p>
        <h3 id="essay-title">{titles[app]}</h3>
      </div>
      <div className="guide-action">
        <a className="navlink" href={base + "essay.pdf"} target="_blank" rel="noreferrer">
          Read the essay <ArrowUpRight weight="bold" aria-hidden />
        </a>
        {app === "yeet" && <a className="navlink" href={base + "essay-source.zip"} download>
          XeLaTeX source <DownloadSimple weight="bold" aria-hidden />
        </a>}
      </div>
    </aside>
  );
}

export function ProductLabel({ app }: { app: App }) {
  return <p className="product-label">{app === "yeet" && "Free "}{products[app].role}</p>;
}

export function Guide({ app, id = "guide", label, icon, title, intro, items, selected, onSelect, children, action }: {
  app: App; id?: string; label: string; icon: ReactNode; title: string; intro: string;
  items: readonly { name: string; text: string }[]; selected: number; onSelect: (index: number) => void;
  children: ReactNode; action: ReactNode;
}) {
  return (
    <section className="product-guide" data-app={app} id={id} aria-labelledby={id + "-title"}>
      <div className="wrap guide-layout">
        <div className="guide-heading">
          <p className="eyebrow">{icon}{label}</p>
          <h2 id={id + "-title"}>{title}</h2>
          <p className="lede">{intro}</p>
        </div>
        <div className="guide-controls" role="group" aria-label={label}>
          {items.map((item, index) =>
            <button key={item.name} type="button" aria-pressed={selected === index} aria-controls={id + "-example"}
              onClick={() => onSelect(index)}>{item.name}</button>
          )}
        </div>
        <div className="guide-art" id={id + "-example"}>{children}</div>
        <div className="guide-foot">
          <div className="guide-explanation" aria-live="polite" aria-atomic="true">
            {items.map((item, index) => <p key={item.name} aria-hidden={index !== selected}>{item.text}</p>)}
          </div>
          <div className="guide-action">{action}</div>
        </div>
      </div>
      <Essay app={app} />
    </section>
  );
}

export function OtherApps({ current }: { current: App }) {
  return (
    <nav className="wrap other-apps" aria-label="More apps">
      <div className="other-heading">
        <h2>More apps</h2>
        <a className="navlink" href="#top">Back to top <ArrowUp weight="bold" aria-hidden /></a>
      </div>
      <div className="other-links">
        {(Object.keys(products) as App[]).filter(id => id !== current).map(id => {
          const item = products[id];
          return <a key={id} href={item.path} data-app={id}>
            <span><img width="52" height="52" loading="lazy" src={'/tiles/' + id + '.webp'} alt="" /></span>
            <strong>{item.name}</strong>
            <small>{item.role}</small>
            <ArrowRight size={22} weight="bold" aria-hidden />
          </a>;
        })}
      </div>
    </nav>
  );
}
