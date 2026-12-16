import { BookOpenText, Cloud, Columns, Cube, DownloadSimple, EyeSlash, ShieldCheck, Tag } from "@phosphor-icons/react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Component, Suspense, lazy, useRef, useState, type ReactNode } from "react";
import { Device } from "../components/Device";
import { PricingFaqSection, PricingSection } from "../components/PricingSection";
import { Reveal } from "../components/Reveal";
import { Section } from "../components/Section";
import { SHOTS, type Shot } from "../content/screenshots";
import { MAC_DOWNLOAD_URL } from "../content/site";

const HeroScene = lazy(() => import("../components/HeroScene"));
const EASE = [0.16, 1, 0.3, 1] as const;

export function Home() {
  return (
    <>
      <Hero />
      {SHOWCASES.map((showcase, index) => <Showcase key={showcase.id} {...showcase} edge={index === 0 ? "start" : undefined} flip={index % 2 === 1} />)}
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
  { value: "Pro", label: "Unlimited notebooks and pages" },
  { value: "Mac", label: "Apple silicon, macOS 15 or later" },
  { value: "iPad", label: "In development" },
];

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const inView = useInView(ref, { margin: "120px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const [webgl, setWebgl] = useState(canUseWebGL);
  const tilt = useTransform(scrollYProgress, [0, 0.7], [reduce ? 0 : 9, 0]);

  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
  };

  return (
    <section ref={ref} aria-labelledby="home-title" className="tone-blue relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[720px] bg-[radial-gradient(60%_60%_at_15%_0%,rgb(59_120_229/0.16),transparent),radial-gradient(50%_50%_at_90%_10%,rgb(139_92_246/0.12),transparent)]" />

      <motion.div className="page pt-16 md:pt-24" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.09 } } }}>
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <motion.h1 id="home-title" variants={item} className="display title-page max-w-[11ch]">
            Room to <span className="block bg-[linear-gradient(100deg,#2b67d6,#8b5cf6)] bg-clip-text text-transparent">work it out.</span>
          </motion.h1>
          <motion.div variants={item} className="max-w-[30rem]">
            <p className="lede">A study notebook for Mac. Write beside your textbook, replay a lecture from your notes and explore geometry in 3D.</p>
            <div className="hero-actions mt-6">
              <a href={MAC_DOWNLOAD_URL} className="btn btn-primary">
                <DownloadSimple size={18} weight="bold" aria-hidden="true" />
                Download for Mac
              </a>
              <a href="#pricing" className="btn btn-ghost">
                <Tag size={18} weight="bold" aria-hidden="true" />
                View pricing
              </a>
            </div>
          </motion.div>
        </div>

        <motion.div variants={item} className="stage mt-12 flex aspect-[4/3] items-center justify-center [perspective:1800px] md:mt-16 md:aspect-[2.1/1]">
          {webgl && (
            <div className="absolute inset-0 hidden md:block" aria-hidden="true">
              <SceneBoundary onError={() => setWebgl(false)}>
                <Suspense fallback={null}>
                  <HeroScene progress={scrollYProgress} animate={!reduce} active={inView} />
                </Suspense>
              </SceneBoundary>
            </div>
          )}
          <motion.div className="pointer-events-none relative w-[91%] md:w-[60%]" style={{ rotateX: tilt }}>
            <Device shot={SHOTS.hero} priority />
          </motion.div>
        </motion.div>

        <motion.dl variants={item} className="grid grid-cols-2 gap-x-4 border-b border-line py-6 md:grid-cols-4 md:py-8">
          {FACTS.map((fact) => (
            <div key={fact.value} className="py-2">
              <dt className="text-3xl font-semibold tracking-[-0.04em] md:text-4xl">{fact.value}</dt>
              <dd className="mt-1 text-sm text-ink-2">{fact.label}</dd>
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
  tone: "blue" | "violet" | "green";
  icon: typeof BookOpenText;
  eyebrow: string;
  title: string;
  lead: string;
  shot: Shot;
  tiles: { title: string; body: string }[];
};

const SHOWCASES: ShowcaseData[] = [
  {
    id: "features",
    tone: "blue",
    icon: BookOpenText,
    eyebrow: "PDFs",
    title: "Write in the margins.",
    lead: "Need more space? Insert a blank page right after the problem.",
    shot: SHOTS.pdf,
    tiles: [
      { title: "Wider margins", body: "Give a dense textbook page a little more room for your own diagrams and calculations." },
      { title: "Chapter outlines", body: "Jump between chapters using the PDF’s headings. Add your own entries for handwritten solutions." },
      { title: "Find a passage", body: "Search selectable PDF text and step through the highlighted matches, one at a time." },
    ],
  },
  {
    id: "split-audio",
    tone: "violet",
    icon: Columns,
    eyebrow: "Split View and audio",
    title: "Keep the question in view.",
    lead: "Read on one side and work out the answer on the other.",
    shot: SHOTS.split,
    tiles: [
      { title: "Two notebooks", body: "Keep a worked example open beside a fresh page while you try the next problem." },
      { title: "Adjustable split", body: "Drag the divider to make room for a long proof or take a closer look at a diagram." },
      { title: "Linked audio", body: "Record a lecture as you write. Later, select a line of handwriting to hear what was said at that moment." },
    ],
  },
  {
    id: "stem-tools",
    tone: "green",
    icon: Cube,
    eyebrow: "3D geometry",
    title: "Slice a pyramid.",
    lead: "What shape do you get? Rotate the model to see the cross section.",
    shot: SHOTS.stem,
    tiles: [
      { title: "Build a solid", body: "Start with a pyramid, prism or cylinder and place points along its edges or rim." },
      { title: "Find intersections", body: "Define a plane through three points and see where it crosses the edges of your solid." },
      { title: "Check another angle", body: "Turn the model to see which lines actually meet and which only appear to cross." },
    ],
  },
];

function Showcase({ id, tone, icon, eyebrow, title, lead, shot, tiles, edge, flip }: ShowcaseData & { edge?: "start"; flip: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 22, 0]);
  const rotateY = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : flip ? 10 : -10, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.9, 1]);

  return (
    <Section id={id} tone={tone} icon={icon} eyebrow={eyebrow} title={title} lead={lead} edge={edge}>
      <div ref={stage} className="stage mt-10 p-[5%] [perspective:1800px] md:mt-12 md:px-[8%]">
        <motion.div style={{ rotateX, rotateY, scale }} className="origin-bottom">
          <Device shot={shot} />
        </motion.div>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {tiles.map((tile, index) => (
          <Reveal key={tile.title} delay={index * 0.06} className="tile">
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
  { icon: Cloud, title: "Private iCloud sync", body: "Compatible versions of Lilypad sync notebooks through your private iCloud account." },
  { icon: ShieldCheck, title: "On-device search", body: "Your iPad or Mac searches PDF text and builds outlines without uploading the document for processing." },
  { icon: EyeSlash, title: "No ad tracking", body: "We never sell your account or payment information or use it to target ads." },
];

function Privacy() {
  return (
    <Section id="privacy" tone="teal" icon={ShieldCheck} eyebrow="Privacy" title="Your notes stay private." lead="Lilypad keeps your notebooks separate from your billing details.">
      <ul className="mt-10 grid gap-4 md:mt-12 md:grid-cols-3">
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
