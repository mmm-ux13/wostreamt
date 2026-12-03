import { Check, ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Settings } from "@/lib/hooks";
import { useAsync } from "@/lib/hooks";
import { source } from "@/lib/tmdb";
import type { Region } from "@/lib/types";
import { ProviderLogo } from "./ProviderLogo";
import { Sheet } from "./Sheet";

interface Props {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  update: (p: Partial<Settings>) => void;
  regions: Region[];
  lang: string;
}

export function SettingsSheet({ open, onClose, settings, update, regions, lang }: Props) {
  const [q, setQ] = useState("");
  const { data: providers = [], loading } = useAsync(() => source.providers(settings.region, lang), [settings.region]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = s ? providers.filter((p) => p.name.toLowerCase().includes(s)) : providers;
    // Ausgewählte zuerst
    return [...list].sort((a, b) => Number(settings.providers.includes(b.id)) - Number(settings.providers.includes(a.id)));
  }, [providers, q, settings.providers]);

  const toggle = (id: number) =>
    update({ providers: settings.providers.includes(id) ? settings.providers.filter((p) => p !== id) : [...settings.providers, id] });

  return (
    <Sheet open={open} onClose={onClose} title="Einstellungen">
      <div className="space-y-8 pt-4">
        <section className="space-y-3">
          <label htmlFor="region" className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Land
          </label>
          <div className="relative">
            <select
              id="region"
              value={settings.region}
              onChange={(e) => update({ region: e.target.value })}
              className="w-full appearance-none rounded-2xl bg-zinc-900 px-4 py-3 pr-10 text-sm text-zinc-100 outline-none ring-1 ring-white/10 transition focus:ring-zinc-500"
            >
              {!regions.some((r) => r.code === settings.region) && <option value={settings.region}>{settings.region}</option>}
              {regions.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          </div>
        </section>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-zinc-900 px-4 py-3 ring-1 ring-white/5">
          <div>
            <p className="text-sm font-medium">Nur meine Dienste</p>
            <p className="text-xs text-zinc-500">Ergebnisse auf deine Abos beschränken</p>
          </div>
          <input
            type="checkbox"
            className="peer sr-only"
            checked={settings.onlyMine}
            onChange={(e) => update({ onlyMine: e.target.checked })}
          />
          <span className="relative h-6 w-11 shrink-0 rounded-full bg-zinc-700 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-zinc-300 after:transition peer-checked:bg-zinc-100 peer-checked:after:translate-x-5 peer-checked:after:bg-zinc-900" />
        </label>

        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">Meine Streamingdienste</h3>
            {settings.providers.length > 0 && (
              <button onClick={() => update({ providers: [] })} className="text-xs text-zinc-500 hover:text-zinc-200">
                Zurücksetzen
              </button>
            )}
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Dienst suchen"
              className="w-full rounded-2xl bg-zinc-900 py-3 pl-10 pr-4 text-sm outline-none ring-1 ring-white/10 placeholder:text-zinc-600 focus:ring-zinc-500"
            />
          </div>
          <ul className="space-y-1">
            {loading && <li className="h-12 animate-pulse rounded-2xl bg-zinc-900" />}
            {filtered.map((p) => {
              const on = settings.providers.includes(p.id);
              return (
                <li key={p.id}>
                  <button
                    onClick={() => toggle(p.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2 pr-4 text-left text-sm transition ${on ? "bg-zinc-800" : "hover:bg-zinc-900"}`}
                  >
                    <ProviderLogo provider={p} size={36} dim={!on} />
                    <span className={`flex-1 ${on ? "text-zinc-100" : "text-zinc-400"}`}>{p.name}</span>
                    <span className={`grid h-5 w-5 place-items-center rounded-full transition ${on ? "bg-zinc-100" : "ring-1 ring-zinc-700"}`}>
                      {on && <Check className="h-3 w-3 text-zinc-900" strokeWidth={3} />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </Sheet>
  );
}
