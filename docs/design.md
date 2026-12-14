# Onestrand Food – Design-System

> **Leitbild:** ONESTRAND (ADR-0112): Schwarz, Silber und ein Blau, ruhig, elegant und funktional. Bis 14.12.2026 Smaragd, Silber, Onyx.
> Umsetzung: Tokens in `apps/web/src/index.css` (`@theme`), Komponenten in `apps/web/src/ui/`, Kontrast bewiesen von `pnpm contrast`.
> Für Website, Social Media und andere KI-Werkzeuge: [`marke.md`](marke.md) (Markenbuch).

## Haltung

- **Ruhig statt laut:** Silber als Grund, Schwarz für Schrift und die eine dunkle Karte, Blau nur für das, was du tippst. Viel Weissraum, keine Neon-Töne, keine Verläufe.
- **Funktion vor Dekor:** Farbe trägt Bedeutung (ADR-0075). Blau = tun und gewählt, Bernstein = bald, Rot = heute, abgelaufen, entsorgt. Jede Farbaussage hat zusätzlich Text oder Symbol (nie nur Farbe, wegen Farbsehschwäche).
- **Elegant durch Typografie:** die Systemschrift (ADR-0021), grosse Titel und klare Gewichte statt einer zweiten Schrift. Weite Grossbuchstaben (Laufweite 0.32em) nur in der Wortmarke «ONESTRAND FOOD».
- **Daumenfreundlich:** Wichtige Aktionen unten, Touch-Ziele mindestens 44 px, eine Hauptaktion pro Screen.
- **Immer sauber ausgerichtet** (Alban, 7.11.2026: «Clean UI»): In einer Fläche steht alles auf derselben Achse, entweder mittig oder an einer gemeinsamen Kante, nie etwas mittig und etwas unten. Text wird nie angeschnitten: Was nicht ganz Platz hat, erscheint erst, wenn es passt (z. B. nur das Symbol). Das gilt auch in Bewegung, etwa beim Wischen. Jede Vorschau für Alban wird darauf geprüft.

## Farben

### Schwarz, Silber, Blau (14.12.2026, ADR-0112)

Die Farben von ONESTRAND. Die Skala ist neu gebaut, nicht umgefärbt: Statt zehn Stufen eines Grüns gibt es Tokens nach Rolle.

| Rolle | Token | Hell | Dunkel | Wofür |
| --- | --- | --- | --- | --- |
| Grund | `oat` | `#F4F6F9` | `#000000` | App-Hintergrund, Statusleiste |
| Fläche | `surface` | `#FFFFFF` | `#05070B` | Karten, Navigation |
| Ruhige Fläche | `surface-muted` | `#ECEFF3` | `#11151C` | Segment-Spur, Symbol-Kacheln, Infokästen, Abzeichen |
| Linie | `line` | Silber `rgb(120 130 148 / .26)` | `rgba(206,214,228,.13)` | Haarlinien, Ränder von Eingaben |
| Silber | `silver` | `#AAB2BE` | `#9AA1AC` | Schrift auf der dunklen Karte, Linien |
| Text | `ink` | `#05070B` | `#F4F6F9` | Haupttext |
| Ruhiger Text | `ink-muted` | `#59606B` | `#9AA1AC` | Nebentext |
| Dunkle Karte | `onyx` | `#05070B` | `#11151C` | die eine dunkle Karte pro Seite, der ＋-Knopf |
| Aktion | `action` | `#0A6CFF` | `#0A6CFF` | Fläche mit weisser Schrift: Knöpfe, gewähltes Segment, Wischen «Verwertet» |
| Aktion gedrückt | `action-pressed` | `#0558D6` | `#0558D6` | Hover und Drücken |
| Blau als Text | `accent` | `#0647B8` | `#5AA2FF` | Links, Textknöpfe, Fokusring, gewählter Rand |
| Blauer Hauch | `accent-tint` | `#EAF1FF` | `#071A33` | Hinweis-Karten, gewählte Zeile |
| Blauer Hauch stark | `accent-tint-strong` | `#D6E4FF` | `#0B2447` | aktiver Tab |

- **60–30–10:** 60 % Silber und Weiss (nachts Schwarz), 30 % Schrift und die eine dunkle Karte, 10 % Blau für die Hauptaktion.
- Food unterscheidet sich von anderen ONESTRAND-Produkten durch Name und Zeichen, nicht durch eine zweite Farbe.

### Status: die dokumentierte Ausnahme

Rot und Bernstein sind die einzigen Farben neben Schwarz, Silber und Blau. Sie zeigen nur einen Zustand, nie eine Marke:

