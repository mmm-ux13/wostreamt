import { useEffect, useState } from "react";

export interface Settings {
  region: string;
  providers: number[]; // TMDB provider IDs, die man abonniert hat
  onlyMine: boolean;
}

const KEY = "wostreamt:settings";

const guessRegion = () => {
  const lang = navigator.language ?? "de-DE";
  const r = lang.split("-")[1]?.toUpperCase();
  return r && r.length === 2 ? r : "DE";
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "");
      if (s && typeof s.region === "string") return { onlyMine: false, providers: [], ...s };
    } catch {
      /* noop */
    }
    return { region: guessRegion(), providers: [], onlyMine: false };
  });

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(settings)), [settings]);

  const update = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));
  return [settings, update] as const;
}

export function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; loading: boolean; error?: string }>({ loading: true });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: undefined }));
    fn()
      .then((data) => alive && setState({ data, loading: false }))
      .catch((e: Error) => alive && setState({ loading: false, error: e.message }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
