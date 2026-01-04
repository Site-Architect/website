interface SubscriptionItem {
  description: string;
  amount: string;
}

interface SubscriptionSetupEmailTemplateProps {
  firstName: string;
  checkoutUrl: string;
  description: string;
  amount?: string; // For backward compatibility
  items?: SubscriptionItem[]; // Array of items
  totalAmount?: string; // Total amount if items are provided
  currency: string;
  interval: string;
}

export function SubscriptionSetupEmailTemplate({
  firstName,
  checkoutUrl,
  description,
  amount,
  items,
  totalAmount,
  currency,
  interval,
}: SubscriptionSetupEmailTemplateProps) {
  // Brand colors from HTML templates - same as invoice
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

  const intervalText = interval === "month" ? "maandelijks" : interval === "year" ? "jaarlijks" : interval;

  // Format amount
  const formatAmount = (value: string) => {
    return value.replace(".", ",");
  };

  // Determine if we have multiple items or single item
  const hasMultipleItems = items && items.length > 1;
  const displayItems = items && items.length > 0 ? items : (amount ? [{ description, amount }] : []);
  const displayTotal = totalAmount || amount || "0.00";

  return (
    <html lang="nl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Betaalmethode Toevoegen - Site Architect</title>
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
          {/* Header - Same blue topbar as invoice */}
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
                marginBottom: "10px",
                fontWeight: "600",
              }}
            >
              Betaalmethode Toevoegen
            </h2>

            <p
              style={{
                color: mutedGray,
                fontSize: "14px",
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
              Er is een nieuw abonnement voor u aangemaakt. Om uw abonnement te activeren, moet u een betaalmethode toevoegen.
            </p>

            {/* Subscription Details */}
            {hasMultipleItems ? (
              // Show items table like invoice
              <div style={{ marginBottom: "30px" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    marginBottom: "20px",
                  }}
                >
                  <thead>
                    <tr style={{ borderBottom: `2px solid ${borderGray}` }}>
                      <th
                        style={{
                          padding: "12px 0",
                          textAlign: "left",
                          color: mutedGray,
                          fontSize: "14px",
                          fontWeight: "600",
                        }}
                      >
                        Omschrijving
                      </th>
                      <th
                        style={{
                          padding: "12px 0",
                          textAlign: "right",
                          color: mutedGray,
                          fontSize: "14px",
                          fontWeight: "600",
                        }}
                      >
                        Bedrag
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayItems.map((item, index) => (
                      <tr key={index} style={{ borderBottom: `1px solid ${borderGray}` }}>
                        <td
                          style={{
                            padding: "16px 0",
                            color: textGray,
                            fontSize: "15px",
                          }}
                        >
                          {item.description}
                        </td>
                        <td
                          style={{
                            padding: "16px 0",
                            textAlign: "right",
                            color: textDark,
                            fontSize: "15px",
                          }}
                        >
                          €{formatAmount(item.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ borderTop: `2px solid ${borderGray}` }}>
                      <td
                        style={{
                          padding: "20px 0 0 0",
                          color: textDark,
                          fontSize: "18px",
                          fontWeight: "600",
                        }}
                      >
                        Totaal {intervalText}
                      </td>
                      <td
                        style={{
                          padding: "20px 0 0 0",
                          textAlign: "right",
                          color: primaryColor,
                          fontSize: "24px",
                          fontWeight: "600",
                        }}
                      >
                        €{formatAmount(displayTotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              // Show single item details
              <div
                style={{
                  backgroundColor: lightGray,
                  borderRadius: "8px",
                  padding: "20px",
                  marginBottom: "30px",
                }}
              >
                <div style={{ marginBottom: "15px" }}>
                  <span style={{ color: mutedGray, fontSize: "14px" }}>Abonnement:</span>
                  <p
                    style={{
                      color: textDark,
                      fontSize: "16px",
                      margin: "5px 0",
                      fontWeight: "600",
                    }}
                  >
                    {description}
                  </p>
                </div>
                <div>
                  <span style={{ color: mutedGray, fontSize: "14px" }}>Bedrag:</span>
                  <p
                    style={{
                      color: primaryColor,
                      fontSize: "20px",
                      margin: "5px 0",
                      fontWeight: "600",
                    }}
                  >
                    €{formatAmount(displayTotal)} {intervalText}
                  </p>
                </div>
              </div>
            )}

            {/* Payment Info Box - Same style as invoice */}
            <div
              style={{
                backgroundColor: lightBlue,
                border: `1px solid ${blueBorder}`,
                borderRadius: "8px",
                padding: "20px",
                marginBottom: "30px",
              }}
            >
              <p
                style={{
                  color: blueText,
                  fontSize: "14px",
                  lineHeight: "1.6",
                  margin: "0 0 10px 0",
                  fontWeight: "600",
                }}
              >
                Belangrijke informatie
              </p>
              <p
                style={{
                  color: blueText,
                  fontSize: "14px",
                  lineHeight: "1.6",
                  margin: 0,
                }}
              >
                Uw abonnement wordt pas actief nadat u een betaalmethode heeft toegevoegd.
                <br />
                Deze link is 24 uur geldig.
              </p>
            </div>

            {/* CTA Button - Same style as invoice */}
            <div style={{ textAlign: "center", margin: "40px 0" }}>
              <a
                href={checkoutUrl}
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
                Betaalmethode Toevoegen
              </a>
            </div>

            {/* Alternative Link */}
            <p
              style={{
                color: mutedGray,
                fontSize: "14px",
                lineHeight: "1.6",
                textAlign: "center",
                marginBottom: "20px",
              }}
            >
              Of kopieer en plak deze link in uw browser:
              <br />
              <a
                href={checkoutUrl}
                style={{ color: primaryColor, wordBreak: "break-all", textDecoration: "underline" }}
              >
                {checkoutUrl}
              </a>
            </p>

            <p
              style={{
                color: mutedGray,
                fontSize: "14px",
                lineHeight: "1.6",
                textAlign: "center",
              }}
            >
              Heeft u vragen over uw abonnement? Neem contact met ons op via{" "}
              <a
                href="mailto:info@mail.sitearchitect.be"
                style={{ color: primaryColor, textDecoration: "underline" }}
              >
                info@mail.sitearchitect.be
              </a>
            </p>
          </div>

          {/* Footer - Same style as invoice */}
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
                margin: 0,
              }}
            >
              Vereenvoudig uw online aanwezigheid
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}

