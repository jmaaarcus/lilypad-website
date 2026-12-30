import { ArrowCounterClockwise, ArrowUUpLeft, Eye, EyeSlash, Highlighter, PenNib } from "@phosphor-icons/react";
import { useRef, useState, type PointerEvent } from "react";

const tools = [
  { name: "Blue pen", color: "#234acf", width: 4 },
  { name: "Red pen", color: "#db392b", width: 4 },
  { name: "Highlighter", color: "#ffdc2f", width: 22 },
];

type Stroke = { ink: typeof tools[number]; path: string };

// The leaf and the annotations share page coordinates, even after a resize.
function LeafSlide() {
  return (
    <g aria-hidden="true">
      <text x="30" y="40" fontSize="18" fontWeight="500">Leaf anatomy</text>
      <text x="470" y="40" fontSize="16" textAnchor="end">BIO 101</text>
      <g transform="translate(116 247) rotate(-31)" stroke="#20583e" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#7cc68a" strokeWidth="2.5" d="M0 0 Q60 -151 320 0 Q74 166 0 0Z"/>
        <path fill="#b6df81" d="M0 0 Q60 -151 320 0 Q177 -14 0 0Z"/>
        {[-1, 1].map(side => (
          <g key={side} transform={`scale(1 ${side})`} fill="none">
            {[41, 60, 68, 65, 56, 43, 26, 7].map((h, i) => {
              const x = i * 36 + 6;
              return (
                <g key={x} transform={`translate(${x} 0)`}>
                  <path strokeWidth="1.9" d={`M0 0 Q37 ${h * 0.32} 53 ${h}`}/>
                  {i < 6 && <path strokeWidth="1.1" opacity=".75"
                    d={`M17 ${h * 0.2} l5 ${h * 0.33} M30 ${h * 0.41} l28 ${h * 0.06} M42 ${h * 0.67} l0 ${h * 0.21}`} />}
                </g>
              );
            })}
          </g>
        ))}
        <path d="M-47 7 Q4 -9 305 0 Q60 -2 -47 14Z" strokeWidth="2" fill="#f6efaf"/>
      </g>
    </g>
  );
}

function Answer() {
  return (
    <g className="ink-answer" fill="none" stroke="#234acf" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
      <path pathLength="1" d="M170 196 C128 232 181 228 256 172 S357 99 324 102 Q269 115 162 198"/>
      <path pathLength="1" d="M344 247 Q301 232 282 162 m-5 22 5-22 17 15"/>
      {/* A hand-lettered label with the same line weight as the pen. */}
      <path pathLength="1" transform="translate(353 249) rotate(-7)" d="M0 1l3-17 -1 8 q12-18 9 4 q12-22 9 2 q1 7 9-2 l3-10 -2 12 q2 7 10-1 m-6-19 .1-1 M53-12 c-5-11-19 8-11 12 q7 1 11-15 l4-14 -5 26 q0 8 9-1 l2-10 -1 10 q6-15 11-10 m6-2 -3 16 6-2 m-1-21 .1-1 M85-1l6-26 -5 23 C102-30 107 3 86 0"/>
    </g>
  );
}

export function InkDemo() {
  const [tool, choose] = useState(tools[0]);
  const [answer, showAnswer] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const current = useRef<{ id: number; ink: typeof tool; path: string } | null>(null);
  const preview = useRef<SVGPathElement>(null);

  function point(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM()!;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }

  function begin(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || current.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const path = `M${point(event)}l.1 0`;
    current.current = { id: event.pointerId, path, ink: tool };
    preview.current!.setAttribute("d", path);
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    const stroke = current.current;
    if (stroke?.id !== event.pointerId) return;
    stroke.path += "L" + point(event);
    preview.current!.setAttribute("d", stroke.path);
  }

  function end(event: PointerEvent<SVGSVGElement>) {
    const stroke = current.current;
    if (stroke?.id !== event.pointerId) return;
    current.current = null;
    preview.current!.removeAttribute("d");
    if (event.type !== "pointercancel") setStrokes(old => [...old, stroke]);
  }

  return (
    <div className="ink-demo sample">
      <div className="ink-tools" role="group" aria-label="Sample drawing tools">
        {tools.map((ink, i) => {
          const Icon = i === 2 ? Highlighter : PenNib;
          return <button type="button" key={ink.name} title={ink.name} aria-label={ink.name}
            aria-pressed={tool === ink} onClick={() => choose(ink)}>
            <Icon size={22} color={i === 2 ? "#aa7300" : ink.color} weight="fill" aria-hidden />
          </button>;
        })}
        <span className="tool-rule" />
        <button type="button" disabled={!strokes.length} onClick={() => setStrokes(old => old.slice(0, -1))}
          aria-label="Undo stroke" title="Undo stroke"><ArrowUUpLeft size={20} weight="bold" aria-hidden /></button>
        <button type="button" disabled={!strokes.length && !answer} onClick={() => { setStrokes([]); showAnswer(false); }}
          aria-label="Reset slide" title="Reset slide"><ArrowCounterClockwise size={20} weight="bold" aria-hidden /></button>
      </div>
      <div className="ink-sheet">
        <svg viewBox="0 0 500 316" className="ink-slide" role="img" aria-label="Practice slide with a green leaf. Draw on the leaf or show the answer below."
             onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
          <LeafSlide />
          <g strokeLinecap="round" strokeLinejoin="round" fill="none">
            {strokes.map(({ path, ink }, index) => (
              <path key={index} d={path} stroke={ink.color} strokeWidth={ink.width} className={ink.width > 4 ? "marker" : ""} />
            ))}
            <path ref={preview} stroke={tool.color} strokeWidth={tool.width} className={tool.width > 4 ? "marker" : ""}/>
          </g>
          {answer && <Answer />}
        </svg>
      </div>
      <button type="button" className="answer-button outline-link" aria-expanded={answer}
        onClick={() => showAnswer(!answer)}>
        {answer ? <><EyeSlash size={19} aria-hidden /> Hide answer</> : <><Eye size={19} aria-hidden /> Show answer</>}
      </button>
      <span role="status" className="sr-only">{answer && "The midrib is the thick vein running down the center of the leaf."}</span>
    </div>
  );
}
