import {CategoryId} from '../types/store';

interface FooterProps {
  onSelectCategory: (category: CategoryId) => void;
  onNavigateHome: () => void;
}

export function Footer({onSelectCategory, onNavigateHome}: FooterProps) {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={onNavigateHome}
              className="font-display text-3xl font-bold tracking-[0.04em] text-ink hover:text-moss transition-colors cursor-pointer"
            >
              Alder &amp; Clay
            </button>
            <p className="font-serif text-[15px] leading-[1.65] text-ink-muted max-w-[42ch]">
              Small-batch domestic objects thrown, poured, woven, and hand-bound for unhurried
              daily use. Shipped plastic-free from our Oregon workshop.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="font-display text-[17px] font-semibold tracking-[0.03em] text-ink">
              Collections
            </h2>
            <ul className="space-y-2 font-serif text-[15px] text-ink-muted">
              {(
                [
                  {id: 'all', label: 'All Objects'},
                  {id: 'stoneware', label: 'Stoneware'},
                  {id: 'candles', label: 'Candles'},
                  {id: 'linen', label: 'Linen'},
                  {id: 'paper', label: 'Paper Goods'},
                ] as const
              ).map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(entry.id)}
                    className="hover:text-ink transition-colors cursor-pointer"
                  >
                    {entry.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="font-display text-[17px] font-semibold tracking-[0.03em] text-ink">
              Studio &amp; Pickup
            </h2>
            <div className="space-y-1.5 font-serif text-[15px] leading-[1.6] text-ink-muted">
              <p>418 SE Alder Street, Suite B · Portland, OR 97214</p>
              <p>Wednesday – Sunday, 10:00 AM – 5:00 PM</p>
              <p>studio@alderandclay.example</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-serif text-[13px] text-ink-subtle">
          <span>© 2026 Alder &amp; Clay Studio. All rights reserved.</span>
          <span>Free ground shipping on orders over $150 · Simulated checkout storefront</span>
        </div>
      </div>
    </footer>
  );
}
