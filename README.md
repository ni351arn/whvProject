# ApplyFlow

Ein persönlicher Bewerbungs-Tracker für Working-Holiday-Reisende in Australien. Die App verwaltet Bewerbungen, Follow-ups, Kontakte, den Verlauf und Nachrichtenvorlagen. Sie läuft offline und lässt sich auf dem Handy installieren (PWA). Die Oberfläche ist englisch.

> Geplanter Name: **ApplyPilot AI**. Supabase wird später das Backend (siehe `CLAUDE.md`).

## Schnellstart

Voraussetzungen: Node.js 24 und pnpm 10.

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

## Befehle

| Befehl | Was er tut |
|---|---|
| `pnpm dev` | Entwicklungsserver (Turbopack) |
| `pnpm test` | Tests mit `node --test tests/*.test.mjs` |
| `pnpm check` | Tests, ESLint ohne Warnungen und Build. Muss vor jedem Commit grün sein. |
| `pnpm build` / `pnpm start` | Production-Build bauen und starten |

Die Tests importieren TypeScript-Dateien direkt. Dafür braucht es eine Node-Version, die Typen von selbst entfernt (getestet mit Node 24).

## Seiten

| Route | Inhalt |
|---|---|
| `/` | Leitet auf `/dashboard` weiter |
| `/dashboard` | Kennzahlen, überfällige und heutige Follow-ups |
| `/jobs` | Liste mit Suche, Status-, Dringlichkeits- und Tag-Filter |
| `/jobs/new`, `/jobs/[id]/edit` | Job anlegen und bearbeiten |
| `/jobs/[id]` | Detail: Status, Follow-up, Kontakte, Verlauf, Vorlagen |
| `/settings` | Backup exportieren und importieren, alle Daten zurücksetzen |

## Daten

Alle Daten liegen **nur lokal im Browser** (IndexedDB über Dexie, `src/lib/db/`). Es gibt keinen Server und kein Konto. Wer den Browser-Speicher löscht, verliert die Daten. Deshalb regelmäßig unter `/settings` ein Backup exportieren.

- Der Import prüft die Datei vollständig, bevor er bestehende Daten ersetzt.
- Löschen und Zurücksetzen laufen in Transaktionen: entweder alles oder nichts.

## Offline und PWA

Der Service Worker (`public/sw.js`) wird **nur im Production-Build** registriert. Im Dev-Modus entfernt die App alte Registrierungen, damit keine veralteten Seiten aus dem Cache kommen. Offline testen also mit `pnpm build && pnpm start`.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 mit `tailwind-merge`, Dexie 4, lucide-react.

## Weitere Dokumente

- `CLAUDE.md`: Projektregeln und aktueller Stand
- `UI_REDESIGN_PLAN.md`: Plan für die UI-Überarbeitung
- `toDos.md`: ursprünglicher MVP-Plan (Januar 2026, historisch)
