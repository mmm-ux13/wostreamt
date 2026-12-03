import { ExternalLink } from "lucide-react";
import { useAsync } from "@/lib/hooks";
import { source } from "@/lib/tmdb";
import type { Provider, Title } from "@/lib/types";
import { Poster } from "./Poster";
import { ProviderLogo } from "./ProviderLogo";
import { Sheet } from "./Sheet";

interface Props {
  title: Title | null;
  region: string;
  regionName: string;
  myProviders: number[];
  onClose: () => void;
}

function Row({ label, providers, mine, highlight }: { label: string; providers: Provider[]; mine: number[]; highlight?: boolean }) {
  if (!providers.length) return null;
  return (
    <section className="space-y-3">
      <h4 className={`text-xs font-medium uppercase tracking-wider ${highlight ? "text-zinc-200" : "text-zinc-500"}`}>{label}</h4>
      <div className="flex flex-wrap gap-2">
        {providers.map((p) => {
          const owned = mine.includes(p.id);
          return (
            <div
              key={p.id}
              className={`flex items-center gap-2.5 rounded-2xl py-1.5 pl-1.5 pr-3.5 text-sm ring-1 transition ${
                highlight ? "bg-zinc-100 text-zinc-900 ring-zinc-100" : owned ? "bg-zinc-800 text-zinc-100 ring-white/10" : "bg-zinc-900 text-zinc-400 ring-white/5"
              }`}
            >
              <ProviderLogo provider={p} size={30} />
              <span className="font-medium">{p.name}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function DetailSheet({ title, region, regionName, myProviders, onClose }: Props) {
  const { data, loading, error } = useAsync(
    () => (title ? source.availability(title, region) : Promise.resolve(null)),
    [title?.id, title?.mediaType, region],
  );

  const stream = data ? [...data.flatrate, ...data.free, ...data.ads] : [];
  const mine = stream.filter((p) => myProviders.includes(p.id));
  const otherFlat = data?.flatrate.filter((p) => !myProviders.includes(p.id)) ?? [];
  const free = [...(data?.free ?? []), ...(data?.ads ?? [])].filter((p) => !myProviders.includes(p.id));
  const empty = data && !stream.length && !data.rent.length && !data.buy.length;

  return (
    <Sheet open={!!title} onClose={onClose} side="center">
      {title && (
        <div className="space-y-8">
          <div className="flex gap-5">
            <div className="w-28 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10 sm:w-32">
              <Poster title={title} />
            </div>
            <div className="min-w-0 space-y-2 pt-1">
              <p className="text-xs uppercase tracking-wider text-zinc-500">
                {title.mediaType === "tv" ? "Serie" : "Film"}
                {title.year && ` · ${title.year}`}
              </p>
              <h2 className="text-balance text-2xl font-semibold tracking-tight">{title.title}</h2>
              <p className="line-clamp-5 text-sm leading-relaxed text-zinc-400">{title.overview || "Keine Beschreibung verfügbar."}</p>
            </div>
          </div>

          <div className="h-px bg-white/5" />

          <div className="space-y-1">
            <p className="text-sm text-zinc-500">Verfügbar in</p>
            <p className="text-lg font-medium">{regionName}</p>
          </div>

          {loading && (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="h-11 w-2/3 animate-pulse rounded-2xl bg-zinc-900" />
              ))}
            </div>
          )}
          {error && <p className="text-sm text-zinc-400">Fehler beim Laden: {error}</p>}

          {!loading && !error && (
            <div className="space-y-7">
              {mine.length > 0 ? (
                <Row label="In deinen Abos" providers={mine} mine={myProviders} highlight />
              ) : (
                stream.length > 0 &&
                myProviders.length > 0 && <p className="rounded-2xl bg-zinc-900 px-4 py-3 text-sm text-zinc-400">Nicht in deinen Abos enthalten.</p>
              )}
              <Row label={mine.length ? "Weitere Abos" : "Im Abo"} providers={otherFlat} mine={myProviders} />
              <Row label="Kostenlos" providers={free} mine={myProviders} />
              <Row label="Leihen" providers={data?.rent ?? []} mine={myProviders} />
              <Row label="Kaufen" providers={data?.buy ?? []} mine={myProviders} />
              {(empty || data === null) && (
                <p className="rounded-2xl bg-zinc-900 px-4 py-6 text-center text-sm text-zinc-400">
                  Aktuell in {regionName} bei keinem Anbieter verfügbar.
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5 text-xs text-zinc-500">
            <span>Streaming-Daten von JustWatch</span>
            {data?.link && (
              <a href={data.link} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-zinc-300 hover:text-white">
                Auf TMDB ansehen <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}
