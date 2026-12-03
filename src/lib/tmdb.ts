import type { Availability, DataSource, MediaType, Provider, Region, Title } from "./types";
import { demoSource } from "@/data/demo";

const API = "https://api.themoviedb.org/3";
export const IMG = "https://image.tmdb.org/t/p";

const TOKEN = (import.meta.env.VITE_TMDB_TOKEN as string | undefined)?.trim();

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(API + path);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const headers: HeadersInit = { accept: "application/json" };
  // v4 Read Access Token (JWT) → Bearer, sonst v3 API Key als Query-Parameter
  if (TOKEN!.startsWith("eyJ")) headers.Authorization = `Bearer ${TOKEN}`;
  else url.searchParams.set("api_key", TOKEN!);
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json() as Promise<T>;
}

interface RawItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
}

interface RawProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority?: number;
  display_priorities?: Record<string, number>;
}

const mapItem = (r: RawItem): Title => ({
  id: r.id,
  mediaType: r.media_type as MediaType,
  title: r.title ?? r.name ?? "",
  year: (r.release_date ?? r.first_air_date ?? "").slice(0, 4) || undefined,
  overview: r.overview ?? "",
  posterPath: r.poster_path,
  backdropPath: r.backdrop_path,
  rating: r.vote_average,
});

const mapProv = (p: RawProvider): Provider => ({ id: p.provider_id, name: p.provider_name, logoPath: p.logo_path });

const onlyMedia = (items: RawItem[]) => items.filter((r) => r.media_type === "movie" || r.media_type === "tv").map(mapItem);

const availabilityCache = new Map<string, Promise<Availability | null>>();

const liveSource: DataSource = {
  mode: "live",
  async trending(lang) {
    const d = await get<{ results: RawItem[] }>("/trending/all/week", { language: lang });
    return onlyMedia(d.results);
  },
  async search(query, lang) {
    const d = await get<{ results: RawItem[] }>("/search/multi", { query, language: lang, include_adult: "false" });
    return onlyMedia(d.results);
  },
  availability(t, region) {
    const key = `${t.mediaType}:${t.id}:${region}`;
    if (!availabilityCache.has(key)) {
      availabilityCache.set(
        key,
        get<{ results: Record<string, Record<string, RawProvider[] | string>> }>(`/${t.mediaType}/${t.id}/watch/providers`).then((d) => {
          const r = d.results[region];
          if (!r) return null;
          const list = (k: string) => ((r[k] as RawProvider[] | undefined) ?? []).map(mapProv);
          return { link: r.link as string, flatrate: list("flatrate"), free: list("free"), ads: list("ads"), rent: list("rent"), buy: list("buy") };
        }),
      );
    }
    return availabilityCache.get(key)!;
  },
  async regions(lang) {
    const d = await get<{ results: { iso_3166_1: string; native_name: string }[] }>("/watch/providers/regions", { language: lang });
    return d.results
      .map((r): Region => ({ code: r.iso_3166_1, name: r.native_name }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
  },
  async providers(region, lang) {
    const [m, t] = await Promise.all(
      (["movie", "tv"] as const).map((k) => get<{ results: RawProvider[] }>(`/watch/providers/${k}`, { watch_region: region, language: lang })),
    );
    const seen = new Map<number, RawProvider>();
    [...m.results, ...t.results].forEach((p) => seen.has(p.provider_id) || seen.set(p.provider_id, p));
    return [...seen.values()]
      .sort((a, b) => (a.display_priorities?.[region] ?? a.display_priority ?? 999) - (b.display_priorities?.[region] ?? b.display_priority ?? 999))
      .map(mapProv);
  },
};

export const source: DataSource = TOKEN ? liveSource : demoSource;
