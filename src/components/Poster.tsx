import { Film, Tv } from "lucide-react";
import { IMG } from "@/lib/tmdb";
import type { Title } from "@/lib/types";

export function Poster({ title, className = "" }: { title: Title; className?: string }) {
  if (title.posterPath)
    return (
      <img
        src={`${IMG}/w342${title.posterPath}`}
        alt={title.title}
        loading="lazy"
        className={`aspect-[2/3] w-full bg-zinc-900 object-cover ${className}`}
      />
    );
  const Icon = title.mediaType === "tv" ? Tv : Film;
  return (
    <div className={`relative flex aspect-[2/3] w-full flex-col justify-start gap-3 bg-gradient-to-br from-zinc-800 to-zinc-900 p-4 ${className}`}>
      <Icon className="h-5 w-5 text-zinc-600" strokeWidth={1.5} />
      <span className="text-balance text-lg font-semibold leading-tight text-zinc-400">{title.title}</span>
    </div>
  );
}
