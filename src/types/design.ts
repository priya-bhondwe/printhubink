export interface ProductConfiguration {
  productId: string;
  productName: string;
  slug: string;
  material: string;
  width: number;
  height: number;
  quantity: number;
  pricing: {
    unitPrice: number;
    subtotal: number;
    discountPercentage: number;
    discount: number;
    total: number;
  };
}
