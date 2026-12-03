import { motion } from "framer-motion";
import { Check, Star } from "lucide-react";
import { useAsync } from "@/lib/hooks";
import { shortName, watchStatus } from "@/lib/status";
import { source } from "@/lib/tmdb";
import type { Title } from "@/lib/types";
import { Poster } from "./Poster";

interface Props {
  title: Title;
  index: number;
  region: string;
  myProviders: number[];
  onlyMine: boolean;
  onOpen: (t: Title) => void;
}

export function TitleCard({ title, index, region, myProviders, onlyMine, onOpen }: Props) {
  const { data, loading } = useAsync(() => source.availability(title, region), [title.id, title.mediaType, region]);
  const status = watchStatus(data, myProviders);

  if (onlyMine && !loading && status.kind !== "mine") return null;

  return (
    <motion.button
      onClick={() => onOpen(title)}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 11) * 0.04 }}
      className="group flex flex-col gap-3 text-left outline-none"
    >
      <div className="relative overflow-hidden rounded-[18px] ring-1 ring-white/[0.06] transition duration-300 group-hover:ring-white/20 group-focus-visible:ring-2 group-focus-visible:ring-zinc-400">
        <Poster title={title} className="transition duration-500 group-hover:scale-[1.03]" />
        {/* soft shade so the badge always reads */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-2.5 left-2.5 right-2.5">
          {loading ? (
            <span className="block h-7 w-24 animate-pulse rounded-full bg-white/10" />
          ) : status.kind === "mine" ? (
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-zinc-100 py-1 pl-1 pr-2.5 text-xs font-semibold text-zinc-950 shadow-lg">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-zinc-950 text-zinc-100">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              <span className="truncate">{shortName(status.providers[0].name)}</span>
              {status.providers.length > 1 && <span className="text-zinc-500">+{status.providers.length - 1}</span>}
            </span>
          ) : (
            <span className="inline-flex max-w-full items-center rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-zinc-300 ring-1 ring-white/10 backdrop-blur-md">
              <span className="truncate">
                {status.kind === "elsewhere"
                  ? myProviders.length
                    ? `Nicht bei dir · ${status.providers.length} ${status.providers.length === 1 ? "Dienst" : "Dienste"}`
                    : `Bei ${status.providers.length} ${status.providers.length === 1 ? "Dienst" : "Diensten"}`
                  : status.kind === "rentbuy"
                    ? "Nur leihen / kaufen"
                    : "Nicht verfügbar"}
              </span>
            </span>
          )}
        </div>
      </div>
      <div className="space-y-1 px-0.5">
        <h3 className="line-clamp-1 text-sm font-medium text-zinc-100">{title.title}</h3>
        <p className="flex items-center gap-1.5 text-xs text-zinc-500">
          <span>{title.year ?? "—"}</span>
          <span>· {title.mediaType === "tv" ? "Serie" : "Film"}</span>
          {!!title.rating && (
            <span className="ml-auto flex items-center gap-1">
              <Star className="h-3 w-3 fill-zinc-500 stroke-none" />
              {title.rating.toFixed(1)}
            </span>
          )}
        </p>
      </div>
    </motion.button>
  );
}
