# Onestrand Food – Design-System

> **Leitbild (Alban, 6.11.2026):** food-freundlich, elegant und funktional. Seit 14.12.2026 in den Farben von ONESTRAND: Schwarz, Silber, Blau (ADR-0113).
> Umsetzung: Tokens in `apps/web/src/index.css` (`@theme`), Komponenten in `apps/web/src/ui/`.
> Für Website, Social Media und andere KI-Werkzeuge: [`marke.md`](marke.md) (Markenbuch).

## Haltung

- **Ruhig statt laut:** Blau für das, was du tippst, Silber als Grund, Schwarz für Schrift und den einen dunklen Akzent, viel Weissraum. Keine Neon-Töne, keine Verläufe.
- **Funktion vor Dekor:** Farbe trägt Bedeutung. Blau = tun, Bernstein = bald, Rot = heute oder entsorgt. Jede Farbaussage hat zusätzlich Text oder Symbol (nie nur Farbe, wegen Farbsehschwäche).
- **Elegant durch Typografie:** die Systemschrift (ADR-0021), grosse Titel und klare Gewichte statt einer zweiten Schrift.
- **Daumenfreundlich:** Wichtige Aktionen unten, Touch-Ziele mindestens 44 px, eine Hauptaktion pro Screen.
- **Immer sauber ausgerichtet** (Alban, 7.11.2026: «Clean UI»): In einer Fläche steht alles auf derselben Achse, entweder mittig oder an einer gemeinsamen Kante, nie etwas mittig und etwas unten. Text wird nie angeschnitten: Was nicht ganz Platz hat, erscheint erst, wenn es passt (z. B. nur das Symbol). Das gilt auch in Bewegung, etwa beim Wischen. Jede Vorschau für Alban wird darauf geprüft.

## Farben

### Schwarz, Silber, Blau (ONESTRAND, 14.12.2026)

Ab 1.0 trägt die App die Farben ihres Hauses (ADR-0113): Schwarz ist der Raum, Silber der Mensch, Blau die Maschine. Rot und Bernstein gibt es nur als Status. Die Werte stehen an einer Stelle, in `apps/web/src/index.css`; `pnpm contrast` rechnet jede Paarung von Schrift und Grund in Hell und Dunkel nach und läuft in der CI.

| Ton | Hell | Dunkel | Token | Wofür |
| --- | --- | --- | --- | --- |
| **Blau** | `#0A6CFF` | `#0A6CFF` | `brand-500` | Was du tippst und was gewählt ist: Knöpfe, gewähltes Segment, Schalter, aktiver Tab, Fokusring. Weiss darauf 4.6:1 |
| **Blau als Schrift** | `#0647B8` | `#5AA2FF` | `text-brand-700` | Links und blaue Wörter: 7.3:1 auf Silber, 8.1:1 auf Schwarz |
| **Grund** | `#F2F4F7` | `#000000` | `oat` | Seitengrund, Statusleiste |
| **Fläche** | `#FFFFFF` | `#0F1217` | `surface` | Karten, Navigation |
| **Ruhige Fläche** | `#E8EBEF` | `#1C2028` | `surface-muted` | Segment-Spur, Symbol-Kacheln, Lagerorte |
| **Linie** | `#D8DCE2` | `#2B303A` | `line` | Haarlinien, Ränder von Eingaben |
| **Silber** | `#C5CAD2` | `#9AA1AC` | `silver` | Schrift und Linien auf der dunklen Karte |
| **Schrift** | `#0A0C10` | `#F4F6F9` | `ink` | Haupttext |
| **Nebentext** | `#565D68` | `#9AA1AC` | `ink-muted` | Quellen, Untertitel |
| **Nacht** | `#05070B` | `#1F242D` | `onyx` | die eine dunkle Karte, der ＋-Knopf |

**Die Blau-Skala** ist in OKLCH gebaut (Farbton 260°) und trifft drei Töne des Hauses genau: 400 = `#5AA2FF` (Blau auf Schwarz), 500 = `#0A6CFF` (das Blau), 700 = `#0647B8`. Die Helligkeitsstufen sind dieselben wie bei der früheren Smaragd-Skala, darum passt jede Stufe an ihre alte Stelle.

| Stufe | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Wert | `#F1F6FE` | `#DEEAFF` | `#BCD5FE` | `#93BCFF` | `#5AA2FF` | `#0A6CFF` | `#015AD7` | `#0647B8` | `#003990` | `#032966` | `#03173B` |

