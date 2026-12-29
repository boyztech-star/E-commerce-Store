import {Search, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES} from '../data/products';
import {CategoryId, Product, SortOption} from '../types/store';
import {ProductCard} from './ProductCard';

interface ProductGalleryProps {
  products: Product[];
  activeCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  onOpenProduct: (slug: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductGallery({
  products,
  activeCategory,
  onSelectCategory,
  onOpenProduct,
  onQuickAdd,
}: ProductGalleryProps) {
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<CategoryId, number> = {
      all: products.length,
      stoneware: 0,
      candles: 0,
      linen: 0,
      paper: 0,
    };
    for (const p of products) {
      map[p.category] += 1;
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (!normalizedQuery) return true;
      return (
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.categoryLabel.toLowerCase().includes(normalizedQuery) ||
        p.description.toLowerCase().includes(normalizedQuery) ||
        p.variants.some((v) => v.label.toLowerCase().includes(normalizedQuery))
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [products, activeCategory, query, sortBy]);

  const activeLabel = CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'All Objects';

  return (
    <section
      id="collection"
      aria-label="Product catalog"
      className="bg-canvas border-b border-line scroll-mt-16"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-14 lg:py-20">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-line">
          <div className="space-y-1.5">
            <h2 className="font-display text-[clamp(2.2rem,4vw,3.3rem)] font-bold leading-[0.98] tracking-[-0.01em] text-ink">
              {activeLabel}
            </h2>
            <p className="font-serif text-[15px] text-ink-muted">
              <span className="tabular-nums">{filteredProducts.length}</span>{' '}
              {filteredProducts.length === 1 ? 'object' : 'objects'} ready to ship
              {query.trim() ? ` matching “${query.trim()}”` : ''}
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-ink-subtle"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search objects or finishes"
                aria-label="Search products"
                className="h-10 w-56 sm:w-64 bg-paper border border-line pl-9 pr-8 font-serif text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 text-ink-subtle hover:text-ink cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <label className="sr-only" htmlFor="catalog-sort">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 bg-paper border border-line px-3 pr-8 font-serif text-[14px] text-ink focus:outline-none focus:border-ink transition-colors cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Category Filter Segmented Control */}
        <div
          role="tablist"
          aria-label="Filter collection by category"
          className="flex flex-wrap items-center gap-2 py-6"
        >
          {CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onSelectCategory(category.id)}
                className={`inline-flex h-10 items-center gap-2 px-4 font-display text-[16px] font-semibold tracking-[0.03em] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss ${
                  isSelected
                    ? 'bg-ink text-paper'
                    : 'bg-surface text-ink-muted hover:text-ink hover:bg-line/70'
                }`}
              >
                <span>{category.label}</span>
                <span
                  className={`font-mono text-[12px] font-normal tabular-nums ${
                    isSelected ? 'text-paper/80' : 'text-ink-subtle'
                  }`}
                >
                  {counts[category.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12 pt-2">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenProduct={onOpenProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center space-y-4 border-t border-line">
            <p className="font-display text-2xl font-semibold text-ink">
              No objects match your current filter.
            </p>
            <p className="font-serif text-[15px] text-ink-muted">
              Try clearing your search term or browsing all four studio collections.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onSelectCategory('all');
              }}
              className="inline-flex h-10 items-center bg-ink px-5 font-display text-[15px] font-semibold tracking-[0.04em] text-paper hover:bg-moss transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
