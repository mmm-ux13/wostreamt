import { Check, ExternalLink, Star } from "lucide-react";
import { useAsync } from "@/lib/hooks";
import { shortName, watchStatus } from "@/lib/status";
import { IMG, source } from "@/lib/tmdb";
import type { Provider, Title } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Poster } from "./Poster";
import { ProviderLogo } from "./ProviderLogo";
import { Sheet } from "./Sheet";

interface Props {
  title: Title | null;
  region: string;
  regionName: string;
  myProviders: number[];
  onClose: () => void;
  onPickServices: () => void;
}

function Row({ label, providers, mine }: { label: string; providers: Provider[]; mine: number[] }) {
  if (!providers.length) return null;
  return (
    <section className="space-y-2.5">
      <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-500">{label}</h4>
      <div className="flex flex-wrap gap-2">
        {providers.map((p) => (
          <div
            key={p.id}
            className={cn(
              "flex items-center gap-2.5 rounded-2xl py-1.5 pl-1.5 pr-3.5 text-sm ring-1",
              mine.includes(p.id) ? "bg-zinc-800 text-zinc-100 ring-white/15" : "bg-zinc-900 text-zinc-400 ring-white/[0.06]",
            )}
          >
            <ProviderLogo provider={p} size={30} />
            <span className="font-medium">{shortName(p.name)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

const and = (names: string[]) => (names.length < 2 ? names[0] : `${names.slice(0, -1).join(", ")} und ${names[names.length - 1]}`);

export function DetailSheet({ title, region, regionName, myProviders, onClose, onPickServices }: Props) {
  const { data, loading, error } = useAsync(
    () => (title ? source.availability(title, region) : Promise.resolve(null)),
    [title?.id, title?.mediaType, region],
  );
  const status = watchStatus(data, myProviders);
  const others = (list: Provider[]) => list.filter((p) => status.kind !== "mine" || !status.providers.some((m) => m.id === p.id));

  return (
    <Sheet open={!!title} onClose={onClose} side="center" overlayHeader>
      {title && (
        <div className="space-y-6">
          {/* Backdrop */}
          <div className="relative -mx-6 h-48 overflow-hidden sm:h-56">
            {title.backdropPath ? (
              <img src={`${IMG}/w780${title.backdropPath}`} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-zinc-700 to-zinc-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/10 via-zinc-950/30 to-zinc-950" />
          </div>

          <div className="-mt-20 flex items-end gap-4">
            <div className="relative w-24 shrink-0 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/15">
              <Poster title={title} />
            </div>
            <div className="min-w-0 space-y-1.5 pb-1">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                {title.mediaType === "tv" ? "Serie" : "Film"}
                {title.year && <span>· {title.year}</span>}
                {!!title.rating && (
                  <span className="flex items-center gap-1">
                    · <Star className="h-3 w-3 fill-zinc-400 stroke-none" /> {title.rating.toFixed(1)}
                  </span>
                )}
              </p>
              <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight">{title.title}</h2>
            </div>
          </div>

          {title.overview && <p className="text-sm leading-relaxed text-zinc-400">{title.overview}</p>}

          {/* Status: does it stream with you? */}
          {loading ? (
            <div className="h-[76px] animate-pulse rounded-[20px] bg-zinc-900" />
          ) : error ? (
            <p className="rounded-[20px] bg-zinc-900 px-4 py-4 text-sm text-zinc-400">Fehler beim Laden: {error}</p>
          ) : status.kind === "mine" ? (
            <div className="flex items-center gap-3.5 rounded-[20px] bg-zinc-100 p-3.5 text-zinc-950">
              <div className="flex -space-x-2">
                {status.providers.slice(0, 3).map((p) => (
                  <ProviderLogo key={p.id} provider={p} size={44} />
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-base font-bold">
                  <Check className="h-4 w-4" strokeWidth={3} /> Läuft bei dir
                </p>
                <p className="text-sm font-medium text-zinc-600">Im Abo bei {and(status.providers.map((p) => shortName(p.name)))}</p>
              </div>
            </div>
          ) : (
            <div className="rounded-[20px] bg-zinc-900 p-4 ring-1 ring-white/[0.06]">
              <p className="text-base font-semibold text-zinc-100">
                {status.kind === "elsewhere"
                  ? myProviders.length
                    ? "Nicht in deinen Abos"
                    : `Streamt bei ${status.providers.length} ${status.providers.length === 1 ? "Dienst" : "Diensten"}`
                  : status.kind === "rentbuy"
                    ? "Nur zum Leihen oder Kaufen"
                    : "Gerade nirgends verfügbar"}
              </p>
              <p className="mt-0.5 text-sm text-zinc-500">
                {status.kind === "none"
                  ? `In ${regionName} bietet es aktuell kein Dienst an.`
                  : myProviders.length
                    ? "Unten siehst du, wo es stattdessen läuft."
                    : "Wähle deine Dienste, dann siehst du sofort, ob er bei dir läuft."}
              </p>
              {!myProviders.length && status.kind !== "none" && (
                <button onClick={onPickServices} className="mt-3 rounded-full bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950">
                  Meine Dienste wählen
                </button>
              )}
            </div>
          )}

          {!loading && !error && data && (
            <div className="space-y-6">
              <Row label="Im Abo" providers={others(data.flatrate)} mine={myProviders} />
              <Row label="Kostenlos" providers={others([...data.free, ...data.ads])} mine={myProviders} />
              <Row label="Leihen" providers={data.rent} mine={myProviders} />
              <Row label="Kaufen" providers={data.buy} mine={myProviders} />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5 text-xs text-zinc-500">
            <span>
              {regionName} · Streaming-Daten von <span className="text-zinc-400">JustWatch</span>
            </span>
            {data?.link && (
              <a href={data.link} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-zinc-300 hover:text-white">
                Alle Angebote <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}