50 für Hinweis-Karten, 100 für den aktiven Tab, 500 für Flächen und den Fokusring, 600 gedrückt, 700 und 800 für Schrift. Nachts sind 50 und 100 dunkle Blautöne (`#0A1A33`, `#0F2852`), und Blau als Schrift wird `#5AA2FF`.

### Status

| Token | Wert | Bedeutung |
| --- | --- | --- |
| `soon` | Text `#8A4B0F` auf `#FFF1DF`, Akzent `#E39A3B` (nachts `#F2B46B` auf `#35260F`) | läuft in 1–3 Tagen ab, «Geöffnet» |
| `today` | Text `#B3261E` auf `#FDEBE6` (nachts `#FF8F82` auf `#3A1714`) | läuft heute ab, MHD abgelaufen |
| `danger` | Weiss auf `#B3261E` | «Entsorgt», «Nicht mehr verwenden» |

**Eine Bedeutung pro Farbe** (ADR-0075, ADR-0113):

- **Blau** heisst tun und gewählt: Knöpfe, gewähltes Segment, aktiver Tab, Wischen nach links «Verwertet», dazu das Symbol des Kühlschranks (Kühlschrank zuerst).
- **Schwarz** heisst Ergebnis: «Verwertet» in den Bilanz-Kreisen und im Journal, der Haltbarkeits-Ring, die dunkle Karte.
- **Rot** (`#B3261E`, ein einziges) heisst entsorgt oder jetzt.
- **Bernstein** heisst bald.
- **Alles andere ist Silber:** ferne Daten, Initialen, Tiefkühler, Vorratsschrank und Notvorrat (Symbol und Wort unterscheiden sie), «Eingefroren», «Aufgetaut», «Offen verkauft».

Weitere Regeln:

- Farbe trägt nie allein Bedeutung, es steht immer ein Wort oder Symbol dabei.
- Auf einer blauen Fläche steht Schrift in vollem Weiss, nie halb durchsichtig (85 % Weiss auf `#0A6CFF` ergäbe nur 3.8:1).
- Keine Verläufe und keine Neontöne in der App. Laden-Buchstaben und Nutri-Score behalten ihre festen Farben.
- Die PDF-Auszüge nutzen dieselben Werte (`PDF_COLOR` in `pdf-kit.ts`).

### Dunkelmodus (ADR-0081)

Die App folgt der Einstellung des Geräts (`prefers-color-scheme`). Der Grund ist Schwarz wie auf der Website von ONESTRAND und in iOS, Flächen sind Nachttöne mit einem Hauch Blau. Dieselben Tokens bekommen nachts die Werte der Tabelle oben, die Komponenten bleiben gleich.

- Blau und Rot als **Text** werden nachts heller (`#5AA2FF`, `#FF8F82`); als **Fläche** mit weisser Schrift bleiben sie.
- Schatten werden nachts zu einer feinen hellen Kante.
- `e2e/dark-mode.spec.ts` prüft die Hauptseiten im Dunkelmodus mit axe, `pnpm contrast` jede Paarung.

## Schrift

Systemschrift nach Apples Human Interface Guidelines (ADR-0021): SF Pro auf Apple-Geräten, Roboto auf Android, Segoe UI unter Windows. Es wird nichts geladen, die Grössen in `rem` folgen der Textgrösse des Systems.

| Rolle | Grösse/Gewicht |
| --- | --- |
| Grosser Titel (`large-title`) | 34 px, 700 |
| Text und Bedienung | 17 px, 400/600 |
| Klein (Meta, Chips) | 13–14 px, 600 |

## Form, Tiefe, Bewegung

