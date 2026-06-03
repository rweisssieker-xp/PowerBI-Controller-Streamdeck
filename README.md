# Stream Deck Power BI Controller

Ein Windows-fokussiertes Elgato Stream Deck SDK v2 Plugin fuer Power BI Desktop.

## Aktionen

- **Power BI Refresh**: fokussiert Power BI Desktop und sendet ein konfigurierbares Tastaturkuerzel.
- **Power BI Save**: sendet standardmaessig `Ctrl+S`.
- **Power BI Focus**: bringt Power BI Desktop in den Vordergrund.
- **Power BI Undo / Redo**: sendet `Ctrl+Z` oder `Ctrl+Y`.
- **Power BI Copy / Paste**: sendet `Ctrl+C` oder `Ctrl+V`.
- **Duplicate Visual**: sendet nacheinander `Ctrl+C` und `Ctrl+V`.
- **Power BI Status**: zeigt an, ob ein passendes Power-BI-Fenster gefunden wurde.
- **Report Session Setup**: oeffnet PBIX, Projektordner, Doku-Link und optionales Setup-Skript.
- **Report Delivery**: speichert, erstellt eine timestamped PBIX-Kopie und oeffnet den Delivery-Ordner.
- **DAX Snippet**: kopiert ein DAX-Snippet in die Zwischenablage und fuegt es in Power BI ein.
- **Model QA Check**: prueft Power-BI-Fenster, PBIX, Projektordner und Delivery-Ordner.
- **Guided Refresh Ritual**: fuehrt pro Tastendruck Refresh, Save, Backup und QA als gefuehrte Schritte aus.
- **Panic Backup**: erstellt sofort eine timestamped PBIX-Sicherung.
- **Team Profile Command**: liest Team-Commands aus einer JSON-Datei und fuehrt den gewaehlten Befehl aus.
- **Open PBIX**: oeffnet eine konfigurierte `.pbix`-Datei oder startet Power BI Desktop.
- **PowerShell Command**: fuehrt einen frei konfigurierbaren PowerShell-Befehl aus.

## Team Profile JSON

```json
{
  "profiles": {
    "customer-a": {
      "commands": {
        "publish-draft": "Start-Process https://app.powerbi.com",
        "open-docs": {
          "command": "Start-Process https://contoso.example/wiki"
        }
      }
    }
  }
}
```

## Setup

```powershell
npm install
npm run build
npm run install-plugin
```

Danach Stream Deck neu starten oder das Plugin in der Stream Deck App neu laden.

## Hinweise

- Das Plugin nutzt Windows PowerShell und `WScript.Shell.SendKeys`.
- Power BI Desktop hat keine stabile oeffentliche Stream-Deck-Automationsschnittstelle; deshalb sind Hotkeys und PowerShell-Befehle im Property Inspector anpassbar.
- Frei konfigurierte PowerShell-Befehle laufen lokal mit deinen Benutzerrechten.

## Distribution

Die Distribution folgt der Elgato SDK Distribution-Doku:

```powershell
npm run dist
```

Die Pipeline erzeugt Icons, prueft TypeScript, baut `bin/plugin.js`, validiert das `.sdPlugin`-Bundle und erzeugt die `.streamDeckPlugin`-Installationsdatei.

Ein trockener Packaging-Report ohne neue Installer-Datei:

```powershell
npm run pack:dry-run
```

Das Manifest ist fuer DRM-Readiness vorbereitet:

- `@elgato/streamdeck` v2+
- `SDKVersion` 3
- `Software.MinimumVersion` 7.1
- keine Runtime-Lesezugriffe auf `manifest.json`

DRM-Schutz greift erst nach Upload und Verarbeitung in der Elgato Maker Console.

## Marketplace Media

```powershell
npm run generate-marketplace-media
```

Die Upload-Dateien liegen danach in `marketplace-media/`:

- `icon.png` fuer Icon
- `thumbnail.jpg` fuer Thumbnail
- `gallery-01-workflows.jpg`, `gallery-02-automation.jpg`, `gallery-03-team-standards.jpg` fuer Gallery
