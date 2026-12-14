# Tut: Nebenwirkungen von Rettich

Was der Code ausserhalb seiner selbst bewirkt: ans Netz senden, auf dem Gerät speichern, Geräte-Funktionen nutzen. Grundsatz (ADR-0003, ADR-0020): Daten bleiben auf dem Gerät. Was es verlässt, steht hier, und Alban hat es entschieden.

`apps/web/src/swelp.test.ts` liest die Tabellen «Netz» und «Gerätespeicher». Ändern sich Hosts in der CSP (`apps/web/public/_headers`) oder Speicher-Schlüssel im Code, schlägt er fehl, bis diese Datei stimmt. Die Spalte «Host» und «Schlüssel» bitte genau so schreiben.

## Netz

| Kennung | Host | Was geht raus | Wann | Entscheid |
| --- | --- | --- | --- | --- |
| SE-01 | `world.openfoodfacts.org` | Barcode-Nummer; getippte Suchwörter; Produktwörter von Quittungs-Zeilen ohne sicheren Treffer im mitgelieferten Katalog (ohne Preise, Laden, Datum), dazu technisch die IP-Adresse | nur bei eingeschaltetem «Open Food Facts» (neue Personen: aus): Scannen oder Eintippen eines unbekannten Barcodes; Namenssuche ab drei Buchstaben; nach dem Auslesen einer Quittung | ADR-0016, ADR-0025, ADR-0036, ADR-0096 |
| SE-02 | `images.openfoodfacts.org` | Abruf des Packungsbilds (nur die Bildadresse), IP-Adresse | nur bei eingeschaltetem «Open Food Facts»; einmal pro Barcode, danach liegt das Bild auf dem Gerät | ADR-0016, ADR-0096 |
| SE-03 | eigene Herkunft (`'self'`, Cloudflare) | Abruf der App-Dateien, IP-Adresse, Browserdaten | Öffnen und Updates; Rettich wertet nichts aus | ADR-0013 |

## Gerätespeicher

| Kennung | Ort | Schlüssel | Was | Wie lange |
| --- | --- | --- | --- | --- |
| SE-10 | IndexedDB | `fridgeai` | Haushalt, Personen (nur Namen), Vorrat, Abschlüsse, Einkaufsliste, Quittungen (Zeilen, nie Bilder), eigene Rezepte, Plätze mit verkleinertem Foto, Antworten auf die Frage nach einer Woche, Ereignisse, Produkt-Cache, Packungsbilder | bis zum Löschen in «Mehr» (ADR-0020) |
| SE-11 | localStorage | `fridgeai:last-fridge-check` | Tag des letzten Kühlschrank-Checks | bis zum Löschen der Website-Daten |
| SE-12 | sessionStorage | `fridgeai:reloaded-for-update` | Zeitpunkt des letzten Neuladens für ein Update | bis der Tab zu ist |
| SE-13 | Cache Storage | Service Worker (Workbox) | App-Dateien, OCR-Modelle und der Produktkatalog (`/catalog/*.json`, Cache `catalog`) für den Offline-Betrieb | bis zum nächsten Update; der Katalog wird im Hintergrund erneuert |
| SE-14 | localStorage | `fridgeai:swipe-tip-seen` | Tipp «Wisch einen Artikel nach links» schon gesehen | bis zum Löschen der Website-Daten |
| SE-26 | localStorage | `fridgeai:last-backup` | Tag des letzten Exports (nach einem Import: Exportdatum der Datei; nach «Alle Daten löschen» entfernt) auf diesem Gerät, für «Letzte Sicherung» und den Monats-Hinweis auf Start | bis zum Löschen der Website-Daten |
| SE-27 | localStorage | `fridgeai:inventory-view` | Ansicht im Vorrat: «Nach Ablauf» oder «Nach Art» (ADR-0067) | bis zum Löschen der Website-Daten |
| SE-28 | localStorage | `fridgeai:app-lock` | Kennung des Zugangsschlüssels der App-Sperre (nicht geheim) und «Sperren nach»; bewusst nicht in der Datenbank und nicht im Export (ADR-0086) | bis zum Ausschalten oder Löschen der Website-Daten |
| SE-30 | localStorage | `fridgeai:week-review-seen` | Montag der Woche, deren Rückblick «Gesehen» ist; blendet «Deine Woche» bis zur nächsten Woche aus, nicht im Export (ADR-0090) | bis zum Löschen der Website-Daten |
| SE-31 | localStorage | `fridgeai:feedback-ask` | «Später» (bis wann) und «Nicht mehr fragen» für die Frage nach einer Woche; nicht im Export (ADR-0089) | bis zum Löschen der Website-Daten |
| SE-36 | localStorage | `fridgeai:open-food-facts` | Ob Rettich Open Food Facts fragen darf: «on» oder «off»; neue Personen «off», nicht im Export (ADR-0096) | bis zum Löschen der Website-Daten |
| SE-35 | localStorage | `fridgeai:extras` | Welche Funktionen dieses Gerät zeigt: «Einfach», «Erweitert» an oder aus und jede Gruppe; nur Anzeige, nicht im Export (ADR-0095, ADR-0099) | bis zum Löschen der Website-Daten |
| SE-37 | sessionStorage | `fridgeai:settings-from` | Tab, auf dem das Zahnrad getippt wurde; «Zurück» in den Einstellungen führt dorthin, nicht im Export (ADR-0098) | bis der Tab zu ist |
| SE-38 | localStorage | `fridgeai:unpark` | Holt geparkte Funktionen zurück («all» oder eine Liste); nur für Entwicklung und E2E, die Live-App setzt ihn nie (ADR-0101) | bis zum Löschen der Website-Daten |
| SE-39 | localStorage | `fridgeai:language` | Sprache der App auf diesem Gerät: «de-CH» oder «en»; ohne Wahl Deutsch, nicht im Export (ADR-0116) | bis zum Löschen der Website-Daten |

