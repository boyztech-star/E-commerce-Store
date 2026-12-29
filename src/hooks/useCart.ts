import {useCallback, useEffect, useMemo, useState} from 'react';
import {getProductById} from '../data/products';
import {CartItem, ResolvedCartItem} from '../types/store';

const STORAGE_KEY = 'alder_clay_cart_v1';
const GIFT_NOTE_KEY = 'alder_clay_gift_note_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        item &&
        typeof item.key === 'string' &&
        typeof item.productId === 'string' &&
        typeof item.variantId === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0 &&
        Boolean(getProductById(item.productId)),
    );
  } catch {
    return [];
  }
}

function loadInitialGiftNote(): string {
  try {
    return window.localStorage.getItem(GIFT_NOTE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [giftNote, setGiftNote] = useState<string>(loadInitialGiftNote);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(GIFT_NOTE_KEY, giftNote);
    } catch {
      // Ignore storage errors gracefully
    }
  }, [giftNote]);

  const resolvedItems: ResolvedCartItem[] = useMemo(() => {
    return items
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product) return null;
        const variant =
          product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
        const unitPrice = product.price + (variant.priceDelta ?? 0);
        return {
          key: item.key,
          product,
          variant,
          quantity: item.quantity,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter((entry): entry is ResolvedCartItem => entry !== null);
  }, [items]);

  const itemCount = useMemo(
    () => resolvedItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [resolvedItems],
  );

  const subtotal = useMemo(
    () => resolvedItems.reduce((sum, entry) => sum + entry.lineTotal, 0),
    [resolvedItems],
  );

  const addItem = useCallback((productId: string, variantId: string, quantity = 1) => {
    const safeQty = Math.max(1, Math.min(20, Math.floor(quantity)));
    const key = `${productId}__${variantId}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? {...i, quantity: Math.min(20, i.quantity + safeQty)} : i,
        );
      }
      return [...prev, {key, productId, variantId, quantity: safeQty}];
    });
  }, []);

  const updateQuantity = useCallback((key: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    const safeQty = Math.min(20, Math.floor(nextQuantity));
    setItems((prev) => prev.map((i) => (i.key === key ? {...i, quantity: safeQty} : i)));
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setGiftNote('');
  }, []);

  return {
    items: resolvedItems,
    itemCount,
    subtotal,
    giftNote,
    setGiftNote,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}
