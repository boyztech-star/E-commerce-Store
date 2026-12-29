import {ArrowRight} from 'lucide-react';
import {CategoryId, Product} from '../types/store';
import {ProductImage} from './ProductImage';

interface HeroSectionProps {
  featuredProducts: Product[];
  onShopCollection: () => void;
  onExploreStory: () => void;
  onSelectCategory: (category: CategoryId) => void;
  onOpenProduct: (slug: string) => void;
}

export function HeroSection({
  featuredProducts,
  onShopCollection,
  onExploreStory,
  onSelectCategory,
  onOpenProduct,
}: HeroSectionProps) {
  const showcase = featuredProducts.slice(0, 4);

  return (
    <section
      aria-label="Featured collection"
      className="border-b border-line bg-canvas"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Bold type-led editorial hero */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-10">
            <div className="space-y-6 lg:space-y-8">
              <p className="font-serif text-sm text-ink-muted">
                Willamette Valley Studio · Small-batch tableware, wax, flax &amp; rag paper
              </p>

              <h1 className="font-display font-bold text-ink text-[clamp(3.6rem,8.4vw,7.4rem)] leading-[0.88] tracking-[-0.015em] max-w-[11ch]">
                Objects made slowly for quiet rooms.
              </h1>

              <p className="font-serif text-[17px] sm:text-[18px] leading-[1.65] text-ink-muted max-w-[52ch]">
                Wheel-thrown stoneware, raw apiary beeswax, stonewashed Belgian linen, and
                hand-stitched cotton paper goods—fired, poured, woven, and bound in numbered runs.
              </p>
            </div>

            <div className="flex flex-col gap-8 pt-2">
              <div className="flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={onShopCollection}
                  className="inline-flex h-12 items-center gap-3 bg-ink px-7 font-display text-[17px] font-semibold tracking-[0.04em] text-paper hover:bg-moss transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
                >
                  <span>Shop the Collection</span>
                  <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onExploreStory}
                  className="font-serif text-[15px] text-ink border-b border-ink pb-0.5 hover:text-moss hover:border-moss transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss"
                >
                  Read our studio notes
                </button>
              </div>

              {/* Clean unboxed discipline index */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 border-t border-line pt-6">
                {(
                  [
                    {id: 'stoneware', title: 'Stoneware', note: '6 kiln pieces'},
                    {id: 'candles', title: 'Candles', note: '6 wax pours'},
                    {id: 'linen', title: 'Linen', note: '6 woven goods'},
                    {id: 'paper', title: 'Paper Goods', note: '6 bound editions'},
                  ] as const
                ).map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectCategory(entry.id)}
                    className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss"
                  >
                    <div className="font-display text-lg font-semibold tracking-[0.02em] text-ink group-hover:text-moss transition-colors">
                      {entry.title}
                    </div>
                    <div className="font-serif text-[13px] text-ink-muted">{entry.note}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Curated 2×2 studio photography plate */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="grid grid-cols-2 gap-3 h-full">
              {showcase.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => onOpenProduct(product.slug)}
                  aria-label={`View ${product.name}`}
                  className="group relative flex flex-col text-left cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
                >
                  <ProductImage
                    src={product.image}
                    alt={product.imageAlt}
                    title={product.name}
                    eager
                    className="aspect-square w-full h-full"
                    imgClassName="group-hover:scale-[1.035]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 via-ink/25 to-transparent p-3.5 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200">
                    <div className="font-display text-[15px] font-semibold leading-tight tracking-[0.02em] text-paper">
                      {product.name}
                    </div>
                    <div className="font-serif text-[12px] text-paper/85">
                      {product.categoryLabel}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
