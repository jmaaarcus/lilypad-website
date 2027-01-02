import { DownloadSimple, ArrowDown, StarFour } from "@phosphor-icons/react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Component, Suspense, lazy, useRef, useState, type ReactNode } from "react";
import { OtherApps, ProductLabel } from "../components/ProductGuide";
import { Device } from "../components/Device";
import { PricingSection } from "../components/PricingSection";
import { NotebookDemos } from "../components/NotebookDemos";
import { SHOTS } from "../content/screenshots";
import { MAC_DOWNLOAD_URL } from "../content/site";

const HeroScene = lazy(() => import("../components/HeroScene"));
const EASE = [0.16, 1, 0.3, 1] as const;

export function Home() {
  return (
    <>
      <Hero />
      <NotebookDemos />
      <PricingSection />
      <OtherApps current="lilypad" />
    </>
  );
}

/* Hero with the native Mac window and animated pencil. */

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
            <ProductLabel app="lilypad"/>
            <h1 id="home-title" className="display">Lilypad.</h1>
            <p className="product-tagline">Where did that electron go?</p>
            <p className="lede">Draw on a lecture slide, move a diagram with the lasso, and keep writing. Try it on seven pages of handwritten notes about photosynthesis.</p>
            <div className="hero-actions">
              <a href={MAC_DOWNLOAD_URL} className="pill">
                Download for Mac <DownloadSimple size={21} weight="bold" aria-hidden="true" />
              </a>
              <a href="#features" className="navlink inline-flex items-center gap-2">
                Try the pen <ArrowDown size={18} weight="bold" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
          <motion.div variants={item} className="product-art">
            <StarFour className="spark spark-a" weight="fill" aria-hidden="true" />
            <StarFour className="spark spark-b" weight="fill" aria-hidden="true" />
            <StarFour className="spark spark-c" weight="fill" aria-hidden="true" />
            <motion.div className="product-window" style={{ rotateX: tilt, rotateY: yaw, rotateZ: roll }}>
              <Device shot={SHOTS.transport} priority />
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
      </motion.div>
    </section>
  );
}
