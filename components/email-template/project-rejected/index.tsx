interface ProjectRejectedEmailProps {
  projectName: string;
  userName: string;
  reason?: string;
  projectUrl: string;
}

export function ProjectRejectedEmail({
  projectName,
  userName,
  reason,
  projectUrl,
}: ProjectRejectedEmailProps) {
  const primaryColor = "#3B82F6";
  const lightGray = "#f7fafc";
  const textGray = "#4a5568";
  const textDark = "#1a1a1a";
  const borderGray = "#e2e8f0";
  const errorBg = "#FEF2F2";
  const errorBorder = "#FECACA";

  return (
    <html lang="nl">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Project Status Update - Site Architect</title>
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
              Project Status Update
            </h2>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              Beste {userName},
            </p>

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              Helaas moet we je laten weten dat je project <strong>{projectName}</strong> op dit moment niet kan worden goedgekeurd.
            </p>

            {reason && (
              <div
                style={{
                  backgroundColor: errorBg,
                  border: `1px solid ${errorBorder}`,
                  borderRadius: "8px",
                  padding: "20px",
                  marginBottom: "30px",
                }}
              >
                <p
                  style={{
                    color: textDark,
                    fontSize: "14px",
                    margin: "0 0 10px 0",
                    fontWeight: "600",
                  }}
                >
                  Reden:
                </p>
                <p
                  style={{
                    color: textGray,
                    fontSize: "14px",
                    margin: 0,
                    lineHeight: "1.6",
                  }}
                >
                  {reason}
                </p>
              </div>
            )}

            <p
              style={{
                color: textGray,
                fontSize: "16px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              Je kunt je project aanpassen en opnieuw indienen wanneer je klaar bent.
            </p>

            {/* CTA Button */}
            <div style={{ textAlign: "center", marginBottom: "30px" }}>
              <a
                href={projectUrl}
                style={{
                  display: "inline-block",
                  backgroundColor: primaryColor,
                  color: "#ffffff",
                  padding: "14px 28px",
                  textDecoration: "none",
                  borderRadius: "6px",
                  fontWeight: "600",
                  fontSize: "16px",
                }}
              >
                Bekijk Project
              </a>
            </div>

            <p
              style={{
                color: textGray,
                fontSize: "14px",
                lineHeight: "1.6",
                marginTop: "30px",
              }}
            >
              Met vriendelijke groet,<br />
              Het Site Architect Team
            </p>
          </div>

          {/* Footer */}
          <div
            style={{
              backgroundColor: lightGray,
              padding: "20px 30px",
              textAlign: "center",
              borderTop: `1px solid ${borderGray}`,
            }}
          >
            <p
              style={{
                color: textGray,
                fontSize: "12px",
                margin: 0,
              }}
            >
              © {new Date().getFullYear()} Site Architect. Alle rechten voorbehouden.
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}

