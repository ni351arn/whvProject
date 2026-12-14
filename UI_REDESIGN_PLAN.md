# UI-Neugestaltung – Analyse und Phasenplan

## Kurzfazit

ApplyFlow ist eine kleine, vollständig clientseitige Next.js-PWA. Die Seiten sind bereits über den App Router organisiert und die wichtigste UI-Arbeit liegt in einer begrenzten Anzahl direkt in der `src/app`-Hierarchie implementierter Seiten. Das Projekt verwendet überwiegend Tailwind CSS 4, lokale React-Zustände und Dexie Live Queries. Die größte Herausforderung der UI-Modernisierung ist weniger die Routing-Struktur als die starke Vermischung von Layout-, Styling-, Daten- und Interaktionslogik innerhalb weniger großer Seiten.

Der bestehende Laufzeitkern (Dexie, Statuswerte, Formulare, Navigation, PWA-Merkmale) sollte bei der visuellen Überarbeitung unangetastet bleiben. Die Modernisierung sollte deshalb komponentenweise und nicht als Rewrite erfolgen.

## 1. Projektübersicht

### Framework und Routing

- Next.js `16.1.5`
- React `19.2.3`
- TypeScript mit `strict: true`
- App Router über `src/app/**/page.tsx`
- Kein Pages-Router-Code gefunden
- Alias `@/*` zeigt auf `src/*`
- Die App ist clientseitig ausgerichtet: nahezu alle funktionalen Seiten verwenden `"use client"`

### Styling

- Tailwind CSS 4 über `@import "tailwindcss"` in `src/app/globals.css`
- PostCSS-Konfiguration mit `@tailwindcss/postcss`
- Geist und Geist Mono werden über `next/font/google` eingebunden
- Zusätzliches Theming über CSS-Custom-Properties und `prefers-color-scheme`
- Aktuell kein eigener Komponenten-Design-System-Layer

### UI-Bibliotheken

- `lucide-react` für einzelne Icons
- Keine feste Komponentenbibliothek wie Radix UI, shadcn/ui, Material UI oder Chakra UI
- Viele UI-Primitiven sind als native Elemente selbst implementiert
- Emoji werden teilweise als Icon-Ersatz verwendet

### State Management

- Kein globales State-Management wie Redux, Zustand oder Context API
- Lokaler React-State mit `useState` und `useEffect`
- Abgeleitete Zustände mit `useMemo`
- Dexie + `dexie-react-hooks` (`useLiveQuery`) als reaktive Datenquelle für IndexedDB
- Filterstatus wird teilweise in `localStorage` persistiert
- Navigation und Routing über `next/navigation`

### Persistenz und Offline

- IndexedDB über Dexie
- Datenbankname: `applyflow`
- Tabellen: `jobs`, `contacts`, `interactions`, `templates`
- PWA-Dateien: `public/manifest.json` und `public/sw.js`
- Service Worker wird über `ServiceWorkerRegister` registriert
- Offline-Hinweis über `OfflineIndicator`

## 2. Seiten und Komponenten

### Seiten

| Route | Datei | Zweck |
|---|---|---|
| `/` | `src/app/page.tsx` | Redirect/Loading-Seite nach `/dashboard` |
| `/dashboard` | `src/app/dashboard/page.tsx` | KPIs, offene Follow-ups und Schnellnavigation |
| `/jobs` | `src/app/jobs/page.tsx` | Jobs suchen, filtern und anzeigen |
| `/jobs/new` | `src/app/jobs/new/page.tsx` | Neue Bewerbung erstellen |
| `/jobs/[id]` | `src/app/jobs/[id]/page.tsx` | Detailansicht, Status, Follow-up, Kontakte, Historie und Templates |
| `/jobs/[id]/edit` | `src/app/jobs/[id]/edit/page.tsx` | Bestehende Bewerbung bearbeiten |
| `/settings` | `src/app/settings/page.tsx` | Export, Import und komplettes Zurücksetzen |

Der geplante eigene Bereich `/templates` ist noch nicht als Route vorhanden. Templates werden aktuell nur innerhalb der Job-Detailseite eingebettet.

### Wiederverwendbare bzw. wiederverwendungsorientierte Komponenten

Es gibt keine ausgereiften Komponenten-Abstraktionen. Die aktuell vorhandenen wiederverwendbaren Komponenten sind:

- `BottomNav` – globale mobile Navigation
- `OfflineIndicator` – Hinweis bei fehlender Verbindung
- `ServiceWorkerRegister` – unsichtbarer PWA-Registrierungskomponent

