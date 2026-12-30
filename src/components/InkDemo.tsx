import { Eye, EyeSlash } from "@phosphor-icons/react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const tools = [
  { id: "brush", label: "Brush pen" },
  { id: "marker", label: "Highlighter" },
  { id: "eraser", label: "Precision eraser" },
] as const;

type Tool = typeof tools[number]["id"];
type Point = { x: number; y: number; width: number };
type Stroke = { tool: Tool; points: Point[] };

const scale = 3;
const eraserWidth = 15;

// Only the annotation layer receives destination-out strokes. The original
// slide and answer stay intact, and new strokes can cross an erased area.
function paint(ctx: CanvasRenderingContext2D, tool: Tool, from: Point, to: Point) {
  // Lay the marker under the pen. The complete canvas blends with the slide
  // once, so adjoining samples never leave darker circles along the line.
  ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" :
    tool === "marker" ? "destination-over" : "source-over";
  ctx.strokeStyle = tool === "marker" ? "#ffe96b" : "#234acf";
  ctx.lineCap = "round";
  ctx.lineWidth = (from.width + to.width) / 2;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
}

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
  const [tool, choose] = useState<Tool>("brush");
  const [answer, showAnswer] = useState(false);
  const layer = useRef<HTMLCanvasElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const current = useRef<{ id: number; stroke: Stroke } | null>(null);
  const history = useRef<Stroke[]>([]);
  const [position, setPosition] = useState(0);

  function context() {
    const ctx = layer.current!.getContext("2d")!;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    return ctx;
  }

  function restore(next: number) {
    if (current.current || next < 0 || next > history.current.length) return;
    const ctx = context();
    ctx.clearRect(0, 0, 500, 316);
    for (const { tool, points } of history.current.slice(0, next)) {
      points.forEach((p, i) => paint(ctx, tool, points[i - 1] ?? p, p));
    }
    setPosition(next);
  }

  function keyDown(event: KeyboardEvent) {
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") return;
    event.preventDefault();
    restore(position + (event.shiftKey ? 1 : -1));
  }

  function begin(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 || current.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    current.current = { id: event.pointerId, stroke: { tool, points: [] } };
    move(event);
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const active = current.current;
    if (active && active.id !== event.pointerId) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (tool === "eraser") {
      const dot = cursor.current!;
      dot.hidden = false;
      dot.style.left = (event.clientX - box.left) + "px";
      dot.style.top = (event.clientY - box.top) + "px";
    }
    if (!active) return;
    const { points, tool: ink } = active.stroke;
    const ctx = context();
    const samples = event.nativeEvent.getCoalescedEvents?.();
    for (const sample of samples?.length ? samples : [event.nativeEvent]) {
      const x = (sample.clientX - box.left) * 500 / box.width;
      const y = (sample.clientY - box.top) * 316 / box.height;
      const previous = points.at(-1);
      const distance = previous ? Math.hypot(x - previous.x, y - previous.y) : 0;
      if (previous && distance < 0.3) continue;
      // A stylus controls brush pressure. Short mouse movements lay down more ink.
      const width = sample.pointerType === "pen" ? 1.4 + 7 * sample.pressure :
        Math.max(2.1, 6.6 - distance * 0.38);
      const point = {
        x, y, width: ink === "eraser" ? eraserWidth : ink === "marker" ? 22 :
          previous ? previous.width * 0.62 + width * 0.38 : 2.6,
      };
      paint(ctx, ink, previous ?? point, point);
      points.push(point);
    }
  }

  function end(event: PointerEvent<HTMLCanvasElement>) {
    const active = current.current;
    if (active?.id !== event.pointerId) return;
    if (event.type === "pointerup") move(event);
    current.current = null;
    if (event.pointerType !== "mouse") cursor.current!.hidden = true;
    if (event.type === "pointercancel") {
      restore(position);
      return;
    }
    if (active.stroke.tool === "eraser" && position === 0) return;
    history.current.splice(position, history.current.length - position, active.stroke);
    setPosition(position + 1);
  }

  return (
    <div className="ink-demo sample" onKeyDown={keyDown}>
      <div className="ink-tools" role="group" aria-label="Sample drawing tools">
        {tools.map(({ id, label }) => (
          <button type="button" key={id} title={label} aria-label={label} aria-pressed={tool === id}
            onClick={() => { if (!current.current) choose(id); }} />
        ))}
        <button type="button" disabled={position === 0} onClick={() => restore(position - 1)}
          aria-label="Undo" title="Undo" />
        <button type="button" disabled={position === history.current.length} onClick={() => restore(position + 1)}
          aria-label="Redo" title="Redo" />
      </div>
      <div className="ink-sheet">
        <svg viewBox="0 0 500 316" className="ink-slide" role="img" aria-label="Practice slide with a green leaf">
          <LeafSlide />
          {answer && <Answer />}
        </svg>
        <canvas ref={layer} width={500 * scale} height={316 * scale} data-tool={tool} tabIndex={0}
          aria-label="Drawing area. Draw on the leaf or use Show answer below."
          onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
          onLostPointerCapture={end} onPointerLeave={() => { cursor.current!.hidden = true; }} />
        <span ref={cursor} className="eraser-cursor" hidden aria-hidden style={{ width: eraserWidth / 500 * 100 + "%" }}/>
      </div>
      <button type="button" className="answer-button outline-link" aria-expanded={answer}
        onClick={() => showAnswer(!answer)}>
        {answer ? <><EyeSlash size={19} aria-hidden /> Hide answer</> : <><Eye size={19} aria-hidden /> Show answer</>}
      </button>
      <span role="status" className="sr-only">{answer && "The midrib is the thick vein running down the center of the leaf."}</span>
    </div>
  );
}
