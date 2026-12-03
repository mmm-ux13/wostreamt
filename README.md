# wostreamt

Minimalistische Web-App: Film oder Serie suchen und sehen, wo sie in deinem Land streamt.
Daten von [TMDB](https://www.themoviedb.org) (Streaming-Infos via JustWatch).

- Suche nach Filmen & Serien
- Land wählbar (alle TMDB-Regionen)
- Eigene Streamingdienste auswählen → werden hervorgehoben, optional „Nur meine Dienste“
- Einstellungen bleiben im Browser gespeichert

Stack: Vite · React · TypeScript · Tailwind CSS · lucide-react (Lovable-kompatibel)

## Demo-Modus

Ohne API-Key läuft die App mit Beispieldaten (`src/data/demo.ts`).

## Mit TMDB verbinden

1. Key holen: https://www.themoviedb.org/settings/api
2. `.env` anlegen (siehe `.env.example`):
   ```
   VITE_TMDB_TOKEN=eyJ...   # v4 Read Access Token (oder v3 API Key)
   ```
3. Für GitHub Pages: Repo → Settings → Secrets → Actions → `VITE_TMDB_TOKEN`

> Hinweis: Ein `VITE_`-Wert landet im ausgelieferten JavaScript. Für die finale Version
> (z. B. in Lovable) besser über eine Supabase Edge Function als Proxy laufen lassen.

## Lokal starten

```bash
npm install
npm run dev
```
