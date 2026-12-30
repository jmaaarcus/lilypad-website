import { pages } from "./Photosynthesis";
import { useRef, type PointerEvent } from "react";
import { MacIcon, type SymbolName } from "./MacIcon";

export const palette = {
  lasso: "Lasso", pen: "Pen", marker: "Highlighter", eraser: "Eraser",
  shapes: "Shapes", interactive: "Interactive Shape", images: "Images", audio: "Audio",
  guide: "Ruler & Protractor", sticky: "Sticky Notes", graph: "Graph", bookmarks: "Bookmarks",
};
export type Item = keyof typeof palette;
export const isInk = (item: Item): item is Ink => item === "pen" || item === "marker" || item === "eraser";
export type Ink = "pen" | "marker" | "eraser";
export type Menu = Ink | "export" | "more" | "customize";
export const items = Object.keys(palette) as Item[];

type Row = [SymbolName, string];
const groups: [string, Row[]][] = [
  ["Page", [["goto", "Go to Page"], ["copy", "Copy Page"], ["paste", "Paste Page"], ["import", "Import Page"],
    ["outline", "Edit Outline"], ["remove", "Remove from Outline"]]],
  ["Layout", [["rotate", "Rotate Page"], ["template", "Change Template"]]],
  ["Presentation", [["present", "Present"]]],
  ["Manage", [["eraser", "Clear Page"], ["trash", "Move Page to Trash"]]],
];
const exportsList: [string, Row[]][] = [["", [["single", "Export This Page"], ["all", "Export All"]]]];

export function DocumentMenu({ menu }: { menu: "more" | "export" }) {
  return <>
    <h3>{menu === "more" ? "More" : "Export"}</h3>
    {(menu === "more" ? groups : exportsList).map(([title, rows]) => (
      <div className="mac-group" key={title}>
        {title && <h4>{title}</h4>}
        {rows.map(([icon, label]) => (
          <button key={icon} disabled><MacIcon icon={icon} />{label}{icon === "goto" && <small>1–{pages.length}</small>}</button>
        ))}
      </div>
    ))}
  </>;
}

export function Customize({ order, change }: { order: Item[]; change: (next: Item[]) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const drag = useRef<{ item: Item; pointer: number } | null>(null);
  const hidden = items.filter(item => !order.includes(item));

  function move(item: Item, to: number) {
    if (to < 0 || to >= order.length || order[to] === item) return;
    const updated = order.filter(id => item !== id);
    updated.splice(to, 0, item);
    change(updated);
  }

  function reorder(event: PointerEvent) {
    if (!drag.current || drag.current.pointer !== event.pointerId || !list.current) return;
    const parent = list.current.closest<HTMLElement>(".mac-popover")!;
    const rect = parent.getBoundingClientRect();
    if (event.clientY < rect.top + 30) parent.scrollTop -= 12;
    if (event.clientY > rect.bottom - 30) parent.scrollTop += 12;
    const rows = Array.from(list.current.children);
    const index = rows.findIndex(row => event.clientY < row.getBoundingClientRect().bottom + 2);
    move(drag.current.item, index === -1 ? rows.length - 1 : index);
  }

  function row(item: Item, shown: boolean) {
    const name = palette[item];
    return <div className="mac-custom-row" key={item}>
      {shown && <button className="mac-handle" aria-label={`Reorder ${name}`} title="Drag or use the up and down arrows"
        onPointerDown={e => {
          if (e.button !== 0) return;
          list.current!.setPointerCapture(e.pointerId);
          drag.current = { item, pointer: e.pointerId };
        }}
        onKeyDown={e => {
          if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
          e.preventDefault();
          move(item, order.indexOf(item) + (e.key === "ArrowUp" ? -1 : 1));
          const button = e.currentTarget;
          requestAnimationFrame(() => button.focus());
        }}>
        <MacIcon icon="handle" /><MacIcon icon={item} />{name}
      </button>}
      {!shown && <span><MacIcon icon={item} />{name}</span>}
      <button className={shown ? "mac-remove" : "mac-add"} disabled={shown && order.length === 1}
        onClick={() => change(shown ? order.filter(id => id !== item) : [...order, item])}
        aria-label={`${shown ? "Remove" : "Show"} ${name}`}><MacIcon icon={shown ? "minus" : "plus"}/></button>
    </div>;
  }
  return <>
    <h3>Customize Toolbar</h3>
    <h4>Visible Tools</h4>
    <div ref={list} onPointerMove={reorder} onLostPointerCapture={() => { drag.current = null; }}>
      {order.map(item => row(item, true))}
    </div>
    <hr />
    <h4>Hidden Tools</h4>
    {hidden.map(item => row(item, false))}
    {!hidden.length && <p>All available tools are visible.</p>}
  </>;
}

const types = {
  pen: [["ball", "Ball"], ["fountain", "Fountain"], ["pen", "Brush"], ["fine", "Fine Liner"], ["marker", "Felt Tip"], ["pencil", "Pencil"]],
  marker: [["marker", "Classic"], ["markerSharp", "Precision"]],
  eraser: [["eraser", "Precision"], ["stroke", "Stroke"]],
} as const;
const ranges = { pen: [0.8, 18], marker: [6, 32], eraser: [2, 150] };
const colors = {
  pen: ["#202229", "#204bce", "#e14650", "#138452", "#924cc0", "#fa941a"],
  marker: ["#ffea59", "#acee87", "#7de2ff", "#f49bdd", "#ffb879", "#c6a5ff"],
};
export type InkSettings = { width: number; color: string; type: SymbolName };
export function InkMenu({ tool, settings, change }: {
  tool: Ink; settings: InkSettings; change: (patch: Partial<InkSettings>) => void;
}) {
  const [min, max] = ranges[tool];
  return <>
    <h3>{palette[tool]}</h3>
    <div className="mac-choices" style={{ gridTemplateColumns: tool === "pen" ? "repeat(3,1fr)" : "1fr 1fr" }}>
      {types[tool].map(([icon, name]) => <button key={name} aria-pressed={settings.type === icon}
        disabled={icon === "stroke"} onClick={() => change({ type: icon })}>
        <MacIcon icon={icon}/>{name}
      </button>)}
    </div>
    <label className="mac-width">Width
      <input type="range" min={min} max={max} step={tool === "pen" ? 0.2 : 1}
        value={settings.width} onChange={e => change({ width: e.target.valueAsNumber })}/>
      <output>{settings.width} pt</output>
    </label>
    {tool !== "eraser" && <div className="mac-colors">Color
      {colors[tool].map(color => <button key={color} style={{ backgroundColor: color }} aria-label={`Use ${color}`}
        aria-pressed={settings.color === color} onClick={() => change({ color })}/>)}
      <input aria-label="Custom color" type="color" value={settings.color} onChange={e => change({ color: e.target.value })}/>
    </div>}
    {tool === "pen" && ["Hold to Recognize", "Zigzag to Delete"].map(name =>
      <button key={name} role="switch" className="mac-switch" disabled aria-checked={false}>{name}<span/></button>)}
  </>;
}
