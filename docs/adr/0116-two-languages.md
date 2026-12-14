# ADR-0116: Zwei Sprachen, nur eine wird geladen

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Alban (1.0: Deutsch und Englisch, Schalter beim ersten Start und in den Einstellungen), Umsetzung Claude
- **Baut ab:** TD-07 (nur ein Textkatalog)

## Kontext

Alle Texte der App stehen in einem Katalog, `apps/web/src/app/messages.de-CH.ts`, rund 1900 Zeilen, gelesen von 158 Dateien, oft schon beim Laden des Moduls (`const t = messages.settings`). Ein zweiter Katalog darf das Start-JavaScript nicht wachsen lassen: Bis zur Grenze im Budget bleiben rund 30 KiB, der deutsche Katalog allein hat gzip rund 20 KiB.

## Entscheid

1. **Eine Sprache pro Gerät:** `fridgeai:language` («de-CH» oder «en») in `app/language.ts`. Ohne Wahl spricht die App Deutsch wie bisher; niemandes App wechselt von selbst. Beim ersten Start schlägt die App Englisch vor, wenn das Gerät nicht Deutsch bevorzugt.
2. **Nur der gewählte Katalog wird geladen:** `app/messages.ts` lädt ihn mit einem dynamischen Import und Top-Level-Await. Jedes Modul, das Texte liest, wartet, bis der Katalog da ist; danach ist `messages` ein gewöhnliches Objekt, und `const t = messages.x` beim Laden des Moduls bleibt richtig. Wer die Sprache wechselt, lädt die Seite neu.
3. **Ein Typ für beide:** `Messages` ist die Form des deutschen Katalogs mit gewöhnlichen Strings. Der englische Katalog füllt dieselben Schlüssel; ein Test prüft, dass er keine fremden Schlüssel hat und jede Funktion eine Funktion bleibt.
4. **Englisch in Teilen:** `messages.en.ts` wächst Abschnitt für Abschnitt nach der Wortliste in `docs/marke.md`, Abschnitt 10. Fehlende Texte fallen auf Deutsch zurück. Der Schalter bleibt verborgen, bis `ENGLISH_READY` gilt; ein Test erlaubt das erst, wenn kein Text mehr fehlt.
5. **`<html lang>`** folgt der geladenen Sprache.

## Folgen

- Das Start-JavaScript sinkt um den Katalog (290 → 278 KiB gzip); er kommt als eigene Datei gleich danach. Rolldown teilt den Code wegen des Wartens feiner (153 statt 108 Dateien im Vorab-Cache, Grösse 4.37 MiB statt 4.36); der Service Worker hält alle lokal.
- Daten mit deutschem Text ausserhalb des Katalogs (Kategorien und ihre Tipps, Rezepte, Datumsformat, PDF) folgen in eigenen Schritten.
- Neuer Speicher-Schlüssel SE-39, festgehalten in `technical-names.test.ts`.
