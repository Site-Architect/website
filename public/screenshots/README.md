# Screenshots Directory

Deze directory bevat screenshots voor de "Ons Proces" sectie op de homepage.

## Automatisch Screenshots Maken

Gebruik het geautomatiseerde script om screenshots te maken:

### Zonder login (fallback pagina's):
```bash
bun run screenshots
```

### Met login (echte Website Designer & Project Dashboard):

#### Email/Password:
**Windows (PowerShell):**
```powershell
$env:SCREENSHOT_EMAIL="je@email.com"; $env:SCREENSHOT_PASSWORD="wachtwoord"; bun run screenshots
```

**Mac/Linux:**
```bash
SCREENSHOT_EMAIL=je@email.com SCREENSHOT_PASSWORD=wachtwoord bun run screenshots
```

#### Persistent Login (AANBEVOLEN - één keer inloggen):
**Eerste keer (Windows PowerShell):**
```powershell
$env:SCREENSHOT_LOGIN="true"; $env:SCREENSHOT_HEADLESS="false"; bun run screenshots
```

**Eerste keer (Mac/Linux):**
```bash
SCREENSHOT_LOGIN=true SCREENSHOT_HEADLESS=false bun run screenshots
```

Log in de geopende browser in, en het script slaat je login op. **Volgende keren:** gewoon `bun run screenshots`!

#### Google OAuth (Session Cookie - alternatief):
Kopieer je session cookie uit de browser (zie `scripts/COOKIE_INSTRUCTIES.md` voor details):

**Windows (PowerShell):**
```powershell
$env:SCREENSHOT_SESSION_COOKIE="better-auth.session_token=JE_COOKIE_WAARDE"; bun run screenshots
```

**Mac/Linux:**
```bash
SCREENSHOT_SESSION_COOKIE="better-auth.session_token=JE_COOKIE_WAARDE" bun run screenshots
```

Dit script maakt automatisch alle benodigde screenshots:
- **consultatie.png** - Contact pagina
- **ontwerp.png** - Website Designer (of fallback: Webdesign diensten pagina)
- **ontwikkeling.png** - Project Dashboard (of fallback: Webontwikkeling diensten pagina)
- **lancering.png** - Homepage

**Let op:** Zonder login credentials worden fallback pagina's gebruikt. Voor echte screenshots van de Website Designer en Project Dashboard zijn login credentials vereist.

## Handmatig Screenshots Toevoegen

Als je handmatig screenshots wilt toevoegen:

1. Open de website in je browser
2. Navigeer naar de juiste pagina
3. Maak een screenshot (Windows: `Win + Shift + S`, Mac: `Cmd + Shift + 4`)
4. Sla op als PNG in deze directory met de juiste naam
5. De afbeeldingen worden automatisch geladen in de Process sectie

## Script Configuratie

Het screenshot script staat in `scripts/take-screenshots.js`. Je kunt de configuratie aanpassen:
- `SCREENSHOT_BASE_URL` - De basis URL (standaard: `http://localhost:3000`)
- Screenshot resolutie: 1200x800 pixels met 2x device scale factor voor scherpe afbeeldingen
