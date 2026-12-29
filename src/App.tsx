import {useCallback, useEffect, useMemo, useState} from 'react';
import {CartDrawer} from './components/CartDrawer';
import {CheckoutView} from './components/CheckoutView';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {OrderConfirmationView} from './components/OrderConfirmationView';
import {ProductDetailView} from './components/ProductDetailView';
import {ProductGallery} from './components/ProductGallery';
import {StudioStory} from './components/StudioStory';
import {getProductBySlug, PRODUCTS} from './data/products';
import {useCart} from './hooks/useCart';
import {CategoryId, OrderConfirmation, Product} from './types/store';

type RouteState =
  | {view: 'home'}
  | {view: 'product'; slug: string}
  | {view: 'checkout'}
  | {view: 'confirmation'};

function parseHash(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (cleaned.startsWith('product/')) {
    const slug = cleaned.slice('product/'.length);
    if (slug && getProductBySlug(slug)) {
      return {view: 'product', slug};
    }
  }
  if (cleaned === 'checkout') {
    return {view: 'checkout'};
  }
  return {view: 'home'};
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHash(window.location.hash));
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [cartOpen, setCartOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null);

  const cart = useCart();

  // Sync with browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash(window.location.hash);
      setRoute((prev) => {
        if (next.view === 'home' && prev.view === 'confirmation') {
          return next;
        }
        return next;
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const featuredProducts = useMemo(
    () => PRODUCTS.filter((p) => p.featured),
    [],
  );

  const navigateHome = useCallback(() => {
    setRoute({view: 'home'});
    setActiveCategory('all');
    if (window.location.hash !== '#/') {
      window.location.hash = '/';
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const scrollToCollection = useCallback(() => {
    const el = document.getElementById('collection');
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  const handleSelectCategory = useCallback(
    (category: CategoryId) => {
      setActiveCategory(category);
      if (route.view !== 'home') {
        setRoute({view: 'home'});
        window.location.hash = '/';
        window.setTimeout(() => {
          const el = document.getElementById('collection');
          if (el) {
            el.scrollIntoView({behavior: 'smooth', block: 'start'});
          } else {
            window.scrollTo({top: 0, behavior: 'smooth'});
          }
        }, 60);
      } else {
        scrollToCollection();
      }
    },
    [route.view, scrollToCollection],
  );

  const handleExploreStory = useCallback(() => {
    const el = document.getElementById('studio');
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  const handleOpenProduct = useCallback((slug: string) => {
    const target = getProductBySlug(slug);
    if (!target) return;
    setActiveCategory(target.category);
    setRoute({view: 'product', slug});
    window.location.hash = `/product/${slug}`;
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, []);

  const handleBackToShop = useCallback(
    (category: CategoryId = 'all') => {
      setActiveCategory(category);
      setRoute({view: 'home'});
      window.location.hash = '/';
      window.setTimeout(() => {
        const el = document.getElementById('collection');
        if (el) {
          el.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
      }, 60);
    },
    [],
  );

  const handleQuickAdd = useCallback(
    (product: Product) => {
      cart.addItem(product.id, product.variants[0].id, 1);
      setCartOpen(true);
    },
    [cart],
  );

  const handleAddToCart = useCallback(
    (product: Product, variantId: string, quantity: number) => {
      cart.addItem(product.id, variantId, quantity);
      setCartOpen(true);
    },
    [cart],
  );

  const handleGoToCheckout = useCallback(() => {
    setCartOpen(false);
    setRoute({view: 'checkout'});
    window.location.hash = '/checkout';
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, []);

  const handleCompleteOrder = useCallback(
    (confirmation: OrderConfirmation) => {
      setLastOrder(confirmation);
      cart.clearCart();
      setRoute({view: 'confirmation'});
      window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    },
    [cart],
  );

  const activeProduct =
    route.view === 'product' ? getProductBySlug(route.slug) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        itemCount={cart.itemCount}
        activeCategory={activeCategory}
        onNavigateHome={navigateHome}
        onSelectCategory={handleSelectCategory}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {route.view === 'home' && (
          <>
            <HeroSection
              featuredProducts={featuredProducts}
              onShopCollection={scrollToCollection}
              onExploreStory={handleExploreStory}
              onSelectCategory={handleSelectCategory}
              onOpenProduct={handleOpenProduct}
            />
            <ProductGallery
              products={PRODUCTS}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              onOpenProduct={handleOpenProduct}
              onQuickAdd={handleQuickAdd}
            />
            <StudioStory />
          </>
        )}

        {route.view === 'product' && activeProduct && (
          <ProductDetailView
            product={activeProduct}
            onBackToShop={handleBackToShop}
            onOpenProduct={handleOpenProduct}
            onAddToCart={handleAddToCart}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route.view === 'checkout' && (
          <CheckoutView
            items={cart.items}
            subtotal={cart.subtotal}
            initialGiftNote={cart.giftNote}
            onBackToShop={() => handleBackToShop('all')}
            onCompleteOrder={handleCompleteOrder}
          />
        )}

        {route.view === 'confirmation' && lastOrder && (
          <OrderConfirmationView
            order={lastOrder}
            onContinueShopping={navigateHome}
          />
        )}
      </main>

      <Footer
        onSelectCategory={handleSelectCategory}
        onNavigateHome={navigateHome}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart.items}
        subtotal={cart.subtotal}
        giftNote={cart.giftNote}
        onChangeGiftNote={cart.setGiftNote}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onCheckout={handleGoToCheckout}
        onOpenProduct={handleOpenProduct}
      />
    </div>
  );
}
