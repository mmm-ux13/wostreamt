import { IMG } from "@/lib/tmdb";
import type { Title } from "@/lib/types";

// Real TMDB poster, or (demo mode / no poster) the title set on a grey cover,
// like the books without a cover in the library app
export function Poster({ title, className = "" }: { title: Title; className?: string }) {
  if (title.posterPath)
    return <img src={`${IMG}/w342${title.posterPath}`} alt={title.title} loading="lazy" className={`aspect-[2/3] w-full object-cover ${className}`} />;
  return (
    <div className={`aspect-[2/3] w-full p-2.5 sm:p-[18px] ${className}`}>
      <span className="line-clamp-4 break-words text-[13px] font-semibold leading-snug text-ink sm:text-lg">{title.title}</span>
    </div>
  );
}
