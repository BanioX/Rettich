# Übergabe: wo die Arbeit steht

Für die nächste Sitzung (Mensch oder KI). Claude führt diese Datei am Ende jeder längeren Sitzung nach. Sie ersetzt keine Register, sie zeigt nur den Faden. Stand: 30.11.2026. Version 0.24.0 ist die letzte veröffentlichte ([CHANGELOG](../../CHANGELOG.md)).

## Stand

- Was gebaut ist, steht im [Plan](../plan.md) und im [README](../../README.md); auf welchen Flächen eine Funktion erscheinen muss, in [`flaechen.md`](../flaechen.md).
- Bekannte Schulden: [`schulden.md`](../schulden.md). Lektionen: [`lernbuch.md`](./lernbuch.md).
- Wenn ein Update etwas kaputt macht: [`notfall.md`](../notfall.md) (zurückrollen, Daten sichern, was nie ohne Rücksprache).
- Rettich ist ein Kontext des SWELPER (ADR-0044): Der Kontext liegt in `.swelper.json`, `.claude/` ist erzeugt und wird nur über `swelper sync` geändert.

## Was als Nächstes kommt

Steht nicht in diesem Repo. Ideen, Reihenfolge und offene Fragen an Alban liegen im privaten Ablageort `rettich-intern` (ADR-0065). Aufträge kommen von Alban oder aus dem SWELPER.

## Offen im Code

Keine offenen Branches: Alles dieser Sitzung ist gemergt, zuletzt 10 Händler (ADR-0103), der Schweizer Katalog offline (ADR-0104), die Produktkarte (ADR-0105), die drei ruhigen Stufen (ADR-0106) und Release 0.24.0 mit Bundle-Budget. Offene Aufträge zu den Flächen (K7, K12) stehen in [`flaechen.md`](../flaechen.md).

## Arbeitsweise, die sich bewährt hat

- Vor jedem Push alle Prüfungen lokal und jeden Exit-Code einzeln lesen (L-18).
- E2E nie parallel auf demselben Port; Vorschaubilder mit `pnpm preview:shots`.
- Ein PR, ein Thema; Matrix in `flaechen.md` im selben PR nachführen (L-29).
- Katalog wöchentlich auffrischen (`pnpm catalog:refresh`, ADR-0045).
- Ein roter Vorschau-Build bei Cloudflare mit «An unknown error has occurred» nach erfolgreichem Bauen: einmal «Retry build», dann erst den Code verdächtigen (L-34).
- E2E läuft mit «Bewegung reduzieren»; Taps während eines Seitenübergangs kommen nicht an (L-35, ADR-0088). Wer die Bewegung testet, wartet, bis `document.getAnimations()` leer ist.
- Eine echte Quittung zuerst privat durch dieselbe Texterkennung wie in der App schicken (Node, `dist/ocr`), nie ins Repo; Tests nur mit erfundenen Artikeln und denselben Lesefehlern (L-36, L-37).
- Markdown nie durch `prettier --write` schicken: `.md` steht in `.prettierignore`, Prettier richtet sonst ganze Tabellen neu aus und bläht den Diff auf.
- Layout auf grossen Bildschirmen: eine Breakpoint-Regel pro Baustein (`lg:` Seitenleiste, `md:` Dialog), E2E prüft vier Grössen (`adaptive-layout.spec.ts`, `sheet-dialog.spec.ts`).
- Jede neue Funktion gehört zur Basis oder in eine Gruppe von «Erweitert» (ADR-0095). Tests sehen alles; wer die Basis prüft, setzt `test.use({ newPerson: true })`, dann ist auch Open Food Facts aus (ADR-0096).
- Open Food Facts nur über `gatedCatalog` und `gatedSearch` ansprechen, nie direkt: So gilt der Schalter für jeden Weg.
- Agenten der Rolle `implementer` arbeiten in einem eigenen Worktree; Arbeit in einem vorbereiteten Worktree lehnt der Wächter ab. Ihre Commits danach auf einen Branch mit gutem Namen schieben.
