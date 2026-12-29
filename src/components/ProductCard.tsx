import {Plus} from 'lucide-react';
import {Product} from '../types/store';
import {formatCurrency} from '../utils/format';
import {ProductImage} from './ProductImage';

interface ProductCardProps {
  product: Product;
  onOpenProduct: (slug: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({product, onOpenProduct, onQuickAdd}: ProductCardProps) {
  return (
    <article className="group flex flex-col h-full transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5">
      {/* Studio Image Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-studio">
        <button
          type="button"
          onClick={() => onOpenProduct(product.slug)}
          aria-label={`View details for ${product.name}`}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-moss"
        >
          <ProductImage
            src={product.image}
            alt={product.imageAlt}
            title={product.name}
            className="w-full h-full"
            imgClassName="group-hover:scale-[1.03]"
          />
        </button>

        {/* Quiet hover / focus quick-add button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product);
          }}
          aria-label={`Quick add ${product.name} (${product.variants[0].label}) to bag`}
          className="inline-flex items-center gap-1.5 absolute bottom-3 right-3 h-9 px-3.5 bg-paper/95 text-ink font-display text-[14px] font-semibold tracking-[0.04em] hover:bg-ink hover:text-paper transition-all duration-200 cursor-pointer opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-moss"
        >
          <Plus className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
          <span>Quick Add</span>
        </button>
      </div>

      {/* Clean unboxed card metadata (identical field order across rows) */}
      <div className="flex flex-col flex-1 pt-3.5 pb-1">
        <div className="flex items-center justify-between gap-2 text-[13px] font-serif text-ink-muted">
          <span className="truncate">
            {product.categoryLabel}
            {product.shortNote && (
              <>
                <span aria-hidden="true"> · </span>
                <span>{product.shortNote}</span>
              </>
            )}
          </span>
          <span className="shrink-0">{product.variants.length} finishes</span>
        </div>

        <div className="flex items-baseline justify-between gap-4 mt-1">
          <button
            type="button"
            onClick={() => onOpenProduct(product.slug)}
            className="text-left font-display text-[21px] font-semibold leading-[1.15] tracking-[0.015em] text-ink hover:text-moss transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
          >
            {product.name}
          </button>

          <span className="font-serif text-[15px] font-medium text-ink tabular-nums shrink-0">
            {formatCurrency(product.price)}
          </span>
        </div>

        {/* Quiet swatch preview row */}
        <div className="flex items-center gap-1.5 mt-2.5 pt-0.5" aria-hidden="true">
          {product.variants.map((variant) => (
            <span
              key={variant.id}
              title={variant.label}
              className="h-2.5 w-2.5 rounded-full border border-ink/20 shrink-0"
              style={{backgroundColor: variant.swatch}}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
