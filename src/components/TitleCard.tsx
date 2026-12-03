import { Check } from "lucide-react";
import { useAsync } from "@/lib/hooks";
import { shortName, watchStatus } from "@/lib/status";
import { source } from "@/lib/tmdb";
import type { Title } from "@/lib/types";
import { Poster } from "./Poster";

interface Props {
  title: Title;
  region: string;
  myProviders: number[];
  onlyMine: boolean;
  onOpen: (t: Title) => void;
}

// Same shape as the book card in the library app: cover with a thin border, a small status chip
// in the corner, title and year underneath
export function TitleCard({ title, region, myProviders, onlyMine, onOpen }: Props) {
  const { data, loading } = useAsync(() => source.availability(title, region), [title.id, title.mediaType, region]);
  const status = watchStatus(data, myProviders);

  if (onlyMine && !loading && status.kind !== "mine") return null;

  const label =
    status.kind === "mine"
      ? shortName(status.providers[0].name)
      : status.kind === "elsewhere"
        ? myProviders.length
          ? "Nicht bei dir"
          : `${status.providers.length} ${status.providers.length === 1 ? "Dienst" : "Dienste"}`
        : status.kind === "rentbuy"
          ? "Leihen"
          : "—";

  return (
    <button onClick={() => onOpen(title)} className="group min-w-0 self-start text-left">
      <div className="relative overflow-hidden rounded-md border border-line bg-surface2 transition group-hover:border-neutral-500">
        <Poster title={title} />
        {!loading && (
          <span
            className={
              status.kind === "mine"
                ? "absolute bottom-2 left-2 inline-flex max-w-[calc(100%-1rem)] items-center gap-1 rounded-full bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-bg sm:bottom-3 sm:left-3 sm:px-2 sm:py-1 sm:text-[11px]"
                : "absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-full border border-line bg-bg/90 px-1.5 py-0.5 text-[10px] font-medium text-muted sm:bottom-3 sm:left-3 sm:px-2 sm:py-1 sm:text-[11px]"
            }
          >
            {status.kind === "mine" && <Check className="h-2.5 w-2.5 shrink-0" strokeWidth={3.5} />}
            <span className="truncate">{label}</span>
          </span>
        )}
      </div>
      <div className="mt-2 space-y-0.5 sm:mt-3">
        <div className="truncate text-[13px] font-medium sm:text-sm">{title.title}</div>
        <div className="truncate text-xs text-muted sm:text-[13px]">
          {title.year ?? "—"} · {title.mediaType === "tv" ? "Serie" : "Film"}
        </div>
      </div>
    </button>
  );
}
