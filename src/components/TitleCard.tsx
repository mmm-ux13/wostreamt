import { Star } from "lucide-react";
import { useAsync } from "@/lib/hooks";
import { source } from "@/lib/tmdb";
import type { Title } from "@/lib/types";
import { Poster } from "./Poster";
import { ProviderLogo } from "./ProviderLogo";

interface Props {
  title: Title;
  region: string;
  myProviders: number[];
  onlyMine: boolean;
  onOpen: (t: Title) => void;
}

export function TitleCard({ title, region, myProviders, onlyMine, onOpen }: Props) {
  const { data, loading } = useAsync(() => source.availability(title, region), [title.id, title.mediaType, region]);
  const streaming = [...(data?.flatrate ?? []), ...(data?.free ?? []), ...(data?.ads ?? [])];
  const mine = streaming.filter((p) => myProviders.includes(p.id));

  if (onlyMine && !loading && mine.length === 0) return null;

  return (
    <button
      onClick={() => onOpen(title)}
      className="group flex flex-col gap-3 text-left outline-none"
    >
      <div className="relative overflow-hidden rounded-2xl ring-1 ring-white/5 transition duration-300 group-hover:ring-white/20 group-focus-visible:ring-2 group-focus-visible:ring-zinc-400">
        <Poster title={title} className="transition duration-500 group-hover:scale-[1.03]" />
        {mine.length > 0 && (
          <div className="absolute inset-x-2 bottom-2 flex gap-1.5 rounded-xl bg-zinc-950/70 p-1.5 backdrop-blur-md">
            {mine.slice(0, 4).map((p) => (
              <ProviderLogo key={p.id} provider={p} size={26} />
            ))}
          </div>
        )}
      </div>
      <div className="space-y-1 px-0.5">
        <h3 className="line-clamp-1 text-sm font-medium text-zinc-100">{title.title}</h3>
        <p className="flex items-center gap-2 text-xs text-zinc-500">
          <span>{title.mediaType === "tv" ? "Serie" : "Film"}</span>
          {title.year && <span>· {title.year}</span>}
          {!!title.rating && (
            <span className="ml-auto flex items-center gap-1">
              <Star className="h-3 w-3 fill-zinc-500 stroke-none" />
              {title.rating.toFixed(1)}
            </span>
          )}
        </p>
      </div>
    </button>
  );
}
