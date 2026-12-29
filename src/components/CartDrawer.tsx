import {ArrowRight, Minus, Plus, Trash2, X} from 'lucide-react';
import {useEffect} from 'react';
import {ResolvedCartItem} from '../types/store';
import {formatCurrency, FREE_SHIPPING_THRESHOLD} from '../utils/format';
import {ProductImage} from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: ResolvedCartItem[];
  subtotal: number;
  giftNote: string;
  onChangeGiftNote: (note: string) => void;
  onClose: () => void;
  onUpdateQuantity: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
  onOpenProduct: (slug: string) => void;
}

export function CartDrawer({
  isOpen,
  items,
  subtotal,
  giftNote,
  onChangeGiftNote,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onOpenProduct,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-250 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop scrim */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-[1px]"
      />

      {/* Slide-over drawer panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-paper border-l border-line transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-line">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-2xl font-bold tracking-[0.02em] text-ink">
              Your Bag
            </h2>
            <span className="font-serif text-[14px] text-ink-muted tabular-nums">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center text-ink-muted hover:text-ink transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-moss"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-canvas border-b border-line space-y-2">
            <p className="font-serif text-[13px] text-ink-muted">
              {remainingForFreeShipping > 0 ? (
                <>
                  Add <strong className="text-ink font-medium tabular-nums">{formatCurrency(remainingForFreeShipping)}</strong> more for complimentary ground shipping.
                </>
              ) : (
                <span className="text-moss font-medium">
                  Complimentary ground shipping unlocked.
                </span>
              )}
            </p>
            <div className="h-[3px] w-full bg-line overflow-hidden">
              <div
                className="h-full bg-moss transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] origin-left"
                style={{transform: `scaleX(${progressPct / 100})`}}
              />
            </div>
          </div>
        )}

        {/* Itemized list */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
              <p className="font-display text-2xl font-semibold text-ink">
                Your bag is currently empty.
              </p>
              <p className="font-serif text-[15px] text-ink-muted max-w-[30ch]">
                Explore our small-batch stoneware, beeswax candles, Belgian linen, and paper goods.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 items-center bg-ink px-6 font-display text-[16px] font-semibold tracking-[0.04em] text-paper hover:bg-moss transition-colors cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-line">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-4 py-5 first:pt-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProduct(item.product.slug);
                      }}
                      className="h-24 w-24 shrink-0 overflow-hidden bg-studio cursor-pointer focus-visible:outline-2 focus-visible:outline-moss"
                    >
                      <ProductImage
                        src={item.product.image}
                        alt={item.product.imageAlt}
                        tintOverlay={item.variant.previewTint}
                        className="h-full w-full"
                      />
                    </button>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenProduct(item.product.slug);
                            }}
                            className="text-left font-display text-[18px] font-semibold leading-tight tracking-[0.015em] text-ink hover:text-moss transition-colors cursor-pointer"
                          >
                            {item.product.name}
                          </button>
                          <span className="font-serif text-[14px] font-medium text-ink tabular-nums shrink-0">
                            {formatCurrency(item.lineTotal)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 mt-1 font-serif text-[13px] text-ink-muted">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full border border-ink/20 shrink-0"
                            style={{backgroundColor: item.variant.swatch}}
                          />
                          <span className="truncate">{item.variant.label}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3">
                        <div className="inline-flex h-8 items-center border border-line bg-canvas">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.product.name}`}
                            className="flex h-8 w-8 items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono text-[13px] tabular-nums text-ink">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.product.name}`}
                            className="flex h-8 w-8 items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.product.name} from bag`}
                          className="inline-flex items-center gap-1 font-serif text-[13px] text-ink-subtle hover:text-bark transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Optional gift note persisted in browser storage */}
              <div className="pt-4 border-t border-line space-y-2">
                <label
                  htmlFor="cart-gift-note"
                  className="block font-display text-[15px] font-semibold tracking-[0.03em] text-ink"
                >
                  Gift note (optional)
                </label>
                <textarea
                  id="cart-gift-note"
                  rows={2}
                  value={giftNote}
                  onChange={(e) => onChangeGiftNote(e.target.value)}
                  placeholder="Handwritten on a recycled cotton card..."
                  className="w-full resize-none bg-canvas border border-line px-3 py-2 font-serif text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink transition-colors"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {items.length > 0 && (
          <div className="border-t border-line bg-canvas px-6 py-5 space-y-4">
            <div className="space-y-1.5 font-serif">
              <div className="flex items-baseline justify-between text-[15px]">
                <span className="text-ink-muted">Subtotal</span>
                <span className="font-medium text-ink tabular-nums">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex items-baseline justify-between text-[13px] text-ink-subtle">
                <span>Shipping &amp; tax</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="flex h-12 w-full items-center justify-center gap-2.5 bg-ink font-display text-[18px] font-semibold tracking-[0.04em] text-paper hover:bg-moss transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            </button>

            <p className="text-center font-serif text-[12px] text-ink-subtle">
              Saved automatically in your browser · Simulated payment flow
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
