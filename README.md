# Skybound – 2D Jump'n'Run

Ein vollständiges kleines Browser-Spiel für PC und Handy. Keine Installation und keine externen Bilddateien nötig.

## Spielen
Öffne `index.html` in einem aktuellen Browser.

**PC:** A/D oder Pfeiltasten zum Bewegen, Leertaste/W/↑ zum Springen, P oder Esc für Pause.  
**Handy:** Nutze die eingeblendeten Touch-Tasten.

## Features
- Drei handgebaute Level mit unterschiedlichen Farbwelten
- Sterne sammeln, Punkte verdienen und Gegner überspringen
- bewegliche Gegner, Partikeleffekte und einfache Soundeffekte
- Pause, Neustart und gespeicherter persönlicher Rekord
- responsive Oberfläche und Touch-Steuerung

## Lokal starten
Du kannst `index.html` direkt öffnen. Alternativ im Projektordner:
```bash
python -m http.server 8000
```
Dann `http://localhost:8000` aufrufen.

## Auf GitHub veröffentlichen (GitHub Pages)
1. Erstelle auf https://github.com ein neues Repository, z. B. `skybound-platformer`.
2. Lade `index.html`, `style.css`, `game.js`, `README.md` und `LICENSE` in den Hauptordner hoch.
3. Öffne **Settings → Pages**.
4. Bei **Build and deployment** wähle **Deploy from a branch**.
5. Wähle Branch **main** und Ordner **/(root)**, dann **Save**.
6. Nach dem Veröffentlichen findest du die Spieladresse im Pages-Bereich.

## Projektdateien
- `index.html` – Spielseite und Benutzeroberfläche
- `style.css` – Design und mobile Steuerung
- `game.js` – Spiel-Engine, Physik, Level, Gegner und Punkte
- `LICENSE` – MIT-Lizenz

Level-Daten und Plattformen lassen sich am Anfang von `game.js` im Array `levels` bearbeiten.
