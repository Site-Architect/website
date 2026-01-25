interface OTPTemplateProps {
  firstName: string;
  otp: string;
  type: string;
}

export function OTPTemplate({ firstName, otp, type }: OTPTemplateProps) {
  const primaryColor = "#6366f1";
  const textDark = "#1f2937";
  const textGray = "#6b7280";
  const mutedGray = "#9ca3af";
  const borderGray = "#e5e7eb";
  const bgLight = "#f9fafb";

  const getSubject = () => {
    switch (type) {
      case "forget-password":
        return "Wachtwoord Reset Code";
      default:
        return "Verificatie Code";
    }
  };

  const getMessage = () => {
    switch (type) {
      case "forget-password":
        return "Gebruik de onderstaande code om uw wachtwoord te resetten. Deze code is 10 minuten geldig.";
      default:
        return "Gebruik de onderstaande code om te verifiëren. Deze code is 10 minuten geldig.";
    }
  };

  return (
    <html>
      <body style={{ margin: 0, padding: 0, fontFamily: "Arial, sans-serif", backgroundColor: bgLight }}>
        <table
          width="100%"
          cellPadding="0"
          cellSpacing="0"
          style={{ backgroundColor: bgLight, padding: "40px 20px" }}
        >
          <tr>
            <td align="center">
              <table
                width="600"
                cellPadding="0"
                cellSpacing="0"
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                }}
              >
                <tr>
                  <td
                    style={{
                      backgroundColor: primaryColor,
                      padding: "30px",
                      textAlign: "center",
                    }}
                  >
                    <h1
                      style={{
                        color: "#ffffff",
                        fontSize: "24px",
                        margin: 0,
                        fontWeight: "600",
                      }}
                    >
                      {getSubject()}
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "40px 30px" }}>
                    <p
                      style={{
                        color: textDark,
                        fontSize: "16px",
                        lineHeight: "1.6",
                        marginBottom: "20px",
                      }}
                    >
                      Hallo {firstName},
                    </p>
                    <p
                      style={{
                        color: textGray,
                        fontSize: "16px",
                        lineHeight: "1.6",
                        marginBottom: "30px",
                      }}
                    >
                      {getMessage()}
                    </p>
                    <div
                      style={{
                        backgroundColor: bgLight,
                        border: `2px solid ${primaryColor}`,
                        borderRadius: "8px",
                        padding: "20px",
                        textAlign: "center",
                        margin: "30px 0",
                      }}
                    >
                      <p
                        style={{
                          color: textDark,
                          fontSize: "14px",
                          fontWeight: "600",
                          margin: "0 0 10px 0",
                          textTransform: "uppercase",
                          letterSpacing: "1px",
                        }}
                      >
                        Uw verificatiecode
                      </p>
                      <p
                        style={{
                          color: primaryColor,
                          fontSize: "32px",
                          fontWeight: "700",
                          letterSpacing: "8px",
                          margin: 0,
                          fontFamily: "monospace",
                        }}
                      >
                        {otp}
                      </p>
                    </div>
                    <p
                      style={{
                        color: mutedGray,
                        fontSize: "14px",
                        lineHeight: "1.6",
                        marginTop: "30px",
                      }}
                    >
                      Als u dit verzoek niet heeft gedaan, kunt u deze e-mail negeren. De code verloopt automatisch na 10 minuten.
                    </p>
                    <div
                      style={{
                        borderTop: `1px solid ${borderGray}`,
                        margin: "30px 0",
                      }}
                    />
                    <p
                      style={{
                        color: mutedGray,
                        fontSize: "12px",
                        lineHeight: "1.6",
                        margin: 0,
                      }}
                    >
                      Deze e-mail is automatisch gegenereerd. Gelieve niet te antwoorden.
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

