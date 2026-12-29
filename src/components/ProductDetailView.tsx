import {ArrowLeft, Check, Minus, Plus} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {PRODUCTS} from '../data/products';
import {CategoryId, Product} from '../types/store';
import {formatCurrency, FREE_SHIPPING_THRESHOLD} from '../utils/format';
import {ProductCard} from './ProductCard';
import {ProductImage} from './ProductImage';

interface ProductDetailViewProps {
  product: Product;
  onBackToShop: (category?: CategoryId) => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductDetailView({
  product,
  onBackToShop,
  onOpenProduct,
  onAddToCart,
  onQuickAdd,
}: ProductDetailViewProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Reset variant and quantity whenever the active product changes
  useEffect(() => {
    setSelectedVariantId(product.variants[0].id);
    setQuantity(1);
    setJustAdded(false);
  }, [product]);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const unitPrice = product.price + (selectedVariant.priceDelta ?? 0);

  const relatedProducts = useMemo(() => {
    const sameCategory = PRODUCTS.filter(
      (p) => p.category === product.category && p.id !== product.id,
    );
    const others = PRODUCTS.filter(
      (p) => p.category !== product.category && p.featured,
    );
    return [...sameCategory.slice(0, 2), ...others].slice(0, 3);
  }, [product]);

  const handleAdd = () => {
    onAddToCart(product, selectedVariant.id, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="bg-canvas min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-8 lg:py-12">
        {/* Breadcrumb & Back */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-line"
        >
          <button
            type="button"
            onClick={() => onBackToShop(product.category)}
            className="inline-flex items-center gap-2 font-serif text-[15px] text-ink hover:text-moss transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss"
          >
            <ArrowLeft className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            <span>Back to {product.categoryLabel}</span>
          </button>

          <div className="flex items-center gap-2 font-serif text-[13px] text-ink-muted">
            <button
              type="button"
              onClick={() => onBackToShop('all')}
              className="hover:text-ink cursor-pointer"
            >
              Shop
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onBackToShop(product.category)}
              className="hover:text-ink cursor-pointer"
            >
              {product.categoryLabel}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-ink truncate max-w-[200px] sm:max-w-none">{product.name}</span>
          </div>
        </nav>

        {/* Main 2-Column Sticky PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Studio Photography Column */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div className="relative aspect-square w-full bg-studio overflow-hidden">
              <ProductImage
                src={product.image}
                alt={`${product.imageAlt} — ${selectedVariant.label}`}
                title={product.name}
                tintOverlay={selectedVariant.previewTint}
                eager
                className="w-full h-full"
              />
            </div>

            {/* Finish Preview Swatch Strip under main photograph */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 font-serif text-[13px] text-ink-muted">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full border border-ink/25 shrink-0"
                  style={{backgroundColor: selectedVariant.swatch}}
                />
                <span>
                  Previewing finish: <strong className="text-ink font-medium">{selectedVariant.label}</strong>
                </span>
              </div>
              <span className="font-mono text-[12px] text-ink-subtle tabular-nums">
                {product.sku}-{selectedVariant.skuSuffix}
              </span>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-7">
            <div className="space-y-3 border-b border-line pb-6">
              <p className="font-serif text-[14px] text-ink-muted">
                {product.categoryLabel}
                <span aria-hidden="true"> · </span>
                <span>{product.batchRun}</span>
                {product.shortNote && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="text-bark font-medium">{product.shortNote}</span>
                  </>
                )}
              </p>

              <h1 className="font-display font-bold text-ink text-[clamp(2.4rem,4.5vw,3.6rem)] leading-[0.95] tracking-[-0.01em]">
                {product.name}
              </h1>

              <div className="flex items-baseline justify-between gap-4 pt-1">
                <span className="font-serif text-2xl font-medium text-ink tabular-nums">
                  {formatCurrency(unitPrice)}
                </span>
                <span className="font-serif text-[13px] text-moss font-medium">
                  {selectedVariant.stockNote}
                </span>
              </div>
            </div>

            <p className="font-serif text-[16px] leading-[1.7] text-ink-muted">
              {product.description}
            </p>

            {/* Variant Swatches */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-display text-[17px] font-semibold tracking-[0.03em] text-ink">
                  Finish / Edition
                </span>
                <span className="font-serif text-[14px] text-ink-muted">
                  {selectedVariant.label}
                  {selectedVariant.priceDelta
                    ? ` (${selectedVariant.priceDelta > 0 ? '+' : ''}${formatCurrency(selectedVariant.priceDelta)})`
                    : ''}
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Select product finish"
                className="flex flex-wrap items-center gap-3"
              >
                {product.variants.map((variant) => {
                  const isActive = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`group flex items-center gap-2.5 h-11 pl-2 pr-3.5 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss ${
                        isActive
                          ? 'border-ink bg-paper text-ink'
                          : 'border-line bg-canvas text-ink-muted hover:border-line-strong hover:text-ink'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border shrink-0 transition-transform ${
                          isActive ? 'border-ink/40 scale-105' : 'border-ink/20'
                        }`}
                        style={{backgroundColor: variant.swatch}}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-paper mix-blend-difference"
                          />
                        )}
                      </span>
                      <span className="font-serif text-[14px] whitespace-nowrap">
                        {variant.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Primary Add to Bag */}
            <div className="flex flex-col sm:flex-row items-stretch gap-3 pt-1">
              <div
                aria-label="Quantity selector"
                className="inline-flex h-12 items-center justify-between border border-line-strong bg-paper px-1 sm:w-32 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center text-ink hover:text-moss disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-mono text-[15px] tabular-nums text-ink">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  disabled={quantity >= 20}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center text-ink hover:text-moss disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex-1 inline-flex h-12 items-center justify-center gap-2.5 px-6 font-display text-[18px] font-semibold tracking-[0.04em] text-paper transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss ${
                  justAdded ? 'bg-moss' : 'bg-ink hover:bg-moss'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <span>Add to Bag</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatCurrency(unitPrice * quantity)}</span>
                  </>
                )}
              </button>
            </div>

            <p className="font-serif text-[13px] text-ink-subtle">
              Complimentary plastic-free ground shipping on orders over{' '}
              {formatCurrency(FREE_SHIPPING_THRESHOLD)}. Free Portland studio pickup available at
              checkout.
            </p>

            {/* Hairline Specifications List */}
            <dl className="border-t border-line divide-y divide-line font-serif text-[14px]">
              <div className="py-3.5 grid grid-cols-3 gap-4">
                <dt className="text-ink-muted">Materials</dt>
                <dd className="col-span-2 text-ink">{product.materials}</dd>
              </div>
              <div className="py-3.5 grid grid-cols-3 gap-4">
                <dt className="text-ink-muted">Dimensions</dt>
                <dd className="col-span-2 text-ink tabular-nums">{product.dimensions}</dd>
              </div>
              <div className="py-3.5 grid grid-cols-3 gap-4">
                <dt className="text-ink-muted">Origin</dt>
                <dd className="col-span-2 text-ink">{product.origin}</dd>
              </div>
              <div className="py-3.5 grid grid-cols-3 gap-4">
                <dt className="text-ink-muted">Care</dt>
                <dd className="col-span-2 text-ink">{product.care}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Related Studio Objects */}
        <section
          aria-label="Pair with"
          className="mt-20 pt-14 border-t border-line"
        >
          <div className="flex items-baseline justify-between gap-4 mb-8">
            <h2 className="font-display text-3xl font-bold tracking-[0.01em] text-ink">
              Often paired with
            </h2>
            <button
              type="button"
              onClick={() => onBackToShop('all')}
              className="font-serif text-[14px] text-ink-muted hover:text-ink border-b border-line-strong pb-0.5 cursor-pointer"
            >
              View all 24 objects
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onOpenProduct={onOpenProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
