interface NewsletterWelcomeEmailProps {
  firstName: string;
  isResubscribe?: boolean;
}

export function NewsletterWelcomeEmail({
  firstName,
  isResubscribe = false,
}: NewsletterWelcomeEmailProps) {
  const primaryColor = "#0066FF";
  const lightBlue = "#EBF5FF";
  const lightGray = "#f7fafc";
  const textGray = "#4a5568";
  const textDark = "#1a1a1a";
  const borderGray = "#e2e8f0";
  const mutedGray = "#718096";
  const lightMuted = "#a0aec0";
  const blueBorder = "#90CDF4";
  const blueText = "#2C5282";

  return (
    <html lang="nl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Welkom bij Site Architect - Nieuwsbrief</title>
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: lightGray,
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            fontFamily: "Arial, sans-serif",
            maxWidth: "600px",
            margin: "0 auto",
            backgroundColor: "#ffffff",
          }}
        >
          {/* Header */}
          <div
            style={{
              backgroundColor: primaryColor,
              padding: "40px 20px",
              textAlign: "center",
            }}
          >
            <h1
              style={{
                color: "#ffffff",
                margin: 0,
                fontSize: "28px",
                fontWeight: "600",
              }}
            >
              Site Architect
            </h1>
          </div>

          {/* Content */}
          <div style={{ padding: "40px 30px" }}>
            <h2
              style={{
                color: textDark,
                fontSize: "24px",
                marginBottom: "20px",
                fontWeight: "600",
              }}
            >
              {isResubscribe ? "Welkom terug! 🎉" : "Welkom bij onze nieuwsbrief! 🎉"}
            </h2>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              Beste {firstName},
            </p>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              {isResubscribe
                ? "Bedankt dat je opnieuw bent ingeschreven voor onze nieuwsbrief! We zijn blij je weer te zien."
                : "Bedankt voor je inschrijving! We zijn blij dat je deel uitmaakt van onze community."}
            </p>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "30px",
              }}
            >
              In onze nieuwsbrief delen we:
            </p>

            <ul
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.8",
                marginBottom: "30px",
                paddingLeft: "20px",
              }}
            >
              <li>💡 Tips en trucs voor een betere online aanwezigheid</li>
              <li>🚀 Laatste trends in webdesign en ontwikkeling</li>
              <li>📈 Succesverhalen van onze klanten</li>
              <li>🎁 Exclusieve aanbiedingen en kortingen</li>
              <li>🆕 Nieuwe features en updates van Site Architect</li>
            </ul>

            {/* CTA Button */}
            <div style={{ textAlign: "center", margin: "40px 0" }}>
              <a
                href="https://sitearchitect.be/contact"
                style={{
                  display: "inline-block",
                  backgroundColor: primaryColor,
                  color: "#ffffff",
                  padding: "16px 48px",
                  textDecoration: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "600",
                }}
              >
                Start Uw Project
              </a>
            </div>

            {/* Info Box */}
            <div
              style={{
                backgroundColor: lightBlue,
                border: `1px solid ${blueBorder}`,
                borderRadius: "8px",
                padding: "20px",
                marginTop: "30px",
              }}
            >
              <p
                style={{
                  color: blueText,
                  fontSize: "14px",
                  lineHeight: "1.6",
                  margin: 0,
                }}
              >
                <strong>💌 Wat kun je verwachten?</strong>
                <br />
                We sturen je regelmatig waardevolle content, maar nooit te vaak. 
                Je kunt je op elk moment uitschrijven via de link onderaan deze e-mail.
              </p>
            </div>

            {/* Divider */}
            <div
              style={{
                borderTop: `1px solid ${borderGray}`,
                margin: "30px 0",
              }}
            />

            <p
              style={{
                color: lightMuted,
                fontSize: "12px",
                lineHeight: "1.6",
              }}
            >
              Als je vragen hebt of hulp nodig hebt, neem gerust contact met ons op via{" "}
              <a
                href="mailto:info@sitearchitect.be"
                style={{ color: primaryColor, textDecoration: "none" }}
              >
                info@sitearchitect.be
              </a>
            </p>
          </div>

          {/* Footer */}
          <div
            style={{
              backgroundColor: lightGray,
              padding: "30px 20px",
              textAlign: "center",
              borderTop: `1px solid ${borderGray}`,
            }}
          >
            <p
              style={{
                color: mutedGray,
                fontSize: "14px",
                margin: "0 0 10px 0",
              }}
            >
              © {new Date().getFullYear()} Site Architect. Alle rechten voorbehouden.
            </p>
            <p
              style={{
                color: lightMuted,
                fontSize: "12px",
                margin: "0 0 10px 0",
              }}
            >
              Vereenvoudig uw online aanwezigheid
            </p>
            <p
              style={{
                color: lightMuted,
                fontSize: "11px",
                margin: 0,
              }}
            >
              <a
                href="{{unsubscribe_url}}"
                style={{ color: lightMuted, textDecoration: "underline" }}
              >
                Uitschrijven
              </a>
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}

