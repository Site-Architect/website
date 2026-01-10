export interface DesignerPage {
  id: string;
  name: string;
  slug: string;
  isHome: boolean;
  updatedAt: Date;
  projectId: string;
}

export interface CreatePageData {
  name: string;
  slug: string;
}
