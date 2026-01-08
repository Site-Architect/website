interface ProjectInviteEmailProps {
  inviterName: string;
  inviterEmail: string;
  projectName: string;
  acceptUrl: string;
}

export function ProjectInviteEmail({
  inviterName,
  inviterEmail,
  projectName,
  acceptUrl,
}: ProjectInviteEmailProps) {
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
        <title>Project Uitnodiging - Site Architect</title>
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
              Je bent uitgenodigd! 🎉
            </h2>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              <strong>{inviterName}</strong> ({inviterEmail}) heeft je uitgenodigd om samen te werken aan het project:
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
              Als collega krijg je toegang tot alle project-informatie en kun je samen werken aan dit project.
            </p>

            {/* CTA Button */}
            <div style={{ textAlign: "center", margin: "40px 0" }}>
              <a
                href={acceptUrl}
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
                Accepteer Uitnodiging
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
                <strong>Let op:</strong>
                <br />
                Deze uitnodiging verloopt over 7 dagen. Als je de uitnodiging niet wilt accepteren, kun je deze e-mail gewoon negeren.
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
              Of kopieer deze link naar je browser:
              <br />
              <span style={{ color: primaryColor, wordBreak: "break-all" }}>{acceptUrl}</span>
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
