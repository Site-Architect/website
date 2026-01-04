interface InvoiceItem {
  description: string;
  amount: string;
}

interface InvoiceEmailTemplateProps {
  firstName: string;
  invoiceNumber: string;
  amount: string;
  currency: string;
  invoiceUrl: string;
  description?: string;
  items?: InvoiceItem[];
  invoiceDate?: string;
  dueDate?: string;
}

export function InvoiceEmailTemplate({
  firstName,
  invoiceNumber,
  amount,
  currency,
  invoiceUrl,
  description,
  items,
  invoiceDate,
  dueDate,
}: InvoiceEmailTemplateProps) {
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

  // Calculate totals
  const subtotal = items
    ? items.reduce((sum, item) => sum + parseFloat(item.amount.replace(",", ".")), 0)
    : parseFloat(amount.replace(",", "."));
  const vatRate = 0.21; // 21% BTW
  const vatAmount = subtotal * vatRate;
  const total = subtotal + vatAmount;

  // Format amounts with Dutch formatting
  const formatAmount = (value: number) => {
    return value.toFixed(2).replace(".", ",");
  };

  // Format date
  const formattedDate = invoiceDate || new Date().toLocaleDateString("nl-NL", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <html lang="nl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Factuur - Site Architect</title>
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
              Factuur #{invoiceNumber}
            </h2>

            <p
              style={{
                color: mutedGray,
                fontSize: "14px",
                marginBottom: "30px",
              }}
            >
              Factuurdatum: {formattedDate}
            </p>

            {/* Invoice Details */}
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
              <div>
                <span style={{ color: mutedGray, fontSize: "14px" }}>Factuurnummer:</span>
                <p
                  style={{
                    color: textDark,
                    fontSize: "16px",
                    margin: "5px 0",
                    fontWeight: "600",
                  }}
                >
                  {invoiceNumber}
                </p>
              </div>
            </div>

            {/* Items Table */}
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
                {items && items.length > 0 ? (
                  items.map((item, index) => (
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
                        €{formatAmount(parseFloat(item.amount.replace(",", ".")))}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr style={{ borderBottom: `1px solid ${borderGray}` }}>
                    <td
                      style={{
                        padding: "16px 0",
                        color: textGray,
                        fontSize: "15px",
                      }}
                    >
                      {description || "Factuur item"}
                    </td>
                    <td
                      style={{
                        padding: "16px 0",
                        textAlign: "right",
                        color: textDark,
                        fontSize: "15px",
                      }}
                    >
                      €{formatAmount(parseFloat(amount.replace(",", ".")))}
                    </td>
                  </tr>
                )}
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
                    €{formatAmount(subtotal)}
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

            {/* Payment Info */}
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
                Betalingsinformatie
              </p>
              <p
                style={{
                  color: blueText,
                  fontSize: "14px",
                  lineHeight: "1.6",
                  margin: 0,
                }}
              >
                Betaaltermijn: 30 dagen
                <br />
                Vervaldatum: {dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("nl-NL", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>

            {/* CTA Buttons */}
            <div style={{ textAlign: "center", margin: "40px 0" }}>
              <a
                href={invoiceUrl}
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
                Factuur Betalen
              </a>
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
                Klant Portaal
              </a>
            </div>

            <p
              style={{
                color: mutedGray,
                fontSize: "14px",
                lineHeight: "1.6",
                textAlign: "center",
              }}
            >
              Heeft u vragen over deze factuur? Neem contact met ons op via{" "}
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
