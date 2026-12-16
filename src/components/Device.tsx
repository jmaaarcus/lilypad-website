import { asset } from "../content/site";
import type { Shot } from "../content/screenshots";

export function Device({ shot, priority = false }: { shot: Shot; priority?: boolean }) {
  const url = asset(`screenshots/${shot.file}`);
  return (
    <a href={url} aria-label={`Open full-size image. ${shot.alt}`} className="block cursor-zoom-in">
      <img
        src={url}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        className="block h-auto w-full rounded-[1.2%/1.8%] shadow-lift"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        draggable={false}
      />
    </a>
  );
}
