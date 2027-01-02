import { ArrowLeft, ArrowRight, DownloadSimple, Leaf, ShieldCheck, Waveform } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router";
import { asset } from "../content/site";
import { Guide } from "./ProductGuide";
import { SHOTS } from "../content/screenshots";
import { Device } from "./Device";
import { InkDemo } from "./InkDemo";
import { pages as sheets, transportIndex } from "./Photosynthesis";
import { Reveal } from "./Reveal";
import "./notebook.css";

// Each viewBox isolates part of the same handwritten diagram used in the pen demo.
const cues = [
  {
    title: "Photosystem I", time: "04:12", crop: "130 86 70 107",
    caption: "Follow the blue arrow from photosystem I to ferredoxin, marked Fd. Which way can the electron go next?",
  },
  {
    title: "Return path", time: "04:26", crop: "53 92 70 107",
    caption: "In cyclic flow, the electron returns to the plastoquinone pool. It passes through cytochrome b₆f on its way back to photosystem I.",
  },
  {
    title: "ATP synthase", time: "04:41", crop: "201 79 70 107",
    caption: "Protons flow back through ATP synthase. The loop helps make more ATP without producing extra NADPH.",
  },
];

function LectureDemo() {
  const [index, select] = useState(0);
  const cue = cues[index];
  return (
    <div className="lecture-demo sample">
      <div className="lecture-sheet">
        <div className="sample-heading"><span>Cyclic electron flow</span><span>Page 6</span></div>
        <div className="sketches" role="group" aria-label="Jump to a note in the sample lecture">
          {cues.map((item, i) => (
            <button type="button" key={item.time} aria-pressed={i === index}
              aria-label={`${item.title} at ${item.time}`} onClick={() => select(i)}>
              <svg viewBox={item.crop} aria-hidden="true" overflow="hidden">
                <image href={sheets[transportIndex].src} width="510" height="361" />
              </svg>
              <span>{item.title}</span>
            </button>
          ))}
        </div>
        <div className="recording">
          <div className="recording-info">
            <Waveform size={21} weight="bold" aria-hidden /> <span>Sample transcript</span> <span>{cue.time}</span>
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
  { title: "Chloroplast", shot: SHOTS.chloroplast, note: "Find the stacks of thylakoids. The next page zooms in on one membrane." },
  { title: "Light reactions", shot: SHOTS.transport, note: "Trace electrons in blue and protons in red. Look for ATP and NADPH on the stroma side." },
  { title: "Calvin cycle", shot: SHOTS.calvin, note: "One G3P leaves the cycle. Add the 6 ATP used for reduction to the 3 ATP used to regenerate RuBP." },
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
      <p className="page-caption" aria-live="polite">{pages[page].note}</p>
    </div>
  );
}

const exercises = [
  { name: "Trace", tool: "pen", page: transportIndex, region: "8 56 260 168",
    text: "On page 6, use the pen to connect ferredoxin (Fd) back to plastoquinone (PQ). Tap the pen again to choose a color that stands out from the linear pathway." },
  { name: "Highlight", tool: "marker", page: transportIndex, region: "8 56 260 168",
    text: "Highlight the protons in the lumen, then follow the red arrow through ATP synthase. Switch to the eraser to refine your own marks while keeping the original diagram intact." },
  { name: "Count", tool: "pen", page: transportIndex + 1, region: "8 56 260 168",
    text: "Turn to page 7. Circle the ATP costs for reduction and regeneration. Write the total beside the cycle, then compare it with the number of NADPH molecules used." },
] as const;

export function NotebookDemos() {
  const [task, select] = useState(0);
  const [exercise, load] = useState<{ tool: "pen" | "marker"; page: number }>(exercises[0]);
  const current = exercises[task];
  const sheet = sheets[current.page];
  return (
    <>
      <Guide app="lilypad" id="features" label="Biology · Cyclic electron flow" icon={<Leaf weight="bold" aria-hidden/>}
        title="Add the return arrow."
        intro="Start with a page of handwritten notes. Choose an exercise to open the right page and drawing tool in the sample notebook below."
        items={exercises} selected={task} onSelect={select}
        action={<>
          <a className="navlink" href="#notebook" onClick={() => load({ ...current })}>Try on page {current.page + 1} <ArrowRight weight="bold"/></a>
          <a className="navlink" href={asset("Photosynthesis.pdf")} download>Notebook · PDF <DownloadSimple weight="bold"/></a>
        </>}>
        <figure className="guide-sheet botany-sheet">
          <div className="guide-byline"><span>{sheet.title}</span><span>Page {current.page + 1} of {sheets.length}</span></div>
          <svg viewBox={current.region} role="img" aria-label={sheet.title + " with a suggested annotation"}>
            <image href={sheet.src} width="510" height="361" />
            {task === 0 && <path d="M181 126 C164 86 87 92 77 134 m-5 -9 5 10 9 -7"
              fill="none" stroke="#8840a7" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3"/>}
            {task === 1 && <path d="M109 189 Q149 187 202 190" stroke="#ffe644" strokeWidth="15"
              strokeOpacity=".62" strokeLinecap="round" style={{ mixBlendMode: "multiply" }}/>}
            {task === 2 && <g fill="none" stroke="#8840a7" strokeWidth="1.6" strokeLinecap="round">
              <ellipse cx="232" cy="142" rx="16" ry="6" /><ellipse cx="41" cy="170" rx="16" ry="6" />
            </g>}
          </svg>
          <figcaption className="guide-record"><span>Suggested annotation</span><span>{current.tool === "marker" ? "Highlighter" : "Pen"}</span></figcaption>
        </figure>
      </Guide>
      <InkDemo exercise={exercise} />
      <p className="page supporting notebook-tip">Your marks stay on this page until you reload. Use two fingers to scroll the notebook on a touch screen.</p>

      <section id="split-audio" aria-labelledby="split-audio-title" className="page product-section notebook-story reverse">
        <Reveal className="story-copy">
          <p className="eyebrow"><Waveform size={23} weight="bold" aria-hidden /> Linked audio · Pro</p>
          <h2 id="split-audio-title" className="display title-section">What did that arrow mean?</h2>
          <p className="lede">With Pro, record a lecture as you take notes. Tap a stroke later to play the part you heard while drawing it.</p>
          <p className="supporting">Try a silent example here. Select a detail from the handwritten diagram to jump to its line in a fictional lecture transcript.</p>
        </Reveal>
        <Reveal className="sample-entrance" delay={0.08}><LectureDemo /></Reveal>
      </section>

      <section id="stem-tools" aria-labelledby="stem-tools-title" className="page product-section notebook-story">
        <Reveal className="story-copy">
          <p className="eyebrow"><Leaf size={23} weight="bold" aria-hidden /> Drawing tools</p>
          <h2 id="stem-tools-title" className="display title-section">Why go in circles?</h2>
          <p className="lede">For one net molecule of G3P, the Calvin cycle uses 9 ATP and 6 NADPH. Cyclic flow can help supply the extra ATP.</p>
          <p className="supporting">Keep the diagram beside a table of inputs and outputs. Use the lasso to move the drawing as a group when you need another column. Flip through three pages from Lilypad for Mac and open any one at full size.</p>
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
