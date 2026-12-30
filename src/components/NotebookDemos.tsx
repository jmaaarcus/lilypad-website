import { ArrowLeft, ArrowRight, ArrowUpRight, Leaf, PenNib, ShieldCheck, Waveform } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router";
import { SHOTS, type Shot } from "../content/screenshots";
import { asset } from "../content/site";
import { Device } from "./Device";
import { InkDemo } from "./InkDemo";
import { Reveal } from "./Reveal";
import "./notebook.css";

const cues = [
  {
    title: "Water in", time: "04:12",
    caption: "See those two guard cells? When water moves in, they swell.",
    color: "#2b5ac0", symbol: "H₂O",
  },
  {
    title: "Pore opens", time: "04:26",
    caption: "As the cells swell, they bow apart. That little gap lets carbon dioxide into the leaf.",
    color: "#11654a", symbol: "CO₂",
  },
  {
    title: "Water out", time: "04:41",
    caption: "Now the guard cells lose water. The pore closes, so the leaf loses less water.",
    color: "#b73c2c", symbol: "H₂O",
  },
];

function GuardCells({ index }: { index: number }) {
  const open = index === 1;
  return (
    <svg viewBox="0 0 116 110" aria-hidden="true">
      <text x="58" y="20" textAnchor="middle" fontSize="20" fill="currentColor" fontStyle="italic">{cues[index].symbol}</text>
      <g fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(${58 + (open ? 7 : 0) * side} 67) scale(${side} 1)`}>
            <path d={open
              ? "M-4 -21 Q-19 -4 -4 20 C5 40 -37 34 -35 0 C-34 -34 6 -41 -4 -21Z"
              : "M-3 -20 Q-6 0 -2 20 C-1 42 -30 28 -30 0 C-29 -26 -2 -39 -3 -20Z"}
              stroke="#20583e" fill={open ? "#8cd198" : "#c5e8a8"}/>
            <path d="M-18 -16l-2 4 M-15 11l2 4 M-23 0l1 3" stroke="#368653" strokeWidth="4" />
            {index === 0 && <path d="M-55 -25 Q-39 -24 -29 -13 m-1 -10 1 10 -10 1" stroke="currentColor"/>}
            {index === 2 && <path d="M-26 -12 Q-39 3 -53 -2 m7 -7 -7 7 6 8" stroke="currentColor"/>}
          </g>
        ))}
        {open && <path stroke="currentColor" d="M57 29 Q54 51 59 69 l-8 -8 m8 8 7 -10"/>}
      </g>
    </svg>
  );
}

const peaks = Array.from({ length: 75 }, (_, i) =>
  Math.round(16 + 78 * Math.abs(Math.sin(i * 2.47) * Math.cos(i * 0.34))));

function LectureDemo() {
  const [index, select] = useState(1);
  const cue = cues[index];
  return (
    <div className="lecture-demo sample">
      <div className="lecture-sheet">
        <div className="sample-heading"><span>Guard cells</span><span>BIO 101</span></div>
        <div className="sketches" role="group" aria-label="Jump to a note in the sample lecture">
          {cues.map((item, i) => (
            <button type="button" key={item.time} aria-pressed={i === index}
              aria-label={`${item.title} at ${item.time}`} onClick={() => select(i)} style={{ color: item.color }}>
              <GuardCells index={i} />
              <span>{item.title}</span>
            </button>
          ))}
        </div>
        <div className="recording">
          <div className="recording-info">
            <Waveform size={21} weight="bold" aria-hidden /> <span>Silent sample</span> <span>{cue.time}</span>
          </div>
          <div className="wave" aria-hidden>
            {peaks.map((height, i) => <i key={i} style={{ height: height + "%" }} />)}
            <div className="playhead" style={{ left: (index + 0.5) * 100 / cues.length + "%" }} />
          </div>
          <div className="captions" role="status" aria-atomic="true">
            {cues.map((item, i) => (
              <p key={item.time} aria-hidden={i !== index}>
                <span className="sr-only">{item.time} </span>“{item.caption}”
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const pages = [
  { title: "Chloroplast", shot: SHOTS.chloroplast },
  { title: "Light reactions", shot: SHOTS.transport },
  { title: "Calvin cycle", shot: SHOTS.calvin },
];

function Flipbook() {
  const [page, setPage] = useState(0);
  const reduce = useReducedMotion();
  function turn(direction: number) {
    setPage(current => (current + direction + pages.length) % pages.length);
  }

  return (
    <div className="study-demo sample">
      <div className="study-stack">
        <motion.div key={page} className="study-page"
          initial={reduce ? false : { rotateY: -62, opacity: 0.35 }}
          animate={{ rotateY: 0, opacity: 1 }}
          transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}>
          <Device shot={pages[page].shot} />
        </motion.div>
      </div>
      <div className="page-controls">
        <button type="button" aria-label="Previous notebook page" onClick={() => turn(-1)}><ArrowLeft size={20} weight="bold" aria-hidden /></button>
        <span role="status" aria-atomic="true">{pages[page].title} <span>{page + 1} / {pages.length}</span></span>
        <button type="button" aria-label="Next notebook page" onClick={() => turn(1)}><ArrowRight size={20} weight="bold" aria-hidden /></button>
      </div>
    </div>
  );
}

function AppShot({ shot, label }: { shot: Shot; label: string }) {
  return (
    <a className="navlink sample-link" href={asset(`screenshots/${shot.file}`)}>
      {label} <ArrowUpRight size={17} weight="bold" aria-hidden />
    </a>
  );
}

export function NotebookDemos() {
  return (
    <>
      <section id="features" aria-labelledby="features-title" className="page product-section notebook-story">
        <Reveal className="story-copy">
          <p className="eyebrow"><PenNib size={23} weight="bold" aria-hidden /> PDF markup</p>
          <h2 id="features-title" className="display title-section">“Circle that vein.”<br />Which one?</h2>
          <p className="lede">He’s pointing at the screen with a laser. I’m in the back row. All I see is a leaf.</p>
          <p className="supporting">Pick a pen and circle the midrib on this slide. Need more space? In Lilypad you can widen the margins or slip a blank page into the PDF.</p>
          <AppShot shot={SHOTS.outline} label="See the notebook on Mac" />
        </Reveal>
        <Reveal className="sample-entrance" delay={0.08}><InkDemo /></Reveal>
      </section>

      <section id="split-audio" aria-labelledby="split-audio-title" className="page product-section notebook-story reverse">
        <Reveal className="story-copy">
          <p className="eyebrow"><Waveform size={23} weight="bold" aria-hidden /> Linked audio · Pro</p>
          <h2 id="split-audio-title" className="display title-section">What did that arrow mean?</h2>
          <p className="lede">Past me drew three arrows and called it a day. Good thing I hit record.</p>
          <p className="supporting">Tap a sketch to jump to that line in the sample lecture. In Lilypad, tap a stroke you wrote while recording to hear your professor say it again.</p>
          <AppShot shot={SHOTS.split} label="Compare the sketches in Split View" />
        </Reveal>
        <Reveal className="sample-entrance" delay={0.08}><LectureDemo /></Reveal>
      </section>

      <section id="stem-tools" aria-labelledby="stem-tools-title" className="page product-section notebook-story">
        <Reveal className="story-copy">
          <p className="eyebrow"><Leaf size={23} weight="bold" aria-hidden /> Drawing tools</p>
          <h2 id="stem-tools-title" className="display title-section">Follow that electron.</h2>
          <p className="lede">I thought photosynthesis was one equation. Three pages and a small crisis later, here we are.</p>
          <p className="supporting">Flip through my notes. I gave electrons and protons different colors, then used the lasso to scoot the drawing over when I ran out of room.</p>
          <a className="navlink sample-link" href="#pricing">View pricing <ArrowRight size={17} weight="bold" aria-hidden /></a>
        </Reveal>
        <Reveal className="sample-entrance" delay={0.08}><Flipbook /></Reveal>
      </section>

      <section id="privacy" aria-labelledby="privacy-title" className="page product-section privacy-note">
        <h2 id="privacy-title"><ShieldCheck size={26} weight="bold" aria-hidden /> Your notes are your business.</h2>
        <p>Search and outlines run on your Mac. Sign in to the same Lilypad and iCloud accounts to sync through your private iCloud. We don’t sell your account or payment information or use it to target ads.{" "}
          <Link className="underline underline-offset-4" to="/privacy">Privacy policy</Link>
        </p>
      </section>
    </>
  );
}
