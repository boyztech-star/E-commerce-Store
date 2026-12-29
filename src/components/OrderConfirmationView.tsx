import {Check} from 'lucide-react';
import {OrderConfirmation} from '../types/store';
import {formatCurrency} from '../utils/format';
import {ProductImage} from './ProductImage';

interface OrderConfirmationViewProps {
  order: OrderConfirmation;
  onContinueShopping: () => void;
}

export function OrderConfirmationView({
  order,
  onContinueShopping,
}: OrderConfirmationViewProps) {
  return (
    <div className="bg-canvas min-h-[calc(100vh-4rem)] py-12 lg:py-20 px-5 sm:px-8">
      <div className="mx-auto max-w-[780px] bg-paper border border-line p-7 sm:p-10 lg:p-12 space-y-8">
        <div className="space-y-4 border-b border-line pb-7">
          <div className="inline-flex h-10 w-10 items-center justify-center bg-moss text-paper">
            <Check className="h-5 w-5 stroke-[2.25]" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <p className="font-mono text-[13px] text-ink-muted tabular-nums">
              Order {order.orderNumber} · {order.placedAt}
            </p>
            <h1 className="font-display text-[clamp(2.4rem,4.5vw,3.4rem)] font-bold leading-[0.95] text-ink">
              Thank you, {order.shippingName.split(' ')[0]}.
            </h1>
          </div>
          <p className="font-serif text-[16px] leading-[1.65] text-ink-muted max-w-[54ch]">
            Your simulated order is confirmed and queued at our Portland workshop. A mock receipt
            has been prepared for <strong className="text-ink font-medium">{order.email}</strong>.
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 font-serif text-[14px] border-b border-line pb-7">
          <div className="space-y-1">
            <dt className="font-display text-[15px] font-semibold tracking-[0.03em] text-ink-muted">
              Delivery
            </dt>
            <dd className="text-ink font-medium">{order.shippingMethodLabel}</dd>
            <dd className="text-ink-muted">{order.shippingAddress}</dd>
            <dd className="text-moss">{order.estimatedDelivery}</dd>
          </div>
          <div className="space-y-1">
            <dt className="font-display text-[15px] font-semibold tracking-[0.03em] text-ink-muted">
              Payment
            </dt>
            <dd className="text-ink">{order.paymentSummary}</dd>
            {order.giftNote && (
              <>
                <dt className="font-display text-[15px] font-semibold tracking-[0.03em] text-ink-muted pt-3">
                  Gift Note
                </dt>
                <dd className="italic text-ink">“{order.giftNote}”</dd>
              </>
            )}
          </div>
        </dl>

        <ul className="divide-y divide-line">
          {order.items.map((item, idx) => (
            <li key={`${item.name}-${idx}`} className="flex items-center gap-4 py-4">
              <div className="h-16 w-16 shrink-0 bg-studio overflow-hidden">
                <ProductImage src={item.image} alt={item.name} className="h-full w-full" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display text-[18px] font-semibold text-ink truncate">
                  {item.name}
                </div>
                <div className="flex items-center gap-1.5 font-serif text-[13px] text-ink-muted">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-ink/20"
                    style={{backgroundColor: item.swatch}}
                  />
                  <span>
                    {item.variantLabel} · Qty {item.quantity}
                  </span>
                </div>
              </div>
              <span className="font-serif text-[15px] font-medium text-ink tabular-nums shrink-0">
                {formatCurrency(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-line pt-5 font-serif text-[15px]">
          <div className="flex justify-between">
            <dt className="text-ink-muted">Subtotal</dt>
            <dd className="text-ink tabular-nums">{formatCurrency(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Shipping</dt>
            <dd className="text-ink tabular-nums">
              {order.shippingCost === 0 ? 'Free' : formatCurrency(order.shippingCost)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Tax</dt>
            <dd className="text-ink tabular-nums">{formatCurrency(order.tax)}</dd>
          </div>
          <div className="flex justify-between pt-3 border-t border-line">
            <dt className="font-display text-xl font-bold text-ink">Total Paid (Simulated)</dt>
            <dd className="font-serif text-xl font-semibold text-ink tabular-nums">
              {formatCurrency(order.total)}
            </dd>
          </div>
        </dl>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onContinueShopping}
            className="inline-flex h-12 items-center bg-ink px-7 font-display text-[17px] font-semibold tracking-[0.04em] text-paper hover:bg-moss transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="font-serif text-[14px] text-ink-muted border-b border-line-strong pb-0.5 hover:text-ink cursor-pointer"
          >
            Print receipt
          </button>
        </div>
      </div>
    </div>
  );
}
