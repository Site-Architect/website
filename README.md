# Site Architect - Website & Applicatie Bouwer

Een moderne, full-stack web applicatie voor het bouwen en beheren van websites en applicaties met AI-ondersteuning.

## 🚀 Features

- **AI-Gestuurde Website Designer**: Bouw websites met natuurlijke taal prompts
- **Klant Portaal**: Volledig beheersysteem voor projecten, facturen en abonnementen
- **Project Beheer**: Maak en beheer meerdere projecten met collaboratie
- **Stripe Integratie**: Facturering en abonnementen beheer
- **Email Notificaties**: Configureerbare email voorkeuren
- **Admin Dashboard**: Beheer project aanvragen en gebruikers
- **Authenticatie**: Better Auth met Google OAuth en email/password
- **File Uploads**: Pinata integratie voor bestandsopslag

## 🛠️ Tech Stack

- **Framework**: Next.js 16.1.1 (App Router)
- **Database**: SQLite met Drizzle ORM
- **Auth**: Better Auth
- **UI**: React 19, Tailwind CSS, shadcn/ui
- **Payments**: Stripe
- **Email**: Resend
- **File Storage**: Pinata (IPFS)
- **AI**: Anthropic Claude (via API)
- **Deployment**: Vercel-ready

## 📦 Installatie

1. Clone de repository:
```bash
git clone <repository-url>
cd website
```

2. Installeer dependencies:
```bash
bun install
```

3. Maak een `.env` bestand aan met de volgende variabelen:
```env
# Database
DATABASE_URL="file:./db.sqlite"

# Better Auth
BETTER_AUTH_SECRET="your-secret-key"
BETTER_AUTH_URL="http://localhost:3000"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."

# Resend (Email)
RESEND_API_KEY="re_..."

# Pinata (File Storage)
PINATA_JWT="your-pinata-jwt"
NEXT_PUBLIC_GATEWAY_URL="https://gateway.pinata.cloud"

# Uploadthing (Optioneel)
UPLOADTHING_SECRET="sk_live_..."

# Anthropic (AI)
ANTHROPIC_API_KEY="sk-ant-..."
```

4. Run database migraties:
```bash
bun run drizzle-kit push
```

5. Start de development server:
```bash
bun run dev
```

De applicatie is nu beschikbaar op `http://localhost:3000`

## 📝 Scripts

- `bun run dev` - Start development server
- `bun run build` - Build voor productie
- `bun run start` - Start productie server
- `bun run lint` - Run ESLint
- `bun run screenshots` - Genereer screenshots voor "Ons Proces" sectie

## 🏗️ Project Structuur

```
├── app/                    # Next.js App Router
│   ├── (dashboard)/       # Dashboard routes
│   ├── api/               # API routes
│   └── actions/           # Server actions
├── components/            # React componenten
│   ├── dashboard/         # Dashboard componenten
│   └── ui/                # UI componenten (shadcn/ui)
├── lib/                   # Utility functies
│   ├── auth.ts           # Better Auth configuratie
│   ├── db/               # Database schema en configuratie
│   ├── logger.ts         # Logging systeem
│   └── stripe/           # Stripe integratie
├── hooks/                # React hooks
├── public/               # Statische bestanden
└── scripts/              # Utility scripts
```

## 🔐 Authenticatie

De applicatie gebruikt Better Auth voor authenticatie met ondersteuning voor:
- Email/Password login
- Google OAuth
- Session management
- Custom session timeout (configureerbaar per gebruiker)

## 💳 Betalingen

Stripe integratie voor:
- Eenmalige facturen
- Abonnementen
- Klant beheer

## 📧 Email

Resend wordt gebruikt voor:
- Verificatie emails
- Password reset
- Project invites
- Factuur notificaties
- Abonnement updates

Email voorkeuren kunnen worden geconfigureerd in gebruikersinstellingen.

## 🎨 AI Website Designer

De AI Website Designer gebruikt Anthropic Claude om:
- Websites te genereren op basis van natuurlijke taal prompts
- Design acties toe te passen in real-time
- Componenten toe te voegen, updaten en verwijderen
- Credits systeem voor AI gebruik

## 👥 Collaboratie

Projecten ondersteunen:
- Collega uitnodigingen via email
- Rol-gebaseerde toegang
- Real-time collaboratie

## ⚙️ Gebruikersinstellingen

Gebruikers kunnen configureren:
- Taal voorkeur (Nederlands, Engels, Frans)
- Email notificatie voorkeuren
- Sessie timeout
- 2FA (toekomstige functionaliteit)

## 🔒 Beveiliging

- Server-side authenticatie checks
- Rate limiting op kritieke acties
- Input validatie
- SQL injection bescherming via Drizzle ORM
- XSS bescherming via React

## 📊 Logging

Het systeem gebruikt een gestructureerd logging systeem (`lib/logger.ts`):
- Log levels: debug, info, warn, error
- Context-aware logging
- Productie-veilig (alleen errors in productie)

## 🚢 Deployment

De applicatie is klaar voor deployment op Vercel:

1. Push naar GitHub
2. Import project in Vercel
3. Configureer environment variables
4. Deploy!

## 📄 Licentie

[Voeg licentie toe]

## 🤝 Contributing

[Voeg contributing guidelines toe]

## 📞 Support

Voor vragen of support, neem contact op via [contact informatie]

---

**Laatste update**: 2024
