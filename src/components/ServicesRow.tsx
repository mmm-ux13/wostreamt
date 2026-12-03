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
// the most popular services in your country, one tap each, until you press "Fertig".
export function ServicesRow({ region, lang, selected, onToggle, onEdit }: Props) {
  const { data: providers = [], loading } = useAsync(() => source.providers(region, lang), [region]);
  const mine = providers.filter((p) => selected.includes(p.id));
  const [picking, setPicking] = useState(selected.length === 0);
  useEffect(() => {
    if (selected.length === 0) setPicking(true);
  }, [selected.length]);

  if (picking) {
    const top = providers.slice(0, 8);
    return (
      <section className="rounded-[10px] border border-line bg-surface p-5">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Welche Dienste hast du?</h2>
            <p className="mt-0.5 text-[13px] text-muted">Tippe deine Abos an.</p>
          </div>
          {selected.length > 0 ? (
            <button onClick={() => setPicking(false)} className="shrink-0 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-neutral-200">
              Fertig
            </button>
          ) : (
            <button onClick={onEdit} className="shrink-0 rounded-lg border border-line px-3.5 py-2 text-[13px] font-medium text-muted transition hover:border-neutral-500 hover:text-ink">
              Alle
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {loading && !top.length
            ? Array.from({ length: 8 }, (_, i) => <div key={i} className="mx-auto h-14 w-14 animate-pulse rounded-xl bg-surface2" />)
            : top.map((p) => {
                const on = selected.includes(p.id);
                return (
                  <button key={p.id} onClick={() => onToggle(p.id)} aria-pressed={on} className="flex flex-col items-center gap-1.5">
                    <span className="relative">
                      <ProviderLogo provider={p} size={56} dim={selected.length > 0 && !on} />
                      {on && (
                        <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-ink text-bg ring-2 ring-surface">
                          <Check className="h-3 w-3" strokeWidth={3.5} />
                        </span>
                      )}
                    </span>
                    <span className={cn("line-clamp-1 max-w-full text-[11px]", on ? "text-ink" : "text-muted")}>{shortName(p.name)}</span>
                  </button>
                );
              })}
        </div>
        {selected.length > 0 && (
          <button onClick={onEdit} className="mt-5 w-full text-center text-[13px] text-muted hover:text-ink">
            Weitere Dienste suchen
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Deine Dienste</h2>
        <button onClick={() => setPicking(true)} className="text-[13px] font-medium text-muted hover:text-ink">
          Bearbeiten
        </button>
      </div>
      <div className="scrollbar-none -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {mine.map((p) => (
          <ProviderLogo key={p.id} provider={p} size={48} />
        ))}
        <button
          onClick={onEdit}
          aria-label="Dienst hinzufügen"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-dashed border-line text-muted transition hover:border-neutral-500 hover:text-ink"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
