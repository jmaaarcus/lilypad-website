import { BookOpenText, Cloud, Columns, Leaf, DownloadSimple, EyeSlash, ShieldCheck, ArrowDown, StarFour } from "@phosphor-icons/react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Component, Suspense, lazy, useRef, useState, type ReactNode } from "react";
import { Device } from "../components/Device";
import { PricingFaqSection, PricingSection } from "../components/PricingSection";
import { Reveal } from "../components/Reveal";
import { Section } from "../components/Section";
import { SHOTS, type Shot } from "../content/screenshots";
import { MAC_DOWNLOAD_URL, MAC_VERSION } from "../content/site";

const HeroScene = lazy(() => import("../components/HeroScene"));
const EASE = [0.16, 1, 0.3, 1] as const;

export function Home() {
  return (
    <>
      <Hero />
      {SHOWCASES.map((showcase, index) => <Showcase key={showcase.id} {...showcase} flip={index % 2 === 1} />)}
      <Privacy />
      <PricingSection />
      <PricingFaqSection />
    </>
  );
}

/* Hero: left-aligned message, the native Mac window, then the plain facts. */

function canUseWebGL() {
  if (typeof window === "undefined" || !window.matchMedia("(min-width: 768px)").matches) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const FACTS = [
  { value: "Free", label: "3 notebooks and 1 whiteboard" },
  { value: "Pro", label: "Unlimited editable pages" },
  { value: `Mac ${MAC_VERSION}`, label: "Apple silicon, macOS 15 or later" },
  { value: "iPad", label: "Coming to the App Store" },
];

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const inView = useInView(ref, { margin: "120px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const [webgl, setWebgl] = useState(canUseWebGL);
  const tilt = useTransform(scrollYProgress, [0, 0.8], [reduce ? 0 : 7, 0]);
  const yaw = useTransform(scrollYProgress, [0, 0.8], [reduce ? 0 : -14, 0]);
  const roll = useTransform(scrollYProgress, [0, 0.8], [reduce ? 0 : 4, 0]);

  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
  };

  return (
    <section ref={ref} aria-labelledby="home-title" className="product-cover">
      <motion.div className="page" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.09 } } }}>
        <div className="product-hero">
          <motion.div variants={item} className="product-copy">
            <h1 id="home-title" className="display">Lilypad.</h1>
            <p className="product-tagline">Draw what you learn.</p>
            <p className="lede">Draw the whole leaf. Label a single cell. Work through the chemistry inside it, all in one notebook for Mac.</p>
            <div className="hero-actions">
              <a href={MAC_DOWNLOAD_URL} className="pill">
                Download for Mac <DownloadSimple size={21} weight="bold" aria-hidden="true" />
              </a>
              <a href="#pricing" className="navlink inline-flex items-center gap-2">
                View pricing <ArrowDown size={18} weight="bold" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
          <motion.div variants={item} className="product-art">
            <StarFour className="spark spark-a" weight="fill" aria-hidden="true" />
            <StarFour className="spark spark-b" weight="fill" aria-hidden="true" />
            <StarFour className="spark spark-c" weight="fill" aria-hidden="true" />
            <motion.div className="product-window" style={{ rotateX: tilt, rotateY: yaw, rotateZ: roll }}>
              <Device shot={SHOTS.hero} priority />
            </motion.div>
            {webgl && (
              <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
                <SceneBoundary onError={() => setWebgl(false)}>
                  <Suspense fallback={null}>
                    <HeroScene progress={scrollYProgress} animate={!reduce} active={inView} />
                  </Suspense>
                </SceneBoundary>
              </div>
            )}
          </motion.div>
        </div>
        <motion.dl variants={item} className="product-facts grid grid-cols-2 md:grid-cols-4">
          {FACTS.map(({ value, label }) => (
            <div key={value}>
              <dt>{value}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </motion.dl>
      </motion.div>
    </section>
  );
}

/* Showcases: one per feature area, each a stage with the screenshot and three tiles. */

type ShowcaseData = {
  id: string;
  icon: typeof BookOpenText;
  eyebrow: string;
  title: string;
  lead: string;
  tiles: { title: string; body: string }[];
} & (
  | { shot: Shot; studies?: never }
  | { shot?: never; studies: { title: string; image: Shot }[] }
);

const SHOWCASES: ShowcaseData[] = [
  {
    id: "features",
    icon: BookOpenText,
    eyebrow: "Notebooks and PDFs",
    title: "From leaf to cell.",
    lead: "Follow a vein into the leaf, then jump to the cells that capture light. The outline keeps each drawing a click away.",
    shot: SHOTS.outline,
    tiles: [
      { title: "Space in the margins", body: "Widen the margins of a PDF page to fit your notes, or insert a blank page for a full-size drawing." },
      { title: "Your own outline", body: "Add headings as you go. For structured PDFs, Lilypad can build an outline from the document." },
      { title: "Find a passage", body: "Find a term in a PDF with selectable text and step through each match." },
    ],
  },
  {
    id: "split-audio",
    icon: Columns,
    eyebrow: "Split View and audio",
    title: "Spot the difference.",
    lead: "What changes when a pore closes? Put two sketches side by side and follow the movement of water in each.",
    shot: SHOTS.split,
    tiles: [
      { title: "Side by side", body: "Open your field notes next to a reference book and draw what you see." },
      { title: "Adjustable split", body: "Drag the divider to give a detailed drawing more room." },
      { title: "Linked audio", body: "Record as you write. Later, click a linked stroke to hear that moment in the lecture." },
    ],
  },
  {
    id: "stem-tools",
    icon: Leaf,
    eyebrow: "Drawing tools",
    title: "Follow the energy.",
    lead: "See where light drives the flow of electrons, then follow carbon through the Calvin cycle. Choose a page to explore.",
    studies: [
      { title: "Chloroplast", image: SHOTS.chloroplast },
      { title: "Light reactions", image: SHOTS.transport },
      { title: "Calvin cycle", image: SHOTS.calvin },
    ],
    tiles: [
      { title: "Build up the drawing", body: "Sketch the outline first, then add shading and labels in a different ink." },
      { title: "Give color a job", body: "Use one color for electrons and another for protons so you can trace each path at a glance." },
      { title: "Make room as you go", body: "Lasso a drawing and move it aside when you need space for one more step." },
    ],
  },
];

function Showcase({ id, icon, eyebrow, title, lead, shot, studies, tiles, flip }: ShowcaseData & { flip: boolean }) {
  const [selected, setSelected] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 22, 0]);
  const rotateY = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : flip ? 10 : -10, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.9, 1]);

  return (
    <Section id={id} icon={icon} eyebrow={eyebrow} title={title} lead={lead}>
      {studies && (
        <div role="group" aria-label="Photosynthesis notebook pages" className="mt-8 flex flex-wrap justify-center gap-2 sm:gap-3">
          {studies.map(({ title: label, image }, index) => (
            <button key={image.file} type="button" onClick={() => setSelected(index)}
              aria-pressed={index === selected} aria-controls="study-page"
              className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-colors sm:px-6 sm:text-base ${index === selected ? "border-ink bg-ink text-white" : "border-ink text-ink hover:bg-yellow-100"}`}>
              {label}
            </button>
          ))}
        </div>
      )}
      <div ref={stage} className="stage mt-10 p-[5%] [perspective:1800px] md:mt-12 md:px-[8%]">
        <motion.div style={{ rotateX, rotateY, scale }} className="origin-bottom">
          {studies ? (
            <div id="study-page" aria-live="polite" aria-atomic="true">
              <span className="sr-only">{studies[selected].title}</span>
              <Device shot={studies[selected].image} />
            </div>
          ) : <Device shot={shot} />}
        </motion.div>
      </div>
      <div className="feature-details">
        {tiles.map((tile, index) => (
          <Reveal key={tile.title} delay={index * 0.06} className="feature-note">
            <h3 className="title-card">{tile.title}</h3>
            <p className="mt-2 leading-relaxed text-ink-2">{tile.body}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* Privacy: three facts from the Privacy Policy. */

const PRIVACY = [
  { icon: Cloud, title: "Private iCloud sync", body: "Sign in to the same Lilypad and iCloud accounts to sync notebooks across compatible devices." },
  { icon: ShieldCheck, title: "On-device search", body: "Your Mac searches PDF text and builds outlines on the device." },
  { icon: EyeSlash, title: "No ad tracking", body: "We never sell your account or payment information or use it to target ads." },
];

function Privacy() {
  return (
    <Section id="privacy" icon={ShieldCheck} eyebrow="Privacy" title="Your notebook is personal." lead="Search your notes on your Mac. Sync them through your private iCloud account.">
      <ul className="privacy-details">
        {PRIVACY.map(({ icon: Icon, title, body }, index) => (
          <li key={title}>
            <Reveal delay={index * 0.06} className="tile h-full">
              <span className="tile-icon"><Icon size={20} weight="duotone" aria-hidden="true" /></span>
              <h3 className="title-card mt-5">{title}</h3>
              <p className="mt-2 leading-relaxed text-ink-2">{body}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
