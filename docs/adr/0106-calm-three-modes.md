# ADR-0106: Ruhige Abstufung der drei Stufen «Einfach», «Normal» und «Erweitert»

- **Status:** angenommen (schliesst den offenen Punkt aus [ADR-0099](0099-simple-level.md) ab und ergänzt [ADR-0095](0095-essentials-and-extras.md))
- **Datum:** 2026-11-30
- **Entscheid von:** Alban Hyseni («will Nutzer nicht überfordern»; Quittung in «Einfach» in einem Schritt mit «Rückgängig», Prüfschritt nur bei Summen-Abweichung), Umsetzung Antigravity

## Kontext

ADR-0099 hat «Einfach» für die Startseite eingeführt, liess aber den Quittungs-Import, das Erfassen, die Vorrat-Tabs und die Artikelseite in «Einfach» noch weitgehend auf dem Umfang von «Normal». Neue Personen sahen beim Quittungs-Upload eine volle Prüftabelle und danach «Einräumen», unter «Erfassen» zusätzlich «Mehrere auf einmal», im Vorrat einen leeren Tab «Notvorrat» und auf der Artikelseite den Haltbarkeits-Ring, Preis-Erinnerungen und die Rettungs-Frage.

## Entscheid

1. **Quittung in «Einfach» in einem Schritt (`receipts.undoImport`):**
   - Stimmt die Summe (oder steht kein Total zum Vergleich darauf, also kein `sumCheck === 'mismatch'`), gleicht `ReceiptUpload` die Lebensmittelzeilen mit dem lokalen Katalog ab, übernimmt die Quittung sofort und öffnet «Vorrat» mit dem Hinweis «N Artikel aus deiner Quittung übernommen.» und «Rückgängig».
   - `receipts.undoImport` markiert die Quittung, ihre Zeilen und die angelegten Artikel als gelöscht (`receipt.undone`), sodass dieselbe Quittung bei Bedarf erneut eingelesen werden kann.
   - Nur bei `sumCheck === 'mismatch'` erscheint auch in «Einfach» die Prüfansicht.
2. **Schlanke Oberflächen in «Einfach» und «Normal»:**
   - **Erfassen (`AddPage`) in «Einfach»:** zeigt Foto-Kachel, Quittung, Barcode und «Von Hand»; «Mehrere auf einmal» kommt ab «Normal».
   - **Artikel erfassen (`AddItemPage`) in «Einfach»:** blendet den Entsorgungs-Hinweis, «Von der Theke» und das Preisfeld unter «Mehr Angaben» aus.
   - **Vorrat (`InventoryPage`) ohne «Ordnen» («Einfach» und «Normal»):** blendet den Tab «Notvorrat» aus, solange dort kein Artikel liegt und er nicht gezielt geöffnet ist; sobald etwas im Notvorrat liegt oder «Erweitert» aktiv ist, steht der vierte Tab da.
   - **Artikelseite (`ItemDetailPage`) in «Einfach»:** zeigt keine Preis-Erinnerung, keine Rettungs-Rückfrage, keinen Haltbarkeits-Ring 1–10 und keine Produktkarte (`ProductFacts`, ADR-0105).
   - **Mehr (`MorePage`):** zeigt unterhalb von «Einfach» und «Normal» einen einzeiligen Link «Mehr Funktionen einschalten» nach `/settings/extras`, damit niemand die Ausbaustufen suchen muss.

## Folgen

- Neue Personen erleben vom ersten Quittungsfoto bis zum Verwerten einen ruhigen, selbsterklärenden Ablauf, während «Normal» und «Erweitert» ohne Datenverlust wachsen.