| Token | Hell | Dunkel | Wofür |
| --- | --- | --- | --- |
| `soon`, `soon-bg` | Text `#8A4B0F` auf `#FFF1DF` | `#F2B46B` auf `#35260F` | **Bernstein, nur bald:** «morgen», «in 2 Tagen» |
| `today`, `today-bg` | Text `#B3261E` auf `#FDEBE6` | `#FF8F82` auf `#3A1714` | **Rot:** «heute», MHD abgelaufen, «Entsorgt» |
| `danger` | Weiss auf `#B3261E` | gleich | Verbrauchsdatum abgelaufen: «Nicht mehr verwenden», Knopf «Als entsorgt speichern» |

Grün gibt es nicht mehr: Es stand für «gerettet», und das zählt die App nicht mehr (ADR-0111).

**Eine Bedeutung pro Farbe** (ADR-0075):

- **Blau** heisst tun und gewählt: Knöpfe, gewähltes Segment, aktiver Tab, Wischen nach links «Verwertet».
- **Schwarz** heisst Ergebnis: «Verwertet» in den Bilanz-Kreisen und im Journal, der Haltbarkeits-Ring.
- **Rot** (`#B3261E`, ein einziges) heisst entsorgt oder jetzt: «Entsorgt» überall (auch gewählt und als Knopf), «heute», «Nicht mehr verwenden».
- **Bernstein** heisst bald: «morgen», «in 2 Tagen».
- **Alles andere ist Silber:** ferne Daten («in 12 Tagen», «bis März»), Initialen von Personen, Lagerorte (Kacheln, Symbole, Ziele von «Verschieben nach») und alle Abzeichen einer Zeile (Eingefroren, Aufgetaut, Geöffnet, Von der Theke). Das Symbol unterscheidet sie.

### Kontrast, bewiesen

`pnpm contrast` (`scripts/check-contrast.mjs`) liest die Tokens aus `index.css`, hell und dunkel, und prüft jede Paarung gegen ihr WCAG-Minimum: Text 4.5:1 (Haupttext 7:1), Fokusring und Grafik 3:1, weisse Schrift auf `action` und `danger`. Farben mit Deckkraft rechnet es über ihrem Grund. Die CI führt es bei jedem PR aus; scheitert ein Paar, ist der PR rot.

### Dunkelmodus (ADR-0081)

Die App folgt der Einstellung des Geräts (`prefers-color-scheme`). Dieselben Tokens bekommen nachts andere Werte (Tabelle oben), die Komponenten bleiben gleich:

