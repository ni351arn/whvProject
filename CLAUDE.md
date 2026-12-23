# ApplyPilot AI (bisher ApplyFlow)

Antworte auf Deutsch und erkläre in kleinen Schritten.

## Projektregeln

- **Backend:** Supabase wird das Backend. Die Migration des Next.js-Projekts läuft schrittweise als Hybrid: Dexie (IndexedDB, `src/lib/db/`) bleibt in Betrieb, bis der jeweilige Teil auf Supabase umgezogen ist.
- **Approval-first:** Keine Bewerbung wird ohne ausdrückliche Freigabe der Nutzerin oder des Nutzers versendet oder eingereicht.
- **Bestehendes erhalten:** Funktionen, die schon funktionieren, dürfen nicht kaputtgehen. Ändere so wenig wie möglich.
- **Erst prüfen, dann ändern:** Lies den echten Code (und `git status` / `git diff`), bevor du etwas änderst.
- **Klar benennen:** Unterscheide in Berichten immer zwischen *implementiert*, *beobachtet* (selbst ausgeführt oder gesehen), *geplant* und *offen*.
- **Git:** Committe und pushe nur, wenn das ausdrücklich gewünscht ist. Zeig die Änderungen vorher.

## Befehle

- `pnpm dev`: Entwicklungsserver auf http://localhost:3000
- `pnpm test`: Tests mit `node --test tests/*.test.mjs`
- `pnpm check`: Tests, dann ESLint (`--max-warnings=0`, schon eine Warnung lässt den Lauf scheitern), dann Build. Vor jedem Commit muss dieser Befehl grün sein.

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind 4, Dexie 4. Die Domain-Typen liegen in `src/lib/domain/types`.

## Aktueller Stand (23.12.2026)

- Branch `phase-0-stabilisierung`, Basis-Commit `67c057e`
- **Implementiert, noch nicht committet:** eine Korrektur für den Backup-Import
  - Fehler: Der Import in `src/app/settings/page.tsx` hat alle Tabellen geleert, ohne die Datei vorher zu prüfen (zum Beispiel bei `{}`).
  - Neu: `src/lib/db/backup.ts` mit `parseBackup()`. Die Funktion prüft die Tabellen, die Pflichtfelder, den Job-Status und `tags`. Sie läuft, *bevor* Daten gelöscht werden.
  - Neu: `tests/backup.test.mjs` mit 3 Tests
- **Beobachtet:** `pnpm check` ist grün (8 Tests, ESLint, Build).
- **Offen:**
  - Den Import im Browser testen: `{}`, kein JSON, ein kaputter Job und ein gültiger Export.
  - `parseBackup` verlangt bei jedem Job ein `tags`-Array. Prüfen, ob ältere Exporte ohne `tags` abgelehnt werden.
  - Die `if (data.jobs)`-Abfragen in `confirmImport` sind überflüssig, aber harmlos.
  - Danach committen (nur nach Freigabe).
