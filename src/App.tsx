import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { DetailSheet } from "@/components/DetailSheet";
import { ServicesRow } from "@/components/ServicesRow";
import { SettingsSheet } from "@/components/SettingsSheet";
import { TitleCard } from "@/components/TitleCard";
import { SearchInput } from "@/components/ui/search-input";
import { ShaderBackground } from "@/components/ui/shader-background";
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
    <div className="min-h-dvh">
      {/* Hero: 21st.dev shader background, fading into the page */}
      <div className="relative isolate overflow-hidden">
        <ShaderBackground className="absolute inset-0 -z-10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-zinc-950/20 to-zinc-950" />

        <div className="mx-auto max-w-6xl px-5 pb-10 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
          <header className="flex items-center justify-between py-4">
            <a href="./" className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight">
              <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-zinc-100 text-zinc-950">
                <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
              </span>
              wostreamt
            </a>
            <button
              onClick={() => setSettingsOpen(true)}
              className="flex items-center gap-2 rounded-full bg-black/35 px-3.5 py-2 text-[13px] ring-1 ring-white/[0.12] backdrop-blur-md transition hover:bg-black/50"
            >
              <span className="font-semibold text-zinc-100">{settings.region}</span>
              <span className="text-zinc-500">·</span>
              <span className="font-medium text-zinc-400">
                {settings.providers.length ? `${settings.providers.length} ${settings.providers.length === 1 ? "Dienst" : "Dienste"}` : "Dienste wählen"}
              </span>
            </button>
          </header>

          <section className="pb-4 pt-24 sm:pt-32">
            <motion.h1
              initial={{ opacity: 0, y: 12, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="text-[40px] font-bold leading-[1.05] tracking-[-0.03em] text-zinc-50 sm:text-6xl"
            >
              Wo läuft was?
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mt-3 max-w-md text-[15px] leading-relaxed text-zinc-400"
            >
              Such einen Film und sieh sofort, ob er bei deinen Diensten läuft.
            </motion.p>
            <SearchInput
              ref={inputRef}
              value={query}
              onChange={setQuery}
              placeholders={SUGGESTIONS}
              loading={results.loading && !!q}
              className="mt-8 max-w-2xl"
            />
          </section>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-10 px-5 pb-16 sm:px-8">
        <ServicesRow region={settings.region} lang={LANG} selected={settings.providers} onToggle={toggleProvider} onEdit={() => setSettingsOpen(true)} />

        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="truncate text-[15px] font-semibold text-zinc-100">{q ? `Ergebnisse für „${q}“` : "Diese Woche beliebt"}</h2>
            {settings.providers.length > 0 && (
              <button
                onClick={() => update({ onlyMine: !settings.onlyMine })}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition",
                  settings.onlyMine ? "bg-zinc-100 text-zinc-950 ring-zinc-100" : "text-zinc-400 ring-white/[0.14] hover:text-zinc-100",
                )}
              >
                Nur meine Dienste
              </button>
            )}
          </div>

          {results.error && <p className="text-sm text-zinc-400">Fehler: {results.error}</p>}

          {results.loading && !results.data ? (
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="aspect-[2/3] animate-pulse rounded-[18px] bg-zinc-900" />
              ))}
            </div>
          ) : results.data?.length ? (
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {results.data.map((t, i) => (
                <TitleCard
                  key={`${t.mediaType}-${t.id}`}
                  index={i}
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

      <footer className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-white/5 px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-3">
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="shrink-0 rounded-md px-1.5 py-0.5 font-bold tracking-wider text-zinc-400 ring-1 ring-white/10 transition hover:text-zinc-100">
            TMDB
          </a>
          <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
        </div>
        <span className="shrink-0">Streaming-Daten: JustWatch</span>
      </footer>

      {source.mode === "demo" && (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full bg-zinc-900/90 px-4 py-2 text-xs text-zinc-400 ring-1 ring-white/10 backdrop-blur">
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
