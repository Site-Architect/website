# Screenshot Script

Dit script maakt automatisch screenshots van de website voor de Process sectie.

## Installatie

Playwright is al geïnstalleerd via `bun add -d playwright`. Als je het handmatig moet installeren:

```bash
bun add -d playwright
bunx playwright install chromium
```

## Gebruik

### Basis gebruik (zonder login)

1. Start je development server:
```bash
bun run dev
```

2. Run het screenshot script:
```bash
bun run screenshots
```

Dit maakt screenshots van publieke pagina's. Voor pagina's die authenticatie vereisen worden fallback pagina's gebruikt.

### Met login (voor echte Website Designer & Project Dashboard screenshots)

#### Optie 1: Email/Password Login

**Windows (PowerShell):**
```powershell
$env:SCREENSHOT_EMAIL="je@email.com"; $env:SCREENSHOT_PASSWORD="wachtwoord"; bun run screenshots
```

**Windows (CMD):**
```cmd
set SCREENSHOT_EMAIL=je@email.com && set SCREENSHOT_PASSWORD=wachtwoord && bun run screenshots
```

**Mac/Linux:**
```bash
SCREENSHOT_EMAIL=je@email.com SCREENSHOT_PASSWORD=wachtwoord bun run screenshots
```

#### Optie 2: Persistent Login (AANBEVOLEN voor Google OAuth)

**Eenvoudigste en meest betrouwbare methode - één keer inloggen, daarna automatisch:**

**Eerste keer (Windows PowerShell):**
```powershell
$env:SCREENSHOT_LOGIN="true"; $env:SCREENSHOT_HEADLESS="false"; bun run screenshots
```

**Eerste keer (Mac/Linux):**
```bash
SCREENSHOT_LOGIN=true SCREENSHOT_HEADLESS=false bun run screenshots
```

Dit opent een browser window. Log handmatig in (met Google OAuth of email/password), en het script slaat je login automatisch op. **Volgende keren hoef je alleen `bun run screenshots` te runnen** - het gebruikt automatisch je opgeslagen login!

**Na eerste keer login:**
```bash
bun run screenshots
```

De login wordt opgeslagen in `.playwright-auth.json` en wordt automatisch gebruikt bij volgende runs.

#### Optie 2b: Google OAuth (Session Cookie)

**OF gebruik een session cookie:**

#### Optie 2b: Google OAuth (Session Cookie)

Als je ingelogd bent via Google OAuth, kun je je session cookie uit de browser kopiëren:

1. **Open je browser** waar je ingelogd bent op `http://localhost:3000`
2. **Open Developer Tools** (F12 of Rechtsklik → Inspecteren)
3. Ga naar **Application** tab (Chrome) of **Storage** tab (Firefox)
4. Klik op **Cookies** → `http://localhost:3000`
5. Zoek de cookie genaamd `better-auth.session_token` (of vergelijkbaar)
6. **Kopieer de volledige cookie waarde**

**Gebruik de cookie:**

**Windows (PowerShell):**
```powershell
$env:SCREENSHOT_SESSION_COOKIE="better-auth.session_token=JE_COOKIE_WAARDE_HIER"; bun run screenshots
```

**Mac/Linux:**
```bash
SCREENSHOT_SESSION_COOKIE="better-auth.session_token=JE_COOKIE_WAARDE_HIER" bun run screenshots
```

**Tip:** Je kunt ook meerdere cookies toevoegen door ze te scheiden met `;`:
```
SCREENSHOT_SESSION_COOKIE="better-auth.session_token=xxx; domain=localhost; path=/"
```

### Met custom URL

```bash
SCREENSHOT_BASE_URL=http://localhost:3000 bun run screenshots
```

Of combineer beide:
```bash
SCREENSHOT_EMAIL=je@email.com SCREENSHOT_PASSWORD=wachtwoord SCREENSHOT_BASE_URL=http://localhost:3000 bun run screenshots
```

## Output

De screenshots worden opgeslagen in `public/screenshots/`:
- `consultatie.png` - Contact pagina
- `ontwerp.png` - Website Designer interface (vereist login + project)
- `ontwikkeling.png` - Project Dashboard (vereist login)
- `lancering.png` - Homepage

**Let op:** Voor `ontwerp.png` en `ontwikkeling.png` heb je login credentials nodig. Zonder credentials worden fallback pagina's gebruikt.

## Configuratie

Het script gebruikt de volgende instellingen:
- **Resolutie**: 1200x800 pixels
- **Device Scale Factor**: 2x (voor scherpe screenshots)
- **Animations**: Uitgeschakeld (voor consistente screenshots)
- **Base URL**: `http://localhost:3000` (kan worden aangepast via environment variable)

## Troubleshooting

- Zorg dat de development server draait voordat je het script runt
- Pas de `SCREENSHOT_BASE_URL` aan als je een andere URL gebruikt
- Als bepaalde pagina's authenticatie vereisen, worden fallback URLs gebruikt

### Login werkt niet?

**Aanbevolen oplossing:** Gebruik persistent login (Optie 2 hierboven). Dit is de meest betrouwbare methode.

Als persistent login niet werkt:

1. **Verwijder oude login state:**
   ```bash
   rm .playwright-auth.json
   ```
   En probeer opnieuw met `SCREENSHOT_LOGIN=true`

2. **Check of de cookie nog geldig is** - cookies kunnen verlopen zijn
3. **Maak een test account** met email/password voor eenvoudigere authenticatie
4. **Gebruik email/password login** in plaats van Google OAuth
