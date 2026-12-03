// Demo-Daten: werden nur genutzt, solange kein TMDB-Token gesetzt ist.
// Die Verfügbarkeiten sind ausgedacht und dienen nur zur Vorschau der Oberfläche.
import type { Availability, DataSource, Provider, Region, Title } from "@/lib/types";

const P = {
  netflix: { id: 8, name: "Netflix" },
  prime: { id: 9, name: "Amazon Prime Video" },
  disney: { id: 337, name: "Disney Plus" },
  appletv: { id: 350, name: "Apple TV+" },
  wow: { id: 30, name: "WOW" },
  paramount: { id: 531, name: "Paramount Plus" },
  rtl: { id: 298, name: "RTL+" },
  joyn: { id: 304, name: "Joyn" },
  mubi: { id: 11, name: "MUBI" },
  crunchy: { id: 283, name: "Crunchyroll" },
  max: { id: 1899, name: "HBO Max" },
  hulu: { id: 15, name: "Hulu" },
  canal: { id: 381, name: "Canal+" },
  bbc: { id: 38, name: "BBC iPlayer" },
  itunes: { id: 2, name: "Apple TV Store" },
  google: { id: 3, name: "Google Play Movies" },
  amazonvideo: { id: 10, name: "Amazon Video" },
} satisfies Record<string, Provider>;

const STORES = [P.itunes, P.google, P.amazonvideo];

const BY_REGION: Record<string, Provider[]> = {
  DE: [P.netflix, P.prime, P.disney, P.max, P.crunchy, P.paramount, P.appletv, P.wow, P.rtl, P.joyn, P.mubi],
  AT: [P.netflix, P.prime, P.disney, P.appletv, P.wow, P.paramount, P.joyn, P.mubi],
  CH: [P.netflix, P.prime, P.disney, P.appletv, P.paramount, P.mubi],
  US: [P.netflix, P.prime, P.disney, P.appletv, P.max, P.hulu, P.paramount, P.mubi, P.crunchy],
  GB: [P.netflix, P.prime, P.disney, P.appletv, P.paramount, P.bbc, P.mubi],
  FR: [P.netflix, P.prime, P.disney, P.appletv, P.canal, P.paramount, P.mubi],
};

const REGIONS: Region[] = [
  { code: "DE", name: "Deutschland" },
  { code: "AT", name: "Österreich" },
  { code: "CH", name: "Schweiz" },
  { code: "US", name: "Vereinigte Staaten" },
  { code: "GB", name: "Vereinigtes Königreich" },
  { code: "FR", name: "Frankreich" },
];

