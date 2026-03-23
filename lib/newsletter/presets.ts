export type NewsletterArticle = {
  title: string;
  description: string;
  link?: string;
};

export type NewsletterIssueContent = {
  title: string;
  articles: NewsletterArticle[];
  cta?: {
    text: string;
    link: string;
  };
};

export type NewsletterPreset = {
  id: string;
  label: string;
  description: string;
  content: NewsletterIssueContent;
};

export const newsletterPresets: NewsletterPreset[] = [
  {
    id: "weekly-tips",
    label: "Wekelijkse tips",
    description: "Handige website- en marketingtips voor deze week.",
    content: {
      title: "Wekelijkse tips voor een betere website",
      articles: [
        {
          title: "3 snelle UX verbeteringen",
          description: "Verhoog conversie met simpele aanpassingen in knoppen, formulieren en structuur.",
          link: "https://sitearchitect.be",
        },
        {
          title: "Checklist: homepage die verkoopt",
          description: "Gebruik deze mini-checklist om je homepage duidelijker en overtuigender te maken.",
          link: "https://sitearchitect.be/contact",
        },
      ],
      cta: {
        text: "Laat je website checken",
        link: "https://sitearchitect.be/contact",
      },
    },
  },
  {
    id: "seo-focus",
    label: "SEO focus",
    description: "Template rond vindbaarheid en organische groei.",
    content: {
      title: "SEO update: beter zichtbaar in Google",
      articles: [
        {
          title: "Keywords slim inzetten",
          description: "Leer hoe je zoekwoorden natuurlijk verwerkt in je pagina's voor betere ranking.",
          link: "https://sitearchitect.be/diensten/seo",
        },
        {
          title: "Technische SEO basis",
          description: "Van laadtijd tot metadata: dit zijn de onderdelen die direct impact hebben.",
          link: "https://sitearchitect.be/diensten/seo",
        },
      ],
      cta: {
        text: "Bekijk SEO mogelijkheden",
        link: "https://sitearchitect.be/diensten/seo",
      },
    },
  },
  {
    id: "monthly-offer",
    label: "Maandelijkse aanbieding",
    description: "Template om periodiek een aanbod te sturen.",
    content: {
      title: "Exclusieve aanbieding voor nieuwsbriefleden",
      articles: [
        {
          title: "Tijdelijke actie op website trajecten",
          description: "Alleen deze maand ontvang je een extra optimalisatieronde bij nieuwe projecten.",
          link: "https://sitearchitect.be/contact",
        },
        {
          title: "Bonus: gratis intake",
          description: "Plan een vrijblijvende sessie waarin we concrete groeikansen voor je site bespreken.",
          link: "https://sitearchitect.be/contact",
        },
      ],
      cta: {
        text: "Claim de aanbieding",
        link: "https://sitearchitect.be/contact",
      },
    },
  },
];

export function getPresetForDate(date: Date): NewsletterPreset {
  const day = date.getDay();

  if (day === 1) return newsletterPresets[0]; // Monday
  if (day === 3) return newsletterPresets[1]; // Wednesday
  return newsletterPresets[2]; // Other days
}