Zusätzliche lokale Komponenten in Seiten-Dateien:

- `KpiCard` und `JobTaskCard` auf dem Dashboard
- `Badge` in der Job-Liste
- `TemplatesSection`, `ContactsSection` und `InteractionsSection` auf der Job-Detailseite

Die Ordner `src/components/jobs`, `src/components/templates` und `src/app/templates` sind derzeit leer bzw. nicht implementiert.

### Daten- und Hilfsmodule

- `src/lib/db/index.ts` – Dexie-Datenbank
- `src/lib/db/demo.ts` – Demo-Daten und Template-Seeding
- `src/lib/domain/types.ts` – Job-, Kontakt-, Interaktions- und Template-Typen
- `src/lib/utils/index.ts` – UUID-Erzeugung und Clipboard-Helper

## 3. Aktuell gemischte Styling-Ansätze

Die Hauptstile sind konsistent Tailwind-Klassen, dennoch gibt es mehrere inkonsistente Ebenen:

- **Tailwind Utility Classes:** Hauptansatz auf allen Seiten
- **Globales CSS:** nur Grundfarben und Tailwind-Import in `globals.css`
- **CSS-Custom-Properties:** `--background`, `--foreground` und Font-Variablen
- **System-Dark-Mode:** über `prefers-color-scheme` sowie Tailwind-`dark:` Varianten
- **Manuelle Größen-/Layoutvarianten:** unterschiedliche `max-w-*`, Padding- und Border-Radii-Werte
- **Wiederholte Primitive-Stile:** Buttons, Inputs, Cards und Badges werden pro Seite neu als lange Klassenlisten beschrieben
- **Emoji als Icons:** Dashboard-Buttons und Status-/Aktionen-Bereiche
- **Inline Styles:** ausschließlich in `copyToClipboard` als temporäres, unsichtbares Textarea-Fallback
- **Keine CSS Modules:** keine `*.module.css` gefunden
- **Kein styled-components/Emotion/JSS:** nicht vorhanden
- **Keine zentrale Farb-, Radius-, Spacing- oder Typografie-Skala:** Tailwind wird direkt verwendet

## 4. Probleme für eine risikofreie UI-Überarbeitung

### Architektur und Wiederverwendung

1. Große Seiten enthalten Datenzugriff, Formularlogik und komplette UI gemeinsam.
2. `TemplatesSection`, `ContactsSection` und `InteractionsSection` sind nur lokal innerhalb einer Datei definiert.
3. Keine wiederverwendbaren Button-, Input-, Card-, Dialog-, Badge- oder Empty-State-Komponenten.
4. Gleiche UI-Muster werden mit leicht unterschiedlichen Klassen wiederholt.

### Funktionale Kopplung

1. `alert`, `confirm` und `prompt` sind direkt mit UI-Aktionen gekoppelt.
2. Die Clipboard-Funktion loggt gleichzeitig Interaktionsdaten und zeigt Browsermeldungen.
3. Datenoperationen wie Löschen, Import, Reset und Statusänderungen haben keine zentrale Fehlerrückmeldung oder Transaktionsoberfläche.
4. Das Delete- und Reset-Verhalten ist destruktiv und sollte vor jeder Komponentenerneuerung bewusst abgesichert werden.

### Accessibility und Interaktion

1. Labels und native Formelemente sind teilweise vorhanden, aber nicht durchgehend mit konsistentem Fokus- und Fehlerzustand.
2. Tooltips, Modals und klarere Bestätigungsdialoge fehlen.
3. Löschaktionen werden bei Hover sichtbar und sind auf Touch-Geräten schwerer erreichbar.
4. `maximumScale: 1` in `viewport` kann die Zoom-Fähigkeit einschränken.
5. Farben werden neben Statuslabels teilweise zusätzlich über Farbtöne vermittelt.
6. Die Sprache ist gemischt: Seite und Daten sind englisch, aber teilweise technische Kommentare deutsch.

### Daten- und Codequalität

