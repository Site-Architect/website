export type PortfolioProject = {
  id: number;
  title: string;
  description: string;
  link?: string;
  image: string;
};

export const portfolioProjects: PortfolioProject[] = [
  {
    id: 1,
    title: "Sentic Anticheat",
    description: "Dit is een website voor een beveiliging voor FiveM",
    image: "/screenshots/sentic.png",
  },
  {
    id: 2,
    title: "Fasterlinden Website",
    description: "Dit is een website voor een school om broodjes te bestellen",
    image: "/screenshots/fasterlinden.png",
  }
];

