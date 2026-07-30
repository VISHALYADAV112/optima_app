export type PublicTab = 'home' | 'products' | 'tools' | 'learn' | 'contact';

export type Overlay =
  | { type: 'product'; id: string }
  | { type: 'article'; id: string }
  | null;

export type OptimaNavigation = {
  go: (tab: PublicTab) => void;
  openProduct: (id: string) => void;
  openArticle: (id: string) => void;
  openCustomer: () => void;
  startEnquiry: (subject?: string) => void;
  back: () => void;
};