1. Der Typ `job: any` in `TemplatesSection` schwächt die TypeScript-Sicherheit.
2. `useMemo` wird in der Template-Vorschau fälschlicherweise mit Seiteneffekt-Aufrufen (`setPreview`) verwendet; besser ist `useEffect` oder direkt abgeleiteter Wert.
3. Datumswerte werden per `toISOString()` gebildet. Das kann nahe der lokalen Mitternachtsgrenze von der lokalen Tagesangabe abweichen.
4. Interactions werden mit `reverse().sortBy("date")` abgefragt; das Ergebnis sollte gezielt auf Sortierreihenfolge geprüft werden.
5. Quick-Filters und Filterstatus sind unvollständig konsistent persistiert.
6. Der `NO_CONTACT`-/Fallback-Filter ist im Code durch einen Kommentar als MVP-Lösung gekennzeichnet.
7. Native Browserdialoge (`alert`/`confirm`/`prompt`) erschweren ein modernes visuelles Erscheinungsbild.

### Dark Mode

1. Der Dark Mode folgt dem Betriebssystem; in der UI fehlt eine sichtbare Wahlmöglichkeit.
2. Schwarz/Weiß mit vielen Graustufen ist aktuell die Designbasis statt einer definierten Markenpalette.
3. Viele `dark:*` Varianten sind direkt dupliziert statt über semantische Tokens gepflegt zu werden.

### PWA und Offline

1. Der manuelle Service Worker ist nur rudimentär; `_next`-Assets werden nicht gecacht und Navigationen sind teilweise nicht verlässlich offline gespeichert.
2. Die `STATIC_ASSETS`-Liste enthält veraltete bzw. nicht sichere Annahmen.
3. Das Offline-Verhalten von Next-Assets und dynamischen Routen sollte vor einer großen UI-Auslieferung mit einem echten PWA-Workflow getestet werden.
4. Der Dienst für Daten und UI ist offline IndexDB-basiert, aber UI-Assets können über einen Cache-Fehler weiterhin beeinträchtigt werden.

### Tests und Qualitätssicherung

1. Es gibt keine Testdateien oder Testskripte.
2. Nur `lint` ist als Qualitätsbefehl hinterlegt.
3. Keine Visual-Regression-, Browser-, End-to-End- oder Component-Tests gefunden.
4. ESLint lief im aktuellen Zustand beim Test länger als 120 Sekunden, ohne ein eindeutiges Ergebnis auszugeben. Dies sollte vor größeren Änderungen validiert werden.
5. Es fehlt eine dokumentierte Browser-/Geräte-Matrix.

## 5. Empfohlene Zielarchitektur für das UI

### Design-System-Ebene

- Zunächst Tailwind CSS als einzige Styling-Lösung beibehalten
- Keine zusätzliche UI-Bibliothek einführen, solange Basis-Primitives fehlen
- Farben, Abstände, Typografie, Shadow, Border und Radius in semantischen Tailwind-Styles oder CSS-Tokens zentralisieren
- Eine kleine Primitive-Bibliothek erstellen:
  - `Button`
  - `IconButton`
  - `Input` / `Textarea` / `Select`
  - `Card` / `Panel`
  - `Badge` / `StatusBadge`
  - `PageHeader`
  - `EmptyState`
  - `Dialog` / `ConfirmDialog`
  - `Toast` / `InlineAlert`
  - `FormField`

### Komponentenstruktur

Vorgeschlagene Ergänzungen:

```text
src/components/
  ui/
  nav/
  jobs/
  templates/
src/app/ (Routes only, as thin as possible)
```

Die Route-Dateien sollten weiterhin Seitenlogik enthalten, die aber in erste UI-Komponenten und Datenoperationen aufgeteilt werden kann. Bestehende Dexie-Operationen müssen unverändert funktionieren.

### UX-Ziel

- Mobile-first, aber mit sinnvoller responsiver Erweiterung
- Konsistente Top-Abstände und Seitenbreiten
- Klare Primär-/Sekundäraktionen
- Statusfarben immer mit Text/Label kombinieren
- Touch-Ziele mindestens ca. 44 × 44 px
- Sichtbare Hover-, Focus-, Active- und Disabled-Zustände
- Moderne Empty States statt nur kurzer Hinweistexte
- Destruktive Aktionen über Confirm Dialog statt nativer Prompts
- Toast-Nachrichten für erfolgreiches Speichern, Kopieren oder Löschen

## 6. Risikoarmer Phasenplan

### Phase 0 – Baseline und Sicherheitsnetz

Ziel: Vor Änderungen den aktuellen Funktionsumfang dokumentieren.

