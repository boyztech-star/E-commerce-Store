import {ArrowLeft, ArrowRight, Check, Lock, ShieldCheck} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  CheckoutFormData,
  CheckoutStep,
  OrderConfirmation,
  PaymentMethodId,
  ResolvedCartItem,
  ShippingMethodId,
} from '../types/store';
import {
  EXPRESS_SHIPPING_COST,
  formatCardNumber,
  formatCurrency,
  formatExpiry,
  FREE_SHIPPING_THRESHOLD,
  generateOrderNumber,
  STANDARD_SHIPPING_COST,
  TAX_RATE,
} from '../utils/format';
import {ProductImage} from './ProductImage';

interface CheckoutViewProps {
  items: ResolvedCartItem[];
  subtotal: number;
  initialGiftNote: string;
  onBackToShop: () => void;
  onCompleteOrder: (confirmation: OrderConfirmation) => void;
}

const STEPS: {id: CheckoutStep; label: string}[] = [
  {id: 1, label: 'Contact'},
  {id: 2, label: 'Shipping'},
  {id: 3, label: 'Payment'},
  {id: 4, label: 'Review'},
];

export function CheckoutView({
  items,
  subtotal,
  initialGiftNote,
  onBackToShop,
  onCompleteOrder,
}: CheckoutViewProps) {
  const [step, setStep] = useState<CheckoutStep>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState<CheckoutFormData>({
    email: '',
    phone: '',
    marketingOptIn: false,
    giftNote: initialGiftNote,

    fullName: '',
    address: '',
    apartment: '',
    city: '',
    region: '',
    postalCode: '',
    country: 'United States',
    shippingMethod: 'standard',

    paymentMethod: 'card',
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
    billingSameAsShipping: true,
  });

  const shippingOptions = useMemo(
    () => [
      {
        id: 'standard' as ShippingMethodId,
        label: 'Standard Ground',
        detail: '5–7 business days · Plastic-free kraft parcel',
        cost: subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST,
      },
      {
        id: 'express' as ShippingMethodId,
        label: 'Express Two-Day',
        detail: '2 business days · Insured studio courier',
        cost: EXPRESS_SHIPPING_COST,
      },
      {
        id: 'pickup' as ShippingMethodId,
        label: 'Portland Studio Pickup',
        detail: 'Ready within 24 hours · 418 SE Alder Street',
        cost: 0,
      },
    ],
    [subtotal],
  );

  const selectedShipping =
    shippingOptions.find((o) => o.id === form.shippingMethod) ?? shippingOptions[0];
  const shippingCost = selectedShipping.cost;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = subtotal + shippingCost + tax;

  const updateField = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K],
  ) => {
    setForm((prev) => ({...prev, [key]: value}));
    if (errors[key as string]) {
      setErrors((prev) => {
        const next = {...prev};
        delete next[key as string];
        return next;
      });
    }
  };

  const validateStep = (target: CheckoutStep): boolean => {
    const next: Record<string, string> = {};

    if (target === 1) {
      if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        next.email = 'Enter a valid email address for your receipt.';
      }
      if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) {
        next.phone = 'Enter a contact phone number for delivery updates.';
      }
    }

    if (target === 2) {
      if (!form.fullName.trim()) next.fullName = 'Full name is required.';
      if (form.shippingMethod !== 'pickup') {
        if (!form.address.trim()) next.address = 'Street address is required.';
        if (!form.city.trim()) next.city = 'City is required.';
        if (!form.region.trim()) next.region = 'State or region is required.';
        if (!form.postalCode.trim()) next.postalCode = 'Postal code is required.';
      }
    }

    if (target === 3 && form.paymentMethod === 'card') {
      if (!form.cardName.trim()) next.cardName = 'Name on card is required.';
      const digits = form.cardNumber.replace(/\D/g, '');
      if (digits.length !== 16) next.cardNumber = 'Enter a 16-digit simulated card number.';
      if (!/^\d{2}\/\d{2}$/.test(form.cardExpiry)) next.cardExpiry = 'Use MM/YY format.';
      if (!/^\d{3,4}$/.test(form.cardCvc.trim())) next.cardCvc = 'Enter 3 or 4 digits.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    if (step < 4) {
      setStep((s) => (s + 1) as CheckoutStep);
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const handleJumpToStep = (target: CheckoutStep) => {
    if (target < step) {
      setStep(target);
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const fillTestCard = () => {
    setForm((prev) => ({
      ...prev,
      paymentMethod: 'card',
      cardName: prev.fullName.trim() || 'Hannah Lindholm',
      cardNumber: '4242 4242 4242 4242',
      cardExpiry: '09/29',
      cardCvc: '424',
    }));
    setErrors({});
  };

  const handlePlaceOrder = () => {
    if (isProcessing) return;
    setIsProcessing(true);

    window.setTimeout(() => {
      const now = new Date();
      const placedAt = now.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
      const deliveryDate = new Date(
        now.getTime() +
          (form.shippingMethod === 'express'
            ? 2
            : form.shippingMethod === 'pickup'
              ? 1
              : 6) *
            86400000,
      ).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'long',
        day: 'numeric',
      });

      const last4 = form.cardNumber.replace(/\D/g, '').slice(-4) || '4242';
      const paymentSummary =
        form.paymentMethod === 'card'
          ? `Card ending in ${last4} (Simulated)`
          : form.paymentMethod === 'apple'
            ? 'Express Wallet (Simulated)'
            : 'Direct Bank Transfer (Simulated)';

      const shippingAddress =
        form.shippingMethod === 'pickup'
          ? 'Alder & Clay Studio · 418 SE Alder Street, Suite B, Portland, OR 97214'
          : [
              `${form.address}${form.apartment ? `, ${form.apartment}` : ''}`,
              `${form.city}, ${form.region} ${form.postalCode}`,
              form.country,
            ].join(' · ');

      onCompleteOrder({
        orderNumber: generateOrderNumber(),
        placedAt,
        estimatedDelivery:
          form.shippingMethod === 'pickup' ? `Ready by ${deliveryDate}` : `Arrives ~${deliveryDate}`,
        email: form.email.trim(),
        shippingName: form.fullName.trim(),
        shippingAddress,
        shippingMethodLabel: selectedShipping.label,
        paymentSummary,
        giftNote: form.giftNote.trim(),
        items: items.map((entry) => ({
          name: entry.product.name,
          variantLabel: entry.variant.label,
          swatch: entry.variant.swatch,
          image: entry.product.image,
          quantity: entry.quantity,
          unitPrice: entry.unitPrice,
          lineTotal: entry.lineTotal,
        })),
        subtotal,
        shippingCost,
        tax,
        total,
      });
      setIsProcessing(false);
    }, 1100);
  };

  if (items.length === 0) {
    return (
      <div className="bg-canvas min-h-[70vh] flex items-center justify-center px-5 py-20">
        <div className="max-w-md text-center space-y-5">
          <h1 className="font-display text-4xl font-bold text-ink">Nothing to check out yet.</h1>
          <p className="font-serif text-[16px] text-ink-muted">
            Add at least one object to your bag before continuing to checkout.
          </p>
          <button
            type="button"
            onClick={onBackToShop}
            className="inline-flex h-11 items-center bg-ink px-6 font-display text-[16px] font-semibold tracking-[0.04em] text-paper hover:bg-moss transition-colors cursor-pointer"
          >
            Return to Collection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-canvas min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-10 lg:py-14">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-line">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBackToShop}
              className="inline-flex items-center gap-1.5 font-serif text-[14px] text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to shop</span>
            </button>
            <h1 className="font-display text-[clamp(2.2rem,4vw,3.1rem)] font-bold leading-none text-ink">
              Checkout
            </h1>
          </div>

          <div className="flex items-center gap-2 font-serif text-[13px] text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-moss" aria-hidden="true" />
            <span>Simulated payment — no card is charged</span>
          </div>
        </div>

        {/* 4-Step Progress Rail */}
        <ol
          aria-label="Checkout steps"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-7 border-b border-line"
        >
          {STEPS.map((s) => {
            const isActive = step === s.id;
            const isCompleted = s.id < step;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  disabled={s.id > step}
                  onClick={() => handleJumpToStep(s.id)}
                  className={`flex w-full items-center gap-3 pb-2.5 border-b-2 text-left transition-colors ${
                    isActive
                      ? 'border-ink text-ink'
                      : isCompleted
                        ? 'border-moss text-ink hover:text-moss cursor-pointer'
                        : 'border-line text-ink-subtle cursor-default'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center font-mono text-[12px] ${
                      isCompleted
                        ? 'bg-moss text-paper'
                        : isActive
                          ? 'bg-ink text-paper'
                          : 'bg-surface text-ink-muted'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5 stroke-[2.25]" /> : s.id}
                  </span>
                  <span className="font-display text-[17px] font-semibold tracking-[0.03em] whitespace-nowrap">
                    0{s.id}. {s.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Main 2-Column Split: Step Form + Sticky Order Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pt-10 items-start">
          {/* Left Form Area */}
          <div className="lg:col-span-7 space-y-8">
            {/* STEP 1: Contact */}
            {step === 1 && (
              <section aria-label="Contact details" className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-display text-3xl font-bold text-ink">
                    Contact details
                  </h2>
                  <p className="font-serif text-[15px] text-ink-muted">
                    We will send your order confirmation and studio dispatch note here.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="co-email"
                      className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="you@example.com"
                      className={`h-11 w-full bg-paper border px-3.5 font-serif text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink ${
                        errors.email ? 'border-bark' : 'border-line'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 font-serif text-[13px] text-bark">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                    >
                      Phone number
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="(503) 555-0142"
                      className={`h-11 w-full bg-paper border px-3.5 font-serif text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink ${
                        errors.phone ? 'border-bark' : 'border-line'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 font-serif text-[13px] text-bark">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-gift"
                      className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                    >
                      Gift card note (optional)
                    </label>
                    <textarea
                      id="co-gift"
                      rows={3}
                      value={form.giftNote}
                      onChange={(e) => updateField('giftNote', e.target.value)}
                      placeholder="Include a brief message for our cotton correspondence card..."
                      className="w-full resize-none bg-paper border border-line px-3.5 py-2.5 font-serif text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
                    />
                  </div>

                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.marketingOptIn}
                      onChange={(e) => updateField('marketingOptIn', e.target.checked)}
                      className="h-4 w-4 accent-moss"
                    />
                    <span className="font-serif text-[14px] text-ink-muted">
                      Send seasonal kiln firing announcements (four letters per year)
                    </span>
                  </label>
                </div>
              </section>
            )}

            {/* STEP 2: Shipping */}
            {step === 2 && (
              <section aria-label="Shipping details" className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-display text-3xl font-bold text-ink">
                    Delivery &amp; address
                  </h2>
                  <p className="font-serif text-[15px] text-ink-muted">
                    Choose home delivery or complimentary pickup at our Portland workshop.
                  </p>
                </div>

                {/* Shipping Method Options */}
                <div className="space-y-2.5" role="radiogroup" aria-label="Delivery method">
                  {shippingOptions.map((opt) => {
                    const active = form.shippingMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateField('shippingMethod', opt.id)}
                        className={`flex w-full items-center justify-between gap-4 border p-4 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-ink bg-paper'
                            : 'border-line bg-canvas hover:border-line-strong'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-1 flex h-4 w-4 items-center justify-center rounded-full border shrink-0 ${
                              active ? 'border-ink' : 'border-line-strong'
                            }`}
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-ink" />}
                          </span>
                          <div>
                            <div className="font-display text-[18px] font-semibold leading-tight text-ink">
                              {opt.label}
                            </div>
                            <div className="font-serif text-[13px] text-ink-muted mt-0.5">
                              {opt.detail}
                            </div>
                          </div>
                        </div>
                        <span className="font-serif text-[15px] font-medium text-ink tabular-nums shrink-0">
                          {opt.cost === 0 ? 'Free' : formatCurrency(opt.cost)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Recipient Name + Address */}
                <div className="space-y-4 pt-2">
                  <div>
                    <label
                      htmlFor="co-name"
                      className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                    >
                      {form.shippingMethod === 'pickup' ? 'Pickup name' : 'Full name'}
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      autoComplete="name"
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="Hannah Lindholm"
                      className={`h-11 w-full bg-paper border px-3.5 font-serif text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink ${
                        errors.fullName ? 'border-bark' : 'border-line'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 font-serif text-[13px] text-bark">{errors.fullName}</p>
                    )}
                  </div>

                  {form.shippingMethod !== 'pickup' && (
                    <>
                      <div>
                        <label
                          htmlFor="co-address"
                          className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                        >
                          Street address
                        </label>
                        <input
                          id="co-address"
                          type="text"
                          autoComplete="street-address"
                          value={form.address}
                          onChange={(e) => updateField('address', e.target.value)}
                          placeholder="742 NW Flanders Street"
                          className={`h-11 w-full bg-paper border px-3.5 font-serif text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink ${
                            errors.address ? 'border-bark' : 'border-line'
                          }`}
                        />
                        {errors.address && (
                          <p className="mt-1.5 font-serif text-[13px] text-bark">{errors.address}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="co-apt"
                          className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                        >
                          Apartment, suite, or studio (optional)
                        </label>
                        <input
                          id="co-apt"
                          type="text"
                          value={form.apartment}
                          onChange={(e) => updateField('apartment', e.target.value)}
                          placeholder="Unit 3B"
                          className="h-11 w-full bg-paper border border-line px-3.5 font-serif text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label
                            htmlFor="co-city"
                            className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                          >
                            City
                          </label>
                          <input
                            id="co-city"
                            type="text"
                            value={form.city}
                            onChange={(e) => updateField('city', e.target.value)}
                            placeholder="Portland"
                            className={`h-11 w-full bg-paper border px-3.5 font-serif text-[15px] text-ink focus:outline-none focus:border-ink ${
                              errors.city ? 'border-bark' : 'border-line'
                            }`}
                          />
                          {errors.city && (
                            <p className="mt-1 font-serif text-[13px] text-bark">{errors.city}</p>
                          )}
                        </div>
                        <div>
                          <label
                            htmlFor="co-region"
                            className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                          >
                            State / Region
                          </label>
                          <input
                            id="co-region"
                            type="text"
                            value={form.region}
                            onChange={(e) => updateField('region', e.target.value)}
                            placeholder="OR"
                            className={`h-11 w-full bg-paper border px-3.5 font-serif text-[15px] text-ink focus:outline-none focus:border-ink ${
                              errors.region ? 'border-bark' : 'border-line'
                            }`}
                          />
                          {errors.region && (
                            <p className="mt-1 font-serif text-[13px] text-bark">{errors.region}</p>
                          )}
                        </div>
                        <div>
                          <label
                            htmlFor="co-postal"
                            className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                          >
                            Postal code
                          </label>
                          <input
                            id="co-postal"
                            type="text"
                            value={form.postalCode}
                            onChange={(e) => updateField('postalCode', e.target.value)}
                            placeholder="97209"
                            className={`h-11 w-full bg-paper border px-3.5 font-serif text-[15px] text-ink focus:outline-none focus:border-ink ${
                              errors.postalCode ? 'border-bark' : 'border-line'
                            }`}
                          />
                          {errors.postalCode && (
                            <p className="mt-1 font-serif text-[13px] text-bark">
                              {errors.postalCode}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="co-country"
                          className="block font-display text-[16px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                        >
                          Country
                        </label>
                        <select
                          id="co-country"
                          value={form.country}
                          onChange={(e) => updateField('country', e.target.value)}
                          className="h-11 w-full bg-paper border border-line px-3.5 font-serif text-[15px] text-ink focus:outline-none focus:border-ink"
                        >
                          <option value="United States">United States</option>
                          <option value="Canada">Canada</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="Denmark">Denmark</option>
                          <option value="Australia">Australia</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>
              </section>
            )}

            {/* STEP 3: Payment (Simulated) */}
            {step === 3 && (
              <section aria-label="Payment method" className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="font-display text-3xl font-bold text-ink">
                      Payment details
                    </h2>
                    <p className="font-serif text-[15px] text-ink-muted">
                      This storefront simulates payment locally. Do not enter a real card number.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={fillTestCard}
                    className="font-serif text-[13px] text-moss border-b border-moss pb-0.5 hover:text-ink hover:border-ink transition-colors cursor-pointer"
                  >
                    Fill test card
                  </button>
                </div>

                {/* Method selector */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup">
                  {(
                    [
                      {id: 'card', label: 'Credit Card'},
                      {id: 'apple', label: 'Express Wallet'},
                      {id: 'bank', label: 'Bank Transfer'},
                    ] as {id: PaymentMethodId; label: string}[]
                  ).map((method) => {
                    const active = form.paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateField('paymentMethod', method.id)}
                        className={`h-11 px-4 border font-display text-[16px] font-semibold tracking-[0.03em] transition-colors cursor-pointer ${
                          active
                            ? 'border-ink bg-ink text-paper'
                            : 'border-line bg-paper text-ink-muted hover:text-ink hover:border-line-strong'
                        }`}
                      >
                        {method.label}
                      </button>
                    );
                  })}
                </div>

                {form.paymentMethod === 'card' ? (
                  <div className="space-y-4 bg-paper border border-line p-6">
                    <div>
                      <label
                        htmlFor="co-card-name"
                        className="block font-display text-[15px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                      >
                        Name on card
                      </label>
                      <input
                        id="co-card-name"
                        type="text"
                        value={form.cardName}
                        onChange={(e) => updateField('cardName', e.target.value)}
                        placeholder="Hannah Lindholm"
                        className={`h-11 w-full bg-canvas border px-3.5 font-serif text-[15px] text-ink focus:outline-none focus:border-ink ${
                          errors.cardName ? 'border-bark' : 'border-line'
                        }`}
                      />
                      {errors.cardName && (
                        <p className="mt-1 font-serif text-[13px] text-bark">{errors.cardName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="co-card-num"
                        className="block font-display text-[15px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                      >
                        Card number (test only)
                      </label>
                      <input
                        id="co-card-num"
                        type="text"
                        inputMode="numeric"
                        value={form.cardNumber}
                        onChange={(e) => updateField('cardNumber', formatCardNumber(e.target.value))}
                        placeholder="4242 4242 4242 4242"
                        className={`h-11 w-full bg-canvas border px-3.5 font-mono text-[15px] tracking-wider text-ink tabular-nums focus:outline-none focus:border-ink ${
                          errors.cardNumber ? 'border-bark' : 'border-line'
                        }`}
                      />
                      {errors.cardNumber && (
                        <p className="mt-1 font-serif text-[13px] text-bark">{errors.cardNumber}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="co-card-exp"
                          className="block font-display text-[15px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                        >
                          Expiry
                        </label>
                        <input
                          id="co-card-exp"
                          type="text"
                          inputMode="numeric"
                          value={form.cardExpiry}
                          onChange={(e) => updateField('cardExpiry', formatExpiry(e.target.value))}
                          placeholder="09/29"
                          className={`h-11 w-full bg-canvas border px-3.5 font-mono text-[15px] text-ink tabular-nums focus:outline-none focus:border-ink ${
                            errors.cardExpiry ? 'border-bark' : 'border-line'
                          }`}
                        />
                        {errors.cardExpiry && (
                          <p className="mt-1 font-serif text-[13px] text-bark">
                            {errors.cardExpiry}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="co-card-cvc"
                          className="block font-display text-[15px] font-semibold tracking-[0.02em] text-ink mb-1.5"
                        >
                          Security code
                        </label>
                        <input
                          id="co-card-cvc"
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={form.cardCvc}
                          onChange={(e) =>
                            updateField('cardCvc', e.target.value.replace(/\D/g, '').slice(0, 4))
                          }
                          placeholder="424"
                          className={`h-11 w-full bg-canvas border px-3.5 font-mono text-[15px] text-ink tabular-nums focus:outline-none focus:border-ink ${
                            errors.cardCvc ? 'border-bark' : 'border-line'
                          }`}
                        />
                        {errors.cardCvc && (
                          <p className="mt-1 font-serif text-[13px] text-bark">{errors.cardCvc}</p>
                        )}
                      </div>
                    </div>

                    <label className="flex items-center gap-3 pt-1 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={form.billingSameAsShipping}
                        onChange={(e) => updateField('billingSameAsShipping', e.target.checked)}
                        className="h-4 w-4 accent-moss"
                      />
                      <span className="font-serif text-[14px] text-ink-muted">
                        Billing address matches delivery address
                      </span>
                    </label>
                  </div>
                ) : (
                  <div className="bg-paper border border-line p-6 font-serif text-[15px] leading-[1.65] text-ink-muted">
                    {form.paymentMethod === 'apple'
                      ? 'Express wallet authorization is simulated in the final review step. Click Review Order to preview your order receipt.'
                      : 'Simulated bank transfer instructions will appear on your order confirmation screen. No external transfer is required.'}
                  </div>
                )}
              </section>
            )}

            {/* STEP 4: Review & Place Order */}
            {step === 4 && (
              <section aria-label="Review your order" className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-display text-3xl font-bold text-ink">
                    Review &amp; place order
                  </h2>
                  <p className="font-serif text-[15px] text-ink-muted">
                    Confirm your details below. Submitting runs a simulated payment and saves a
                    printable receipt.
                  </p>
                </div>

                <dl className="divide-y divide-line border-t border-b border-line font-serif text-[15px]">
                  <div className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <dt className="font-display text-[15px] font-semibold tracking-[0.03em] text-ink-muted">
                        Contact
                      </dt>
                      <dd className="text-ink">{form.email}</dd>
                      <dd className="text-ink-muted text-[14px]">{form.phone}</dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="font-serif text-[13px] text-ink-muted border-b border-line-strong self-start hover:text-ink cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <dt className="font-display text-[15px] font-semibold tracking-[0.03em] text-ink-muted">
                        {form.shippingMethod === 'pickup' ? 'Pickup' : 'Ship to'}
                      </dt>
                      <dd className="text-ink">{form.fullName}</dd>
                      <dd className="text-ink-muted text-[14px]">
                        {form.shippingMethod === 'pickup'
                          ? 'Alder & Clay Studio · 418 SE Alder Street, Suite B, Portland, OR'
                          : `${form.address}${form.apartment ? `, ${form.apartment}` : ''}, ${form.city}, ${form.region} ${form.postalCode}, ${form.country}`}
                      </dd>
                      <dd className="text-moss text-[13px]">{selectedShipping.label}</dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="font-serif text-[13px] text-ink-muted border-b border-line-strong self-start hover:text-ink cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <dt className="font-display text-[15px] font-semibold tracking-[0.03em] text-ink-muted">
                        Payment
                      </dt>
                      <dd className="text-ink">
                        {form.paymentMethod === 'card'
                          ? `Card ending in ${form.cardNumber.replace(/\D/g, '').slice(-4) || '4242'} · Exp ${form.cardExpiry}`
                          : form.paymentMethod === 'apple'
                            ? 'Express Wallet (Simulated)'
                            : 'Bank Transfer (Simulated)'}
                      </dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="font-serif text-[13px] text-ink-muted border-b border-line-strong self-start hover:text-ink cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>

                  {form.giftNote.trim() && (
                    <div className="py-4 space-y-0.5">
                      <dt className="font-display text-[15px] font-semibold tracking-[0.03em] text-ink-muted">
                        Gift note
                      </dt>
                      <dd className="italic text-ink">“{form.giftNote.trim()}”</dd>
                    </div>
                  )}
                </dl>
              </section>
            )}

            {/* Step Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s - 1) as CheckoutStep)}
                  disabled={isProcessing}
                  className="inline-flex h-12 items-center gap-2 font-serif text-[15px] text-ink-muted hover:text-ink transition-colors cursor-pointer disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to {STEPS[step - 2].label}</span>
                </button>
              ) : (
                <span />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex h-12 items-center gap-2.5 bg-ink px-7 font-display text-[17px] font-semibold tracking-[0.04em] text-paper hover:bg-moss transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
                >
                  <span>Continue to {STEPS[step].label}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="inline-flex h-12 items-center gap-2.5 bg-moss px-8 font-display text-[18px] font-semibold tracking-[0.04em] text-paper hover:bg-moss-hover transition-colors cursor-pointer disabled:opacity-75 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
                >
                  {isProcessing ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 rounded-full border-2 border-paper/30 border-t-paper animate-spin"
                      />
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>Place Order · {formatCurrency(total)}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Right Sticky Order Summary */}
          <aside
            aria-label="Order summary"
            className="lg:col-span-5 lg:sticky lg:top-24 bg-paper border border-line p-6 lg:p-7 space-y-6"
          >
            <div className="flex items-baseline justify-between border-b border-line pb-4">
              <h2 className="font-display text-2xl font-bold tracking-[0.02em] text-ink">
                Order Summary
              </h2>
              <span className="font-serif text-[13px] text-ink-muted tabular-nums">
                {items.reduce((sum, i) => sum + i.quantity, 0)} items
              </span>
            </div>

            <ul className="divide-y divide-line max-h-[340px] overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3.5 py-3.5 first:pt-0">
                  <div className="relative h-16 w-16 shrink-0 bg-studio overflow-hidden">
                    <ProductImage
                      src={item.product.image}
                      alt={item.product.imageAlt}
                      tintOverlay={item.variant.previewTint}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-center min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-[16px] font-semibold leading-tight text-ink truncate">
                        {item.product.name}
                      </span>
                      <span className="font-serif text-[14px] text-ink tabular-nums shrink-0">
                        {formatCurrency(item.lineTotal)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 font-serif text-[13px] text-ink-muted">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full border border-ink/20 shrink-0"
                        style={{backgroundColor: item.variant.swatch}}
                      />
                      <span className="truncate">
                        {item.variant.label} · Qty {item.quantity}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="space-y-2.5 border-t border-line pt-4 font-serif text-[15px]">
              <div className="flex items-baseline justify-between">
                <dt className="text-ink-muted">Subtotal</dt>
                <dd className="text-ink tabular-nums">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-ink-muted">{selectedShipping.label}</dt>
                <dd className="text-ink tabular-nums">
                  {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-ink-muted">Estimated tax (8%)</dt>
                <dd className="text-ink tabular-nums">{formatCurrency(tax)}</dd>
              </div>
              <div className="flex items-baseline justify-between pt-3 border-t border-line">
                <dt className="font-display text-xl font-bold text-ink">Total</dt>
                <dd className="font-serif text-xl font-semibold text-ink tabular-nums">
                  {formatCurrency(total)}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}
