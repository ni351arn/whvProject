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

## Aktueller Stand (30.12.2026)

- **Projektort:** `~/dev/applyflow` (nicht mehr im iCloud-Ordner `~/Documents`). Grund: iCloud hatte über 18.000 Dateien ausgelagert und Konfliktkopien angelegt. `pnpm dev` brauchte dort 63 s zum Start, hier 2,6 s. Der Worktree liegt unter `~/dev/applyflow.worktrees/`. Die alte Kopie in `~/Documents/WHV Projekt/projects/` ist noch nicht gelöscht.
- Branch `phase-0-stabilisierung`
- **Committet (`61a906f`):** Backup-Import prüft die Datei mit `parseBackup()` (`src/lib/db/backup.ts`), bevor Daten gelöscht werden. Im Browser getestet: `{}` wird abgelehnt, gültiges Backup wird importiert.
- **Committet (`11bc4c8`):** Fix #2: Beim Löschen eines Jobs werden auch seine Kontakte und Interaktionen gelöscht, in einer Transaktion (`deleteJobWithRelations` in `src/lib/db/jobs.ts`, Test `tests/jobs.test.mjs`).
- **Committet (`d3153a0`):** Fix #3: Reset in Settings löscht alle Tabellen in einer Transaktion (`resetAllData` in `src/lib/db/reset.ts`, Test `tests/reset.test.mjs`). Bei einem Fehler bleibt alles erhalten und ein Toast meldet es.
- **Committet (`6cd513f`):** Fix #4: Der Service Worker wird nur im Production-Build registriert. Im Dev-Modus werden vorhandene Registrierungen entfernt (`src/components/ServiceWorkerRegister.tsx`, Test in `tests/pwa.test.mjs`).
- **Committet (`20eff20`):** Fix #5: `OfflineIndicator` und `ThemeProvider` lesen Browser-Werte über `useSyncExternalStore` mit Server-Snapshot, damit Server-HTML und erster Client-Render übereinstimmen. Theme-Logik in `src/lib/theme.ts`, Tests in `tests/hydration.test.mjs`.
- **Committet (`2804b94`):** Fix #6: Der Demo-Button legt Demo-Jobs nur bei leerer Job-Liste an und Vorlagen nur, wenn keine existieren, in einer Transaktion (`seedIfEmpty` in `src/lib/db/seed.ts`, Test `tests/seed.test.mjs`).
- **Committet (`dcbe77b`):** UI-Fix Abstände: `cn()` (`src/lib/cn.ts`) nutzt `tailwind-merge`, damit Klassen der Seite die Standardklassen der Komponenten überschreiben. Vorher galten beide, dadurch klebte der Text oben am Rand fast jeder Box, und auf dem Handy waren zwei Demo-Buttons sichtbar. `CardContent` setzt kein `pt-0` mehr (`px-5 pb-5 sm:px-6 sm:pb-6`). Test `tests/cn.test.mjs`. Im Headless-Chrome mit Screenshots geprüft (Jobs, Dashboard, Settings, Detail, Neu; Handy und Desktop).
- **Committet (`3c76274`):** Fix #7: `jobs/page.tsx` liest die gespeicherten Filter über `useSyncExternalStore` mit Server-Snapshot. Jede Änderung schreibt nur ihr eigenes Feld, damit "Clear all" beide Filter zurücksetzt (`src/lib/filters.ts`, Test `tests/filters.test.mjs`).
- **Committet (`59120e8`):** Fix #8: `/` leitet auf dem Server mit `redirect("/dashboard")` weiter, statt die 3D-Landingpage zu laden (`src/app/page.tsx`, Test in `tests/pwa.test.mjs`). `src/components/3d/` und die three.js-Pakete sind jetzt ungenutzt, aber noch nicht gelöscht.
- **Committet (`77b27b0`):** Fix #9: Der Edit-Link auf der Detailseite steckt nicht mehr in einem `<button>` (`src/app/jobs/[id]/page.tsx`). Test `tests/markup.test.mjs` verhindert verschachtelte Links in Buttons im ganzen `src/`.
- **Committet (`56fca7a`):** Fix #10: Status ändern, Follow-up setzen und Job löschen auf der Detailseite melden Fehler per Toast (`withFeedback` in `src/lib/feedback.ts`, Test `tests/feedback.test.mjs`). Schlägt Löschen fehl, bleibt man auf der Seite.
- **Implementiert:** Fix #11: Das ungenutzte Paket `next-pwa` ist entfernt. Die App nutzt ihren eigenen `public/sw.js` (Test in `tests/pwa.test.mjs`).
- **Offen (Phase 0, nach Priorität):**
  - Kontakte und Verlauf auf der Detailseite (hinzufügen/löschen) haben noch keine Fehlermeldung, weil diese Bereiche keinen Toast haben.
  - #12 README und `toDos.md` veraltet
  - Verwaiste Kontakte und Interaktionen aus früheren Löschungen können noch in der Datenbank liegen (vermutet, nicht geprüft).
  - `parseBackup` verlangt `tags`: Prüfen, ob ältere Exporte ohne `tags` abgelehnt werden.
