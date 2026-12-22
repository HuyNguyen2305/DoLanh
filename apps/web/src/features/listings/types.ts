export const categories = ['sofa', 'ban-ghe', 'giuong', 'tu-lanh', 'may-giat', 'den'] as const;
export type Category = (typeof categories)[number];

export type Coverage = { provider: string; endsAt: Date };

/** What everyone may see. The exact address and the papers themselves are never part of it. */
export type Listing = {
  id: string;
  title: string;
  category: Category;
  brand: string;
  size?: string;
  material?: string;
  price: number;
  pricePaid: number;
  purchasedAt: Date;
  warranty?: Coverage;
  insurance?: Coverage;
  papers: string[];
  condition: string;
  flaws?: string;
  ward: string;
  city: string;
  mustGoBy?: Date;
  postedAt: Date;
  seller: { name: string; verified: boolean };
};
