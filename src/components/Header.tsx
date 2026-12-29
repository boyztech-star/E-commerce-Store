import {Menu, ShoppingBag, X} from 'lucide-react';
import {useState} from 'react';
import {CategoryId} from '../types/store';

interface HeaderProps {
  itemCount: number;
  activeCategory: CategoryId;
  onNavigateHome: () => void;
  onSelectCategory: (category: CategoryId) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: {id: CategoryId; label: string}[] = [
  {id: 'all', label: 'Shop'},
  {id: 'stoneware', label: 'Stoneware'},
  {id: 'candles', label: 'Candles'},
  {id: 'linen', label: 'Linen'},
  {id: 'paper', label: 'Paper Goods'},
];

export function Header({
  itemCount,
  activeCategory,
  onNavigateHome,
  onSelectCategory,
  onOpenCart,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (id: CategoryId) => {
    setMobileOpen(false);
    onSelectCategory(id);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-canvas/95 backdrop-blur-sm border-b border-line">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onNavigateHome();
          }}
          className="font-display text-2xl font-bold tracking-[0.04em] text-ink whitespace-nowrap shrink-0 hover:text-moss transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss"
        >
          Alder &amp; Clay
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 lg:gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeCategory === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 font-serif text-[15px] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss ${
                  isActive ? 'text-ink font-medium' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1px] bg-ink transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${itemCount} items`}
            className="inline-flex h-10 items-center gap-2 bg-ink px-4 font-display text-[15px] font-semibold tracking-[0.05em] text-paper whitespace-nowrap shrink-0 hover:bg-moss transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
          >
            <ShoppingBag className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono text-[13px] font-normal tabular-nums opacity-90">
              ({itemCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center text-ink hover:text-moss transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-moss"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation sheet */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-line bg-canvas px-5 py-4 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="flex h-11 items-center justify-between border-b border-line/60 last:border-b-0 font-display text-xl font-semibold tracking-[0.02em] text-ink text-left hover:text-moss transition-colors"
            >
              <span>{item.label}</span>
              <span className="font-serif text-sm font-normal text-ink-muted">Explore</span>
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