- Alle sieben Routen manuell mit Job-Daten prüfen
- Create, Edit, Delete, Filter, Search, Statuswechsel und Follow-up testen
- Export, Import und Reset testen
- Offline-Verhalten mit Echtgerät oder mobilem Browser prüfen
- Screenshots für Desktop und Mobile aufnehmen
- `pnpm lint` und `pnpm build` als Baseline ausführen
- Bekannte Browser-/Geräte-Matrix festhalten
- Keine Datenbankmigration oder Datenmodelländerung vornehmen

Ergebnis: Referenzzustand und klarer Regression-Scope.

### Phase 1 – Design-Tokens und globale Shell

Ziel: Konsistentes Fundament ohne Datenlogik zu ändern.

- Farbpalette, Surface-, Border-, Text- und Status-Tokens festlegen
- Typografie-Hierarchie von Headings und Bodytext definieren
- Dark Mode über semantische Tokens statt vieler einzelner `dark:*` Stellen vorbereiten
- `globals.css` für globale Reset-, Form-, Focus- und Scroll-Eigenschaften erweitern
- Bottom Navigation modernisieren: Lucide-Icons statt Emoji, stabile aktive Zustände
- Offline Indicator als weniger störende Toast/Statusbar modernisieren
- Root Layout und Seitenabstände vereinheitlichen

Ergebnis: Gleiche Daten und Funktionen, aber konsistente globale Oberfläche.

### Phase 2 – Primitive UI-Komponenten

Ziel: Wiederkehrende Muster zentralisieren.

- `Button`, `IconButton`, `Badge`, `Card`, `Input`, `Textarea`, `Select`, `FormField` erstellen
- Native Confirm-, Alert- und Loading-Patterns ersetzen
- Lade-, Empty- und Error-States einheitlich gestalten
- Bestehende Klassen schrittweise auf die Primitives umstellen
- Zuerst keine UI-Funktionalität verschieben oder Datenoperationen umbauen

Ergebnis: Kleine, testbare Bausteine für alle folgenden Seiten.

### Phase 3 – Dashboard

Ziel: Erste sichtbare Seite modernisieren.

- Dashboard-KPIs als einheitliche Card-Gruppe
- Overdue und Due Today visuell priorisieren
- `KpiCard` und `JobTaskCard` in `src/components/jobs` verschieben
- Schnellaktionen klarer und konsistenter gestalten
- Leeren Zustand verbessern
- Bestehende Dexie-Live-Query und Berechnungen unverändert lassen

Ergebnis: Starke visuelle Wirkung mit geringem Datenrisiko.

### Phase 4 – Jobs-Liste und Filter

Ziel: Kernnavigation und Mobile-Usability verbessern.

- Suchfeld und Filter in die Primitive-Komponenten überführen
- Filterpanel responsiv als Drawer, Sheet oder klaren In-Page-Bereich gestalten
- Status-, Tag- und Urgency-Chips vereinheitlichen
- Job Cards visuell konsistent und touchfreundlich machen
- Empty State und aktive Filteranzeige ergänzen
- Bestehende Such-, Filter- und Sortierlogik unverändert lassen

Ergebnis: Moderne Liste ohne Änderungen an Dexie-Abfragen.

### Phase 5 – Job-Detailseite

Ziel: Informationsdichte strukturieren.

- Header mit Status, Edit und Delete klarer ordnen
- Hauptinhalt und Sidebar auf Mobile als sauberer Flow
- Status-Buttons in eine wiederverwendbare Status-Komponente überführen
- Follow-up, Notes und Tags als Cards/Sections
- `TemplatesSection`, `ContactsSection` und `InteractionsSection` in eigene Komponenten verschieben
- Native Delete-Bestätigung durch Confirm Dialog ersetzen
- Keine Änderungen an den Datenoperationen in der ersten Umsetzung

Ergebnis: Detaillierte Seite bleibt funktional, wird aber wartbarer.

### Phase 6 – Formularseiten

Ziel: Create/Edit konsistent und fehlersicher gestalten.

- Gemeinsames Job-Formular für Create und Edit extrahieren
- Pflichtfelder mit visuellen und textlichen Validierungsmeldungen
- Tags, Status und Follow-up klarer gruppieren
- Mobile Tastatur-/Date-Picker-Verhalten prüfen
- Speichern/Abbrechen als klare Actions
- Submissions-State und Fehlermeldungen ergänzen
- Nur UI nach Umstellung, Datenmodell unverändert

Ergebnis: Weniger Duplikation und konsistente Formularerfahrung.

### Phase 7 – Settings und Datenaktionen

Ziel: Risikoreiche Funktionen verständlicher gestalten.

