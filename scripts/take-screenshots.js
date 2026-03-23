/**
 * Script om screenshots te maken van de website voor de Process sectie.
 * Gebruikt Playwright om de website te openen en screenshots te maken.
 */
console.log('Starting screenshot script');
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

// Laad configuratie (als beschikbaar)
let config = {};
try {
  config = require('./screenshot-config.js');
} catch (e) {
  // Configuratie bestand bestaat niet, gebruik environment variables
  console.log('⚠️  screenshot-config.js niet gevonden, gebruik environment variables');
}

// Basis URL - pas aan naar jouw lokale of productie URL
const BASE_URL = process.env.SCREENSHOT_BASE_URL || config.baseUrl || 'http://localhost:3000';

// Output directory
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'screenshots');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Screenshot configuratie
const SCREENSHOT_CONFIG = {
  width: 1200,
  height: 800,
  deviceScaleFactor: 2, // Hoge resolutie voor scherpe screenshots
};

// Pagina's om te screenshoten
const PAGES = [
  {
    name: 'consultatie',
    url: '/contact',
    description: 'Contact pagina voor consultatie',
    waitSelector: 'h1',
    waitTime: 3000,
    scrollTo: null, // Screenshot vanaf top
  },
  {
    name: 'ontwerp',
    url: null, // Wordt dynamisch bepaald na login
    description: 'Website Designer (ontwerp)',
    waitSelector: 'main',
    waitTime: 5000,
    requiresAuth: true,
    requiresProject: true,
    scrollTo: null,
    fallbackUrl: '/diensten/webdesign',
    note: 'Screenshot van Website Designer interface',
  },
  {
    name: 'ontwikkeling',
    url: '/klant-portaal',
    description: 'Project Dashboard (ontwikkeling)',
    waitSelector: 'main',
    waitTime: 4000,
    requiresAuth: true,
    scrollTo: null,
    fallbackUrl: '/diensten/webontwikkeling',
    note: 'Screenshot van Project Dashboard',
  },
  {
    name: 'lancering',
    url: '/',
    description: 'Homepage met live website',
    waitSelector: 'main',
    waitTime: 3000,
    scrollTo: null,
  },
];

