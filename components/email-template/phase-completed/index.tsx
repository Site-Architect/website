interface PhaseCompletedEmailProps {
  recipientName: string;
  phaseName: string;
  projectName: string;
  statusPageUrl?: string;
}

export function PhaseCompletedEmail({
  recipientName,
  phaseName,
  projectName,
  statusPageUrl,
}: PhaseCompletedEmailProps) {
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
        <title>Fase voltooid - Site Architect</title>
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

          <div style={{ padding: "40px 30px" }}>
            <h2
              style={{
                color: textDark,
                fontSize: "24px",
                marginBottom: "20px",
                fontWeight: "600",
              }}
            >
              Fase voltooid
            </h2>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              Beste {recipientName},
            </p>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              De volgende fase van het project is afgerond:
            </p>

            <div
              style={{
                backgroundColor: lightBlue,
                border: `2px solid ${primaryColor}`,
                borderRadius: "8px",
                padding: "20px",
                margin: "30px 0",
                textAlign: "center",
              }}
            >
              <p
                style={{
                  color: primaryColor,
                  fontSize: "18px",
                  fontWeight: "600",
                  margin: "0 0 8px 0",
                }}
              >
                {phaseName}
              </p>
              <p
                style={{
                  color: blueText,
                  fontSize: "14px",
                  margin: 0,
                }}
              >
                Project: {projectName}
              </p>
            </div>

            {statusPageUrl && (
              <div style={{ textAlign: "center", margin: "40px 0" }}>
                <a
                  href={statusPageUrl}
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
                  Bekijk projectstatus
                </a>
              </div>
            )}

            <div
              style={{
                borderTop: `1px solid ${borderGray}`,
                margin: "30px 0",
              }}
            />

            {statusPageUrl && (
              <p
                style={{
                  color: lightMuted,
                  fontSize: "12px",
                  lineHeight: "1.6",
                }}
              >
                Of kopieer deze link naar je browser:
                <br />
                <span style={{ color: primaryColor, wordBreak: "break-all" }}>{statusPageUrl}</span>
              </p>
            )}
          </div>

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