## Geräte-Funktionen

| Kennung | Funktion | Wofür | Wann |
| --- | --- | --- | --- |
| SE-20 | Kamera (`getUserMedia`) | Barcode scannen, Licht | nur nach einem Tipp, ADR-0014 |
| SE-21 | Dateiauswahl / Kamera-App (`capture`) | Quittung, Code, Nährwerttabelle als Bild; Licht auf dem iPhone | nur nach einem Tipp. Bilder werden gelesen, nie gespeichert |
| SE-22 | Vibration (`navigator.vibrate`) | kurzes Feedback nach einem Scan oder Wischen | wo das Gerät es kann |
| SE-23 | Teilen (`navigator.share`) | PDF-Bericht teilen; Einkaufsliste als Text teilen («Liste teilen», sonst Zwischenablage) | nur nach einem Tipp |
| SE-24 | Dauerhafter Speicher (`navigator.storage.persist`) | Browser soll die Daten nicht bei Platzmangel löschen | beim Start |
| SE-25 | Kamera-App / Fotoauswahl (`capture`) für Plätze | Foto vom Schrank oder Fach («Wo ist was?») | nur nach einem Tipp. Das verkleinerte Foto bleibt auf dem Gerät und gehört zum Export, ADR-0056 |
| SE-29 | Gerät entsperren (WebAuthn, `navigator.credentials`) | App-Sperre: Face ID, Touch ID oder Code des Geräts bestätigen; kein Server, nichts verlässt das Gerät, ADR-0086 | nur nach einem Tipp, und beim Öffnen, wenn die Sperre an ist |
| SE-32 | Herunterladen einer Kalenderdatei (`.ics`) | «Im Kalender erinnern»: ein Termin am Abend vor dem Datum, auf dem Gerät erstellt; die Kalender-App des Geräts übernimmt ihn, kein Server, ADR-0090 | nur nach einem Tipp |
| SE-33 | Teilen an Rettich (`share_target` im Manifest) | Android zeigt Rettich im Teilen-Menü; geteilter Text füllt das Feld der Einkaufsliste und wird erst mit einem Tipp gespeichert, ein geteilter Link bleibt weg, ADR-0094 | wenn jemand in einer anderen App Rettich als Ziel wählt |
| SE-34 | Verknüpfungen am App-Symbol (`shortcuts` im Manifest) | Lange drücken (Android) oder Rechtsklick im Dock oder in der Taskleiste: Einkaufsliste, Quittung, Erfassen oder Kühlschrank-Check direkt öffnen; nie die Kamera, ADR-0094 | wenn die Person eine Verknüpfung wählt |
