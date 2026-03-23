# Todolist 2 - Nieuwe Verbeterpunten (niet in todolist.md)

## Overzicht
Deze lijst bevat alleen nieuwe taken die niet overlappen met `todolist.md`.
Focus: performance, SEO, toegankelijkheid, betrouwbaarheid, conversie en beheer.

---

## 🔴 Hoge Prioriteit

### 1. Performance optimalisatie (Core Web Vitals)
**Status:** ⏳ Pending  
**Beschrijving:** Verlaag laadtijd en verbeter gebruikerservaring op mobiel en desktop.

**Taken:**
- [ ] Meet huidige CWV met Lighthouse/PageSpeed (LCP, INP, CLS) op home + dashboard
- [ ] Optimaliseer afbeeldingen (format, sizing, lazy loading, preload hero)
- [ ] Verwijder of vertraag zware scripts die niet direct nodig zijn
- [ ] Controleer font loading (preconnect/preload, fallback fonts)
- [ ] Stel performance budget in (bijv. max JS per route)

**Bestanden om te updaten:**
- `app/layout.tsx`
- `next.config.*`
- Componenten met zware media of scripts

---

### 2. SEO basis en rich snippets versterken
**Status:** ⏳ Pending  
**Beschrijving:** Verbeter vindbaarheid en click-through via metadata en structured data.

**Taken:**
- [ ] Per belangrijke pagina unieke `title` + `description` toevoegen/controleren
- [ ] Open Graph en Twitter metadata standaardiseren
- [ ] JSON-LD toevoegen (Organization, LocalBusiness, Service, FAQ waar relevant)
- [ ] XML sitemap en robots.txt controleren op volledigheid
- [ ] Canonical tags checken om duplicate content te voorkomen

**Bestanden om te updaten:**
- Route-level metadata bestanden in `app/`
- Eventuele SEO utilities in `lib/`

---

### 3. Accessibility (WCAG) quick wins
**Status:** ⏳ Pending  
**Beschrijving:** Maak de site beter bruikbaar voor iedereen en verlaag juridische risico's.

**Taken:**
- [ ] Controleer kleurcontrast op primary buttons, muted text en cards
- [ ] Voeg ontbrekende labels/aria-attributen toe aan forms/dialogs
- [ ] Keyboard navigatie testen (focus states, tab-volgorde, dialogs)
- [ ] Alt-teksten en linkteksten verbeteren
- [ ] `prefers-reduced-motion` ondersteunen bij animaties

**Bestanden om te updaten:**
- `components/**`
- `app/**`

---

## 🟡 Medium Prioriteit

### 4. 404/500/error UX pagina's verbeteren
**Status:** ⏳ Pending  
**Beschrijving:** Zorg dat fouten professioneel en behulpzaam worden afgehandeld.

**Taken:**
- [ ] Mooie 404 pagina met duidelijke CTA's (home, contact, dashboard)
- [ ] Generieke error boundary pagina met vriendelijke uitleg
- [ ] Empty states toevoegen waar lijsten leeg kunnen zijn
- [ ] Retry acties toevoegen op falende data-loads

**Bestanden om te maken/updaten:**
- `app/not-found.tsx`
- `app/error.tsx`
- Relevante lijstcomponenten in `components/dashboard/`

---

### 5. Contact & lead funnel verbeteren
**Status:** ⏳ Pending  
**Beschrijving:** Verhoog conversie van bezoekers naar aanvragen.

**Taken:**
- [ ] Contactformulier met betere validatie en duidelijke success state
- [ ] CTA's op belangrijke pagina's consistenter maken
- [ ] Trust elementen toevoegen (reviews, cases, garanties)
- [ ] Bedankpagina met vervolgstappen na formulierverzending
- [ ] UTM parameters opslaan voor bronmeting

**Bestanden om te updaten:**
- `app/contact/**`
- CTA componenten in `components/**`

---

### 6. E2E regressietests voor kritieke flows
**Status:** ⏳ Pending  
**Beschrijving:** Voorkom regressies op login, projectflow en betalingen.

**Taken:**
- [ ] Playwright test setup nalopen + testdata strategie bepalen
- [ ] Tests schrijven voor login/logout en autorisatie
- [ ] Tests schrijven voor project indienen/intrekken
- [ ] Minimaal 1 factuur/abonnement happy-flow test toevoegen
- [ ] CI job toevoegen die tests draait bij pull requests

**Bestanden om te maken/updaten:**
- `tests/e2e/**`
- `.github/workflows/**` (of bestaande CI config)

---

## 🟢 Lage Prioriteit / Nice-to-have

### 7. Design system consistency pass
**Status:** ⏳ Pending  
**Beschrijving:** Maak spacing, typografie en componentgedrag consistenter.

**Taken:**
- [ ] Design tokens documenteren (spacing, radius, shadows, colors)
- [ ] Button varianten en states uniform maken
- [ ] Form componenten visueel gelijktrekken
- [ ] Card layouts standaardiseren voor dashboard modules

---

### 8. Contentkwaliteit en microcopy polish
**Status:** ⏳ Pending  
**Beschrijving:** Scherp teksten aan voor duidelijkheid en merkconsistentie.

**Taken:**
- [ ] Tone-of-voice gids opstellen (formeel/informeel, u/jij keuze)
- [ ] Error- en successberichten herschrijven op duidelijkheid
- [ ] CTA-teksten A/B-klaar maken (2-3 varianten per kernpagina)
- [ ] FAQ uitbreiden op basis van echte klantvragen

---

### 9. Security hardening checks
**Status:** ⏳ Pending  
**Beschrijving:** Verklein risico's met extra beveiligingscontroles.

**Taken:**
- [ ] Security headers nalopen (CSP, X-Frame-Options, Referrer-Policy)
- [ ] Rate limiting op gevoelige endpoints verifiëren
- [ ] Dependency audit uitvoeren en kwetsbaarheden patchen
- [ ] Input sanitization/checks op server actions reviewen

---

## 📝 Notities

### Afbakening
- Deze lijst bevat bewust geen i18n, 2FA, settings-afronding of project-aanvragen-implementatie.
- Die onderwerpen staan al in `todolist.md`.

### Aanbevolen volgorde
1. Performance
2. SEO
3. Accessibility
4. Error UX
5. E2E tests

---

*Laatste update: 2026*

