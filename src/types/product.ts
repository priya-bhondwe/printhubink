export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  image_url: string | null;
  materials: string[];
  bleed_mm: number;
  dpi: number;
  active: boolean;
}
