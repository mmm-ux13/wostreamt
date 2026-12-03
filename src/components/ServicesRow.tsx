import { motion } from "framer-motion";
import { Check, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useAsync } from "@/lib/hooks";
import { shortName } from "@/lib/status";
import { source } from "@/lib/tmdb";
import { cn } from "@/lib/utils";
import { ProviderLogo } from "./ProviderLogo";

interface Props {
  region: string;
  lang: string;
  selected: number[];
  onToggle: (id: number) => void;
  onEdit: () => void;
}

// Your services on the start page. With nothing picked yet it doubles as the first step:
// the most popular services in your country, one tap each.
export function ServicesRow({ region, lang, selected, onToggle, onEdit }: Props) {
  const { data: providers = [], loading } = useAsync(() => source.providers(region, lang), [region]);
  const mine = providers.filter((p) => selected.includes(p.id));
  // The picker stays open while you tap several services, until you press "Fertig"
  const [picking, setPicking] = useState(selected.length === 0);
  useEffect(() => {
    if (selected.length === 0) setPicking(true);
  }, [selected.length]);

  if (picking) {
    const top = providers.slice(0, 8);
    return (
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[24px] bg-zinc-900/60 p-4 ring-1 ring-white/[0.06]"
      >
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">Welche Dienste hast du?</h2>
            <p className="text-sm text-zinc-500">Tippe deine Abos an.</p>
          </div>
          {selected.length > 0 ? (
            <button onClick={() => setPicking(false)} className="shrink-0 rounded-full bg-zinc-100 px-4 py-1.5 text-sm font-semibold text-zinc-950">
              Fertig
            </button>
          ) : (
            <button onClick={onEdit} className="shrink-0 text-sm font-medium text-zinc-400 hover:text-zinc-100">
              Alle
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {loading && !top.length
            ? Array.from({ length: 8 }, (_, i) => <div key={i} className="mx-auto h-14 w-14 animate-pulse rounded-2xl bg-zinc-800" />)
            : top.map((p) => {
                const on = selected.includes(p.id);
                return (
                  <button key={p.id} onClick={() => onToggle(p.id)} aria-pressed={on} className="flex flex-col items-center gap-1.5">
                    <span className="relative">
                      <ProviderLogo provider={p} size={56} dim={selected.length > 0 && !on} />
                      {on && (
                        <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-zinc-100 text-zinc-950 ring-2 ring-zinc-900">
                          <Check className="h-3 w-3" strokeWidth={3.5} />
                        </span>
                      )}
                    </span>
                    <span className={cn("line-clamp-1 max-w-full text-[11px]", on ? "text-zinc-100" : "text-zinc-400")}>{shortName(p.name)}</span>
                  </button>
                );
              })}
        </div>
        {selected.length > 0 && (
          <button onClick={onEdit} className="mt-4 w-full text-center text-sm text-zinc-500 hover:text-zinc-200">
            Weitere Dienste suchen
          </button>
        )}
      </motion.section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-500">Deine Dienste</h2>
        <button onClick={onEdit} className="text-sm font-medium text-zinc-400 hover:text-zinc-100">
          Bearbeiten
        </button>
      </div>
      <div className="scrollbar-none -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
        {mine.map((p) => (
          <button key={p.id} onClick={() => onToggle(p.id)} aria-label={`${p.name} entfernen`} className="group relative shrink-0">
            <ProviderLogo provider={p} size={48} />
            <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-zinc-100 text-zinc-950 ring-2 ring-zinc-950">
              <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
            </span>
          </button>
        ))}
        <button
          onClick={onEdit}
          aria-label="Dienst hinzufügen"
          className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-[14px] border border-dashed border-white/20 text-zinc-400 transition hover:border-white/40 hover:text-zinc-100")}
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
