export const categories = ['sofa', 'ban-ghe', 'giuong', 'tu-lanh', 'may-giat', 'den'] as const;
export type Category = (typeof categories)[number];

export const conditions = ['nhu-moi', 'tot', 'da-dung'] as const;

export type Coverage = { provider: string; endsAt: Date };

/** What everyone may see, ready to show. The exact address and the papers are never part of it. */
export type Listing = {
  id: string;
  title: string;
  category: Category;
  brand?: string;
  size?: string;
  material?: string;
  price: number;
  pricePaid: number;
  /** For drawing and counting only: an unknown time counts as noon. Show `bought` instead. */
  purchasedAt: Date;
  bought: string;
  warranty?: Coverage;
  insurance?: Coverage;
  /** Addresses of the photos, best first. */
  photos: string[];
  papers: string[];
  condition: string;
  flaws?: string;
  ward: string;
  city: string;
  mustGoBy: Date;
  publishedAt?: string;
  sellerName: string;
  /** Someone is about to collect it. */
  held: boolean;
};
