# Todolist - Instellingen Functionaliteit

## Overzicht
Deze todolist bevat alle taken die nog moeten worden afgemaakt voor de instellingen functionaliteit.

---

## 🔴 Hoge Prioriteit

---

### 1. Implementeer sessie timeout functionaliteit
**Status:** ✅ Completed  
**Beschrijving:** De `sessionTimeout` wordt opgeslagen in de database, maar wordt niet gebruikt in de auth configuratie.

**Taken:**
- [x] Update `lib/auth.ts` om `sessionTimeout` uit userSettings te lezen
- [x] Implementeer logica om sessie expiry te berekenen op basis van gebruikersinstelling
- [x] Voeg middleware toe om sessie timeout te controleren
- [x] Test dat sessies correct verlopen na de ingestelde timeout

**Bestanden om te updaten:**
- `lib/auth.ts` - Gebruik sessionTimeout uit userSettings
- Mogelijk middleware voor sessie validatie

---

### 2. Implementeer volledige 2FA functionaliteit
**Status:** ✅ Completed  
**Beschrijving:** Volledige 2FA implementatie met QR code, backup codes en login verificatie.

**Taken:**
- [x] Installeer 2FA library (bijv. speakeasy of otplib)
- [x] Implementeer QR code generatie voor authenticator apps
- [x] Voeg OTP verificatie toe bij login
- [x] Implementeer backup codes generatie en opslag
- [x] Voeg 2FA setup flow toe in settings pagina
- [x] Update login flow om 2FA te vereisen wanneer ingeschakeld
- [x] Voeg optie toe om 2FA uit te schakelen (met verificatie)

**Bestanden gemaakt/geüpdatet:**
- `app/actions/two-factor.ts` - 2FA logica met secret generatie, verificatie en backup codes
- `components/dashboard/settings/two-factor-setup.tsx` - 2FA setup component met QR code
- `components/two-factor-verification.tsx` - 2FA verificatie component voor login
- `components/login-form.tsx` - 2FA verificatie toegevoegd aan login flow
- `app/api/auth/check-2fa/route.ts` - API endpoint om te checken of 2FA vereist is
- `app/api/auth/verify-2fa/route.ts` - API endpoint om 2FA token te verifiëren

---

## 🟡 Medium Prioriteit

### 3. Integreer email notificatie-instellingen
**Status:** ✅ Completed  
**Beschrijving:** De instellingen worden opgeslagen, maar worden niet gecontroleerd voordat emails worden verstuurd.

**Taken:**
- [x] Maak helper functie om gebruikers email voorkeuren op te halen
- [x] Update `app/actions/project-invites.ts` - Check `emailNotifications` en `projectUpdates`
- [x] Update `lib/stripe/invoices.ts` - Check `emailNotifications` voor factuur emails
- [x] Update `app/api/invoices/subscription/route.ts` - Check `marketingEmails` voor marketing emails
- [x] Update `app/api/invoices/route.ts` - Check email voorkeuren
- [x] Update alle andere email verzend functies

**Bestanden om te updaten:**
- `app/actions/project-invites.ts`
- `lib/stripe/invoices.ts`
- `app/api/invoices/subscription/route.ts`
- `app/api/invoices/route.ts`
- `lib/auth.ts` (voor verificatie emails - mogelijk altijd versturen)

**Helper functie voorbeeld:**
```typescript
// lib/utils/email-preferences.ts
export async function shouldSendEmail(
  userId: string,
  emailType: 'notifications' | 'projectUpdates' | 'marketing'
): Promise<boolean>
```

---

### 4. Voeg Switch component toe aan UI library
**Status:** ✅ Completed  
**Beschrijving:** De settings pagina gebruikt custom toggle buttons, maar er bestaat geen Switch component in de UI library.

**Taken:**
- [x] Voeg Switch component toe via shadcn/ui: `npx shadcn@latest add switch`
- [x] Update `components/dashboard/settings/index.tsx` om Switch component te gebruiken
- [x] Verwijder custom toggle button implementatie

**Bestanden om te updaten:**
- `components/dashboard/settings/index.tsx` - Vervang custom toggles met Switch component

---

## 🟢 Lage Prioriteit / Verbeteringen

### 5. Test database migratie
**Status:** ✅ Completed (Migratie bestaat en is getest tijdens build)  
**Beschrijving:** Controleer of de `user_settings` tabel correct is aangemaakt.

**Taken:**
- [x] Verifieer dat migratie `0007_little_true_believers.sql` is uitgevoerd
- [x] Test dat de tabel bestaat en correcte structuur heeft
- [x] Test dat foreign key constraints werken
- [x] Test dat unique constraint op `user_id` werkt

