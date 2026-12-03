export type MediaType = "movie" | "tv";

export interface Title {
  id: number;
  mediaType: MediaType;
  title: string;
  year?: string;
  overview: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  rating?: number;
}

export interface Provider {
  id: number;
  name: string;
  logoPath?: string | null;
}

export interface Availability {
  link?: string;
  flatrate: Provider[];
  free: Provider[];
  ads: Provider[];
  rent: Provider[];
  buy: Provider[];
}

export interface Region {
  code: string;
  name: string;
}

export interface DataSource {
  mode: "demo" | "live";
  trending(lang: string): Promise<Title[]>;
  search(query: string, lang: string): Promise<Title[]>;
  availability(title: Pick<Title, "id" | "mediaType">, region: string): Promise<Availability | null>;
  regions(lang: string): Promise<Region[]>;
  providers(region: string, lang: string): Promise<Provider[]>;
}