- Radien: 10 px (Segmente), 12 px (Segment-Spur), 12 px (Eingaben, Buttons), 16 px (Karten), 24 px (Sheets), Pill für Chips und Status.
- Karten ohne Rahmen, nur mit weichem Schatten (`shadow-card`); schwebende Elemente (Sheets, Toast) etwas mehr.
- Bewegung 150–200 ms, ease-out; `prefers-reduced-motion` schaltet Animationen ab.
- **Wischen in beide Richtungen** (7.11.2026, beidseitig seit 8.11.2026, `SwipeAction`): In Vorrat und «Heute retten» zieht ein Wisch nach links das Zeilen-Bild weg und zeigt einen blauen Streifen (`brand-500`, «Verwertet»); ein Wisch nach rechts zeigt links einen roten Streifen (`danger`) mit Abfalleimer und «Entsorgt». Am Auslösepunkt (40 %) wird das Symbol grösser und das Handy tickt kurz, so spürst du, ab wann Loslassen zählt. Darin stehen Häkchen, «Verwertet» und klein «−1» untereinander und immer mittig in der freien Fläche; unter 6 rem Breite steht nur das Häkchen, damit kein Text angeschnitten wird. Der Inhalt der Zeile blendet beim Wegziehen bis auf 30 % aus, damit sein angeschnittener Rand nicht mit der Aktion konkurriert. Ab 40 % der Zeilenbreite oder mit schnellem Wisch zählt es (Haptik 15 ms, das Bild fällt in zwei Hälften auseinander, 350 ms), sonst federt die Zeile zurück. Ein Tipp öffnet weiter den Artikel, ein Wisch nie. Stück: 1, Gramm und Milliliter: der Rest (bis es Portionsgrössen im Katalog gibt). Ein Toast über der Tab-Leiste bietet «Rückgängig» für 5 Sekunden. Der Wisch ist nur eine Abkürzung: Die Artikelseite behält die Knöpfe (WCAG 2.5.1), die Zeile bekommt keinen zusätzlichen Knopf. Mit `prefers-reduced-motion` entfallen Hälften und Federn.
- **Auswählen wie in iOS** (8.11.2026): Oben rechts neben dem Titel steht «Auswählen» (brand-700, 44 px), danach «Fertig». Im Auswahlmodus hat jede Zeile links einen Kreis (Silber-Rand, ausgewählt `brand-500` mit weissem Haken) und `brand-50` als Hintergrund; Tippen wählt aus, Wischen und Link entfallen. Sobald etwas gewählt ist, werden die Tabs an derselben Stelle zu «Verschieben nach»: der eigene Lagerort grau mit «hier», die drei anderen mit Symbol in ihrer Akzentfarbe (ADR-0060, 12.11.2026). «2 ausgewählt» und «Ändern» stehen neben «Alle auswählen»; eine Leiste unten gibt es nicht mehr, nichts doppelt. Die Auswahl liegt in `use-selection.ts`.
- **Lang drücken und ziehen** (8.11.2026, `useDragToLocation`): Wer eine Zeile 450 ms hält (im Auswahlmodus 350 ms) und sich dabei weniger als 10 px bewegt, startet den Auswahlmodus mit dieser Zeile; das Handy tickt kurz. Ein Onyx-Pill mit dem Namen (oder «2 Artikel») folgt dem Finger. Die Ziele «Verschieben nach» bekommen einen gestrichelten Rand (`brand-500`), das Ziel unter dem Finger hebt sich ab und wird etwas grösser. Loslassen auf einem Ziel verschiebt, anderswo bleibt der Auswahlmodus offen. Dasselbe gilt für die vier **Töpfe** darunter (ADR-0055): Verwertet `brand-50`/`brand-500`, Entsorgt `today-bg`/`today`, Verarbeiten und Nachkaufen neutral (`surface-muted`), je mindestens 44 pt hoch, Lucide-Symbol und Wort. Ziehen ist eine Abkürzung: «Verschieben nach» bleibt der Weg für Tastatur und Screenreader (WCAG 2.5.7).
- **Bilanz als zwei Kreise** (8.11.2026, `OutcomeRings`): «Verwertet» in Onyx, «Entsorgt» in Rot (`danger`), je 96 px mit 9 px Strich, Anteil nach Wert (sonst nach Anzahl). Titel und Kreise stehen auf einer mittleren Achse. Ein Tipp auf einen Kreis öffnet das Journal mit diesem Filter.
- **Laden-Buchstaben** (8.11.2026, `ShopBadge`, im PDF `shopMark`): ein Buchstabe pro Laden in Farbe und Schriftart seines Schilds (Coop ein oranges «c», Migros ein oranges «M», Denner ein weisses schräges «D» auf Rot, Lidl ein blaues «L» auf gelber Scheibe, Aldi ein weisses «A» auf Dunkelblau mit warmem Rahmen), nur aus Farbe, Buchstabe und einfachen Formen, nie die geschützten Marken selbst, und immer neben dem Namen des Ladens. Er steht auf Quittungszeilen, Artikelzeilen, der Artikelseite und in den Auszügen.

