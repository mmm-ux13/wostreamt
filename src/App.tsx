import { Globe, Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DetailSheet } from "@/components/DetailSheet";
import { SettingsSheet } from "@/components/SettingsSheet";
import { TitleCard } from "@/components/TitleCard";
import { useAsync, useDebounced, useSettings } from "@/lib/hooks";
import { source } from "@/lib/tmdb";
import type { Title } from "@/lib/types";

const LANG = "de-DE";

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

  // "/" fokussiert die Suche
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

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between py-6">
        <a href="./" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-100 text-zinc-900">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current"><path d="M7 4v16l13-8z" /></svg>
          </span>
          wostreamt
        </a>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 rounded-full px-3 py-2 text-sm text-zinc-400 ring-1 ring-white/10 transition hover:bg-zinc-900 hover:text-zinc-100"
          >
            <Globe className="h-4 w-4" />
            <span className="font-medium">{settings.region}</span>
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            aria-label="Einstellungen"
            className="relative rounded-full p-2.5 text-zinc-400 ring-1 ring-white/10 transition hover:bg-zinc-900 hover:text-zinc-100"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {settings.providers.length > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-zinc-100 px-1 text-[10px] font-semibold text-zinc-900">
                {settings.providers.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="flex-1">
        <section className="pb-10 pt-10 sm:pt-16">
          <h1 className="max-w-2xl text-balance text-4xl font-semibold tracking-tight text-zinc-100 sm:text-5xl">
            Wo läuft was?
          </h1>
          <p className="mt-3 max-w-xl text-zinc-500">
            Suche nach Filmen und Serien und sieh sofort, wo sie in {regionName} streamen.
          </p>

          <div className="relative mt-8">
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Film oder Serie suchen…"
              autoFocus
              className="w-full rounded-2xl bg-zinc-900 py-4 pl-14 pr-14 text-base text-zinc-100 outline-none ring-1 ring-white/10 transition placeholder:text-zinc-600 focus:bg-zinc-900/80 focus:ring-zinc-500"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              {results.loading && q ? (
                <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
              ) : query ? (
                <button onClick={() => setQuery("")} aria-label="Suche leeren" className="rounded-full p-1 text-zinc-500 hover:text-zinc-200">
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="hidden rounded-md px-2 py-0.5 text-xs text-zinc-600 ring-1 ring-white/10 sm:block">/</kbd>
              )}
            </div>
          </div>

          {settings.providers.length === 0 && (
            <button
              onClick={() => setSettingsOpen(true)}
              className="mt-4 text-sm text-zinc-500 underline-offset-4 transition hover:text-zinc-300 hover:underline"
            >
              Wähle deine Streamingdienste aus →
            </button>
          )}
        </section>

        <section className="pb-16">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-medium text-zinc-400">{q ? `Ergebnisse für „${q}“` : "Diese Woche beliebt"}</h2>
            {settings.providers.length > 0 && (
              <button
                onClick={() => update({ onlyMine: !settings.onlyMine })}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition ${
                  settings.onlyMine ? "bg-zinc-100 text-zinc-900 ring-zinc-100" : "text-zinc-400 ring-white/10 hover:text-zinc-100"
                }`}
              >
                Nur meine Dienste
              </button>
            )}
          </div>

          {results.error && <p className="text-sm text-zinc-400">Fehler: {results.error}</p>}

          {results.loading && !results.data ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="aspect-[2/3] animate-pulse rounded-2xl bg-zinc-900" />
              ))}
            </div>
          ) : results.data?.length ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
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
            !results.loading && <p className="py-16 text-center text-sm text-zinc-500">Nichts gefunden.</p>
          )}
        </section>
      </main>

      <footer className="flex flex-col gap-4 border-t border-white/5 py-8 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-md px-1.5 py-0.5 font-bold tracking-wider text-zinc-400 ring-1 ring-white/10 transition hover:text-zinc-100"
          >
            TMDB
          </a>
          <span>Dieses Produkt nutzt die TMDB API, ist aber nicht von TMDB unterstützt oder zertifiziert.</span>
        </div>
        <span className="shrink-0">Streaming-Daten: JustWatch</span>
      </footer>

      {source.mode === "demo" && (
        <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full bg-zinc-900/90 px-4 py-2 text-xs text-zinc-400 ring-1 ring-white/10 backdrop-blur">
          Demo-Modus · Beispieldaten ohne API-Key
        </div>
      )}

      <DetailSheet title={selected} region={settings.region} regionName={regionName} myProviders={settings.providers} onClose={closeDetail} />
      <SettingsSheet open={settingsOpen} onClose={closeSettings} settings={settings} update={update} regions={regions} lang={LANG} />
    </div>
  );
}
