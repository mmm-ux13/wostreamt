import { IMG } from "@/lib/tmdb";
import type { Provider } from "@/lib/types";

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
  const style = { width: size, height: size };
  const cls = `shrink-0 rounded-xl ring-1 ring-white/10 transition ${dim ? "opacity-40 grayscale" : ""}`;
  if (provider.logoPath)
    return <img src={`${IMG}/w92${provider.logoPath}`} alt={provider.name} title={provider.name} style={style} className={`${cls} object-cover`} loading="lazy" />;
  return (
    <div
      title={provider.name}
      style={{ ...style, fontSize: size * 0.32 }}
      className={`${cls} grid place-items-center bg-zinc-800 font-semibold tracking-tight text-zinc-300`}
    >
      {initials(provider.name)}
    </div>
  );
}
