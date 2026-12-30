import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { MacIcon, type SymbolName } from "./MacIcon";
import { Customize, DocumentMenu, InkMenu, isInk, items, palette, type Ink, type InkSettings, type Item, type Menu } from "./MacMenus";
import inkSource from "./leaf-ink.webp";
import "./ink-demo.css";

const title = "Photosynthesis · Plant Biology";
const pageWidth = 1123, pageHeight = 794, scale = 2;
type Point = { x: number; y: number; width: number };
type Stroke = InkSettings & { tool: Ink; points: Point[] };

function paint(ctx: CanvasRenderingContext2D, stroke: Stroke, a: Point, b: Point) {
  const { tool, type } = stroke;
  ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" :
    tool === "marker" ? "destination-over" : "source-over";
  ctx.strokeStyle = stroke.color;
  ctx.lineCap = tool === "marker" && type === "markerSharp" ? "square" : "round";
  ctx.lineWidth = (a.width + b.width) / 2;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x + (a === b ? .01 : 0), b.y);
  ctx.stroke();
}

function penWidth(stroke: Stroke, sample: globalThis.PointerEvent, distance: number) {
  const { width, type } = stroke;
  if (stroke.tool !== "pen") return width;
  const pressure = sample.pointerType === "pen" ? sample.pressure : Math.max(.18, .85 - distance / 30);
  switch (type) {
    case "pen": return width * (.35 + pressure * 1.5);
    case "fountain": return width * (.55 + pressure);
    case "fine": return width * .55;
    case "marker": return width * 1.7;
    case "pencil": return width * (.35 + .55 * pressure);
    default: return width;
  }
}