- Blau als **Text** wird nachts heller (`accent` `#5AA2FF`); als **Fläche** mit weisser Schrift bleibt es `#0A6CFF`. Rot als Text wird `#FF8F82` (Regel `.text-today`, `.text-danger`), als Fläche bleibt es.
- Hinweis-Flächen (`accent-tint`, `soon-bg`, `today-bg`) haben dunkle Varianten.
- Schatten werden nachts zu einer feinen hellen Kante.
- Laden-Buchstaben und Nutri-Score behalten ihre festen Farben.
- `e2e/dark-mode.spec.ts` prüft die Hauptseiten im Dunkelmodus mit axe, Kontrast inklusive.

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
- **Wischen in beide Richtungen** (7.11.2026, beidseitig seit 8.11.2026, `SwipeAction`): In Vorrat und «Heute retten» zieht ein Wisch nach links das Zeilen-Bild weg und zeigt einen blauen Streifen (`action`, «Verwertet»); ein Wisch nach rechts zeigt links einen roten Streifen (`danger`) mit Abfalleimer und «Entsorgt». Am Auslösepunkt (40 %) wird das Symbol grösser und das Handy tickt kurz, so spürst du, ab wann Loslassen zählt. Darin stehen Häkchen, «Verwertet» und klein «−1» untereinander und immer mittig in der freien Fläche; unter 6 rem Breite steht nur das Häkchen, damit kein Text angeschnitten wird. Der Inhalt der Zeile blendet beim Wegziehen bis auf 30 % aus, damit sein angeschnittener Rand nicht mit der Aktion konkurriert. Ab 40 % der Zeilenbreite oder mit schnellem Wisch zählt es (Haptik 15 ms, das Bild fällt in zwei Hälften auseinander, 350 ms), sonst federt die Zeile zurück. Ein Tipp öffnet weiter den Artikel, ein Wisch nie. Stück: 1, Gramm und Milliliter: der Rest (bis es Portionsgrössen im Katalog gibt). Ein Toast über der Tab-Leiste bietet «Rückgängig» für 5 Sekunden. Der Wisch ist nur eine Abkürzung: Die Artikelseite behält die Knöpfe (WCAG 2.5.1), die Zeile bekommt keinen zusätzlichen Knopf. Mit `prefers-reduced-motion` entfallen Hälften und Federn.
- **Auswählen wie in iOS** (8.11.2026): Oben rechts neben dem Titel steht «Auswählen» (`accent`, 44 px), danach «Fertig». Im Auswahlmodus hat jede Zeile links einen Kreis (Silber-Rand, ausgewählt `action` mit weissem Haken) und `accent-tint` als Hintergrund; Tippen wählt aus, Wischen und Link entfallen. Sobald etwas gewählt ist, werden die Tabs an derselben Stelle zu «Verschieben nach»: der eigene Lagerort grau mit «hier», die drei anderen mit ihrem Symbol (ADR-0060, 12.11.2026). «2 ausgewählt» und «Ändern» stehen neben «Alle auswählen»; eine Leiste unten gibt es nicht mehr, nichts doppelt. Die Auswahl liegt in `use-selection.ts`.
- **Lang drücken und ziehen** (8.11.2026, `useDragToLocation`): Wer eine Zeile 450 ms hält (im Auswahlmodus 350 ms) und sich dabei weniger als 10 px bewegt, startet den Auswahlmodus mit dieser Zeile; das Handy tickt kurz. Ein schwarzer Pill mit dem Namen (oder «2 Artikel») folgt dem Finger. Die Ziele «Verschieben nach» bekommen einen gestrichelten Rand (`accent`), das Ziel unter dem Finger hebt sich ab und wird etwas grösser. Loslassen auf einem Ziel verschiebt, anderswo bleibt der Auswahlmodus offen. Dasselbe gilt für die vier **Töpfe** darunter (ADR-0055): Verwertet `accent-tint`/`accent`, Entsorgt `today-bg`/`today`, Verarbeiten und Nachkaufen neutral (`surface-muted`), je mindestens 44 pt hoch, Lucide-Symbol und Wort. Ziehen ist eine Abkürzung: «Verschieben nach» bleibt der Weg für Tastatur und Screenreader (WCAG 2.5.7).
- **Bilanz als zwei Kreise** (8.11.2026, `OutcomeRings`): «Verwertet» in Onyx, «Entsorgt» in Rot (`danger`), je 96 px mit 9 px Strich, Anteil nach Wert (sonst nach Anzahl). Titel und Kreise stehen auf einer mittleren Achse. Ein Tipp auf einen Kreis öffnet das Journal mit diesem Filter.
- **Laden-Buchstaben** (8.11.2026, `ShopBadge`, im PDF `shopMark`): ein Buchstabe pro Laden in Farbe und Schriftart seines Schilds (Coop ein oranges «c», Migros ein oranges «M», Denner ein weisses schräges «D» auf Rot, Lidl ein blaues «L» auf gelber Scheibe, Aldi ein weisses «A» auf Dunkelblau mit warmem Rahmen), nur aus Farbe, Buchstabe und einfachen Formen, nie die geschützten Marken selbst, und immer neben dem Namen des Ladens. Er steht auf Quittungszeilen, Artikelzeilen, der Artikelseite und in den Auszügen.

## Icons und Lebensmittel

- **Icons:** Lucide (ISC-Lizenz), Linienstärke 1.75, 22 px in der Navigation.
- **App-Symbol** (`apps/web/public/icon.svg`): ein aufrechter weisser Rettich mit grünem Kraut auf Smaragd `#135e42`. Die PNG-Symbole entstehen mit `node scripts/icons.ts`.
  - **Festgelegt** (Alban, 7.11.2026): «Das vorherige Design war Welten besser, bleib dabei.» Der gekippte Entwurf «Radish Pop» ist verworfen.
  - Nur auf Albans Auftrag neu entwerfen. PNGs neu zeichnen mit `node apps/web/scripts/icons.ts`.
- **Lebensmittel:** ein feines Liniensymbol pro Kategorie in einer silbernen Kachel (`FoodIcon`, ADR-0080): Lucide, wo es passt, sonst eigene Zeichnungen im selben 24-px-Raster und Strich (`food-icon-nodes.ts`). Keine Emojis in der App. Hat ein Produkt ein Packungsbild, ersetzt es das Symbol.

## Muster (werden mit den Features gebaut)