- Import-, Export- und Reset-Bereiche klar trennen
- Importwarnung als Dialog mit Dateiübersicht
- Ladezustände während Backup- und Importprozessen
- Erfolgs- und Fehlerfeedback als Toast
- Reset mit explizitem Text-/zweistufiger Bestätigung
- Keine automatische Datenlöschung außerhalb bewusster Aktionen

Ergebnis: Moderne Settings mit mehr Sicherheit.

### Phase 8 – Optionaler Templates-Bereich

Ziel: Bestehende Template-Funktion sauber integrieren.

- Erst nach Stabilisierung der Kernseiten `/templates` erstellen
- Template-Liste, Vorschau und Bearbeitung neu strukturieren
- Platzhalter mit einfacher Vorschau anzeigen
- Reuse der Job-Detail-Template-Komponente
- Dexie-Datensatz unverändert lassen
- Kein Separatserver oder Backend einführen

Ergebnis: Vollständige Template-Erfahrung passend zum MVP-Plan.

### Phase 9 – PWA, Accessibility und Qualitätssicherung

Ziel: Modernisierung belastbar und offline nutzbar machen.

- PWA-Strategie nach Next.js-Anforderungen prüfen und gegebenenfalls Next-PWA oder eine aktuelle Service-Worker-Lösung konfigurieren
- Browser-Tests für Online-/Offline-Wechsel
- Keyboard-, Focus- und Screenreader-Test
- Zoom/Fallback der Viewport-Einstellung prüfen
- Mobile Geräte: Safari iOS, Chrome Android, unterschiedliche Viewportgrößen
- Desktop und Tablet-Limits prüfen
- Optional Playwright für E2E und Vitest/Testing Library für Komponenten einführen
- Visual Regression erst nach Stabilisierung

Ergebnis: Vollständig modernisierte Oberfläche mit nachweisbarer Regressionssicherheit.

## 7. Empfohlene Reihenfolge der Änderungen

1. Baseline und Testmatrix
2. Globale Shell und Design-Tokens
3. Primitive-Komponenten
4. Dashboard
5. Jobs-Liste
6. Formularseiten
7. Job-Detailseite
8. Settings
9. Templates
10. PWA, Accessibility und Tests

Diese Reihenfolge hält die am wenigsten kritische Oberfläche am Anfang und verschiebt komplexe Formular- und Datenaktionen nach hinten.

## 8. Akzeptanzkriterien pro UI-Phase

Eine Seite gilt erst als überarbeitet, wenn:

- Desktop- und Mobile-Layout geprüft sind
- Light und Dark Mode geprüft sind
- Keyboard-Fokus sichtbar und logisch ist
- Lade-, Leer-, Fehler- und Bestätigungszustände vorhanden sind
- Bestehende Datenoperationen unverändert funktionieren
- Keine neue Route oder Datenmigration nötig war
- Keine native Dialogabhängigkeit für normale UI-Aktionen hinzukommt
- `pnpm lint` sauber durchläuft
- `pnpm build` erfolgreich ist
- Kritische Ablauftests manuell dokumentiert wurden

## 9. Kritische Prüfabläufe nach jeder Phase

- Neue Job-Anlage speichern und in der Liste finden
- Job bearbeiten und Status ändern
- Job löschen
- Follow-up setzen und auf dem Dashboard sehen
- Suche und Filter anwenden sowie zurücksetzen
- Kontakt hinzufügen und löschen
- Interaktion hinzufügen und löschen
- Template auswählen, Platzhalter ersetzen und kopieren
- Backup exportieren
- Backup importieren
- App zurücksetzen
- Online-/Offline-Wechsel
- Browser-Aktualisierung auf allen getesteten Routen

## 10. Nicht empfohlene Änderungen in frühen Phasen

- Kein Wechsel zu einer neuen Styling-Lösung
- Keine Datenbankmigration
- Keine Umstellung auf Supabase oder Cloud-Sync
- Kein gleichzeitiger Rewrite aller Seiten
- Keine neue State-Management-Bibliothek
- Keine Änderung der Statuscodes oder Datenbankfelder
- Keine Änderung der Service-Worker-Logik parallel zur UI-Überarbeitung
- Keine UI-Bibliothek mit vielen transformativen Abhängigkeiten hinzufügen

Solange diese Grenzen eingehalten werden, kann das UI modernisiert werden, ohne die funktionale Architektur oder gespeicherten Daten zu gefährden.
