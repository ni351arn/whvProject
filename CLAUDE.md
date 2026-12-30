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

- **Projektort:** `~/dev/applyflow`, Worktree unter `~/dev/applyflow.worktrees/`. Nicht mehr im iCloud-Ordner `~/Documents`: iCloud hatte Dateien ausgelagert und Konfliktkopien angelegt, `pnpm dev` brauchte dort 63 s statt 2,6 s. Die alte Kopie in `~/Documents/WHV Projekt/projects/` ist noch nicht gelöscht.
- **Branch** `phase-1-shell` (von `main`). Phase 0 (Stabilisierung) ist abgeschlossen und nach `main` gemergt (Merge-Commit `d5718be`).
- **Phase 0, committet** (Details in den Commit-Nachrichten):

  | Commit | Fix |
  |---|---|
  | `61a906f` | Backup-Import prüft die Datei vor dem Löschen (`src/lib/db/backup.ts`) |
  | `11bc4c8` | Job löschen entfernt auch Kontakte und Verlauf (`src/lib/db/jobs.ts`) |
  | `d3153a0` | Reset in einer Transaktion (`src/lib/db/reset.ts`) |
  | `6cd513f` | Service Worker nur im Production-Build |
  | `20eff20` | Hydration: Theme und Offline-Hinweis (`src/lib/theme.ts`) |
  | `2804b94` | Demo-Button nur bei leerer Job-Liste (`src/lib/db/seed.ts`) |
  | `dcbe77b` | `cn()` mit `tailwind-merge`, `CardContent` ohne `pt-0` |
  | `3c76274` | Hydration: gespeicherte Filter auf `/jobs` (`src/lib/filters.ts`) |
  | `59120e8` | `/` leitet auf dem Server zum Dashboard weiter |
  | `77b27b0` | Kein Link mehr in einem Button (Edit auf der Detailseite) |
  | `56fca7a` | Fehlermeldungen beim Speichern auf der Detailseite (`src/lib/feedback.ts`) |
  | `bcc206d` | Ungenutztes `next-pwa` entfernt |
  | `71b4fe1` | #12: README neu, `toDos.md` historisch, Stand gekürzt |

- **Phase 1** (Design-Tokens und globale Shell, `UI_REDESIGN_PLAN.md` ab Zeile 228). Schon vorhanden: Farb-Tokens hell/dunkel, Radien, Schatten, Fokus-Rahmen, Lucide-Icons in der Bottom-Navigation. Reihenfolge:
  - [x] 4. `data-scroll-behavior="smooth"` an `<html>` (`src/app/layout.tsx`, Test `tests/shell.test.mjs`), committet `05f1ce1`
  - [x] 2. Doppelter Abstand unten: `pb-28` aus den 8 `<main>` der 6 Seiten entfernt, nur der body reserviert Platz für die Bottom-Navigation (Test in `tests/shell.test.mjs`), committet `126aa36`
  - [x] 3. Kein Aufblitzen des hellen Themes: `THEME_INIT_SCRIPT` (`src/lib/theme.ts`) läuft inline im `<head>` und setzt `dark` vor dem ersten Zeichnen. Der Effect im `ThemeProvider` liest jetzt die Browser-Werte, damit die Hydration die Klasse nicht kurz entfernt. Tests in `tests/hydration.test.mjs` und `tests/shell.test.mjs`. Implementiert, noch nicht committet. Im Browser nicht gesehen.
  - [ ] 5. Feste Farben in `src/app/jobs/[id]/page.tsx` (Vorlagen, Kontakte, Verlauf) auf Tokens umstellen
  - [ ] 1. Theme-Umschalter (Variante b): fixen Button oben rechts entfernen, Wahl Hell/Dunkel/System in `/settings`
  - [ ] 6. `UI_REDESIGN_PLAN.md`: Phase 1 als teilweise erledigt markieren
- **Offen:**
  - `globals.css` hat kein `@custom-variant dark`. Tailwind 4 nimmt für `dark:`-Klassen dann `prefers-color-scheme`, also das System, nicht die App-Wahl. Die Tokens folgen dagegen der Klasse `.dark`. Betrifft 16 `dark:`-Klassen (beobachtet im Code, Auswirkung im Browser nicht geprüft). Hängt mit Punkt 5 und 1 zusammen.
  - Kontakte und Verlauf auf der Detailseite (hinzufügen und löschen) haben noch keine Fehlermeldung, weil diese Bereiche keinen Toast haben.
  - `src/components/3d/` und die three.js-Pakete sind ungenutzt, aber noch nicht gelöscht (Entscheidung offen).
  - Verwaiste Kontakte und Interaktionen aus früheren Löschungen können noch in der Datenbank liegen (vermutet, nicht geprüft).
  - `parseBackup` verlangt `tags`: Prüfen, ob ältere Exporte ohne `tags` abgelehnt werden.
  - Im Browser nur teilweise getestet: Die Fehlerfälle (#3, #10) sind nur durch Unit-Tests abgedeckt.
