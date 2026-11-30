# Peilung – Was liegt vor mir?

Android-App zur Orientierung im Gelände. Sie nutzt GPS und Kompass des Handys und zeigt markante Punkte in deiner Blickrichtung an: Kirchen, Berge, Burgen und Schlösser, Leuchttürme, Funkmasten, Türme, Windparks sowie die nächsten Orte mit Entfernung und Richtung. Die Daten stammen aus OpenStreetMap (Overpass API).

## APK herunterladen

Bei jedem Push auf `main` baut GitHub Actions automatisch eine neue APK:

- **Releases** (rechte Seitenleiste im Repo) → neueste Version → `Peilung-1.0.X.apk`
- oder **Actions** → „APK bauen“ → letzter Lauf → Artefakt

Auf dem Handy die APK öffnen und „Installation aus unbekannten Quellen“ für den Browser bzw. Dateimanager erlauben. Neue Versionen lassen sich direkt über die alte installieren.

## iPhone (Web-App)

Die App läuft auf dem iPhone als Web-App aus `web/`, veröffentlicht über GitHub Pages:
**https://jacqueline1606.github.io/Orientierung/**

1. Adresse in **Safari** öffnen
2. Teilen-Symbol → **„Zum Home-Bildschirm“**
3. App über das neue Symbol starten → „Standort & Kompass starten“ → Bewegung/Ausrichtung und Standort erlauben

Bei jeder Änderung in `web/` wird die Seite automatisch neu veröffentlicht (Workflow „Web-App veröffentlichen“).

## Offline nutzen

Unter ⚙ Einstellungen → **Offline-Daten** eine Region (10–50 km) um den aktuellen Standort speichern, solange Internet da ist. Danach funktionieren Panorama, Kamera-Ansicht, Bergpanorama, GPS und Kompass ohne Verbindung.

- Ziele (OpenStreetMap) und Höhendaten (AWS Terrain Tiles) liegen dauerhaft in IndexedDB – ohne Ablaufdatum. Ältere Daten (> 7 Tage) werden bei Internetverbindung im Hintergrund aktualisiert.
- Beim normalen Benutzen werden die zuletzt geladenen Umgebungen (max. 6) automatisch mitgespeichert.
- Die iPhone-Web-App startet offline über einen Service Worker (`web/sw.js`); die Android-App bringt alles selbst mit.
- Die Hintergrundkarte wird **nicht** vorab heruntergeladen (die Nutzungsregeln der OpenStreetMap-Kartenserver verbieten Massen-Downloads). Offline sind nur zuvor angesehene Kartenausschnitte verfügbar.
- Leaflet und die Schriften werden beim Build von `tools/fetch_vendor.py` nach `web/vendor/` geladen.

## Kartenquellen

Über dem Kartenfenster wählbar: OpenStreetMap, OpenTopoMap (Höhenlinien), TopPlusOpen (BKG, dl-de/by-2-0) sowie BayernAtlas Webkarte, Topographische Karte und Luftbild (Bayerische Vermessungsverwaltung – www.geodaten.bayern.de, CC BY 4.0, nur innerhalb Bayerns). Die Quellenangaben stehen jeweils unten rechts in der Karte.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `web/index.html` | Die eigentliche App (HTML/JS), läuft auch im Browser über https |
| `app/` | Android-Hülle (WebView), lädt `web/` als App-Inhalt |
| `.github/workflows/build-apk.yml` | Baut die APK und erstellt ein Release |

Änderungen an der App macht man in `web/index.html` – nach dem Push entsteht automatisch eine neue APK.

## Hinweis zur Signatur

Die APK wird mit einem festen Debug-Schlüssel (`app/debug.keystore`, Passwort `android`) signiert, damit Updates ohne Deinstallation möglich sind. Für eine Veröffentlichung im Play Store wäre ein eigener, geheimer Schlüssel nötig.

## Bedienung

- Handy aufrecht halten wie beim Fotografieren – das Panorama zeigt, was vor dir liegt.
- Ziel antippen → Details, Links zu OpenStreetMap/Wikipedia.
- „Kompass kalibrieren“: Wenn du ein Ziel sicher erkennst, darauf richten und kalibrieren – korrigiert Kompassabweichungen.
- Sichtfeld, Umkreis und Kategorien sind einstellbar; „Kamera“ legt die Beschriftungen über das Kamerabild.
