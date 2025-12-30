interface ResetPasswordTemplateProps {
  firstName: string;
  url: string;
}

export function ResetPasswordTemplate({ firstName, url }: ResetPasswordTemplateProps) {
  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Reset uw wachtwoord</title>
      </head>
      <body style={{ margin: 0, padding: 0, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif', backgroundColor: '#f5f5f5' }}>
        <table
          role="presentation"
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            borderSpacing: 0,
            backgroundColor: '#f5f5f5',
          }}
        >
          <tr>
            <td align="center" style={{ padding: '40px 20px' }}>
              <table
                role="presentation"
                style={{
                  maxWidth: '600px',
                  width: '100%',
                  borderCollapse: 'collapse',
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                }}
              >
                {/* Header */}
                <tr>
                  <td style={{ padding: '40px 40px 20px', textAlign: 'center' }}>
                    <h1 style={{ 
                      margin: 0, 
                      fontSize: '28px', 
                      fontWeight: '700', 
                      color: '#1f2937',
                      lineHeight: '1.2',
                    }}>
                      Wachtwoord Resetten
                    </h1>
                  </td>
                </tr>

                {/* Content */}
                <tr>
                  <td style={{ padding: '0 40px 30px' }}>
                    <p style={{ 
                      margin: '0 0 20px', 
                      fontSize: '16px', 
                      lineHeight: '1.6', 
                      color: '#4b5563',
                    }}>
                      Hallo {firstName.split(" ")[0]},
                    </p>
                    <p style={{ 
                      margin: '0 0 20px', 
                      fontSize: '16px', 
                      lineHeight: '1.6', 
                      color: '#4b5563',
                    }}>
                      Je hebt een verzoek gedaan om je wachtwoord te resetten. Klik op de onderstaande knop om een nieuw wachtwoord in te stellen.
                    </p>
                    <p style={{ 
                      margin: '0 0 30px', 
                      fontSize: '16px', 
                      lineHeight: '1.6', 
                      color: '#4b5563',
                    }}>
                      Als je dit verzoek niet hebt gedaan, kun je deze email negeren.
                    </p>
                  </td>
                </tr>

                {/* Button */}
                <tr>
                  <td style={{ padding: '0 40px 30px', textAlign: 'center' }}>
                    <a
                      href={url}
                      style={{
                        display: 'inline-block',
                        padding: '14px 32px',
                        backgroundColor: '#3b82f6',
                        color: '#ffffff',
                        textDecoration: 'none',
                        borderRadius: '8px',
                        fontSize: '16px',
                        fontWeight: '600',
                        lineHeight: '1.5',
                        cursor: 'pointer',
                      }}
                    >
                      Wachtwoord Resetten
                    </a>
                  </td>
                </tr>

                {/* Footer */}
                <tr>
                  <td style={{ 
                    padding: '30px 40px', 
                    borderTop: '1px solid #e5e7eb',
                    textAlign: 'center',
                  }}>
                    <p style={{ 
                      margin: '0 0 10px', 
                      fontSize: '14px', 
                      color: '#6b7280',
                      lineHeight: '1.5',
                    }}>
                      Deze link verloopt over 1 uur.
                    </p>
                    <p style={{ 
                      margin: 0, 
                      fontSize: '12px', 
                      color: '#9ca3af',
                      lineHeight: '1.5',
                    }}>
                      Site Architect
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

