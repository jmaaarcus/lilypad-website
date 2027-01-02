import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { MacIcon, type SymbolName } from "./MacIcon";
import { Customize, DocumentMenu, InkMenu, isInk, items, palette, type Ink, type InkSettings, type Item, type Menu } from "./MacMenus";
import { notebookTitle, pages, transportIndex } from "./Photosynthesis";
import "./ink-demo.css";

const scale = 2;
type Point = { x: number; y: number; width: number };
type Stroke = InkSettings & { page: number; tool: Ink; points: Point[] };

// Keep the Mac paper pattern in page units, under both the original ink and edits.
function DottedPaper({ width, height }: { width: number; height: number }) {
  const id = useId();
  return (
    <svg className="mac-paper-dots" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" x="14" y="14" width="28" height="28">
          <circle cx="14" cy="14" r="1.3" fill="black" fillOpacity=".25" />
        </pattern>
      </defs>
      <rect x="14" y="14" width={width - 14} height={height - 14} fill={`url(#${id})`} />
    </svg>
  );
}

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

export function InkDemo({ exercise }: { exercise: { page: number; tool: Ink } }) {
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
  const [active, setActive] = useState(transportIndex);
  const [previews, setPreviews] = useState<Record<number, string>>({});
  const holder = useRef<HTMLElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const sidebarEl = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLCanvasElement | null)[]>([]);
  const sources = useRef<(HTMLImageElement | null)[]>([]);
  const cursors = useRef<(HTMLSpanElement | null)[]>([]);
  const current = useRef<{ id: number; pointerType: string; stroke: Stroke } | null>(null);
  const history = useRef<Stroke[]>([]);
  const touchPan = useRef<{ start: number; top: number } | null>(null);
  const [position, setPosition] = useState(0);

  // Until the first edit, each sheet only needs its original image. Keep the
  // native dimensions when drawing so portrait pages use the same pen widths.
  function context(index: number, reset = false) {
    const layer = layers.current[index]!;
    const source = sources.current[index]!;
    const { width, height } = pages[index];
    const firstEdit = layer.width !== width * scale;
    if (firstEdit) {
      layer.width = width * scale;
      layer.height = height * scale;
    }
    const ctx = layer.getContext("2d")!;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (firstEdit || reset) {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(source, 0, 0, width, height);
      source.style.visibility = "hidden";
    }
    return ctx;
  }

  function updatePreview(index: number) {
    const thumb = document.createElement("canvas");
    thumb.width = 320;
    thumb.height = Math.round(320 * pages[index].height / pages[index].width);
    thumb.getContext("2d")!.drawImage(layers.current[index]!, 0, 0, thumb.width, thumb.height);
    const url = thumb.toDataURL();
    setPreviews(previous => ({ ...previous, [index]: url }));
  }

  function goTo(index: number) {
    if (!scroll.current || !pages[index]) return;
    const target = scroll.current.children[index] as HTMLElement;
    scroll.current.scrollTop = target.offsetTop - 9;
    setActive(index);
    if (window.matchMedia("(max-width: 760px)").matches) showSidebar(false);
  }

  function trackPage() {
    const viewport = scroll.current!;
    const line = viewport.scrollTop + Math.min(viewport.clientHeight * .38, 210);
    let index = 0;
    for (const sheet of viewport.children) {
      if ((sheet as HTMLElement).offsetTop > line) break;
      index++;
    }
    const atEnd = viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1;
    setActive(atEnd ? pages.length - 1 : Math.max(0, index - 1));
  }

  function restore(next: number, cancelledPage?: number) {
    if (current.current || next < 0 || next > history.current.length) return;
    const index = cancelledPage ?? history.current[Math.min(next, position)].page;
    const ctx = context(index, true);
    for (let i = 0; i < next; i++) {
      const stroke = history.current[i];
      if (stroke.page !== index) continue;
      stroke.points.forEach((p, j, points) => paint(ctx, stroke, points[j - 1] ?? p, p));
    }
    updatePreview(index);
    if (cancelledPage === undefined && index !== active) goTo(index);
    setPosition(next);
  }

  useLayoutEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const sync = () => showSidebar(!mq.matches);
    sync();

    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  useLayoutEffect(() => {
    goTo(exercise.page);
    choose(exercise.tool);
    setOrder(current => current.includes(exercise.tool) ? current : [...current, exercise.tool]);
    setMenu(null);
  }, [exercise]);
  useLayoutEffect(() => {
    const side = sidebarEl.current;
    const item = side?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!side || !item) return;
    const bounds = side.getBoundingClientRect();
    const rect = item.getBoundingClientRect();
    if (rect.bottom > bounds.bottom) side.scrollTop += rect.bottom - bounds.bottom + 24;
    if (rect.top < bounds.top) side.scrollTop -= bounds.top - rect.top + 12;
  }, [active, outline, sidebar]);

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
    if (!menu && (event.key === "PageDown" || event.key === "PageUp")) {
      event.preventDefault();
      goTo(active + (event.key === "PageDown" ? 1 : -1));
      return;
    }
    if (!(event.metaKey || event.ctrlKey) || !["z", "y"].includes(event.key.toLowerCase())) return;
    event.preventDefault();
    restore(position + (event.shiftKey || event.key.toLowerCase() === "y" ? 1 : -1));
  }
  function begin(index: number, event: PointerEvent<HTMLCanvasElement>) {
    if (menu) { setMenu(null); return; }
    if (touchPan.current || !sources.current[index]?.naturalWidth || !tool || event.button !== 0 || current.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    current.current = { id: event.pointerId, pointerType: event.pointerType, stroke: { page: index, tool, ...settings[tool], points: [] } };
    move(index, event);
  }
  function move(index: number, event: PointerEvent<HTMLCanvasElement>) {
    const active = current.current;
    if (active && (active.id !== event.pointerId || active.stroke.page !== index)) return;
    const { width: pageWidth, height: pageHeight } = pages[index];
    const box = event.currentTarget.getBoundingClientRect();
    if (tool === "eraser") {
      const dot = cursors.current[index]!;
      dot.hidden = false;
      dot.style.left = (event.clientX - box.left) + "px";
      dot.style.top = (event.clientY - box.top) + "px";
    }
    if (!active) return;
    const { stroke } = active;
    const ctx = context(index);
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
    const index = active.stroke.page;
    if (event.type === "pointerup") move(index, event);
    current.current = null;
    if (event.pointerType !== "mouse") cursors.current[index]!.hidden = true;
    if (event.type === "pointercancel") { restore(position, index); return; }
    history.current.splice(position, history.current.length - position, active.stroke);
    updatePreview(index);
    setPosition(position + 1);
  }

  // A second finger switches from inking to navigation without leaving a
  // stray dot on the page. Let a stylus finish its stroke independently.
  function startPan(touches: React.TouchList) {
    if (touches.length !== 2 || !scroll.current) return;
    if (current.current) {
      if (current.current.pointerType !== "touch") return;
      const pageIndex = current.current.stroke.page;
      current.current = null;
      restore(position, pageIndex);
      cursors.current[pageIndex]!.hidden = true;
    }
    touchPan.current = { start: (touches[0].clientY + touches[1].clientY) / 2, top: scroll.current.scrollTop };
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
    <section id="notebook" ref={holder} className="mac-demo" aria-label="Try Lilypad for Mac — Photosynthesis" onKeyDown={keyDown}
      onPointerDown={e => { if (menu && !(e.target as Element).closest(".mac-popover, button, canvas")) setMenu(null); }}>
      <div className="mac-title"><i/><i/><i/><strong>{notebookTitle}</strong></div>
      <div className="mac-tabs" role="tablist" aria-label="Open notebooks"><div role="tab" aria-selected aria-disabled="true">{notebookTitle}{button("close", "Close notebook")}</div></div>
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
        {sidebar && <aside ref={sidebarEl} className="mac-side" aria-label="Notebook Browser">
          <div className="mac-side-title"><strong>{outline ? "Outline" : "Pages"}</strong>
            {!outline && <>{button("add", "Add Page")}{button("select", "Select Multiple Pages")}</>}</div>
          <div className="mac-segments" role="group" aria-label="Notebook view">
            {["Pages", "Outline"].map((v, i) => <button key={v} aria-pressed={outline === !!i}
              onClick={pause(() => showOutline(!!i))}>{v}</button>)}
          </div>
          {outline ? <div className="mac-outline">
            {pages.map((page, index) => <button key={page.title} className="mac-heading"
              aria-current={index === active ? "page" : undefined} onClick={pause(() => goTo(index))}>
              {page.title}<span>{index + 1}</span>
            </button>)}
          </div> : <>
            <div className="mac-filter"><button disabled>All Pages <MacIcon icon="down"/></button><span>{pages.length}</span></div>
            <div className="mac-thumbs">
              {pages.map((page, index) => <div className="mac-thumb" key={page.title}>
                <button aria-label={`Page ${index + 1}: ${page.title}`} aria-current={index === active ? "page" : undefined}
                  onClick={pause(() => goTo(index))}>
                  <img alt="" src={previews[index] ?? page.thumb} width={page.width} height={page.height} draggable={false}/>
                </button>
                {button("bookmark", "Bookmark Page")}<span>{index + 1}</span>
              </div>)}
            </div>
          </>}
        </aside>}
        <div className="mac-desk" onPointerDown={e => {
          if (e.target === e.currentTarget && window.matchMedia("(max-width:760px)").matches) showSidebar(false);
        }}>
          <div ref={scroll} className="mac-scroll" onScroll={trackPage} role="region" aria-label="Notebook pages"
            onTouchStart={e => startPan(e.touches)}
            onTouchMove={e => {
              const pan = touchPan.current;
              if (!pan || e.touches.length !== 2) return;
              e.currentTarget.scrollTop = pan.top + pan.start - (e.touches[0].clientY + e.touches[1].clientY) / 2;
            }}
            onTouchEnd={e => { if (e.touches.length < 2) touchPan.current = null; }}
            onTouchCancel={() => { touchPan.current = null; }}>
            {pages.map((page, index) => <div key={page.title} className="mac-sheet"
              style={{ aspectRatio: page.width + "/" + page.height, width: `calc(var(--paper-width) * ${page.width / 1123})` }}>
              <DottedPaper width={page.width} height={page.height} />
              <img alt="" ref={el => { sources.current[index] = el; }} src={page.src}
                loading={index === transportIndex ? "eager" : "lazy"} width={page.width} height={page.height} draggable={false}/>
              <canvas ref={el => { layers.current[index] = el; }} width="1" height="1" data-tool={tool}
                tabIndex={0} aria-label={`Page ${index + 1}. ${page.title}. Write, highlight or erase.`}
                onPointerDown={e => begin(index, e)} onPointerMove={e => move(index, e)}
                onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
                onPointerLeave={() => { cursors.current[index]!.hidden = true; }}/>
              <span ref={el => { cursors.current[index] = el; }} className="mac-eraser" hidden aria-hidden
                style={{ width: settings.eraser.width / page.width * 100 + "%" }}/>
            </div>)}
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
