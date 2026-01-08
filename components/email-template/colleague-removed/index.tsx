interface ColleagueRemovedEmailProps {
  removedByName: string;
  removedByEmail: string;
  projectName: string;
}

export function ColleagueRemovedEmail({
  removedByName,
  removedByEmail,
  projectName,
}: ColleagueRemovedEmailProps) {
  const primaryColor = "#0066FF";
  const lightBlue = "#EBF5FF";
  const lightGray = "#f7fafc";
  const textGray = "#4a5568";
  const textDark = "#1a1a1a";
  const borderGray = "#e2e8f0";
  const mutedGray = "#718096";
  const lightMuted = "#a0aec0";
  const yellowBg = "#FFFBEB";
  const yellowBorder = "#FCD34D";
  const yellowText = "#92400E";

  return (
    <html lang="nl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Toegang Ingetrokken - Site Architect</title>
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
              Toegang Ingetrokken
            </h2>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              Je toegang tot het volgende project is ingetrokken door <strong>{removedByName}</strong> ({removedByEmail}):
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
                  fontSize: "20px",
                  fontWeight: "600",
                  margin: 0,
                }}
              >
                {projectName}
              </p>
            </div>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "30px",
              }}
            >
              Je hebt vanaf nu geen toegang meer tot de project-informatie en documenten. Als je denkt dat dit een vergissing is, neem dan contact op met de projecteigenaar.
            </p>

            {/* Info Box */}
            <div
              style={{
                backgroundColor: yellowBg,
                border: `1px solid ${yellowBorder}`,
                borderRadius: "8px",
                padding: "20px",
                marginTop: "30px",
              }}
            >
              <p
                style={{
                  color: yellowText,
                  fontSize: "14px",
                  lineHeight: "1.6",
                  margin: 0,
                }}
              >
                <strong>Opmerking:</strong>
                <br />
                Je Site Architect account blijft gewoon actief. Deze wijziging heeft alleen invloed op je toegang tot dit specifieke project.
              </p>
            </div>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginTop: "30px",
              }}
            >
              Bedankt voor je bijdrage aan dit project!
            </p>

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
              Vragen? Neem contact op met {removedByEmail} voor meer informatie.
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
