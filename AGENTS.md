# Arbeitsregeln personal-dashboard (verbindlich für alle KI-Coder)

> Zweck: PO Vitali und Antigravity drehen hier schnelle Optimierungsschleifen
> OHNE Claude im Loop. Diese Regeln sind der Wildwuchs-Schutz. Sie sind nicht
> verhandelbar; Änderungen an dieser Datei nur mit `[Vitali]`-Freigabe.

## Die fünf harten Grenzen (jede Verletzung = Stopp + Rückfrage)

1. **Repo-Grenze:** Während der Dashboard-Schleifen wird der VitalityAI-Kern
   NICHT angefasst. Fehlt dem Frontend ein Datum oder Endpunkt, wird es NICHT
   clientseitig nachgebaut oder berechnet, sondern in
   `docs/BACKEND-WISHLIST.md` eingetragen (was, wozu, gewünschte Form).
   Backend-Änderungen laufen ausschließlich als VitalityAI-Issue mit
   Claude-Review.
2. **ADR-0019-Invarianten:** kein Dexie/IndexedDB/localStorage für Fachdaten,
   keine Outbox, kein Sync, kein Service Worker. Alle Daten fließen
   ausschließlich über den `/api/backend/*`-Proxy; `API_URL` und Token nur
   serverseitig zur Laufzeit (`process.env`), niemals `NEXT_PUBLIC_*`.
3. **Quellen-Ehrlichkeit (Halluzinationsschutz im UI):** Jeder angezeigte
   Messwert trägt ein Quellen-Badge (`[AH]`, `[RNZ]`, `[Coach]`, `[SLP]` —
   Legende in `docs/SPEC-cockpit.md`). Fehlende Daten zeigen `—` mit
   „keine Daten" — NIEMALS erfundene Zahlen. Platzhalter-/Demo-Werte sind nur
   mit sichtbarem `[DEMO]`-Badge erlaubt.
4. **Design nur über Tokens:** Alle Farben/Radien/Schatten kommen aus der
   zentralen Token-Definition (`src/styles` bzw. Tailwind-Theme). Keine
   Hex-Farben in Komponenten. So bleibt jede Design-Schleife ein
   Ein-Datei-Change statt Streuung über 40 Komponenten.
5. **Abhängigkeits-Disziplin:** Jede neue npm-Dependency braucht eine
   Ein-Satz-Begründung in der PR-Beschreibung. Im Zweifel: ohne bauen.

## Prozess

- **CI-Pflicht (Validation Rule):** lint + typecheck + build müssen grün sein;
  jede Übergabe an den PO nennt PR-URL + grünen CI-Run-Link. Nichts wird als
  „erledigt" oder „simuliert" gemeldet, was nicht als Commit/PR existiert und
  verlinkbar ist.
- **Review-Checkpoints durch Claude:** (a) vor JEDEM Server-Deploy,
  (b) spätestens nach zwei gemergten Feature-PRs, (c) bei jeder gewünschten
  Vertrags-/Backend-Änderung. Dazwischen reviewt der PO Optik und Funktion
  direkt in der Schleife.
- **HANDOVER:** Am Ende jeder Session kurzer Eintrag in `HANDOVER.md` dieses
  Repos (Stand, offene Punkte, nächster Schritt).

## Referenzen

- Architektur-Anker: VitalityAI `docs/adr/0019-dashboard-v1-server-backed.md`,
  `docs/adr/0014-external-dashboard-decoupling.md`
- Daten- und Design-Spec: `docs/SPEC-cockpit.md` (in diesem Repo)
- API-Vertrag: OpenAPI des Backends (`/openapi.json` des Dev-Servers)
