# glitchworks.de

- `site/` – wird über GitHub Pages veröffentlicht (Domain: glitchworks.de)
  - `index.html` – Startseite Glitchworks Studio
  - `dashboard/` – NAL Team-Portal (Login über Supabase)
- `supabase/schema.sql` – Datenbank (Tabelle `items`, Zugriff nur für Team-Mitglieder)
- `desktop-bridge/` – Update für die NAL-Desktop-App, damit sie die Online-Version öffnet
- `tools/convert.py` – übernimmt die alten OneDrive-Daten in die Datenbank

Sicherheit: Der Supabase-„anon key“ in `site/dashboard/config.js` ist absichtlich öffentlich.
Geschützt wird über Login + Row Level Security (nur E-Mails in `members`).
Der Passwort-Tresor wird im Browser verschlüsselt (AES-256-GCM), online liegt nur Chiffretext.
