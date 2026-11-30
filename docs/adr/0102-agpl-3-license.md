# ADR-0102: Open-Source-Lizenz GNU AGPLv3 (`AGPL-3.0-only`)

- **Status:** angenommen (löst [ADR-0015](0015-licensing.md) ab)
- **Datum:** 2026-11-30
- **Entscheid von:** Alban Hyseni

## Kontext

Rettich soll als offene Software gegen Lebensmittelverschwendung im Haushalt frei nutzbar, prüfbar und weiterentwickelbar sein, während die Urheberschaft von Alban Hyseni gewahrt bleibt und veränderte oder über ein Netzwerk betriebene Fassungen ihren Quelltext ebenfalls offenlegen müssen.

## Entscheid

1. **Lizenz `AGPL-3.0-only`:** Das Repository steht unter der GNU Affero General Public License Version 3 (`LICENSE`, `"license": "AGPL-3.0-only"` in allen `package.json`).
2. **Urheberhinweis (`NOTICE`):** `Copyright (C) 2026 Alban Hyseni` steht in [`NOTICE`](../../NOTICE) und im [`README`](../../README.md) und muss gemäss AGPL-3.0 (Abschnitte 4, 5, 7b und 13) bei jeder Weitergabe, Änderung und jedem Netzwerk-Betrieb erhalten bleiben.
3. **Saubere Rechtekette und Dritt-Pakete:** Alle ausgelieferten Dritt-Abhängigkeiten bleiben permissiv lizenziert (`pnpm licenses:check` prüft weiter alle externen Pakete), sodass Alban Hyseni als alleiniger Urheber der eigenen Beiträge die volle Zweitlizenzierungs-Freiheit behält. Externe Beiträge erfordern weiterhin eine klare Rechteübertragung.
4. **Open Food Facts:** Die Regeln zur ODbL für Produktdaten aus ADR-0015 gelten unverändert weiter.

## Folgen

- Bereits unter `AGPL-3.0-only` veröffentlichte Stände bleiben dauerhaft unter dieser Lizenz nutzbar.
- Wer Rettich verändert oder über ein Netzwerk öffentlich zugänglich betreibt, muss den vollständigen entsprechenden Quelltext unter `AGPL-3.0-only` bereitstellen und den Urheberhinweis beibehalten.
