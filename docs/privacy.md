# Datenschutz bei Rettich (Entwurf)

> **Entwurf, keine Rechtsberatung.** Stand: v0.24.0, 30. November 2026. Vor einem öffentlichen Start prüfen Alban und eine Fachperson diesen Text (Plan 12d). Massstab: Schweizer Datenschutzgesetz (DSG), für Nutzer:innen in der EU die DSGVO.

## Kurz gesagt

- Dein Vorrat, deine Einkaufsliste und deine Statistik bleiben **auf deinem Gerät**. Es gibt kein Konto und keinen Rettich-Server mit deinen Daten.
- **Open Food Facts fragt Rettich nur, wenn du es einschaltest** («Mehr» › «Deine Daten»; neue Personen starten ohne, ADR-0096). Dann geht beim Scannen **nur die Barcode-Nummer** an Open Food Facts, damit Name, Nährwerte und Packungsbild kommen. Suchst du ein Produkt nach Namen, gehen ab drei Buchstaben **nur die getippten Wörter** dorthin, sobald du kurz mit Tippen innehältst. Liest Rettich eine Quittung, sucht es jede Zeile zuerst bei früheren Quittungen und im mitgelieferten Katalog, auf dem Gerät. Nur Zeilen ohne sicheren Treffer gehen als **Produktname** an Open Food Facts, ohne Preise, Laden und Datum.
- Fotos von Codes, Quittungen, Etiketten, Ablaufdaten und Nährwerttabellen (auch Screenshots) sowie Quittungs-PDFs werden auf dem Gerät gelesen und **nie gespeichert**. Nur ein Foto, das du bewusst für einen Platz aufnimmst («Wo ist was?»), bleibt verkleinert auf dem Gerät.
- **Kein Tracking, keine Werbung, keine Cookies.**
- Du kannst jederzeit **alles exportieren** (JSON) und **alles löschen** («Mehr» › «Deine Daten»).

## Wer ist verantwortlich

Alban Hyseni, Schweiz. Kontakt: _[E-Mail-Adresse vor dem Start eintragen]_.

## Welche Daten Rettich speichert, und wo

Alles liegt im Speicher deines Browsers auf diesem Gerät (IndexedDB). Ohne dein Zutun verlässt nichts davon das Gerät.

