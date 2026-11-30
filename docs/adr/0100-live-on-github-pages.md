# ADR-0100: Die Live-App kommt nach jedem grünen Lauf auf GitHub Pages

- **Status:** angenommen
- **Datum:** 2026-11-30
- **Entscheid von:** Alban (die Live-Version immer unter der eigenen Adresse, ohne Webserver und ohne Kosten), Claude (Umsetzung)

## Kontext

Die Live-App lief bisher nur auf Cloudflare Workers (ADR-0013). Unter der eigenen Adresse lag ein Abzug, den Claude nach jedem Merge von Hand in ein zweites Repo kopierte. Das vergisst man, und es kostet Zeit.

## Entscheid

1. **Workflow `Live`** (`.github/workflows/pages.yml`): Nach jedem grünen CI-Lauf auf `main` baut er die Live-App (`pnpm build`, ohne Beispieldaten und Styleguide) und veröffentlicht sie auf GitHub Pages. Von Hand startbar über «Run workflow».
2. **Für Pages vorbereitet:** `404.html` als Kopie von `index.html` (jeder Pfad öffnet die App), `.nojekyll`, `robots.txt` mit `Disallow: /`; `_headers` fällt weg, weil Pages keine eigenen Header kennt. `meta robots` bleibt `noindex`.
3. **Die Adresse steht nur in den Einstellungen** des Repos (Pages, Custom domain), nie in einer Datei (ADR-0049).
4. **Kosten:** keine. Das Repo ist öffentlich, Actions und Pages sind gratis.

## Folgen

- Pages setzt keine Sicherheits-Header (CSP und Co.); die Cloudflare-Adresse behält sie. Sobald die Domain über Cloudflare läuft, können sie zurückkommen.
- Das zweite Repo mit dem Abzug wird nach der Umstellung nicht mehr gebraucht.
- Daten liegen pro Adresse im Browser: Wer wechselt, exportiert und importiert einmal (ADR-0020).