- **Listen** (Vorrat, «Heute retten», Einkaufsliste): Apples «inset grouped» Liste. Alle Zeilen liegen in einer weissen, abgerundeten Gruppe, getrennt durch Haarlinien ab dem Text, nicht als einzelne Karten.
- **Artikelzeile:** Packungsbild oder Symbol, Name, darunter Menge · Lagerort, rechts Status-Chip («heute», «morgen», «in 3 Tagen») und «›», wenn die Zeile eine Detailseite öffnet. Der Status steht im Chip als Text, die Farbe unterstützt nur.
- **Badges am Artikel** (ADR-0051): kleine Text-Pillen mit Lucide-Icon (12 px), 12 px semibold, Pill-Radius, ruhig: in Zeilen höchstens zwei unter der Meta-Zeile, auf der Artikelseite alle. Der Text ist der Name, die Farbe unterstützt nur.

  | Badge | Ton | Look |
  | --- | --- | --- |
  | Eingefroren 3.11. | Silber, gefüllt | Text `ink` auf `surface-muted`, Snowflake |
  | Aufgetaut | Silber, Rand | Text `ink` auf Weiss, 1 px Rand `line`, Droplets |
  | Fertigprodukt | Silber, ruhig | Text `ink-muted` auf `surface-muted`, Package; steht nach Eingefroren/Aufgetaut und vor Geöffnet |
  | Geöffnet | Silber, Rand | Text `ink` auf Weiss, 1 px Rand `ink-muted`, PackageOpen; nur Rand, damit es nicht wie der gefüllte Status-Chip «bald» wirkt |
  | Von der Theke | Silber, ruhig | Text `ink-muted` auf `surface-muted`, Store |

  Abzeichen sind Fakten, keine Warnungen: Alle sind Silber (ADR-0075), das Symbol und das Wort unterscheiden sie.
- **Einfrier-Hinweis:** ein Sheet (Radius 24 px) mit dem Grund je Kategorie und zwei Knöpfen: «Lieber nicht» (Hauptknopf) und «Trotzdem einfrieren».
- **Startseite:** zuerst der Wert im Kühlschrank als eine dunkle Zeile, dann «Heute retten», ruhige Hinweis-Zeilen, vier Lagerort-Kacheln und die «Bilanz» (ADR-0074). Ab 768 Pixeln bleiben die Kacheln flach (112 px hoch) statt quadratisch.
- **Navigation:** weisse Leiste unten mit fünf Zielen (Start, Vorrat, ＋ Erfassen, Wissen, Mehr; ADR-0031, ADR-0041), aktives Ziel mit hellblauer Pill (`accent-tint-strong`) hinter dem Icon. ＋ steht in der Mitte und als einziges Icon in einem gefüllten Onyx-Kreis. Unterseiten haben oben links «‹ Titel der vorigen Seite». Ab 1024 Pixeln (iPad quer, Computer) steht dieselbe Liste als Seitenleiste links: 256 px breit, oben Symbol und Name, Icon und Text nebeneinander, Erfassen als Onyx-Zeile, das aktive Ziel auf `basil-100`. Der Inhalt steht rechts daneben (ADR-0092).
- **Sheets** (kleine Aufgaben wie «Wo liegt das?», «Im Blick», Einfrieren, Mehrere ändern): unter 768 Pixeln von unten, volle Breite, oben gerundet; ab 768 Pixeln als Dialog in der Mitte, höchstens 512 px breit, rundum 24 px, scrollt selbst, wenn er höher als der Bildschirm wird. Gemeinsame Klassen `sheet-backdrop` und `sheet-panel` in `index.css` (ADR-0093).
- **Bildschirmgrössen:** Der Inhalt ist höchstens 576 px breit, ab 768 Pixeln 672 px, ab 1024 Pixeln 768 px (ADR-0092). Kurze Listen dürfen ab 1024 Pixeln nebeneinander stehen (unter «Wissen»), lange Listen bleiben einspaltig. Mit Maus oder Trackpad (`pointer-fine`) sagen Tipps «Zieh …» statt «Wisch …». Ein-Tasten-Kürzel gibt es bewusst nicht (WCAG 2.1.4).
- **Segment-Auswahl** (2–4 kurze Optionen, z. B. «Wo ist es?»): eine graue Spur mit gleich breiten Segmenten, 13 px. Die Lagerort-Tabs im Vorrat sehen gleich aus. Das gewählte Segment ist blau (`action`) mit weisser Schrift statt iOS-weiss, damit der Zustand 3:1 Kontrast hat. Sehr lange Wörter trennen auf schmalen Handys mit Bindestrich.
- **Auswahl-Chips** (Portionen, Gründe): Pills, die umbrechen.
- **Primärbutton:** `action` `#0A6CFF`, weisse Schrift (4.6:1, gedrückt `action-pressed` 6.2:1), volle Breite auf Mobile.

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
