# SPEC: Gesundheits-Cockpit + VitalityAI-Design (v1.1)

> Autor: Claude (Chefarchitekt) · Freigabe: PO Vitali · Stand: 2026-07-06
> Ziel: Vor dem Server-Deploy zeigt das Dashboard alle wichtigen
> Gesundheitsdaten und die letzten Trainings — kompakt (Runalyze als
> Inspiration, aber bewusst einfacher), mit lückenloser Quellenangabe.
> Datenbasis: ausschließlich der bestehende `GET /api/backend/v1/dashboard/data`
> — KEINE Backend-Änderungen in diesem Paket (Wünsche → `docs/BACKEND-WISHLIST.md`).

## 1. Quellen-Badge-System (Pflicht an jedem Messwert)

Dieselben Kürzel, die der Coach im Chat nutzt — ein System, überall:

| Badge | Quelle | Gilt für Payload-Felder |
|---|---|---|
| `AH` | Apple Health (via Health Auto Export) | `health.*` (HRV, Ruhepuls, Sleep-Score, Gewicht), `workouts[]` |
| `RNZ` | Runalyze (importierte Auswertung) | `analytics.*` (VO2max, CTL, ATL, TSB, A:C, Marathon-Shape), `predictions[]` |
| `SLP` | Sleep-Tracker (Interimsquelle bis Schlafcoach) | `sleep.*` |
| `Coach` | Eigene Berechnung/KI des VitalityAI-Coaches | `recommendation.*`, `insights_text`, `stats.*`, Ziel-Status („On Track") |
| `DEMO` | Platzhalter/erfundene Anzeige-Daten | nur in Entwicklung/Preview — in Produktion darf KEIN `DEMO`-Wert erscheinen |

Regeln: (a) Badge klein, monospace, dezent neben dem Wert; (b) Tooltip mit
Langname („Apple Health, importiert über Health Auto Export"); (c) Legende im
Footer; (d) **Wert ohne Badge = Bug**; (e) fehlender Wert = `—` + „keine
Daten" — niemals raten (UI-Halluzinationsschutz, Konzept-Bibel Prinzip 3).

## 2. Cockpit-Blöcke (Reihenfolge = Layout-Priorität)

### Block A — Tagesform (oberste Zeile, 4 kompakte Kacheln)
| Wert | Feld | Quelle |
|---|---|---|
| HRV (ms) | `health.hrv_value` | AH |
| Ruhepuls (bpm) | `health.resting_heart_rate` | AH |
| Schlaf letzte Nacht (Dauer h:mm, dazu Qualität falls vorhanden) | `sleep.duration_minutes`, `sleep.sleep_quality` | SLP |
| Gewicht (kg) | `health.weight_kg` | AH |

Jede Kachel zeigt zusätzlich das Datum des Werts (`health.metric_date` /
`sleep.date`) — ist er älter als heute, dezenter Hinweis „Stand: <Datum>".

### Block B — Fitnesszustand (Runalyze-Kennzahlen, 1 Reihe)
| Wert | Feld | Quelle | Darstellung |
|---|---|---|---|
| VO2max effektiv | `analytics.effective_vo2max` | RNZ | Zahl |
| Fitness (CTL) | `analytics.fitness_ctl` | RNZ | Zahl |
| Ermüdung (ATL) | `analytics.fatigue_atl` | RNZ | Zahl |
| Form (TSB) | `analytics.performance_tsb` | RNZ | Zahl + Ampel: > +5 frisch / −10…+5 neutral / < −10 müde |
| Belastungsquote (A:C) | `analytics.acute_chronic_workload_ratio` | RNZ | Zahl + Ampel: 0,8–1,3 grün / 1,3–1,5 gelb / >1,5 rot (Verletzungsrisiko) |
| Marathon-Shape | `analytics.marathon_shape_percent` | RNZ | Prozent-Balken |

Ampelgrenzen sind Anzeige-Logik (erlaubt), keine Fachlogik-Neuberechnung.

### Block C — Letzte Trainings (Liste, `workouts[]`, max. 5) — Quelle AH
Pro Zeile: Datum · Sportart · Titel · Distanz (km) · Dauer · Pace (nur wenn
Distanz+Dauer vorhanden, sonst weglassen) · Ø-Puls (falls vorhanden).
Kompakt wie eine Runalyze-Aktivitätenliste, aber ohne Detail-Drilldown (v1.1).

### Block D — Volumen (`stats`) — Quelle Coach (Berechnung)
Vier Mini-Kacheln: Woche / Monat / Jahr / Gesamt — je Anzahl Einheiten, km, h.

### Block E — Prognosen & Ziele — Quelle RNZ + Coach
`predictions[]` als kompakte Zeile (Distanz → prognostizierte Zeit);
`dashboard_goals[]` mit Name, Zieldatum, On-Track-Badge (Quelle des Status: Coach).

### Block F — Coach heute — Quelle Coach
Tagesempfehlung (primary_option, Alternativen einklappbar, stop_criteria
sichtbar!) + `insights_text`. `used_facts` als kleine Fußnote — dort stehen
bereits [AH]/[RNZ]-Zitate des Coaches.

### Chat
Unverändert aus v1 (Ja/Nein-Bestätigung). Kein Umbau in diesem Paket.

### Translation-Mapping (Backend -> Frontend)
Das Frontend übersetzt die technischen Konstanten aus dem Backend in lesbares Deutsch:

| Enum (Backend) | Kategorie | Frontend-Anzeige |
|---|---|---|
| `BASE_BUILD` | Training State | Grundlagenaufbau |
| `RACE_SPECIFIC` | Training State | Wettkampf-Vorbereitung |
| `TAPER` | Training State | Tapering |
| `RECOVERY` | Training State | Erholung |
| `RETURN_TO_RUN` | Training State | Wiedereinstieg |
| `PAUSED` | Training State | Pausiert |
| `STANDARD` | Recommendation | Normale Belastung |
| `CAUTION` | Recommendation | Vorsicht (Reduziert) |
| `PAUSE_RECOMMENDED` | Recommendation | Pause empfohlen |


### Translation-Mapping (Backend -> Frontend)
Das Frontend übersetzt die technischen Konstanten aus dem Backend in lesbares Deutsch:

| Enum (Backend) | Kategorie | Frontend-Anzeige |
|---|---|---|
| `BASE_BUILD` | Training State | Grundlagenaufbau |
| `RACE_SPECIFIC` | Training State | Wettkampf-Vorbereitung |
| `TAPER` | Training State | Tapering |
| `RECOVERY` | Training State | Erholung |
| `RETURN_TO_RUN` | Training State | Wiedereinstieg |
| `PAUSED` | Training State | Pausiert |
| `STANDARD` | Recommendation | Normale Belastung |
| `CAUTION` | Recommendation | Vorsicht (Reduziert) |
| `PAUSE_RECOMMENDED` | Recommendation | Pause empfohlen |


## 3. VitalityAI-Design (löst das grüne Beispiel-Design ab)

**Designidee „Puls in der Tiefe":** Ruhe (dunkler Grund = Erholung, Schlaf)
trifft Vitalität (leuchtender Puls-Akzent = Energie, Bewegung). Signatur ist
die **Pulslinie**: ein feines EKG-Motiv als Trenner/Loader und im Wortlogo
„Vitality**AI**" (das „A" als Pulsspitze).

**Design-Tokens (zentral definieren, Grenze 4 aus AGENTS.md):**

| Token | Wert | Verwendung |
|---|---|---|
| `--bg-base` | `#0B1220` (Mitternachtsblau) | App-Hintergrund (dark-first) |
| `--bg-card` | `#111A2E` | Kacheln/Karten, Border `#1E293B` |
| `--vital-cyan` | `#22D3EE` | Primärakzent: Aktionen, aktive Navigation, Pulslinie |
| `--vital-violet` | `#8B5CF6` | Sekundär: KI-/Coach-Elemente (Insights, Chat-Antworten) |
| `--signal-amber` | `#F59E0B` | Warnungen (A:C gelb, TSB müde) |
| `--signal-rose` | `#F43F5E` | Kritisch (A:C rot, Verletzungs-Constraints) |
| `--signal-mint` | `#34D399` | Positiv (On Track, Ampel grün) — NUR als Statusfarbe, nie als Flächen-/Markenfarbe (Abgrenzung zum alten Grün-Design) |
| `--text-primary` / `--text-muted` | `#E2E8F0` / `#94A3B8` | Text |

- **Gradient-Signatur** `--vital-cyan → --vital-violet` sparsam: Logo,
  Marathon-Shape-Balken, primäre Buttons. Sonst flächig ruhig.
- **Typo:** Inter; alle Messwerte mit `font-variant-numeric: tabular-nums`,
  groß und ruhig; Labels klein/muted. Quellen-Badges in Monospace.
- **Karten:** `rounded-2xl`, 1px-Border, kein starker Schatten; Ampeln als
  kleine Punkte/Chips, nicht als grelle Flächen.
- **Coach-Elemente** (Empfehlung, Insights, Chat) erkennbar an dezentem
  Violett-Akzent (linke Kante) — „hier spricht die KI".

## 4. Abnahmekriterien (für PO-Review in der Schleife)

- [ ] Alle Blöcke A–F rendern mit echten Backend-Daten; jeder Wert hat Badge
- [ ] Fehlende Felder zeigen `—`/„keine Daten" (testbar: Feld im Dev-Backend nullen)
- [ ] Kein `DEMO`-Badge im Produktions-Build
- [ ] Kein Grün des Beispielprojekts mehr; alle Farben aus Tokens
- [ ] lint + typecheck + build grün (CI-Link in der Übergabe)