async function takeScreenshot(page, config, projectId = null) {
  const outputPath = path.join(OUTPUT_DIR, `${config.name}.png`);
  
  try {
    console.log(`\n📸 ${config.description}`);
    
    // Bepaal URL - kan dynamisch zijn voor project-specifieke pagina's
    let targetUrl = config.url;
    if (config.requiresProject && projectId) {
      // Voor website designer: navigeer naar de daadwerkelijke designer interface
      if (config.name === 'ontwerp') {
        // Eerst naar de overzichtspagina
        const overviewUrl = `/klant-portaal/project/${projectId}/website-designer`;
        console.log(`   URL: ${BASE_URL}${overviewUrl}`);
        
        await page.goto(`${BASE_URL}${overviewUrl}`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
        
        // Check of we geredirect zijn naar login
        const currentUrl = page.url();
        if (currentUrl.includes('/inloggen') || currentUrl.includes('/login')) {
          if (config.fallbackUrl) {
            console.log(`   ⚠️  Redirect naar login gedetecteerd, gebruik fallback: ${config.fallbackUrl}`);
            targetUrl = config.fallbackUrl;
          } else {
            throw new Error('Authenticatie vereist en geen fallback URL beschikbaar');
          }
        } else {
          // Zoek naar een pagina om te bewerken
          // Probeer eerst de home pagina te vinden, anders de eerste pagina
          try {
            await page.waitForTimeout(2000); // Wacht op pagina's om te laden
            
            // Zoek naar pagina cards - ze worden gerenderd in een grid
            // De PageCard component heeft className "cursor-pointer" en bevat de slug in de tekst
            let pageElement = null;
            let pageSlug = null;
            
            // Methode 1: Zoek naar pagina cards via de grid structuur
            // De cards hebben className met "cursor-pointer" en bevatten een <p> met de slug (bijv. "/home")
            const pageCards = await page.$$('div[class*="cursor-pointer"]');
            if (pageCards.length > 0) {
              console.log(`   📄 ${pageCards.length} pagina card(s) gevonden`);
              
              // Probeer de slug uit de tekst te halen (bijv. "/home" in een <p> element)
              for (const card of pageCards) {
                try {
                  // Zoek naar de <p> met text-muted-foreground die de slug bevat (bijv. "/home")
                  const slugElement = await card.$('p.text-muted-foreground, p[class*="text-muted"]');
                  if (slugElement) {
                    const slugText = await slugElement.textContent();
                    if (slugText && slugText.startsWith('/')) {
                      pageSlug = slugText.substring(1).trim(); // Verwijder de "/" prefix
                      pageElement = card;
                      console.log(`   ✓ Pagina slug gevonden: ${pageSlug}`);
                      break;
                    }
                  }
                } catch (e) {
                  // Continue naar volgende card
                }
              }
              
              // Als we nog geen slug hebben, gebruik de eerste card
              if (!pageSlug && pageCards.length > 0) {
                pageElement = pageCards[0];
                console.log(`   📋 Gebruik eerste pagina card`);
              }
            }
            
            // Methode 2: Zoek naar links in de pagina cards
            if (!pageSlug) {
              const pageLinks = await page.$$('a[href*="/website-designer/"]');
              if (pageLinks.length > 0) {
                const href = await pageLinks[0].getAttribute('href');
                const slugMatch = href.match(/website-designer\/([^\/]+)/);
                if (slugMatch) {
                  pageSlug = slugMatch[1];
                  targetUrl = href.startsWith('/') ? href : `/klant-portaal/project/${projectId}/website-designer/${pageSlug}`;
                  console.log(`   🔗 Pagina link gevonden: ${targetUrl}`);
                }
              }
            }
            
            // Methode 3: Probeer data attributen of andere selectors
            if (!pageSlug) {
              const dataSlug = await page.$('[data-page-slug]');
              if (dataSlug) {
                pageSlug = await dataSlug.getAttribute('data-page-slug');
                targetUrl = `/klant-portaal/project/${projectId}/website-designer/${pageSlug}`;
                console.log(`   📋 Pagina slug uit data attribuut: ${pageSlug}`);
              }
            }
            
            // Als we een element hebben maar nog geen slug, klik erop en haal slug uit URL
            if (pageElement && !pageSlug) {
              console.log(`   🖱️  Klik op pagina card om slug te bepalen...`);
              const navigationPromise = page.waitForNavigation({ 
                waitUntil: 'networkidle', 
                timeout: 15000 
              }).catch(() => {});
              
              await pageElement.click();
              await navigationPromise;
              await page.waitForTimeout(2000);
              
              // Haal slug uit de URL
              const currentPath = new URL(page.url()).pathname;
              const slugMatch = currentPath.match(/website-designer\/([^\/]+)/);
              if (slugMatch) {
                pageSlug = slugMatch[1];
                targetUrl = currentPath;
                console.log(`   ✅ Navigatie naar: ${targetUrl} (slug: ${pageSlug})`);
              } else {
                targetUrl = page.url().replace(BASE_URL, '');
                console.log(`   ✅ Navigatie naar: ${targetUrl}`);
              }
            } else if (pageSlug) {
              // Navigeer direct naar de designer pagina
              targetUrl = `/klant-portaal/project/${projectId}/website-designer/${pageSlug}`;
              console.log(`   🔄 Navigeren naar designer: ${targetUrl}`);
              await page.goto(`${BASE_URL}${targetUrl}`, {
                waitUntil: 'networkidle',
                timeout: 30000,
              });
            } else {
              // Geen pagina gevonden, probeer eerst "home" en dan andere standaard slugs
              const defaultSlugs = ['home', 'index', 'page'];
              let foundSlug = null;
              
              for (const slug of defaultSlugs) {
                try {
                  const testUrl = `/klant-portaal/project/${projectId}/website-designer/${slug}`;
                  const response = await page.goto(`${BASE_URL}${testUrl}`, {
                    waitUntil: 'networkidle',
                    timeout: 10000,
                  });
                  
                  // Check of we niet geredirect zijn naar de overzichtspagina
                  const finalPath = new URL(page.url()).pathname;
                  if (finalPath.includes(`/website-designer/${slug}`)) {
                    foundSlug = slug;
                    targetUrl = testUrl;
                    console.log(`   ✓ Standaard pagina gevonden: ${slug}`);
                    break;
                  }
                } catch (e) {
                  // Continue naar volgende slug
                }
              }
              
              if (!foundSlug) {
                // Laatste fallback: gebruik "home"
                pageSlug = 'home';
                targetUrl = `/klant-portaal/project/${projectId}/website-designer/${pageSlug}`;
                console.log(`   ℹ️  Geen pagina gevonden, gebruik standaard: ${targetUrl}`);
                await page.goto(`${BASE_URL}${targetUrl}`, {
                  waitUntil: 'networkidle',
                  timeout: 30000,
                });
              }
            }
            
            // Wacht op de designer interface om te laden
            await page.waitForTimeout(3000);
            
            // Wacht op specifieke designer elementen (Puck editor)
            try {
              // Puck editor heeft specifieke classes
              await page.waitForSelector('[class*="Puck"], [class*="puck"], [data-puck-root], iframe[src*="puck"]', { timeout: 10000 });
              console.log(`   ✓ Designer interface (Puck) geladen`);
            } catch (e) {
              // Probeer andere designer elementen
              try {
                await page.waitForSelector('canvas, [class*="designer"], [class*="editor"]', { timeout: 5000 });
                console.log(`   ✓ Designer elementen gevonden`);
              } catch (e2) {
                console.log(`   ⚠️  Designer elementen niet gevonden, doorgaan met screenshot...`);
              }
            }
          } catch (e) {
            console.log(`   ⚠️  Kon niet naar designer navigeren: ${e.message}`);
            // Fallback naar overzichtspagina
            targetUrl = overviewUrl;
          }
        }
      }
    }
    
    // Als geen URL beschikbaar is, gebruik fallback
    if (!targetUrl && config.fallbackUrl) {
      targetUrl = config.fallbackUrl;
    }
    
    if (!targetUrl) {
      throw new Error('Geen URL beschikbaar voor deze screenshot');
    }
    
    // Voor "ontwikkeling" moeten we expliciet naar het dashboard navigeren
    // (niet naar de website designer die we mogelijk net hebben bezocht)
    if (config.name === 'ontwikkeling') {
      // Forceer navigatie naar het dashboard
      const dashboardUrl = '/klant-portaal';
      const currentPath = new URL(page.url()).pathname;
      
      // Check of we echt op het dashboard zijn (niet op /project/ of /website-designer)
      const isOnDashboard = currentPath === dashboardUrl || 
                           (currentPath.startsWith(dashboardUrl + '/') && 
                            !currentPath.includes('/project/') && 
                            !currentPath.includes('/website-designer'));
      
      if (!isOnDashboard) {
        console.log(`   URL: ${BASE_URL}${dashboardUrl} (van ${currentPath})`);
        await page.goto(`${BASE_URL}${dashboardUrl}`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
      } else {
        console.log(`   ✓ Al op dashboard pagina: ${currentPath}`);
      }
      targetUrl = dashboardUrl; // Update targetUrl voor consistentie
    } else if (config.name === 'lancering') {
      // Voor "lancering" moeten we expliciet naar de homepage navigeren
      // (niet naar het dashboard of andere pagina's waar we mogelijk zijn)
      const homepageUrl = '/';
      const currentPath = new URL(page.url()).pathname;
      
      // Forceer altijd navigatie naar homepage (behalve als we al op homepage zijn)
      if (currentPath !== homepageUrl && currentPath !== '') {
        console.log(`   URL: ${BASE_URL}${homepageUrl} (van ${currentPath})`);
        await page.goto(`${BASE_URL}${homepageUrl}`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
      } else {
        console.log(`   ✓ Al op homepage`);
      }
      targetUrl = homepageUrl; // Update targetUrl voor consistentie
    } else {
      // Voor andere pagina's, check of we al op de juiste pagina zijn
      const currentPath = new URL(page.url()).pathname;
      const targetPath = targetUrl.startsWith('/') ? targetUrl : `/${targetUrl}`;
      
      if (currentPath !== targetPath && !currentPath.includes(targetPath)) {
        console.log(`   URL: ${BASE_URL}${targetUrl}`);
        await page.goto(`${BASE_URL}${targetUrl}`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
      } else {
        console.log(`   ✓ Al op juiste pagina`);
      }
    }
    
    // Check of we geredirect zijn naar login
    const currentUrl = page.url();
    if (currentUrl.includes('/inloggen') || currentUrl.includes('/login')) {
      if (config.fallbackUrl) {
        console.log(`   ⚠️  Redirect naar login gedetecteerd, gebruik fallback: ${config.fallbackUrl}`);
        await page.goto(`${BASE_URL}${config.fallbackUrl}`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
      } else {
        throw new Error('Authenticatie vereist en geen fallback URL beschikbaar');
      }
    }
    
    // Wacht op specifieke selector als opgegeven
    if (config.waitSelector) {
      try {
        await page.waitForSelector(config.waitSelector, { timeout: 10000 });
        console.log(`   ✓ Selector "${config.waitSelector}" gevonden`);
      } catch (e) {
        console.log(`   ⚠️  Selector "${config.waitSelector}" niet gevonden, doorgaan...`);
      }
    }
    
    // Wacht even voor animaties en rendering (langer voor designer en dashboard)
    let waitTime = config.waitTime || 2000;
    if (config.name === 'ontwerp') {
      waitTime = 5000; // Designer heeft meer tijd nodig
    } else if (config.name === 'ontwikkeling') {
      waitTime = 4000; // Dashboard heeft wat extra tijd nodig om projecten te laden
    }
    await page.waitForTimeout(waitTime);
    
    // Scroll naar boven om consistentie te garanderen
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    
    // Wacht tot alle animaties klaar zijn
    await page.evaluate(() => {
      return new Promise((resolve) => {
        if (document.readyState === 'complete') {
          resolve();
        } else {
          window.addEventListener('load', resolve);
        }
      });
    });
    
    // Extra wachttijd voor CSS animaties
    await page.waitForTimeout(1000);
    
    // Verifieer dat we op de juiste pagina zijn (vooral belangrijk voor ontwikkeling)
    const finalUrl = page.url();
    const finalPath = new URL(finalUrl).pathname;
    
    if (config.name === 'ontwikkeling') {
      // Voor ontwikkeling moeten we op /klant-portaal zijn (NIET op /website-designer of /project/)
      // De exacte path moet /klant-portaal zijn of beginnen met /klant-portaal/ maar niet /klant-portaal/project/
      const isOnDashboard = finalPath === '/klant-portaal' || 
                           (finalPath.startsWith('/klant-portaal/') && 
                            !finalPath.includes('/project/') && 
                            !finalPath.includes('/website-designer') &&
                            !finalPath.includes('/facturen') &&
                            !finalPath.includes('/profiel') &&
                            !finalPath.includes('/instellingen') &&
                            !finalPath.includes('/admin'));
      
      if (!isOnDashboard) {
        console.log(`   ⚠️  Niet op dashboard pagina (huidige: ${finalPath}), navigeer opnieuw...`);
        await page.goto(`${BASE_URL}/klant-portaal`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
        await page.waitForTimeout(2000);
        const newPath = new URL(page.url()).pathname;
        console.log(`   ✓ Navigatie voltooid naar: ${newPath}`);
      } else {
        console.log(`   ✓ Op dashboard pagina: ${finalPath}`);
      }
    } else if (config.name === 'ontwerp') {
      // Voor ontwerp moeten we op /website-designer zijn
      if (!finalPath.includes('/website-designer/')) {
        console.log(`   ⚠️  Niet op designer pagina, huidige: ${finalPath}`);
      } else {
        console.log(`   ✓ Op designer pagina: ${finalPath}`);
      }
    } else if (config.name === 'lancering') {
      // Voor lancering moeten we op de homepage zijn (niet op /klant-portaal of andere pagina's)
      const isOnHomepage = finalPath === '/' || finalPath === '';
      
      if (!isOnHomepage) {
        console.log(`   ⚠️  Niet op homepage (huidige: ${finalPath}), navigeer opnieuw...`);
        await page.goto(`${BASE_URL}/`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
        await page.waitForTimeout(2000);
        const newPath = new URL(page.url()).pathname;
        console.log(`   ✓ Navigatie voltooid naar: ${newPath}`);
      } else {
        console.log(`   ✓ Op homepage: ${finalPath}`);
      }
    }
    
    // Verberg scrollbars voor mooiere screenshots
    await page.addStyleTag({
      content: `
        ::-webkit-scrollbar { display: none !important; }
        * { scrollbar-width: none !important; }
      `
    });
    
    // Maak screenshot met hoge kwaliteit
    await page.screenshot({
      path: outputPath,
      width: SCREENSHOT_CONFIG.width,
      height: SCREENSHOT_CONFIG.height,
      fullPage: false,
      animations: 'disabled', // Disable animaties voor consistente screenshots
      clip: {
        x: 0,
        y: 0,
        width: SCREENSHOT_CONFIG.width,
        height: SCREENSHOT_CONFIG.height,
      },
    });
    
    console.log(`   ✅ Screenshot opgeslagen: ${outputPath}`);
    return true;
    
  } catch (error) {
    console.error(`   ❌ Fout bij screenshot ${config.name}:`, error.message);
    
    // Probeer fallback als beschikbaar
    if (config.fallbackUrl && !error.message.includes('fallback')) {
      console.log(`   🔄 Probeer fallback URL: ${config.fallbackUrl}`);
      try {
        await page.goto(`${BASE_URL}${config.fallbackUrl}`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
        await page.waitForTimeout(3000);
        await page.screenshot({
          path: outputPath,
          width: SCREENSHOT_CONFIG.width,
          height: SCREENSHOT_CONFIG.height,
          fullPage: false,
          animations: 'disabled',
        });
        console.log(`   ✅ Fallback screenshot opgeslagen: ${outputPath}`);
        return true;
      } catch (fallbackError) {
        console.error(`   ❌ Fallback ook gefaald:`, fallbackError.message);
      }
    }
    
    return false;
  }
}

async function checkServer() {
  try {
    const http = require('http');
    return new Promise((resolve) => {
      const req = http.get(BASE_URL, (res) => {
        resolve(res.statusCode === 200 || res.statusCode === 404); // 404 is ok, betekent server draait
      });
      req.on('error', () => resolve(false));
      req.setTimeout(3000, () => {
        req.destroy();
        resolve(false);
      });
    });
  } catch (e) {
    return false;
  }
}

async function loginIfNeeded(page, email, password) {
  // Check of we al ingelogd zijn
  await page.goto(`${BASE_URL}/klant-portaal`, { waitUntil: 'networkidle' });
  const currentUrl = page.url();
  
  if (!currentUrl.includes('/inloggen') && !currentUrl.includes('/login')) {
    console.log('   ✓ Al ingelogd of geen login vereist');
    return true;
  }
  
  if (!email || !password) {
    console.log('   ⚠️  Login vereist maar geen credentials opgegeven');
    return false;
  }
  
  console.log('   🔐 Proberen in te loggen...');
  
  try {
    // Navigeer naar login pagina
    await page.goto(`${BASE_URL}/inloggen`, { waitUntil: 'networkidle' });
    
    // Wacht op form velden
    await page.waitForSelector('input[id="email"]', { timeout: 10000 });
    await page.waitForSelector('input[id="password"]', { timeout: 10000 });
    
    // Vul login formulier in
    await page.fill('input[id="email"]', email);
    await page.fill('input[id="password"]', password);
    
    // Wacht even voor eventuele validatie
    await page.waitForTimeout(1000);
    
    // Wacht op de submit button en klik erop
    // De button heeft type="submit" en onClick handler
    await page.waitForSelector('button[type="submit"]:not([disabled])', { timeout: 5000 });
    
    // Wacht op response van auth API (Better Auth gebruikt /api/auth/...)
    const responsePromise = page.waitForResponse(response => {
      const url = response.url();
      return url.includes('/api/auth/') && (
        url.includes('sign-in') || 
        url.includes('signin') ||
        response.request().method() === 'POST'
      );
    }, { timeout: 15000 }).catch(() => null);
    
    // Klik op submit button
    await page.click('button[type="submit"]');
    
    // Wacht op response
    const response = await responsePromise;
    if (response) {
      const status = response.status();
      console.log(`   📡 Auth API response: ${status}`);
    }
    
    // Wacht op redirect (kan naar klant-portaal of verify-2fa)
    // Better Auth doet client-side redirects, dus we moeten wachten
    let redirectSuccess = false;
    try {
      // Wacht tot URL verandert (max 15 seconden)
      await page.waitForFunction(() => {
        return !window.location.pathname.includes('/inloggen') && 
               !window.location.pathname.includes('/login');
      }, { timeout: 15000 });
      redirectSuccess = true;
    } catch (e) {
      // Als waitForFunction faalt, probeer waitForURL
      try {
        await page.waitForURL(url => {
          const urlString = typeof url === 'string' ? url : url.toString();
          return !urlString.includes('/inloggen') && !urlString.includes('/login');
        }, { 
          timeout: 5000,
          waitUntil: 'domcontentloaded'
        });
        redirectSuccess = true;
      } catch (e2) {
        // Laatste poging: wacht even en check handmatig
        await page.waitForTimeout(3000);
      }
    }
    
    // Check of we succesvol zijn ingelogd
    const finalUrl = page.url();
    if (finalUrl.includes('/klant-portaal') || finalUrl.includes('/verify-2fa')) {
      console.log('   ✅ Succesvol ingelogd');
      // Als we naar 2FA worden gestuurd, wacht even
      if (finalUrl.includes('/verify-2fa')) {
        console.log('   ⚠️  Redirect naar 2FA verificatie - login mogelijk succesvol');
      }
      return true;
    } else if (!finalUrl.includes('/inloggen') && !finalUrl.includes('/login')) {
      console.log(`   ✅ Redirect gedetecteerd naar: ${finalUrl}`);
      return true;
    } else {
      console.log(`   ⚠️  Login mogelijk gefaald, nog op: ${finalUrl}`);
      // Check voor error messages
      const errorElement = await page.$('[class*="destructive"], [class*="error"]');
      if (errorElement) {
        const errorText = await errorElement.textContent();
        console.log(`   💬 Error bericht: ${errorText}`);
      }
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Login gefaald: ${error.message}`);
    // Debug: maak screenshot van login pagina bij fout
    try {
      const debugPath = path.join(OUTPUT_DIR, 'login-debug.png');
      await page.screenshot({ path: debugPath });
      console.log(`   📸 Debug screenshot opgeslagen: ${debugPath}`);
    } catch (e) {
      // Ignore screenshot errors
    }
    return false;
  }
}

async function getFirstProjectId(page) {
  try {
    // Ga naar klant-portaal
    await page.goto(`${BASE_URL}/klant-portaal`, { waitUntil: 'networkidle' });
    
    // Wacht op project cards of links
    await page.waitForTimeout(2000);
    
    // Zoek naar project links - probeer verschillende selectors
    const projectLink = await page.$('a[href*="/klant-portaal/project/"]');
    if (projectLink) {
      const href = await projectLink.getAttribute('href');
      const match = href.match(/\/klant-portaal\/project\/([^\/]+)/);
      if (match && match[1]) {
        return match[1];
      }
    }
    
    // Alternatief: zoek in de DOM naar project IDs
    const projectElements = await page.$$('[data-project-id], [href*="/project/"]');
    for (const element of projectElements) {
      const href = await element.getAttribute('href');
      if (href) {
        const match = href.match(/\/project\/([^\/]+)/);
        if (match && match[1]) {
          return match[1];
        }
      }
    }
    
    return null;
  } catch (error) {
    console.log(`   ⚠️  Kon project ID niet vinden: ${error.message}`);
    return null;
  }
}

async function main() {
  console.log('🚀 Screenshot script gestart');
  console.log(`📍 Base URL: ${BASE_URL}`);
  console.log(`📁 Output directory: ${OUTPUT_DIR}`);
  console.log('─'.repeat(50));
  
  // Check of server draait
  const serverRunning = await checkServer();
  if (!serverRunning) {
    console.log(`\n⚠️  Waarschuwing: Server lijkt niet te draaien op ${BASE_URL}`);
    console.log(`   Zorg dat je development server draait: bun run dev`);
    console.log(`   Het script zal doorgaan, maar screenshots kunnen falen.\n`);
  } else {
    console.log(`✓ Server is bereikbaar\n`);
  }
  
  // Gebruik persistent browser context voor login state
  // Dit onthoudt je login tussen script runs
  const userDataDir = path.join(__dirname, '..', '.playwright-browser');
  const storageStatePath = path.join(__dirname, '..', '.playwright-auth.json');
  
  // Check of we een opgeslagen login state hebben
  let storageState = null;
  if (fs.existsSync(storageStatePath)) {
    try {
      storageState = JSON.parse(fs.readFileSync(storageStatePath, 'utf8'));
      console.log('\n✅ Opgeslagen login state gevonden!');
    } catch (e) {
      console.log('\n⚠️  Kon opgeslagen login state niet lezen, start met nieuwe browser');
    }
  }
  
  // Check of we in non-headless mode moeten draaien (voor eerste keer login)
  // Gebruik eerst configuratie, dan environment variable
  const headlessMode = config.headless !== false && process.env.SCREENSHOT_HEADLESS !== 'false';
  const shouldLogin = !storageState && process.env.SCREENSHOT_LOGIN === 'true';
  
  let browser;
  let context;
  
  // Gebruik launchPersistentContext als we een persistent context willen
  if (shouldLogin) {
    console.log('\n🌐 Browser geopend voor eerste keer login');
    console.log('   📋 Instructies:');
    console.log('   1. Log in op http://localhost:3000 in de geopende browser');
    console.log('   2. Wacht tot je op het klantportaal bent');
    console.log('   3. Het script wacht 15 seconden en slaat dan je login op');
    console.log('   ⏳ Wachten 15 seconden voor login...\n');
    
    // Gebruik launchPersistentContext voor persistent login
    context = await chromium.launchPersistentContext(userDataDir, {
      headless: false,
      viewport: {
        width: SCREENSHOT_CONFIG.width,
        height: SCREENSHOT_CONFIG.height,
      },
      deviceScaleFactor: SCREENSHOT_CONFIG.deviceScaleFactor,
      slowMo: 50,
    });
    
    browser = context.browser();
    await new Promise(resolve => setTimeout(resolve, 15000));
  } else {
    // Normale launch voor normale runs
    browser = await chromium.launch({
      headless: headlessMode,
    });
  }
  
  // Check voor browser cookies (voor Google OAuth gebruikers)
  const sessionCookie = process.env.SCREENSHOT_SESSION_COOKIE;
  const cookies = [];
  
  if (sessionCookie) {
    // Parse cookie string (format: name=value; domain=localhost; path=/)
    // Of alleen de waarde (dan proberen we verschillende cookie namen)
    try {
      let cookieName = 'better-auth.session_token';
      let cookieValue = sessionCookie;
      
      // Als het een volledige cookie string is (name=value; ...)
      if (sessionCookie.includes('=')) {
        const [nameValue, ...parts] = sessionCookie.split(';').map(s => s.trim());
        const parts2 = nameValue.split('=');
        cookieName = parts2[0].trim();
        cookieValue = parts2.slice(1).join('=').trim();
        
        // URL decode de waarde
        cookieValue = decodeURIComponent(cookieValue);
        
        const cookieObj = {
          name: cookieName,
          value: cookieValue,
          domain: 'localhost',
          path: '/',
          httpOnly: true,
          secure: false,
          sameSite: 'Lax',
        };
        
        // Parse extra attributen
        for (const part of parts) {
          const [key, val] = part.split('=').map(s => s.trim());
          if (key.toLowerCase() === 'domain') {
            cookieObj.domain = val;
          } else if (key.toLowerCase() === 'path') {
            cookieObj.path = val;
          }
        }
        
        cookies.push(cookieObj);
      } else {
        // Alleen waarde gegeven - gebruik de exacte cookie naam die we weten
        // Better-auth gebruikt exact deze naam (gezien in browser)
        const cookieName = 'better-auth.session_token';
        
        // Probeer de waarde zoals die is (niet decoded) - browsers sturen URL encoded cookies
        cookies.push({
          name: cookieName,
          value: sessionCookie, // Gebruik de waarde zoals gegeven (mogelijk URL encoded)
          domain: 'localhost',
          path: '/',
          httpOnly: true,
          secure: false,
          sameSite: 'Lax',
        });
        
        // Probeer ook decoded versie als het URL encoded is
        try {
          const decoded = decodeURIComponent(sessionCookie);
          if (decoded !== sessionCookie) {
            cookies.push({
              name: cookieName,
              value: decoded,
              domain: 'localhost',
              path: '/',
              httpOnly: true,
              secure: false,
              sameSite: 'Lax',
            });
          }
        } catch (e) {
          // Als decode faalt, gebruik alleen de raw waarde
        }
        
        console.log(`\n🍪 Session cookie gevonden (${cookieName}), probeer ${cookies.length} versie(s)...`);
      }
    } catch (error) {
      console.log(`\n⚠️  Fout bij parsen van session cookie: ${error.message}`);
    }
  }
  
  // Maak context alleen als we die nog niet hebben (bij shouldLogin hebben we al een context)
  if (!context) {
    context = await browser.newContext({
      viewport: {
        width: SCREENSHOT_CONFIG.width,
        height: SCREENSHOT_CONFIG.height,
      },
      deviceScaleFactor: SCREENSHOT_CONFIG.deviceScaleFactor,
      // Gebruik opgeslagen login state als beschikbaar
      ...(storageState ? { storageState } : {}),
      // Voeg cookies toe als beschikbaar (voor backward compatibility)
      ...(cookies.length > 0 && !storageState && { cookies }),
    });
  }
  
  // Gebruik bestaande page als we persistent context hebben, anders maak nieuwe
  let page;
  if (shouldLogin && context.pages().length > 0) {
    page = context.pages()[0];
    // Zorg dat viewport correct is
    await page.setViewportSize({
      width: SCREENSHOT_CONFIG.width,
      height: SCREENSHOT_CONFIG.height,
    });
  } else {
    page = await context.newPage();
  }
  
  // Probeer in te loggen als credentials beschikbaar zijn
  // Gebruik eerst configuratie bestand, dan environment variables
  const loginEmail = process.env.SCREENSHOT_EMAIL || config.email;
  const loginPassword = process.env.SCREENSHOT_PASSWORD || config.password;
  
  let isLoggedIn = false;
  let projectId = null;
  
  // Check of we al ingelogd zijn via cookie
  if (cookies.length > 0) {
    console.log('\n🔐 Checken of session cookie werkt...');
    console.log(`   Probeer ${cookies.length} cookie(s)...`);
    
    // Log welke cookies we proberen (zonder de volledige waarde)
    for (const cookie of cookies) {
      console.log(`   - ${cookie.name} (waarde: ${cookie.value.substring(0, 20)}...)`);
    }
    
    await page.goto(`${BASE_URL}/klant-portaal`, { waitUntil: 'networkidle' });
    const currentUrl = page.url();
    
    // Debug: check welke cookies er zijn
    const pageCookies = await context.cookies();
    if (pageCookies.length > 0) {
      console.log(`   📋 Browser heeft ${pageCookies.length} cookie(s):`);
      for (const cookie of pageCookies) {
        console.log(`      - ${cookie.name}`);
      }
    }
    
    if (!currentUrl.includes('/inloggen') && !currentUrl.includes('/login')) {
      console.log('   ✅ Session cookie werkt!');
      isLoggedIn = true;
    } else {
      console.log(`   ⚠️  Session cookie werkt niet (redirect naar: ${currentUrl})`);
      console.log('   💡 Tip: Controleer de exacte cookie naam in je browser Developer Tools');
    }
  }
  
  // Als we handmatig hebben ingelogd, sla de state op voor volgende keer
  if (shouldLogin) {
    console.log('\n💾 Opslaan van login state...');
    try {
      // Gebruik de eerste page van de persistent context
      const pages = context.pages();
      const loginPage = pages.length > 0 ? pages[0] : await context.newPage();
      
      await loginPage.goto(`${BASE_URL}/klant-portaal`, { waitUntil: 'networkidle' });
      const currentUrl = loginPage.url();
      
      if (!currentUrl.includes('/inloggen') && !currentUrl.includes('/login')) {
        // Sla de browser state op
        const state = await context.storageState({ path: storageStatePath });
        console.log('   ✅ Login state opgeslagen! Volgende keer wordt dit automatisch gebruikt.');
        isLoggedIn = true;
        
        // Sluit de browser window niet, zodat gebruiker kan zien dat het werkt
        console.log('   🌐 Browser blijft open zodat je kunt zien dat login werkt');
        console.log('   💡 Sluit de browser handmatig wanneer klaar');
      } else {
        console.log(`   ⚠️  Nog niet ingelogd (redirect naar: ${currentUrl})`);
        console.log('   💡 Zorg dat je ingelogd bent en probeer opnieuw met SCREENSHOT_LOGIN=true');
      }
    } catch (error) {
      console.log(`   ❌ Fout bij opslaan login state: ${error.message}`);
    }
  }
  
  // Als we in non-headless mode zijn, check of er nu cookies zijn na handmatige login
  if (!headlessMode && !isLoggedIn && !shouldLogin) {
    console.log('\n🔍 Checken of handmatige login gelukt is...');
    await page.goto(`${BASE_URL}/klant-portaal`, { waitUntil: 'networkidle' });
    const currentUrl = page.url();
    
    // Haal alle cookies op die nu in de browser zijn
    const allCookies = await context.cookies();
    if (allCookies.length > 0) {
      console.log(`   📋 Gevonden ${allCookies.length} cookie(s) na handmatige login:`);
      for (const cookie of allCookies) {
        console.log(`      - ${cookie.name}`);
      }
    }
    
    if (!currentUrl.includes('/inloggen') && !currentUrl.includes('/login')) {
      console.log('   ✅ Handmatige login succesvol!');
      isLoggedIn = true;
    } else {
      console.log(`   ⚠️  Nog niet ingelogd (redirect naar: ${currentUrl})`);
    }
  }
  
  if (!isLoggedIn && loginEmail && loginPassword) {
    console.log('\n🔐 Authenticatie poging met email/password...');
    isLoggedIn = await loginIfNeeded(page, loginEmail, loginPassword);
  }
  
  if (isLoggedIn) {
    // Probeer een project ID te vinden
    console.log('\n🔍 Zoeken naar project...');
    projectId = await getFirstProjectId(page);
    if (projectId) {
      console.log(`   ✓ Project gevonden: ${projectId}`);
    } else {
      console.log('   ⚠️  Geen project gevonden - screenshots van project pagina\'s kunnen falen');
    }
  } else if (!sessionCookie && !loginEmail && !storageState) {
    console.log('\n💡 Tips voor authenticatie:');
    console.log('   🎯 AANBEVOLEN: Gebruik persistent login (één keer inloggen):');
    console.log('      SCREENSHOT_LOGIN=true SCREENSHOT_HEADLESS=false bun run screenshots');
    console.log('   Of:');
    console.log('   1. Email/Password: SCREENSHOT_EMAIL en SCREENSHOT_PASSWORD');
    console.log('   2. Google OAuth: Kopieer session cookie uit browser (zie README)');
  }
  
  let successCount = 0;
  let skippedCount = 0;
  let fallbackCount = 0;
  
  for (const config of PAGES) {
    // Check voor auth requirements
    if (config.requiresAuth && !isLoggedIn) {
      console.log(`\n⚠️  ${config.name} vereist authenticatie`);
      if (config.note) {
        console.log(`   ${config.note}`);
      }
    }
    
    // Check voor project requirements
    if (config.requiresProject && !projectId) {
      console.log(`\n⚠️  ${config.name} vereist een project`);
      if (config.fallbackUrl) {
        console.log(`   Gebruik fallback: ${config.fallbackUrl}`);
      }
    }
    
    const success = await takeScreenshot(page, config, projectId);
    
    if (success) {
      successCount++;
      // Check of we een fallback hebben gebruikt
      const currentUrl = page.url();
      if (config.fallbackUrl && currentUrl.includes(config.fallbackUrl)) {
        fallbackCount++;
      }
    } else if (config.requiresAuth) {
      skippedCount++;
    }
  }
  
  await browser.close();
  
  console.log('\n' + '─'.repeat(50));
  console.log(`✨ Klaar!`);
  console.log(`   ✅ ${successCount} screenshots gemaakt`);
  if (fallbackCount > 0) {
    console.log(`   ⚠️  ${fallbackCount} screenshots gebruikten fallback URLs (authenticatie vereist)`);
    console.log(`   💡 Tip: Gebruik SCREENSHOT_EMAIL en SCREENSHOT_PASSWORD voor echte screenshots`);
  }
  if (skippedCount > 0) {
    console.log(`   ⚠️  ${skippedCount} screenshots overgeslagen`);
  }
  console.log(`📁 Screenshots staan in: ${OUTPUT_DIR}`);
}

main().catch(console.error);