export function InkDemo() {
  const [tool, choose] = useState<Ink | null>("pen");
  const [settings, setSettings] = useState<Record<Ink, InkSettings>>({
    pen: { type: "pen", color: "#204bce", width: 3 },
    marker: { type: "marker", color: "#ffea59", width: 22 },
    eraser: { type: "eraser", color: "#000000", width: 28 },
  });
  const [order, setOrder] = useState<Item[]>(() => items.filter(id => id !== "bookmarks"));
  const [sidebar, showSidebar] = useState(true);
  const [outline, showOutline] = useState(false);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [ready, setReady] = useState(false);
  const holder = useRef<HTMLElement>(null);
  const thumb = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const page = useRef<HTMLImageElement>(null);
  const current = useRef<{ id: number; stroke: Stroke } | null>(null);
  const history = useRef<Stroke[]>([]);
  const [position, setPosition] = useState(0);

  // The demo starts with the transparent ink from page one of the Mac notebook.
  // All marks, including the original ink, can be erased without touching the grid.
  function context() {
    const ctx = layer.current!.getContext("2d")!;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    return ctx;
  }
  function restore(next: number) {
    if (!page.current || current.current || next < 0 || next > history.current.length) return;
    const ctx = context();
    ctx.clearRect(0, 0, pageWidth, pageHeight);
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(page.current, 0, 0, pageWidth, pageHeight);
    for (const stroke of history.current.slice(0, next)) {
      stroke.points.forEach((p, i, points) => paint(ctx, stroke, points[i - 1] ?? p, p));
    }
    setPosition(next);
  }
  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      page.current = image;
      restore(0);
      setReady(true);
    };
    image.src = inkSource;
    return () => { image.onload = null; };
  }, []);

  useLayoutEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const sync = () => showSidebar(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  useLayoutEffect(() => {
    if (!thumb.current || !ready) return;
    const ctx = thumb.current.getContext("2d")!;
    ctx.clearRect(0, 0, thumb.current.width, thumb.current.height);
    ctx.drawImage(layer.current!, 0, 0, thumb.current.width, thumb.current.height);
  }, [ready, position, outline, sidebar]);

  useEffect(() => {
    if (!menu) return;
    const closeOutside = (e: Event) => {
      if (!holder.current?.contains(e.target as Node)) setMenu(null);
    };
    const escape = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") setMenu(null); };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);

  function keyDown(event: KeyboardEvent) {
    if (!(event.metaKey || event.ctrlKey) || !["z", "y"].includes(event.key.toLowerCase())) return;
    event.preventDefault();
    restore(position + (event.shiftKey || event.key.toLowerCase() === "y" ? 1 : -1));
  }
  function begin(event: PointerEvent<HTMLCanvasElement>) {
    if (menu) { setMenu(null); return; }
    if (!ready || !tool || event.button !== 0 || current.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    current.current = { id: event.pointerId, stroke: { tool, ...settings[tool], points: [] } };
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
    const { stroke } = active;
    const ctx = context();
    const samples = event.nativeEvent.getCoalescedEvents?.();
    for (const sample of samples?.length ? samples : [event.nativeEvent]) {
      const x = (sample.clientX - box.left) * pageWidth / box.width;
      const y = (sample.clientY - box.top) * pageHeight / box.height;
      const previous = stroke.points.at(-1);
      const distance = previous ? Math.hypot(x - previous.x, y - previous.y) : 0;
      if (previous && distance < .3) continue;
      const width = penWidth(stroke, sample, distance);
      const point = { x, y, width: previous ? previous.width * .5 + width * .5 : width };
      paint(ctx, stroke, previous ?? point, point);
      stroke.points.push(point);
    }
  }
  function end(event: PointerEvent<HTMLCanvasElement>) {
    const active = current.current;
    if (active?.id !== event.pointerId) return;
    if (event.type === "pointerup") move(event);
    current.current = null;
    if (event.pointerType !== "mouse") cursor.current!.hidden = true;
    if (event.type === "pointercancel") { restore(position); return; }
    history.current.splice(position, history.current.length - position, active.stroke);
    setPosition(position + 1);
  }

  function changeOrder(next: Item[]) {
    setOrder(next);
    if (!tool || !next.includes(tool)) choose(next.find(isInk) ?? null);
  }
  function toggle(id: Menu) { setMenu(menu === id ? null : id); }
  function press(item: Item) {
    if (!isInk(item) || current.current) return;
    if (item === tool) toggle(item);
    else { setMenu(null); choose(item); }
  }
  function button(icon: SymbolName, label: string, action?: () => void, active?: boolean) {
    return <button key={label} type="button" title={label} aria-label={label} disabled={!action}
      aria-expanded={active} onClick={action}><MacIcon icon={icon}/></button>;
  }
  const pause = (fn: () => void) => () => { setMenu(null); fn(); };
  return (
    <section id="features" ref={holder} className="mac-demo" aria-label="Try Lilypad for Mac on one page" onKeyDown={keyDown}
      onPointerDown={e => { if (menu && !(e.target as Element).closest(".mac-popover, button, canvas")) setMenu(null); }}>
      <div className="mac-title"><i/><i/><i/><strong>{title}</strong></div>
      <div className="mac-tabs" role="tablist" aria-label="Open notebooks"><div role="tab" aria-selected aria-disabled="true">{title}{button("close", "Close notebook")}</div></div>
      <div className="mac-header">
        {button("back", "Back to Notebooks")}
        {button("sidebar", "Toggle pages sidebar", pause(() => showSidebar(!sidebar)), sidebar)}
        {button("find", "Find")}
        {button("undo", "Undo", position ? pause(() => restore(position - 1)) : undefined)}
        {button("redo", "Redo", position < history.current.length ? pause(() => restore(position + 1)) : undefined)}
        <div className="mac-space"/>
        {button("read", "Read Only")}{button("discover", "Discover")}{button("sync", "PDF Sync")}
        {button("swap", "Swap Sides")}
        {button("export", "Export", () => toggle("export"), menu === "export")}
        {button("more", "More", () => toggle("more"), menu === "more")}
      </div>
      <div className="mac-body">
        {sidebar && <aside className="mac-side" aria-label="Notebook Browser">
          <div className="mac-side-title"><strong>{outline ? "Outline" : "Pages"}</strong>
            {!outline && <>{button("add", "Add Page")}{button("select", "Select Multiple Pages")}</>}</div>
          <div className="mac-segments" role="group" aria-label="Notebook view">
            {["Pages", "Outline"].map((v, i) => <button key={v} aria-pressed={outline === !!i}
              onClick={pause(() => showOutline(!!i))}>{v}</button>)}
          </div>
          {outline ? <button className="mac-heading" disabled>Leaf venation <span>1</span></button> :
            <><div className="mac-filter"><button disabled>All Pages <MacIcon icon="down"/></button><span>1</span></div>
              <div className="mac-thumb">
                <button aria-label="Page 1" disabled><canvas width="360" height="255" ref={thumb}/></button>
                {button("bookmark", "Bookmark Page")}<span>1</span>
              </div>
            </>}
        </aside>}
        <div className="mac-desk" onPointerDown={e => {
          if (e.target === e.currentTarget && window.matchMedia("(max-width:760px)").matches) showSidebar(false);
        }}>
          <div className="mac-sheet">
            <canvas ref={layer} width={pageWidth * scale} height={pageHeight * scale} data-tool={tool}
              tabIndex={0} aria-label="Leaf venation. Write, highlight or erase on this notebook page."
              onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
              onLostPointerCapture={end} onPointerLeave={() => { cursor.current!.hidden = true; }}/>
            <span ref={cursor} className="mac-eraser" hidden aria-hidden
              style={{ width: settings.eraser.width / pageWidth * 100 + "%" }}/>
          </div>
          <div role="group" aria-label="Drawing tools" className="mac-tools" style={{ gridTemplateRows: `repeat(${order.length + 1}, minmax(0,1fr))` }}>
            {order.map(id => <button type="button" key={id} title={id === tool ? palette[id] + " settings" : palette[id]} aria-label={palette[id]}
              aria-expanded={isInk(id) ? id === menu : undefined} aria-pressed={isInk(id) ? id === tool : undefined} disabled={!isInk(id)} onClick={() => press(id)}>
              <MacIcon icon={id === "pen" ? settings.pen.type : id}/>
            </button>)}
            {button("customize", "Customize Toolbar", () => toggle("customize"), menu === "customize")}
          </div>
        </div>
        {menu && <div key={menu} role="group" aria-label={menu === "customize" ? "Customize Toolbar" : menu + " options"}
          className={`mac-popover mac-${menu}`}>
          {menu === "more" || menu === "export" ? <DocumentMenu menu={menu}/> :
            menu === "customize" ? <Customize order={order} change={changeOrder}/> :
              <InkMenu tool={menu} settings={settings[menu]}
                change={patch => setSettings({ ...settings, [menu]: { ...settings[menu], ...patch } })}/>}
        </div>}
      </div>
    </section>
  );
}
