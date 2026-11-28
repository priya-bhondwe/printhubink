export interface PricingInput {
  basePrice: number;
  quantity: number;
  width: number;
  height: number;
  material: string;
}

const materialMultipliers: Record<string, number> = {
  Paper: 1,
  Vinyl: 1.2,
  Transparent: 1.3,
  Tyvek: 1.2,
  "Synthetic Paper": 1.1,
  PVC: 1.3,
  Polypropylene: 1.2,
  Rubber: 1,
  "Self-Inking": 1.5,
  Acrylic: 1.3,
  Metal: 1.5,
  Wood: 1.2,
  MDF: 1,
};

export function calculatePrice(input: PricingInput) {
  const { basePrice, quantity, width, height, material } = input;

  const areaMultiplier = Math.max(1, (width * height) / 2500);

  const materialMultiplier = materialMultipliers[material] || 1;

  const unitPrice =
    Math.round(basePrice * areaMultiplier * materialMultiplier * 100) / 100;

  const subtotal = unitPrice * quantity;

  let discountPercentage = 0;

  if (quantity >= 500) {
    discountPercentage = 15;
  } else if (quantity >= 100) {
    discountPercentage = 10;
  } else if (quantity >= 50) {
    discountPercentage = 5;
  }

  const discount = Math.round(subtotal * discountPercentage) / 100;

  const total = Math.round((subtotal - discount) * 100) / 100;

  return {
    unitPrice,
    subtotal,
    discountPercentage,
    discount,
    total,
  };
}
