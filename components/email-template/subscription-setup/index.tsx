interface SubscriptionSetupEmailTemplateProps {
  firstName: string;
  checkoutUrl: string;
  description: string;
  amount: string;
  currency: string;
  interval: string;
}

export function SubscriptionSetupEmailTemplate({
  firstName,
  checkoutUrl,
  description,
  amount,
  currency,
  interval,
}: SubscriptionSetupEmailTemplateProps) {
  // Brand colors from HTML templates
  const primaryColor = "#0066FF";

  const intervalText = interval === "month" ? "maandelijks" : interval === "year" ? "jaarlijks" : interval;

  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Abonnement Activeren</title>
      </head>
      <body style={{ margin: 0, padding: 0, fontFamily: "Arial, sans-serif", backgroundColor: "#f7fafc" }}>
        <table
          role="presentation"
          style={{
            width: "100%",
            borderCollapse: "collapse",
            backgroundColor: "#f7fafc",
            padding: "20px 0",
          }}
        >
          <tr>
            <td align="center" style={{ padding: "20px 0" }}>
              <table
                role="presentation"
                style={{
                  width: "100%",
                  maxWidth: "600px",
                  backgroundColor: "#ffffff",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                {/* Header */}
                <tr>
                  <td style={{ padding: "40px 40px 30px", textAlign: "center", borderBottom: `2px solid ${primaryColor}` }}>
                    <h1 style={{ margin: 0, color: primaryColor, fontSize: "28px", fontWeight: "bold" }}>
                      Site Architect
                    </h1>
                  </td>
                </tr>

                {/* Main Content */}
                <tr>
                  <td style={{ padding: "40px" }}>
                    <h2 style={{ margin: "0 0 20px", color: "#1a202c", fontSize: "24px", fontWeight: "bold" }}>
                      Abonnement Activeren
                    </h2>

                    <p style={{ margin: "0 0 20px", color: "#4a5568", fontSize: "16px", lineHeight: "1.6" }}>
                      Beste {firstName},
                    </p>

                    <p style={{ margin: "0 0 20px", color: "#4a5568", fontSize: "16px", lineHeight: "1.6" }}>
                      Er is een nieuw abonnement voor u aangemaakt. Om uw abonnement te activeren, moet u een betaalmethode toevoegen.
                    </p>

                    {/* Subscription Details Card */}
                    <table
                      role="presentation"
                      style={{
                        width: "100%",
                        backgroundColor: "#f7fafc",
                        borderRadius: "8px",
                        padding: "20px",
                        margin: "30px 0",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      <tr>
                        <td>
                          <p style={{ margin: "0 0 10px", color: "#2d3748", fontSize: "14px", fontWeight: "bold" }}>
                            Abonnement Details
                          </p>
                          <p style={{ margin: "0 0 8px", color: "#4a5568", fontSize: "16px" }}>
                            <strong>{description}</strong>
                          </p>
                          <p style={{ margin: "0 0 8px", color: "#4a5568", fontSize: "16px" }}>
                            Bedrag: <strong style={{ color: primaryColor }}>{currency} {amount}</strong> {intervalText}
                          </p>
                        </td>
                      </tr>
                    </table>

                    {/* CTA Button */}
                    <table role="presentation" style={{ width: "100%", margin: "30px 0" }}>
                      <tr>
                        <td align="center" style={{ padding: "20px 0" }}>
                          <a
                            href={checkoutUrl}
                            style={{
                              display: "inline-block",
                              padding: "14px 32px",
                              backgroundColor: primaryColor,
                              color: "#ffffff",
                              textDecoration: "none",
                              borderRadius: "8px",
                              fontSize: "16px",
                              fontWeight: "bold",
                              textAlign: "center",
                            }}
                          >
                            Betaalmethode Toevoegen
                          </a>
                        </td>
                      </tr>
                    </table>

                    {/* Alternative Link */}
                    <p style={{ margin: "20px 0 0", color: "#718096", fontSize: "14px", textAlign: "center" }}>
                      Of kopieer en plak deze link in uw browser:
                      <br />
                      <a
                        href={checkoutUrl}
                        style={{ color: primaryColor, wordBreak: "break-all", textDecoration: "none" }}
                      >
                        {checkoutUrl}
                      </a>
                    </p>

                    {/* Info Box */}
                    <table
                      role="presentation"
                      style={{
                        width: "100%",
                        backgroundColor: "#ebf8ff",
                        borderRadius: "8px",
                        padding: "15px",
                        margin: "30px 0 0",
                        border: `1px solid ${primaryColor}`,
                      }}
                    >
                      <tr>
                        <td>
                          <p style={{ margin: 0, color: "#2c5282", fontSize: "14px", lineHeight: "1.6" }}>
                            <strong>Let op:</strong> Uw abonnement wordt pas actief nadat u een betaalmethode heeft toegevoegd. 
                            Deze link is 24 uur geldig.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                {/* Footer */}
                <tr>
                  <td
                    style={{
                      padding: "30px 40px",
                      backgroundColor: "#f7fafc",
                      borderTop: "1px solid #e2e8f0",
                      textAlign: "center",
                    }}
                  >
                    <p style={{ margin: "0 0 10px", color: "#718096", fontSize: "14px" }}>
                      <strong>Site Architect</strong>
                    </p>
                    <p style={{ margin: "0 0 10px", color: "#a0aec0", fontSize: "12px" }}>
                      Vereenvoudig uw online aanwezigheid
                    </p>
                    <p style={{ margin: "0", color: "#a0aec0", fontSize: "12px" }}>
                      © {new Date().getFullYear()} Site Architect. Alle rechten voorbehouden.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  );
}

