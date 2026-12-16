import { asset } from "../content/site";
import type { Shot } from "../content/screenshots";

export function Device({ shot, priority = false }: { shot: Shot; priority?: boolean }) {
  return (
    <img
      src={asset(`screenshots/${shot.file}`)}
      alt={shot.alt}
      width={shot.width}
      height={shot.height}
      className="block h-auto w-full rounded-[1.2%/1.8%] shadow-lift"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      draggable={false}
    />
  );
}
