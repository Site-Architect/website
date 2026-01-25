/**
 * Logo configuratie voor de sidebar
 * 
 * Om een custom logo te gebruiken:
 * 1. Plaats je logo bestand in /public/logo.png of /public/logo.svg
 * 2. Zet hasCustomLogo op true
 * 3. Pas logoPath aan naar het juiste pad (bijv. "/logo.png")
 */

export const logoConfig = {
  // Zet op true als je een custom logo hebt toegevoegd
  hasCustomLogo: true,
  
  // Pad naar je logo bestand (moet in /public staan)
  logoPath: "/site-architect.png",
  
  // Alternatieve tekst voor het logo
  logoAlt: "Site Architect Logo",
  
  // Grootte van het logo wanneer sidebar open is
  logoSize: {
    width: 64,
    height: 64,
  },
  
  // Grootte van het logo icoon wanneer sidebar gesloten is
  logoIconSize: {
    width: 56,
    height: 56,
  },
  
  // Tekst die naast het logo wordt getoond (alleen wanneer sidebar open is)
  logoText: "Site Architect",
};

