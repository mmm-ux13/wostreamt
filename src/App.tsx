import { useCallback, useEffect, useRef, useState } from "react";
import { DetailSheet } from "@/components/DetailSheet";
import { ServicesRow } from "@/components/ServicesRow";
import { SettingsSheet } from "@/components/SettingsSheet";
import { TitleCard } from "@/components/TitleCard";
import { SearchInput } from "@/components/ui/search-input";
import { useAsync, useDebounced, useSettings } from "@/lib/hooks";
import { source } from "@/lib/tmdb";
import type { Title } from "@/lib/types";
import { cn } from "@/lib/utils";

const LANG = "de-DE";

// Suggestions that rotate in the empty search field
const SUGGESTIONS = ["Oppenheimer", "Dune: Part Two", "The Bear", "Past Lives", "Interstellar", "Severance", "Poor Things", "Dark"];

export default function App() {
  const [settings, update] = useSettings();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Title | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const q = useDebounced(query.trim(), 350);

  const { data: regions = [] } = useAsync(() => source.regions(LANG), []);
  const regionName = regions.find((r) => r.code === settings.region)?.name ?? settings.region;
  const results = useAsync(() => (q ? source.search(q, LANG) : source.trending(LANG)), [q]);

  // "/" focuses the search on a keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const closeDetail = useCallback(() => setSelected(null), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const toggleProvider = (id: number) =>
    update({ providers: settings.providers.includes(id) ? settings.providers.filter((p) => p !== id) : [...settings.providers, id] });

  return (
    <div className="min-h-dvh px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-10 sm:pt-10 lg:px-20 lg:pt-14">
      <div className="mx-auto max-w-[1280px] space-y-8 sm:space-y-10">
        {/* Header */}
        <header className="flex items-center justify-between gap-4 sm:items-end">
          <div className="space-y-0.5 sm:space-y-1.5">
            <h1 className="text-[32px] font-semibold leading-tight tracking-tight sm:text-4xl">Wo läuft was?</h1>
            <p className="text-[13px] text-muted sm:text-sm">
              {settings.providers.length
                ? `${settings.providers.length} ${settings.providers.length === 1 ? "Dienst" : "Dienste"} · ${regionName}`
                : `Filme & Serien in ${regionName}`}
            </p>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="shrink-0 rounded-lg border border-line px-3.5 py-2 text-[13px] font-medium text-muted transition hover:border-neutral-500 hover:text-ink"
          >
            {settings.region} · Dienste
          </button>
        </header>

        <SearchInput ref={inputRef} value={query} onChange={setQuery} placeholders={SUGGESTIONS} loading={results.loading && !!q} />

        <ServicesRow region={settings.region} lang={LANG} selected={settings.providers} onToggle={toggleProvider} onEdit={() => setSettingsOpen(true)} />

        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
              {q ? `Ergebnisse für „${q}“` : "Diese Woche beliebt"}
            </h2>
            {settings.providers.length > 0 && (
              <button
                onClick={() => update({ onlyMine: !settings.onlyMine })}
                className={cn(
                  "shrink-0 rounded-md px-3 py-1.5 text-[13px] font-medium transition",
                  settings.onlyMine ? "bg-surface2 text-ink" : "text-muted hover:text-ink",
                )}
              >
                Nur meine Dienste
              </button>
            )}
          </div>

          {results.error && <p className="text-sm text-muted">Fehler: {results.error}</p>}

          {results.loading && !results.data ? (
            <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-6">
              {Array.from({ length: 9 }, (_, i) => (
                <div key={i} className="aspect-[2/3] animate-pulse rounded-md bg-surface" />
              ))}
            </div>
          ) : results.data?.length ? (
            <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-6">
              {results.data.map((t) => (
                <TitleCard
                  key={`${t.mediaType}-${t.id}`}
                  title={t}
                  region={settings.region}
                  myProviders={settings.providers}
                  onlyMine={settings.onlyMine}
                  onOpen={setSelected}
                />
              ))}
            </div>
          ) : (
            !results.loading && (
              <div className="rounded-[10px] border border-dashed border-line px-6 py-16 text-center">
                <p className="text-ink">Nichts gefunden.</p>
                <p className="mt-1 text-sm text-muted">Versuch einen anderen Titel.</p>
              </div>
            )
          )}
        </section>

        <footer className="flex flex-col gap-2 border-t border-line pt-6 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="shrink-0 rounded border border-line px-1.5 py-0.5 font-semibold tracking-wider hover:text-ink">
              TMDB
            </a>
            <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
          </div>
          <span className="shrink-0">Streaming-Daten: JustWatch</span>
        </footer>
      </div>

      {source.mode === "demo" && (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border border-line bg-surface/95 px-4 py-2 text-xs text-muted backdrop-blur">
          Demo-Modus · Beispieldaten ohne API-Key
        </div>
      )}

      <DetailSheet
        title={selected}
        region={settings.region}
        regionName={regionName}
        myProviders={settings.providers}
        onClose={closeDetail}
        onPickServices={() => {
          setSelected(null);
          setSettingsOpen(true);
        }}
      />
      <SettingsSheet open={settingsOpen} onClose={closeSettings} settings={settings} update={update} regions={regions} lang={LANG} />
    </div>
  );
}
