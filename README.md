# Weltenbummler

Geografie-Lernspiel mit 3D-Globus: Länder, Grenzen, Nachbarn, Hauptstädte, Flaggen, Kontinente, Ozeane, Meere und Inseln, mit Wiederholung in wachsenden Abständen.

**APK:** [neueste Version herunterladen](https://github.com/Fulgrim92/Geographie-/releases/latest/download/weltenbummler.apk)

## Aufbau
- `www/` – die App (three.js, ohne Build-Schritt). `www/vendor/` wird vom Workflow `vendor` befüllt.
- `.github/workflows/build.yml` – baut mit Capacitor die Android-APK und legt sie als Release ab.
- `signing/debug.keystore` – fester Debug-Schlüssel, damit Updates über die alte Version installiert werden können. Er ist öffentlich und nur für diese private Test-App gedacht, nicht für den Play Store.

## Quellen
- Satellitenbild: NASA Blue Marble (über three-globe), beim Hineinzoomen Sentinel-2 cloudless von EOX (CC BY-NC-SA 4.0, enthält modifizierte Copernicus-Sentinel-Daten)
- Grenzen: Natural Earth (world-atlas) · Ozeane und Meere: Natural Earth (marine polys)
- Flaggen: flag-icons (MIT) · 3D: three.js (MIT)
