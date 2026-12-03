import type { Availability, Provider } from "./types";

export type WatchStatus =
  | { kind: "mine"; providers: Provider[] } // streams in one of your subscriptions
  | { kind: "elsewhere"; providers: Provider[] } // streams, but not with you
  | { kind: "rentbuy" } // only to rent or buy
  | { kind: "none" }; // nowhere in this country

const uniq = (ps: Provider[]) => [...new Map(ps.map((p) => [p.id, p])).values()];

export function watchStatus(a: Availability | null | undefined, mine: number[]): WatchStatus {
  if (!a) return { kind: "none" };
  const streaming = uniq([...a.flatrate, ...a.free, ...a.ads]);
  const yours = streaming.filter((p) => mine.includes(p.id));
  if (yours.length) return { kind: "mine", providers: yours };
  if (streaming.length) return { kind: "elsewhere", providers: streaming };
  if (a.rent.length || a.buy.length) return { kind: "rentbuy" };
  return { kind: "none" };
}

// "Amazon Prime Video" → "Prime Video", "Disney Plus" → "Disney+"
export function shortName(name: string) {
  return name
    .replace(/^Amazon Prime Video.*/, "Prime Video")
    .replace(/ Plus\b/, "+")
    .replace(/ with Ads$/, "")
    .replace(/ Standard with Ads$/, "")
    .trim();
}
