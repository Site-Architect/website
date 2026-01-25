interface CustomerRetentionEmailProps {
  firstName: string;
  type: "welcome" | "inactive" | "tips" | "offer";
  unsubscribeUrl: string;
  customMessage?: string;
}

export function CustomerRetentionEmail({
  firstName,
  type,
  unsubscribeUrl,
  customMessage,
}: CustomerRetentionEmailProps) {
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

  const getContent = () => {
    switch (type) {
      case "welcome":
        return {
          title: "Welkom bij Site Architect! 🎉",
          message:
            customMessage ||
            "Bedankt voor je interesse in Site Architect! We zijn er om je te helpen je online aanwezigheid te versterken.",
          cta: { text: "Bekijk onze diensten", link: "https://sitearchitect.be/diensten" },
          tips: [
            "Gratis consultatie om je doelen te bespreken",
            "Professionele websites op maat gemaakt",
            "Ondersteuning en onderhoud na lancering",
          ],
        };
      case "inactive":
        return {
          title: "We missen je! 👋",
          message:
            customMessage ||
            "Het is even geleden sinds we contact hebben gehad. We willen je graag helpen je online doelen te bereiken.",
          cta: { text: "Plan een gesprek", link: "https://sitearchitect.be/contact" },
          tips: [
            "Gratis adviesgesprek over je website",
            "Tips om je online aanwezigheid te verbeteren",
            "Speciale aanbieding voor nieuwe projecten",
          ],
        };
      case "tips":
        return {
          title: "Tips voor een betere website 💡",
          message:
            customMessage ||
            "Hier zijn enkele waardevolle tips om je website te optimaliseren en meer bezoekers te trekken.",
          cta: { text: "Laat ons helpen", link: "https://sitearchitect.be/contact" },
          tips: [
            "Zorg voor snelle laadtijden (onder 3 seconden)",
            "Maak je website mobiel-vriendelijk",
            "Gebruik duidelijke call-to-actions",
            "Optimaliseer voor zoekmachines (SEO)",
          ],
        };
      case "offer":
        return {
          title: "Speciale aanbieding voor jou! 🎁",
          message:
            customMessage ||
            "Als waardevolle klant willen we je een speciale aanbieding geven op onze diensten.",
          cta: { text: "Claim je aanbieding", link: "https://sitearchitect.be/contact" },
          tips: [
            "Korting op webdesign pakketten",
            "Gratis SEO analyse",
            "Extra ondersteuning bij je project",
          ],
        };
      default:
        return {
          title: "Update van Site Architect",
          message: customMessage || "We hebben nieuws voor je!",
          cta: { text: "Meer informatie", link: "https://sitearchitect.be" },
          tips: [],
        };
    }
  };

  const content = getContent();

  return (
    <html lang="nl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{content.title} - Site Architect</title>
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
              {content.title}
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
                marginBottom: "30px",
              }}
            >
              {content.message}
            </p>

            {/* Tips */}
            {content.tips.length > 0 && (
              <div
                style={{
                  backgroundColor: lightBlue,
                  border: `1px solid ${blueBorder}`,
                  borderRadius: "8px",
                  padding: "20px",
                  marginBottom: "30px",
                }}
              >
                <h3
                  style={{
                    color: primaryColor,
                    fontSize: "18px",
                    fontWeight: "600",
                    margin: "0 0 15px 0",
                  }}
                >
                  Wat bieden we?
                </h3>
                <ul
                  style={{
                    color: textGray,
                    fontSize: "14px",
                    lineHeight: "1.8",
                    margin: 0,
                    paddingLeft: "20px",
                  }}
                >
                  {content.tips.map((tip, index) => (
                    <li key={index} style={{ marginBottom: "8px" }}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* CTA Button */}
            <div style={{ textAlign: "center", margin: "40px 0" }}>
              <a
                href={content.cta.link}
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
                {content.cta.text}
              </a>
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
              Als je vragen hebt, neem gerust contact met ons op via{" "}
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
                href={unsubscribeUrl}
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