const TITLES: Title[] = [
  { id: 1, mediaType: "movie", title: "Dune: Part Two", year: "2024", rating: 8.2, overview: "Paul Atreides vereint sich mit den Fremen, um Rache an den Verschwörern zu nehmen, die seine Familie zerstört haben." },
  { id: 2, mediaType: "tv", title: "Breaking Bad", year: "2008", rating: 8.9, overview: "Ein Chemielehrer mit Krebsdiagnose beginnt, Methamphetamin herzustellen, um die Zukunft seiner Familie zu sichern." },
  { id: 3, mediaType: "movie", title: "Oppenheimer", year: "2023", rating: 8.1, overview: "Die Geschichte des Physikers J. Robert Oppenheimer und seiner Rolle bei der Entwicklung der Atombombe." },
  { id: 4, mediaType: "tv", title: "Dark", year: "2017", rating: 8.4, overview: "Das Verschwinden zweier Kinder legt die Beziehungen und dunklen Geheimnisse von vier Familien in einer deutschen Kleinstadt offen." },
  { id: 5, mediaType: "tv", title: "Severance", year: "2022", rating: 8.4, overview: "Mitarbeiter eines Konzerns lassen ihre Erinnerungen chirurgisch zwischen Arbeit und Privatleben trennen." },
  { id: 6, mediaType: "movie", title: "Interstellar", year: "2014", rating: 8.4, overview: "Eine Gruppe von Forschern reist durch ein Wurmloch, um einen neuen Lebensraum für die Menschheit zu finden." },
  { id: 7, mediaType: "tv", title: "The Bear", year: "2022", rating: 8.2, overview: "Ein junger Spitzenkoch kehrt nach Chicago zurück, um den heruntergekommenen Sandwichladen seiner Familie zu führen." },
  { id: 8, mediaType: "movie", title: "Parasite", year: "2019", rating: 8.5, overview: "Eine arme Familie schleicht sich nach und nach in den Haushalt einer wohlhabenden Familie ein." },
  { id: 9, mediaType: "tv", title: "Stranger Things", year: "2016", rating: 8.6, overview: "In einer Kleinstadt verschwindet ein Junge – und seine Freunde stoßen auf übernatürliche Kräfte und geheime Experimente." },
  { id: 10, mediaType: "movie", title: "Everything Everywhere All at Once", year: "2022", rating: 7.8, overview: "Eine Waschsalon-Besitzerin muss sich mit Versionen ihrer selbst aus anderen Universen verbinden, um das Multiversum zu retten." },
  { id: 11, mediaType: "tv", title: "The Last of Us", year: "2023", rating: 8.6, overview: "Ein Schmuggler soll ein Mädchen durch die Ruinen eines von einer Pandemie verwüsteten Amerikas eskortieren." },
  { id: 12, mediaType: "movie", title: "Past Lives", year: "2023", rating: 7.8, overview: "Zwei Kindheitsfreunde aus Seoul treffen sich nach Jahrzehnten in New York wieder." },
  { id: 13, mediaType: "tv", title: "Shōgun", year: "2024", rating: 8.6, overview: "Ein englischer Seefahrer strandet im Japan des Jahres 1600 und gerät in einen Machtkampf zwischen Fürsten." },
  { id: 14, mediaType: "movie", title: "Spider-Man: Across the Spider-Verse", year: "2023", rating: 8.4, overview: "Miles Morales reist durch das Multiversum und trifft auf ein Team von Spider-People." },
  { id: 15, mediaType: "tv", title: "Babylon Berlin", year: "2017", rating: 8.1, overview: "Berlin 1929: Kommissar Gereon Rath ermittelt in einer Stadt zwischen Aufbruch und Abgrund." },
  { id: 16, mediaType: "movie", title: "Poor Things", year: "2023", rating: 7.8, overview: "Die von einem exzentrischen Wissenschaftler wiederbelebte Bella Baxter bricht zu einer Reise durch die Welt auf." },
  { id: 17, mediaType: "tv", title: "Attack on Titan", year: "2013", rating: 8.7, overview: "Die Menschheit lebt hinter riesigen Mauern, um sich vor menschenfressenden Titanen zu schützen." },
  { id: 18, mediaType: "movie", title: "The Grand Budapest Hotel", year: "2014", rating: 8.0, overview: "Die Abenteuer eines legendären Concierge und seines jungen Pagen in einem berühmten europäischen Hotel." },
];

// Deterministischer Pseudo-Zufall, damit jeder Titel pro Land stabile Ergebnisse hat.
function seeded(seed: number) {
  let s = seed % 2147483647;
  const next = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) next(); // kleine Seeds "aufwärmen"
  return next;
}

function pick<T>(arr: T[], n: number, rnd: () => number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rnd() * copy.length), 1)[0]);
  return out;
}

function demoAvailability(id: number, region: string): Availability {
  const rnd = seeded(id * 131 + region.charCodeAt(0) * 17 + region.charCodeAt(1));
  const pool = BY_REGION[region] ?? BY_REGION.DE;
  const flatCount = Math.floor(rnd() * 3.4); // 0–3 Abo-Dienste
  return {
    flatrate: pick(pool, flatCount, rnd),
    free: [],
    ads: rnd() > 0.8 ? pick(pool, 1, rnd) : [],
    rent: pick(STORES, 1 + Math.floor(rnd() * 3), rnd),
    buy: pick(STORES, 1 + Math.floor(rnd() * 3), rnd),
  };
}

const wait = <T,>(v: T, ms = 180) => new Promise<T>((r) => setTimeout(() => r(v), ms));

export const demoSource: DataSource = {
  mode: "demo",
  trending: () => wait(TITLES.slice(0, 12)),
  search: (q) => {
    const s = q.trim().toLowerCase();
    return wait(TITLES.filter((t) => t.title.toLowerCase().includes(s)));
  },
  availability: (t, region) => wait(demoAvailability(t.id, region), 120),
  regions: () => wait(REGIONS, 0),
  providers: (region) => wait(BY_REGION[region] ?? BY_REGION.DE, 0),
};