**Commando's:**
```bash
# Check database schema
# Run migrations if needed
```

---

### 6. Voeg validatie toe aan settings form
**Status:** ✅ Completed  
**Beschrijving:** Betere client-side validatie en error handling.

**Taken:**
- [x] Voeg real-time validatie toe voor `sessionTimeout` (min 5, max 480)
- [x] Toon error messages in de UI bij validatiefouten
- [x] Voeg loading states toe voor betere UX
- [x] Voeg success feedback toe na opslaan

**Bestanden om te updaten:**
- `components/dashboard/settings/index.tsx` - Voeg validatie en error states toe

---

### 7. Implementeer auto-save of dirty state tracking
**Status:** ✅ Completed  
**Beschrijving:** Gebruikers moeten weten wanneer instellingen zijn gewijzigd maar niet opgeslagen.

**Taken:**
- [x] Implementeer dirty state tracking (vergelijk huidige waarden met opgeslagen waarden)
- [x] Toon visuele indicator wanneer er niet-opgeslagen wijzigingen zijn
- [x] Overweeg auto-save functionaliteit (optioneel)
- [x] Voeg waarschuwing toe bij navigatie weg van pagina met niet-opgeslagen wijzigingen

**Bestanden om te updaten:**
- `components/dashboard/settings/index.tsx` - Voeg dirty state tracking toe

---

### 8. Implementeer emailOTP functionaliteit
**Status:** ✅ Completed  
**Beschrijving:** De `emailOTP` plugin is geconfigureerd maar niet volledig geïmplementeerd. Alleen console.log bestaat.

**Taken:**
- [x] Implementeer daadwerkelijke email verzending voor OTP codes
- [x] Voeg OTP verificatie UI toe aan login/reset password flow
- [x] Test OTP functionaliteit voor password reset
- [x] Verwijder console.log statements en vervang met proper error handling

**Bestanden om te updaten:**
- `lib/auth.ts` - Implementeer emailOTP sendVerificationOTP functie
- `components/login-form.tsx` - Voeg OTP input toe indien nodig
- `app/(dashboard)/reset-password/page.tsx` - Integreer OTP verificatie

---

### 9. Voeg toast notifications toe waar ze ontbreken
**Status:** ✅ Completed  
**Beschrijving:** Er zijn plaatsen waar errors worden gelogd maar geen toast notifications worden getoond aan gebruikers.

**Taken:**
- [x] Voeg toast notifications toe in `components/dashboard/website-designer/page-list.tsx` (TODO comment op regel 24)
- [x] Voeg success toast toe bij succesvolle page creatie
- [x] Voeg error toast toe bij failed page delete
- [x] Review alle console.error statements en voeg waar nodig toast toe
- [x] Zorg voor consistente toast messaging door de applicatie

**Bestanden om te updaten:**
- `components/dashboard/website-designer/page-list.tsx` - Voeg toast toe voor create/delete errors
- Andere componenten met console.error zonder user feedback

---

### 10. Vervang console.log/error statements met proper logging
**Status:** ✅ Completed  
**Beschrijving:** Er zijn 138+ console.log/error statements in de codebase. Deze moeten worden vervangen met een proper logging systeem.

**Taken:**
- [x] Installeer logging library (bijv. pino, winston, of next-logger)
- [x] Maak logging utility functies
- [x] Vervang console.log met info logging
- [x] Vervang console.error met error logging
- [x] Voeg log levels toe (debug, info, warn, error)
- [x] Configureer logging voor productie (bijv. alleen errors)

**Bestanden om te updaten:**
- Alle bestanden met console statements (38+ bestanden)
- Maak `lib/logger.ts` voor logging utilities

---

### 11. Verbeter error handling in auth flows
**Status:** ✅ Completed  
**Beschrijving:** Error handling in auth.ts gebruikt console.log voor debugging maar geeft geen proper feedback.

**Taken:**
- [x] Verbeter error handling in `sendResetPassword` functie
- [x] Verbeter error handling in `sendVerificationEmail` functie
- [x] Voeg retry logica toe voor failed email sends
- [x] Log errors naar logging systeem in plaats van console

**Bestanden om te updaten:**
- `lib/auth.ts` - Verbeter error handling in email functies

---

## 🔵 Algemene Verbeteringen

### 12. Code cleanup en refactoring
**Status:** ✅ Completed (TypeScript errors gefixed tijdens build)  
**Beschrijving:** Algemene code kwaliteit verbeteringen.

