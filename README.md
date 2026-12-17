# glitchworks.de

GitHub Pages veröffentlicht den Hauptordner (Branch `main`, Domain glitchworks.de):
- `index.html` – Startseite (One-Pager), Stil in `assets/site.css`, Animationen in `assets/site.js`
  - Discord-Link oben in `assets/site.js` (`DISCORD_URL`), Release-Termin direkt in `index.html` (Abschnitt „Fahrplan“)
- `impressum.html` – Impressum und Datenschutz
- `dashboard/` – NAL Team-Portal (Login über Supabase)
- `supabase/schema.sql` – Datenbank (Tabelle `items`, Zugriff nur für Team-Mitglieder)
- `desktop-bridge/` – Update für die NAL-Desktop-App, damit sie die Online-Version öffnet
- `tools/convert.py` – übernimmt die alten OneDrive-Daten in die Datenbank

Sicherheit: Der Supabase-„anon key“ in `dashboard/config.js` ist absichtlich öffentlich.
Geschützt wird über Login + Row Level Security (nur E-Mails in `members`).
Der Passwort-Tresor wird im Browser verschlüsselt (AES-256-GCM), online liegt nur Chiffretext.
