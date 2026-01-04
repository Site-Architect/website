interface SubscriptionRenewalTemplateProps {
  firstName: string;
  planName: string;
  renewalDate: string;
  nextBillingDate: string;
  amount: string;
  currency?: string;
  portalUrl?: string;
  invoiceUrl?: string;
  manageUrl?: string;
}

export function SubscriptionRenewalTemplate({
  firstName,
  planName,
  renewalDate,
  nextBillingDate,
  amount,
  currency = "EUR",
  portalUrl,
  invoiceUrl,
  manageUrl,
}: SubscriptionRenewalTemplateProps) {
  // Brand colors from HTML templates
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
  const successGreen = "#10B981";

  // Calculate totals
  const amountNum = parseFloat(amount.replace(",", "."));
  const vatRate = 0.21; // 21% BTW
  const vatAmount = amountNum * vatRate;
  const total = amountNum + vatAmount;

  // Format amounts with Dutch formatting
  const formatAmount = (value: number) => {
    return value.toFixed(2).replace(".", ",");
  };

  return (
    <html lang="nl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Abonnement Vernieuwd - Site Architect</title>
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
                marginBottom: "10px",
                fontWeight: "600",
              }}
            >
              Abonnement Vernieuwd
            </h2>

            <p
              style={{
                color: mutedGray,
                fontSize: "14px",
                marginBottom: "30px",
              }}
            >
              Datum: {renewalDate}
            </p>

            {/* Subscription Details */}
            <div
              style={{
                backgroundColor: lightGray,
                borderRadius: "8px",
                padding: "20px",
                marginBottom: "30px",
              }}
            >
              <div style={{ marginBottom: "15px" }}>
                <span style={{ color: mutedGray, fontSize: "14px" }}>Klant:</span>
                <p
                  style={{
                    color: textDark,
                    fontSize: "16px",
                    margin: "5px 0",
                    fontWeight: "600",
                  }}
                >
                  {firstName}
                </p>
              </div>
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
                  {planName}
                </p>
              </div>
              <div>
                <span style={{ color: mutedGray, fontSize: "14px" }}>Status:</span>
                <p
                  style={{
                    color: successGreen,
                    fontSize: "16px",
                    margin: "5px 0",
                    fontWeight: "600",
                  }}
                >
                  Actief
                </p>
              </div>
            </div>

            {/* Subscription Table */}
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: "30px",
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
                <tr style={{ borderBottom: `1px solid ${borderGray}` }}>
                  <td
                    style={{
                      padding: "16px 0",
                      color: textGray,
                      fontSize: "15px",
                    }}
                  >
                    {planName} - Maandelijks abonnement
                  </td>
                  <td
                    style={{
                      padding: "16px 0",
                      textAlign: "right",
                      color: textDark,
                      fontSize: "15px",
                    }}
                  >
                    €{formatAmount(amountNum)}
                  </td>
                </tr>
                <tr style={{ borderBottom: `1px solid ${borderGray}` }}>
                  <td
                    style={{
                      padding: "16px 0",
                      color: textGray,
                      fontSize: "15px",
                    }}
                  >
                    • Onbeperkte websites
                  </td>
                  <td
                    style={{
                      padding: "16px 0",
                      textAlign: "right",
                      color: mutedGray,
                      fontSize: "14px",
                    }}
                  >
                    Inbegrepen
                  </td>
                </tr>
                <tr style={{ borderBottom: `1px solid ${borderGray}` }}>
                  <td
                    style={{
                      padding: "16px 0",
                      color: textGray,
                      fontSize: "15px",
                    }}
                  >
                    • 100GB opslagruimte
                  </td>
                  <td
                    style={{
                      padding: "16px 0",
                      textAlign: "right",
                      color: mutedGray,
                      fontSize: "14px",
                    }}
                  >
                    Inbegrepen
                  </td>
                </tr>
                <tr style={{ borderBottom: `1px solid ${borderGray}` }}>
                  <td
                    style={{
                      padding: "16px 0",
                      color: textGray,
                      fontSize: "15px",
                    }}
                  >
                    • Premium support 24/7
                  </td>
                  <td
                    style={{
                      padding: "16px 0",
                      textAlign: "right",
                      color: mutedGray,
                      fontSize: "14px",
                    }}
                  >
                    Inbegrepen
                  </td>
                </tr>
                <tr style={{ borderBottom: `1px solid ${borderGray}` }}>
                  <td
                    style={{
                      padding: "16px 0",
                      color: textGray,
                      fontSize: "15px",
                    }}
                  >
                    • Gratis SSL certificaten
                  </td>
                  <td
                    style={{
                      padding: "16px 0",
                      textAlign: "right",
                      color: mutedGray,
                      fontSize: "14px",
                    }}
                  >
                    Inbegrepen
                  </td>
                </tr>
                <tr style={{ borderBottom: `1px solid ${borderGray}` }}>
                  <td
                    style={{
                      padding: "16px 0",
                      color: textGray,
                      fontSize: "15px",
                    }}
                  >
                    • Dagelijkse backups
                  </td>
                  <td
                    style={{
                      padding: "16px 0",
                      textAlign: "right",
                      color: mutedGray,
                      fontSize: "14px",
                    }}
                  >
                    Inbegrepen
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td
                    style={{
                      padding: "20px 0 10px 0",
                      color: mutedGray,
                      fontSize: "14px",
                    }}
                  >
                    Subtotaal
                  </td>
                  <td
                    style={{
                      padding: "20px 0 10px 0",
                      textAlign: "right",
                      color: textDark,
                      fontSize: "15px",
                    }}
                  >
                    €{formatAmount(amountNum)}
                  </td>
                </tr>
                <tr>
                  <td
                    style={{
                      padding: "10px 0",
                      color: mutedGray,
                      fontSize: "14px",
                    }}
                  >
                    BTW (21%)
                  </td>
                  <td
                    style={{
                      padding: "10px 0",
                      textAlign: "right",
                      color: textDark,
                      fontSize: "15px",
                    }}
                  >
                    €{formatAmount(vatAmount)}
                  </td>
                </tr>
                <tr style={{ borderTop: `2px solid ${borderGray}` }}>
                  <td
                    style={{
                      padding: "20px 0 0 0",
                      color: textDark,
                      fontSize: "18px",
                      fontWeight: "600",
                    }}
                  >
                    Totaal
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
                    €{formatAmount(total)}
                  </td>
                </tr>
              </tfoot>
            </table>

            {/* Billing Info */}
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
                Verlengingsinformatie
              </p>
              <p
                style={{
                  color: blueText,
                  fontSize: "14px",
                  lineHeight: "1.6",
                  margin: 0,
                }}
              >
                Verlengingsdatum: {renewalDate}
                <br />
                Volgende factuurdatum: {nextBillingDate}
                <br />
                Betaalmethode: Automatische incasso
              </p>
            </div>

            {/* CTA Buttons */}
            <div style={{ textAlign: "center", margin: "40px 0" }}>
              {portalUrl && (
                <a
                  href={portalUrl}
                  style={{
                    display: "inline-block",
                    backgroundColor: primaryColor,
                    color: "#ffffff",
                    padding: "16px 48px",
                    textDecoration: "none",
                    borderRadius: "8px",
                    fontSize: "16px",
                    fontWeight: "600",
                    marginRight: "10px",
                  }}
                >
                  Klant Portaal
                </a>
              )}
              {invoiceUrl && (
                <a
                  href={invoiceUrl}
                  style={{
                    display: "inline-block",
                    backgroundColor: "#ffffff",
                    color: primaryColor,
                    border: `2px solid ${primaryColor}`,
                    padding: "14px 46px",
                    textDecoration: "none",
                    borderRadius: "8px",
                    fontSize: "16px",
                    fontWeight: "600",
                  }}
                >
                  Factuur Downloaden
                </a>
              )}
            </div>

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