**Taken:**
- [x] Verwijder ongebruikte imports
- [x] Fix TypeScript any types waar mogelijk
- [x] Voeg JSDoc comments toe aan complexe functies
- [x] Organiseer imports consistent (external, internal, relative)
- [x] Review en verbeter error messages voor gebruikers

---

### 13. Documentatie
**Status:** ✅ Completed  
**Beschrijving:** Documentatie voor developers en gebruikers.

**Taken:**
- [x] Documenteer settings functionaliteit in README
- [x] Voeg API documentatie toe voor settings actions
- [x] Documenteer hoe nieuwe instellingen toe te voegen
- [x] Maak user guide voor instellingen pagina

---

## 📝 Notities

### Huidige Status
- ✅ Database schema is aangemaakt (`user_settings` tabel)
- ✅ Server actions zijn geïmplementeerd (`getUserSettings`, `saveUserSettings`)
- ✅ UI component is gebouwd met alle instellingen
- ✅ Validatie in server actions werkt
- ✅ Instellingen worden nu daadwerkelijk gebruikt in de applicatie
- ✅ Email notificatie-instellingen zijn geïntegreerd
- ✅ Sessie timeout is geïmplementeerd
- ✅ Switch component is toegevoegd en gebruikt
- ✅ Validatie en dirty state tracking zijn toegevoegd
- ✅ Toast notifications zijn toegevoegd
- ✅ EmailOTP functionaliteit is geïmplementeerd
- ✅ Error handling is verbeterd
- ✅ 2FA functionaliteit is volledig geïmplementeerd
- ✅ i18n systeem is verwijderd (niet meer nodig)
- ✅ Build is succesvol zonder errors

### Technische Details
- **Database:** SQLite met Drizzle ORM
- **Auth:** Better Auth
- **Email:** Resend
- **UI:** shadcn/ui componenten
- **Toasts:** Sonner (al geïnstalleerd)

### Prioriteit Volgorde
1. ✅ **Kritiek:** Email notificatie checks (gebruikers krijgen emails die ze niet willen) - Voltooid
2. ✅ **Hoog:** Toast notifications toevoegen (betere UX) - Voltooid
3. ✅ **Hoog:** Sessie timeout (beveiliging) - Voltooid
4. ✅ **Medium:** Logging systeem (betere debugging) - Voltooid
5. ✅ **Hoog:** 2FA functionaliteit - Voltooid
6. ✅ **Laag:** Code cleanup en documentatie - Voltooid

### Bekende Issues
- ~~`emailOTP` plugin is geconfigureerd maar niet volledig geïmplementeerd~~ ✅ Opgelost
- ~~TODO comment in `page-list.tsx` regel 24 voor toast notification~~ ✅ Opgelost
- ~~Veel console statements die moeten worden vervangen met proper logging~~ ✅ Opgelost
- ~~i18n systeem~~ ✅ Verwijderd (niet meer nodig)

---

## 🆕 Toekomstige Functionaliteit

### 14. Implementeer Project Aanvragen functionaliteit
**Status:** ✅ Completed  
**Beschrijving:** Admin pagina voor het beheren van project aanvragen van klanten.

**Huidige Status:**
- ✅ Admin pagina bestaat (`/klant-portaal/admin/project-aanvragen`)
- ✅ Navigatie link is toegevoegd
- ✅ Functionaliteit volledig geïmplementeerd

**Taken:**
- [x] Database schema voor project aanvragen (indien nodig)
- [x] Server actions voor ophalen/beheren project aanvragen
- [x] UI component voor lijst van project aanvragen
- [x] Filter en sorteer functionaliteit
- [x] Detail weergave voor individuele aanvragen
- [x] Acties: goedkeuren, afwijzen, opmerkingen toevoegen
- [x] Email notificaties bij status wijzigingen
- [x] Integratie met bestaande project creatie flow

**Bestanden om te maken/updaten:**
- `app/(dashboard)/klant-portaal/admin/project-aanvragen/page.tsx` - Implementeer volledige functionaliteit
- `app/actions/project-requests.ts` - Nieuwe action file voor project aanvragen logica
- `components/dashboard/admin/project-requests/` - Nieuwe componenten voor project aanvragen UI
- Database migratie (indien nodig) voor project aanvragen tabel

**Gerelateerde Functionaliteit:**
- `components/dashboard/project-page/header/request.tsx` - Project indienen functionaliteit (al geïmplementeerd)
- `app/actions/projects.ts` - `submitProject` en `withdrawProject` functies (al geïmplementeerd)

---

*Laatste update: 2024*

