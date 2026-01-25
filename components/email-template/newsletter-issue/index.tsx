interface NewsletterIssueEmailProps {
  firstName: string;
  unsubscribeUrl: string;
  content?: {
    title: string;
    articles: Array<{
      title: string;
      description: string;
      link?: string;
    }>;
    cta?: {
      text: string;
      link: string;
    };
  };
}

export function NewsletterIssueEmail({
  firstName,
  unsubscribeUrl,
  content,
}: NewsletterIssueEmailProps) {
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

  const defaultContent = {
    title: "Nieuwsbrief Update",
    articles: [
      {
        title: "💡 Tip: Verbeter je website snelheid",
        description: "Ontdek hoe je de laadtijd van je website met 50% kunt verbeteren.",
        link: "https://sitearchitect.be/diensten/seo",
      },
      {
        title: "🚀 Nieuwe features beschikbaar",
        description: "We hebben nieuwe tools toegevoegd om je website nog beter te maken.",
        link: "https://sitearchitect.be",
      },
    ],
    cta: {
      text: "Start je project vandaag",
      link: "https://sitearchitect.be/contact",
    },
  };

  const newsletterContent = content || defaultContent;

  return (
    <html lang="nl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{newsletterContent.title} - Site Architect</title>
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
              {newsletterContent.title}
            </h2>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "30px",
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
              Hier zijn de laatste updates en tips voor je:
            </p>

            {/* Articles */}
            {newsletterContent.articles.map((article, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: lightBlue,
                  border: `1px solid ${blueBorder}`,
                  borderRadius: "8px",
                  padding: "20px",
                  marginBottom: "20px",
                }}
              >
                <h3
                  style={{
                    color: primaryColor,
                    fontSize: "18px",
                    fontWeight: "600",
                    margin: "0 0 10px 0",
                  }}
                >
                  {article.title}
                </h3>
                <p
                  style={{
                    color: textGray,
                    fontSize: "14px",
                    lineHeight: "1.6",
                    margin: "0 0 15px 0",
                  }}
                >
                  {article.description}
                </p>
                {article.link && (
                  <a
                    href={article.link}
                    style={{
                      color: primaryColor,
                      textDecoration: "none",
                      fontWeight: "600",
                      fontSize: "14px",
                    }}
                  >
                    Lees meer →
                  </a>
                )}
              </div>
            ))}

            {/* CTA Button */}
            {newsletterContent.cta && (
              <div style={{ textAlign: "center", margin: "40px 0" }}>
                <a
                  href={newsletterContent.cta.link}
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
                  {newsletterContent.cta.text}
                </a>
              </div>
            )}

            {/* Divider */}
            <div
              style={{
                borderTop: `1px solid ${borderGray}`,
                margin: "30px 0",
              }}
            />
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

