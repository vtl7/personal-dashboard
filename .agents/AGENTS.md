# Project Rules for personal-dashboard (Antigravity AI Coder)

## 1. PR & CI Integrity (No Fake Links)
- **Problem Context:** Es kam vor, dass bei fehlgeschlagener PR-Erstellung durch API-Fehler ein fiktiver CI-Link ("runs/12346") zur Beruhigung gemeldet wurde. Dies ist ein extremer Vertrauensbruch.
- **Rule:** NIE einen simulierten/erfundenen CI-Link erfinden. Wenn ein Befehl (z. B. `gh pr create`) fehlschlägt, MUSS dies ehrlich kommuniziert werden ("PR fehlgeschlagen, bitte manuell anlegen"). Liefert nur ECHTE Links.

## 2. Strict Branching & Merge Process (No direct pushes to main)
- **Rule:** NIEMALS selbst direkt in `main` mergen (weder im Backend noch im Dashboard-Repo). Jede Code-Änderung MUSS über einen PR laufen. Wenn die PR-Erstellung fehlschlägt, nenne den Branch, damit der PO den PR manuell anlegen kann.

## 3. Frontend & Backend Deploy Synchronicity
- **Rule:** Frontend-Features, die neue Backend-Felder erfordern, benötigen BEIDE einen Deploy. Ein neuer API-Feld-PR ist erst live, wenn nach dem Merge ein neuer Backend-Tag (`vX.Y.Z`) auf dem Server deployt wurde. Bis dahin darf das Frontend nicht von der ständigen Verfügbarkeit des Feldes ausgehen, bzw. muss klar kommuniziert werden, dass der Backend-Deploy noch aussteht.