## Icons und Lebensmittel

- **Icons:** Lucide (ISC-Lizenz), Linienstärke 1.75, 22 px in der Navigation.
- **App-Zeichen** (ADR-0112, [`marke.md`](marke.md)): das Möbiusband von ONESTRAND, nur auf Schwarz. Es entsteht aus der Geometrie von [BanioX/onestrand](https://github.com/BanioX/onestrand) (`site/assets/js/strand-core.js`), nie von Hand: `node apps/web/scripts/icons.ts <pfad-zu-onestrand>` schreibt `icon.svg` (das Band als Fläche auf schwarzer Kachel: Favicon, Seitenleiste, Sperre, PDF), `favicon-32.png` und das Band in 3D als `apple-touch-icon.png` (180 px), `icon-192.png`, `icon-512.png` und `icon-maskable-512.png` (in der 80-%-Schutzzone).
  - Nur neu erzeugen, wenn sich das Zeichen in BanioX/onestrand ändert.
- **Lebensmittel:** ein feines Liniensymbol pro Kategorie in einer silbernen Kachel (`FoodIcon`, ADR-0080): Lucide, wo es passt, sonst eigene Zeichnungen im selben 24-px-Raster und Strich (`food-icon-nodes.ts`). Keine Emojis in der App. Hat ein Produkt ein Packungsbild, ersetzt es das Symbol.

## Muster (werden mit den Features gebaut)

- **Listen** (Vorrat, «Heute retten», Einkaufsliste): Apples «inset grouped» Liste. Alle Zeilen liegen in einer weissen, abgerundeten Gruppe, getrennt durch Haarlinien ab dem Text, nicht als einzelne Karten.
- **Artikelzeile:** Packungsbild oder Symbol, Name, darunter Menge · Lagerort, rechts Status-Chip («heute», «morgen», «in 3 Tagen») und «›», wenn die Zeile eine Detailseite öffnet. Der Status steht im Chip als Text, die Farbe unterstützt nur.
- **Badges am Artikel** (ADR-0051): kleine Text-Pillen mit Lucide-Icon (12 px), 12 px semibold, Pill-Radius, ruhig: in Zeilen höchstens zwei unter der Meta-Zeile, auf der Artikelseite alle. Der Text ist der Name, die Farbe unterstützt nur.

  | Badge | Ton | Look |
  | --- | --- | --- |
  | Eingefroren 3.11. | Eis | Text `#2A6B8C` auf `#E6F3F8` (`ice`/`ice-bg`), Snowflake |
  | Aufgetaut | Eis hell | Text `ice` auf Weiss, 1 px Rand `ice`, Droplets |
  | Fertigprodukt | Silber, neutral | Text `#5B6168` (`ink-muted`) auf `#E9EBED` (`surface-muted`), Package; ruhig, denn es ist keine Warnung. Steht nach Eingefroren/Aufgetaut und vor Geöffnet |
  | Geöffnet | Aprikose | Text `#8A4B0F`, 1 px Rand `#E39A3B` (`apricot`), Weiss, PackageOpen; nur Rand, damit es nicht wie der gefüllte Status-Chip «bald» wirkt |
  | Von der Theke | Oliv | Text `#4F5D27` auf `#ECEEE0` (`olive`/`olive-bg`), Store |
- **Einfrier-Hinweis:** ein Sheet (Radius 24 px) mit dem Grund je Kategorie und zwei Knöpfen: «Lieber nicht» (Hauptknopf) und «Trotzdem einfrieren».
- **Startseite:** zuerst der Wert im Kühlschrank als eine dunkle Zeile, dann «Heute retten», ruhige Hinweis-Zeilen, vier Lagerort-Kacheln und die «Bilanz» (ADR-0074). Ab 768 Pixeln bleiben die Kacheln flach (112 px hoch) statt quadratisch.
- **Navigation:** weisse Leiste unten mit fünf Zielen (Start, Vorrat, ＋ Erfassen, Wissen, Mehr; ADR-0031, ADR-0041), aktives Ziel mit hellblauer Pill (`brand-100`) hinter dem Icon. ＋ steht in der Mitte und als einziges Icon in einem gefüllten Onyx-Kreis. Unterseiten haben oben links «‹ Titel der vorigen Seite». Ab 1024 Pixeln (iPad quer, Computer) steht dieselbe Liste als Seitenleiste links: 256 px breit, oben Symbol und Name, Icon und Text nebeneinander, Erfassen als Onyx-Zeile, das aktive Ziel auf `brand-100`. Der Inhalt steht rechts daneben (ADR-0092).
- **Sheets** (kleine Aufgaben wie «Wo liegt das?», «Im Blick», Einfrieren, Mehrere ändern): unter 768 Pixeln von unten, volle Breite, oben gerundet; ab 768 Pixeln als Dialog in der Mitte, höchstens 512 px breit, rundum 24 px, scrollt selbst, wenn er höher als der Bildschirm wird. Gemeinsame Klassen `sheet-backdrop` und `sheet-panel` in `index.css` (ADR-0093).
- **Bildschirmgrössen:** Der Inhalt ist höchstens 576 px breit, ab 768 Pixeln 672 px, ab 1024 Pixeln 768 px (ADR-0092). Kurze Listen dürfen ab 1024 Pixeln nebeneinander stehen (unter «Wissen»), lange Listen bleiben einspaltig. Mit Maus oder Trackpad (`pointer-fine`) sagen Tipps «Zieh …» statt «Wisch …». Ein-Tasten-Kürzel gibt es bewusst nicht (WCAG 2.1.4).
- **Segment-Auswahl** (2–4 kurze Optionen, z. B. «Wo ist es?»): eine graue Spur mit gleich breiten Segmenten, 13 px. Die Lagerort-Tabs im Vorrat sehen gleich aus. Das gewählte Segment ist blau (`brand-500`) mit weisser Schrift statt iOS-weiss, damit der Zustand 3:1 Kontrast zur Spur hat (hell 3.8:1, dunkel 3.6:1). Sehr lange Wörter trennen auf schmalen Handys mit Bindestrich.
- **Auswahl-Chips** (Portionen, Gründe): Pills, die umbrechen.
- **Primärbutton:** `brand-500`, weisse Schrift (4.6:1), gedrückt `brand-600`, volle Breite auf Mobile.

## Datumsfeld (Ablaufdatum)

**Ziel (Alban, 6.11.2026):** State of the Art, kein «30 Mal klicken», und trotzdem schreibbar. Typisch: 1 Tipp, höchstens 6 Ziffern.

1. **Vorschlag vorausgewählt:** Das Feld ist mit dem Datum aus dem Scan (2D-Code) oder der Kategorie-Schätzung vorbelegt; «geschätzt» ist sichtbar markiert. Passt es, ist nichts zu tun.
2. **Schnellwahl-Chips** passend zum Zeithorizont (`expiryPresets` in `core`): Kühlschrank «morgen · 2 T · 3 T · 1 Wo · 2 Wo», Tiefkühler «1 Wo · 1 Mt · 3 Mt · 6 Mt · 1 J», Vorrat «6 Mt · 1 J · 2 J · 3 J · 5 J», Notvorrat «1 J · 5 J · 10 J · 25 J · 50 J».
3. **Tippen:** ein Textfeld mit Ziffern-Tastatur (`inputmode="numeric"`). Punkte erscheinen beim Tippen automatisch (`061126` → `06.11.26`). Akzeptiert auch `6.11.26`, `06:11:2026`, `6/11/2026`, `6.11.` (ohne Jahr) und `11.2026` (Monatsende, wie auf Etiketten; `parseDateInput`). Live-Vorschau darunter: «Fr, 6. Nov. 2026 · in 3 Tagen» bzw. «in 25 Jahren».
4. **Kalender:** Ein Kalender-Symbol öffnet die native Datumsauswahl des Geräts (iOS-Rad, Android-Kalender) zum Blättern. Grosse Sprünge (Jahrzehnte) gehen schneller über Tippen oder Chips.
5. **Fehler und Grenzfälle:** «Kein gültiges Datum, z. B. 06.11.2026» direkt unter dem Feld. Ein Datum in der Vergangenheit ist erlaubt (bereits abgelaufen), mit Hinweis.
6. **Barrierefrei:** sichtbares Label, Vorschau über `aria-describedby`, Chips als Radiogruppe, alles per Tastatur bedienbar.

## Später

- Ein Schalter Hell/Dunkel/System unter «Mehr», falls jemand den Dunkelmodus unabhängig vom Gerät will.
- Splash-Screens für den Start auf dem iPhone (die PNG-Symbole für die Installation gibt es seit Schritt 12c).
