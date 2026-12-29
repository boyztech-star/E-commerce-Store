export type CategoryId = 'all' | 'stoneware' | 'candles' | 'linen' | 'paper';

export type ProductCategory = Exclude<CategoryId, 'all'>;

export interface ProductVariant {
  id: string;
  label: string;
  swatch: string;
  priceDelta?: number;
  skuSuffix: string;
  stockNote: string;
  /** Optional subtle color tint applied in studio preview for finish feedback */
  previewTint?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  image: string;
  imageAlt: string;
  shortNote?: string;
  description: string;
  materials: string;
  dimensions: string;
  origin: string;
  care: string;
  batchRun: string;
  featured?: boolean;
  variants: ProductVariant[];
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  quantity: number;
}

export interface ResolvedCartItem {
  key: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export type CheckoutStep = 1 | 2 | 3 | 4;

export type ShippingMethodId = 'standard' | 'express' | 'pickup';

export type PaymentMethodId = 'card' | 'apple' | 'bank';

export interface CheckoutFormData {
  email: string;
  phone: string;
  marketingOptIn: boolean;
  giftNote: string;

  fullName: string;
  address: string;
  apartment: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  shippingMethod: ShippingMethodId;

  paymentMethod: PaymentMethodId;
  cardName: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  billingSameAsShipping: boolean;
}

export interface OrderConfirmation {
  orderNumber: string;
  placedAt: string;
  estimatedDelivery: string;
  email: string;
  shippingName: string;
  shippingAddress: string;
  shippingMethodLabel: string;
  paymentSummary: string;
  giftNote: string;
  items: {
    name: string;
    variantLabel: string;
    swatch: string;
    image: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
}