| Was | Wozu |
| --- | --- |
| Artikel im Vorrat: Name, Kategorie, Ort, Menge, Ablaufdatum, Preis (falls erfasst) | Damit Rettich weiss, was du hast und was bald abläuft |
| Abschlüsse: verwertet oder entsorgt (ältere Einträge auch «weitergegeben»), mit Grund und Wert | Rückgängig, die «Bilanz» des Monats, das «Journal» |
| Einkaufsliste | «Du hast noch …» gegen Doppelkäufe |
| Personen im Haushalt: nur die Namen, die du eintippst, und bei Artikeln «Gehört» | Damit klar ist, wem etwas gehört; es gibt kein Konto (ADR-0058) |
| Plätze: Name und ein verkleinertes Foto, wenn du eines aufnimmst | «Wo ist was?» (ADR-0056) |
| Eigene Rezepte | «Meine Rezepte» unter «Wissen» (ADR-0048) |
| Gelesene Quittungen: Laden, Datum, Total und pro Zeile Name, Menge, Preis, Rabatt (nie Foto, PDF oder Karten- und Kundennummern) | Echte Preise im Vorrat, später dein Preisgedächtnis |
| Produkte, die du schon erfasst hast, und «Schnell erfassen» | Damit der nächste Scan oder Tipp schneller geht |
| Antworten von Open Food Facts und Packungsbilder | Damit derselbe Barcode auch offline erkannt wird (30 Tage) |
| Der mitgelieferte Produktkatalog (rund 146'000 Schweizer Produkte aus Open Food Facts sowie von Aldi und Spar, Dateien der App, im Cache des Browsers) | Damit Quittungszeilen auf dem Gerät erkannt werden, auch offline. Er enthält keine Daten von dir |
| Deine Antworten auf die Frage nach einer Woche: nur Text und Zeitpunkt; gelöscht ohne Text | Damit du und Alban im Pilot lernen, was stört; sie verlassen das Gerät nur mit deinem Export (ADR-0089) |
| Verlauf der Änderungen (Ereignisse) | Rückgängig, Export, später der Abgleich zwischen Geräten |

Zusätzlich merkt sich der Browser einige Kleinigkeiten ohne Personenbezug, nicht im Export (vollständige Liste: [`nebenwirkungen.md`](./swelp/nebenwirkungen.md)):
- im `localStorage`: das Datum deines letzten Kühlschrank-Checks und deiner letzten Sicherung, die gewählte Ansicht im Vorrat, welche Funktionen du eingeschaltet hast, ob Open Food Facts an ist, ob du den Wisch-Tipp, den Wochenrückblick und die Frage nach einer Woche schon gesehen hast;
- für die freiwillige App-Sperre die Kennung des Zugangsschlüssels und «Sperren nach». Face ID, Touch ID oder den Code prüft das Gerät selbst; Rettich sieht keine biometrischen Daten (ADR-0086);
- ob die App nach einem Update gerade neu geladen hat (`sessionStorage`, nur bis zum Schliessen des Tabs).

## Was das Gerät verlässt

| Empfänger | Was | Wann |
| --- | --- | --- |
| **Open Food Facts** (offene Produktdatenbank, Frankreich) | Die Barcode-Nummer, dazu technisch deine IP-Adresse | Wenn du einen Barcode scannst oder eintippst, den Rettich noch nicht kennt |
| **Open Food Facts, Suche** | Die getippten Wörter (z. B. «Coop Gipfeli»), dazu technisch deine IP-Adresse | Wenn du im Feld «Was ist es?» mindestens drei Buchstaben tippst und kurz innehältst |
| **Open Food Facts, Quittungs-Abgleich** | Nur für Zeilen, die Rettich weder aus deinen früheren Quittungen noch im mitgelieferten Katalog sicher kennt: die Produktwörter ohne Packungsgrösse (z. B. «Naturaplan Bio Coconutwater»), einzeln nacheinander, dazu technisch deine IP-Adresse. Nie Preise, Mengen, Laden, Datum oder Uhrzeit | Automatisch nach dem Auslesen einer Quittung (Albans Entscheid vom 7.11.2026, ADR-0036; zuerst der Katalog seit ADR-0045). Scannst du bei einer Zeile den Barcode, geht nur die Barcode-Nummer raus |
| **Open Food Facts, Bildserver** | Abruf des Packungsbilds, dazu technisch deine IP-Adresse | Einmal pro Barcode, danach liegt das Bild auf dem Gerät |
| **Cloudflare** (Hoster der App) | Abruf der App-Dateien, dazu technisch deine IP-Adresse und Browserdaten | Beim Öffnen und bei Updates; Rettich wertet das nicht aus |

Alle Zeilen zu Open Food Facts gelten nur, solange der Schalter «Open Food Facts» unter «Deine Daten» an ist. Ist er aus, geht für Produktdaten nichts hinaus.

Andere Verbindungen erlaubt die App nicht: Eine Content-Security-Policy lässt nur die App selbst und die beiden Open-Food-Facts-Adressen zu.

Ohne Verbindung nach aussen bleiben auch: die Sicherung mit Passwort (auf dem Gerät verschlüsselt, ADR-0087), die Kalenderdatei aus «Im Kalender erinnern» (auf dem Gerät erstellt, wohin sie geht, entscheidest du, ADR-0090) und Text, den du über «Teilen an Rettich» oder einen Link an die Einkaufsliste gibst (er wartet im Feld und wird erst mit deinem Tipp gespeichert, ADR-0094).

## Kamera und Fotos

- Die Kamera startet nur, wenn du «Kamera starten» antippst. Du kannst sie verweigern und den Code als Foto wählen oder die Nummer eintippen.
- Bilder werden auf dem Gerät nach einem Code, einem Datum, einem Etikett oder einer Nährwerttabelle durchsucht und danach verworfen. Es gibt keinen Upload. Von einer Nährwerttabelle bleiben nur die Zahlen, die du mit «Speichern» bestätigst.

## Wie lange

| Daten | Wie lange |
| --- | --- |
| Aktiver Vorrat und Einkaufsliste | solange du sie brauchst |
| Abschlüsse und Verlauf | auf dem Gerät, bis du sie löschst. Geplant (ADR-0020): nach 24 Monaten bleiben nur Monatssummen |
| Antworten von Open Food Facts | 30 Tage, dann wird neu gefragt |
| Fotos von Codes, Quittungen, Etiketten, Ablaufdaten und Nährwerttabellen | nie gespeichert |
| Personen, Plätze mit Foto, eigene Rezepte, Antworten auf die Frage nach einer Woche | bis du sie löschst |

## Deine Rechte

- **Auskunft und Herausgabe:** «Mehr» › «Deine Daten» › «Alles exportieren» gibt dir alle Daten als JSON.
- **Löschung:** «Mehr» › «Deine Daten» › «Alles löschen» entfernt die ganze lokale Datenbank. Einzelne Artikel löschst du auf ihrer Detailseite.
- **Berichtigung:** Jeder Artikel lässt sich bearbeiten.
- Bei Fragen oder Beschwerden: Kontakt oben, in der Schweiz auch der Eidgenössische Datenschutz- und Öffentlichkeitsbeauftragte (EDÖB).

## Später: Konto und Teilen

Mit Konten (Plan Schritt 7) kommen ein Server und das Teilen im Haushalt. Dann gelten zusätzlich die Regeln aus [ADR-0020](./adr/0020-accounts-export-retention.md): Löschen wirkt auch auf dem Server, Backups höchstens 30 Tage, Server-Logs 14 Tage ohne Inhalte. Partner oder KI bekommen Zugriff nur mit deiner ausdrücklichen, widerrufbaren Einwilligung. Einzeldaten werden nie verkauft. Bevor Daten neu das Gerät verlassen, wird dieser Text angepasst.
