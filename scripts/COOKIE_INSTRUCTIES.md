# Hoe Session Cookie Kopiëren voor Google OAuth

Als je ingelogd bent via Google OAuth, kun je je session cookie gebruiken in plaats van email/password.

## Stap 1: Open Developer Tools

1. Open je browser waar je ingelogd bent op `http://localhost:3000`
2. Druk op **F12** of **Rechtsklik → Inspecteren**
3. Ga naar de **Application** tab (Chrome) of **Storage** tab (Firefox)

## Stap 2: Vind de Session Cookie

1. In het linker menu, klik op **Cookies**
2. Klik op `http://localhost:3000`
3. Zoek naar een cookie met een naam zoals:
   - `better-auth.session_token`
   - `session`
   - Of een andere cookie die begint met `better-auth`

## Stap 3: Kopieer de Cookie

**Methode 1: Kopieer alleen de waarde**
- Klik op de cookie
- Kopieer de **Value** kolom
- Gebruik: `SCREENSHOT_SESSION_COOKIE="better-auth.session_token=GEKOPIEERDE_WAARDE"`

**Methode 2: Kopieer volledige cookie string**
- Rechtsklik op de cookie → Copy → Copy as cURL
- Of kopieer handmatig: `name=value; domain=localhost; path=/`

## Stap 4: Gebruik in Script

**Windows (PowerShell):**
```powershell
$env:SCREENSHOT_SESSION_COOKIE="better-auth.session_token=JE_WAARDE_HIER"; bun run screenshots
```

**Mac/Linux:**
```bash
SCREENSHOT_SESSION_COOKIE="better-auth.session_token=JE_WAARDE_HIER" bun run screenshots
```

## Alternatief: Database Token

Als je de cookie niet kunt vinden, kun je ook een session token uit de database halen:

1. Open je database (bijv. met DB Browser for SQLite)
2. Ga naar de `session` tabel
3. Zoek je user ID
4. Kopieer de `token` waarde
5. Gebruik: `SCREENSHOT_SESSION_COOKIE="better-auth.session_token=TOKEN_UIT_DATABASE"`

## Troubleshooting

- **Cookie werkt niet**: Zorg dat je de volledige cookie naam en waarde kopieert
- **Cookie expired**: Log opnieuw in en kopieer de nieuwe cookie
- **Domain mismatch**: Zorg dat de cookie domain `localhost` is (of pas het script aan)

