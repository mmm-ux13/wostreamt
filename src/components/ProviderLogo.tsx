import { IMG } from "@/lib/tmdb";
import type { Provider } from "@/lib/types";
import { cn } from "@/lib/utils";

// White brand marks for the big services, in public/logos.
// Netflix, HBO Max, Prime Video, Crunchyroll, Paramount+: Simple Icons (CC0, simpleicons.org)
// Disney+: svgl.app. All recoloured to white so they sit calmly on the dark tiles.
const MARKS: { file: string; ids: number[]; name: RegExp; pad: number }[] = [
  { file: "netflix", ids: [8, 175, 1796], name: /netflix/i, pad: 0.26 },
  { file: "primevideo", ids: [9, 119, 2100], name: /prime video/i, pad: 0.2 },
  { file: "disneyplus", ids: [337], name: /disney/i, pad: 0.14 },
  { file: "hbomax", ids: [1899, 384], name: /^(hbo )?max\b|hbo max/i, pad: 0.18 },
  { file: "crunchyroll", ids: [283, 1968], name: /crunchyroll/i, pad: 0.24 },
  { file: "paramountplus", ids: [531, 582, 1853], name: /paramount/i, pad: 0.22 },
];

export function markFor(p: Provider) {
  return MARKS.find((m) => m.ids.includes(p.id) || m.name.test(p.name));
}

const initials = (name: string) =>
  name
    .replace(/\+/g, " +")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => (w === "+" ? "+" : w[0]))
    .join("")
    .toUpperCase();

export function ProviderLogo({ provider, size = 40, dim = false }: { provider: Provider; size?: number; dim?: boolean }) {
  const mark = markFor(provider);
  const box = cn(
    "relative grid shrink-0 place-items-center overflow-hidden border border-line bg-surface transition",
    dim && "opacity-35",
  );
  const style = { width: size, height: size, borderRadius: Math.round(size * 0.26) };

  if (mark)
    return (
      <span className={box} style={style} title={provider.name}>
        <img src={`./logos/${mark.file}.svg`} alt={provider.name} style={{ width: size * (1 - mark.pad * 2), height: size * (1 - mark.pad * 2) }} className="object-contain" />
      </span>
    );
  if (provider.logoPath)
    return (
      <span className={box} style={style} title={provider.name}>
        <img src={`${IMG}/w92${provider.logoPath}`} alt={provider.name} loading="lazy" className="h-full w-full object-cover grayscale" />
      </span>
    );
  return (
    <span className={cn(box, "font-semibold tracking-tight text-muted")} style={{ ...style, fontSize: size * 0.3 }} title={provider.name}>
      {initials(provider.name)}
    </span>
  );
}
