import React, { useEffect, useState } from 'react';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Scale,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import {
  CATALOG,
  CATALOG_CATEGORIES,
  compareCatalogProducts,
  formatRupeesForSpeech,
  getCatalogByCategory,
  searchCatalog,
  type CatalogCategory,
  type Product,
} from '../data/catalog';
import { getStrings, type LanguageCode } from '../data/strings';

interface ShoppingPanelProps {
  onSpeak: (text: string, lang?: LanguageCode, remember?: boolean) => Promise<void>;
}

export function ShoppingPanel({ onSpeak }: ShoppingPanelProps) {
  const {
    language,
    searchQuery,
    setSearchQuery,
    lastSearchResults,
    setLastSearchResults,
    comparedProducts,
    setComparedProducts,
    cart,
    addToCart,
    removeFromCart,
    updateCartQty,
    clearCart,
    pendingConfirmation,
    setPendingConfirmation,
    lastOrder,
    setLastOrder,
    addMessage,
  } = useApp();

  const [activeCategory, setActiveCategory] = useState<CatalogCategory>('All');
  const [browseAllMode, setBrowseAllMode] = useState<boolean>(true);

  const effectiveLang: LanguageCode = language === 'unknown' ? 'en-IN' : language;
  const strings = getStrings(effectiveLang);

  useEffect(() => {
    if (searchQuery.trim()) {
      setBrowseAllMode(false);
    }
  }, [searchQuery]);

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const displayedProducts: Product[] = browseAllMode
    ? getCatalogByCategory(activeCategory)
    : lastSearchResults;

  const handleCategorySelect = (category: CatalogCategory) => {
    setActiveCategory(category);
    setBrowseAllMode(true);
    setSearchQuery('');
    setComparedProducts(null);
    const catItems = getCatalogByCategory(category);
    setLastSearchResults(catItems.slice(0, 6));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setBrowseAllMode(true);
      setLastSearchResults(getCatalogByCategory(activeCategory).slice(0, 6));
      setComparedProducts(null);
      return;
    }
    const results = searchCatalog(trimmed);
    setBrowseAllMode(false);
    setLastSearchResults(results);
    setComparedProducts(null);
  };

  const handleAddProduct = async (product: Product) => {
    const nextTotal = cartTotal + product.price;
    addToCart(product, 1);
    const msg = strings.addedToCartMsg(
      1,
      `${product.brand} ${product.name} ${product.size}`,
      formatRupeesForSpeech(nextTotal, effectiveLang)
    );
    addMessage('assistant', msg);
    await onSpeak(msg, effectiveLang, false);
  };

  const handleCompareFirstTwo = async () => {
    const pair = displayedProducts.length >= 2 ? displayedProducts : lastSearchResults;
    if (pair.length < 2) return;
    const comp = compareCatalogProducts(pair[0], pair[1]);
    setComparedProducts(comp);
    const cheaper = comp.cheaperId === comp.first.id ? comp.first : comp.second;
    const msg = comp.sameUnit
      ? strings.compareSameUnit(
          `${comp.first.brand} ${comp.first.name}`,
          formatRupeesForSpeech(comp.firstPerUnit, effectiveLang),
          `${comp.second.brand} ${comp.second.name}`,
          formatRupeesForSpeech(comp.secondPerUnit, effectiveLang),
          comp.first.baseUnitLabel,
          `${cheaper.brand} ${cheaper.name}`
        )
      : strings.compareDiffUnit(
          `${comp.first.brand} ${comp.first.name}`,
          formatRupeesForSpeech(comp.first.price, effectiveLang),
          `${comp.second.brand} ${comp.second.name}`,
          formatRupeesForSpeech(comp.second.price, effectiveLang)
        );
    addMessage('assistant', msg);
    await onSpeak(msg, effectiveLang, false);
  };

  const handleRequestOrder = async () => {
    if (cart.length === 0) {
      addMessage('assistant', strings.cartEmpty);
      await onSpeak(strings.cartEmpty, effectiveLang, false);
      return;
    }
    setPendingConfirmation('order');
    const summary = cart.map((c) => `${c.qty} ${c.product.brand} ${c.product.name}`).join(', ');
    const msg = strings.orderConfirmPrompt(
      summary,
      formatRupeesForSpeech(cartTotal, effectiveLang)
    );
    addMessage('assistant', msg);
    await onSpeak(msg, effectiveLang, true);
  };

  const handleConfirmOrder = async () => {
    if (pendingConfirmation !== 'order' || cart.length === 0) return;
    setPendingConfirmation(null);
    const orderId = `SWARA-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    setLastOrder({
      orderId,
      items: [...cart],
      total: cartTotal,
    });
    clearCart();
    const msg = `${strings.orderPlaced} ${strings.orderConfirmedMsg(
      orderId,
      formatRupeesForSpeech(cartTotal, effectiveLang)
    )}`;
    addMessage('assistant', msg);
    await onSpeak(msg, effectiveLang, false);
  };

  const handleCancelOrder = async () => {
    setPendingConfirmation(null);
    addMessage('assistant', strings.cancelled);
    await onSpeak(strings.cancelled, effectiveLang, false);
  };

  return (
    <section aria-label="Grocery shopping workspace" className="space-y-6">
      {/* Search & Category Header */}
      <div className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 space-y-4">
        <form onSubmit={handleSearchSubmit} className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="shop-search-input" className="text-xl font-bold text-[#FBBF24]">
              Grocery Demo Store
            </label>
            <span className="text-sm text-[#A89F94] font-mono-num">
              {CATALOG.length} Indian essentials
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <input
              id="shop-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!e.target.value.trim()) {
                  setBrowseAllMode(true);
                }
              }}
              placeholder="Search milk, rice, dal, ghee, onions, tea…"
              className="min-h-[52px] flex-1 min-w-[220px] rounded-xl border border-[#4A4038] bg-[#141210] px-4 py-2 text-lg text-[#FAF6F0] placeholder:text-[#A89F94] focus:border-[#FBBF24]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-2.5 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
              <span>Search</span>
            </button>
            {displayedProducts.length >= 2 && (
              <button
                type="button"
                onClick={() => void handleCompareFirstTwo()}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-[#4A4038] bg-[#29231E] px-4 py-2.5 text-base font-bold text-[#FBBF24] hover:border-[#FBBF24] cursor-pointer"
              >
                <Scale className="h-5 w-5" aria-hidden="true" />
                <span>Compare first two</span>
              </button>
            )}
          </div>
        </form>

        {/* Category Filter Bar */}
        <div
          role="group"
          aria-label="Product categories"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {CATALOG_CATEGORIES.map((category) => {
            const active = browseAllMode && activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => handleCategorySelect(category)}
                className={`shrink-0 min-h-[44px] rounded-xl border px-3.5 py-2 text-sm sm:text-base font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[#FBBF24] bg-[#FBBF24] text-[#141210]'
                    : 'border-[#3D352E] bg-[#29231E] text-[#D6CFC5] hover:border-[#FBBF24] hover:text-[#FAF6F0]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Web 2-Col / Mobile Stack Layout */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          {comparedProducts && (
            <div
              aria-label="Product comparison"
              className="rounded-2xl border border-[#FBBF24]/70 bg-[#1F1B18] p-5 space-y-4"
            >
              <h2 className="text-xl font-bold text-[#FBBF24]">
                Side-by-Side Comparison
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {[comparedProducts.first, comparedProducts.second].map((prod, idx) => {
                  const perUnit =
                    idx === 0
                      ? comparedProducts.firstPerUnit
                      : comparedProducts.secondPerUnit;
                  const isCheaper = comparedProducts.cheaperId === prod.id;
                  return (
                    <div
                      key={prod.id}
                      className={`rounded-xl border p-4 space-y-2 ${
                        isCheaper
                          ? 'border-[#34D399]/70 bg-[#14261C]'
                          : 'border-[#3D352E] bg-[#29231E]'
                      }`}
                    >
                      <h3 className="text-lg font-bold text-[#FAF6F0]">
                        {prod.brand} {prod.name}
                      </h3>
                      <p className="text-base text-[#D6CFC5] font-mono-num">
                        {prod.size} · ₹{prod.price} · {prod.deliveryEta}
                      </p>
                      <p className="text-base font-bold text-[#FBBF24] font-mono-num">
                        ₹{perUnit} per {prod.baseUnitLabel}
                      </p>
                      {isCheaper && (
                        <p className="text-sm font-bold text-[#6EE7B7]">
                          Best value per {prod.baseUnitLabel}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Product Grid */}
          <div className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#FAF6F0]">
                {browseAllMode ? activeCategory : `Results for "${searchQuery}"`}
              </h2>
              <div className="flex items-center gap-3">
                {!browseAllMode && (
                  <button
                    type="button"
                    onClick={() => handleCategorySelect('All')}
                    className="min-h-[40px] rounded-xl border border-[#4A4038] bg-[#29231E] px-3 py-1.5 text-sm font-bold text-[#FBBF24] hover:border-[#FBBF24] cursor-pointer"
                  >
                    Show all items
                  </button>
                )}
                <span className="text-sm text-[#A89F94] font-mono-num">
                  {displayedProducts.length} items
                </span>
              </div>
            </div>

            {displayedProducts.length === 0 ? (
              <p className="text-base font-medium text-[#D6CFC5]">
                No products found for &ldquo;{searchQuery}&rdquo;. Try another search or pick a category above.
              </p>
            ) : (
              <ol className="grid gap-3.5 sm:grid-cols-2">
                {displayedProducts.map((product, index) => (
                  <li
                    key={product.id}
                    className="flex flex-col justify-between rounded-xl border border-[#3D352E] bg-[#29231E] p-4 space-y-3 hover:border-[#FBBF24]/60 transition-colors"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#A89F94]">
                        {product.category} · {product.deliveryEta}
                      </p>
                      <h3 className="text-lg font-bold text-[#FAF6F0]">
                        <span className="font-mono-num text-[#FBBF24] mr-1.5">
                          {index + 1}.
                        </span>
                        {product.brand} {product.name}
                      </h3>
                      <p className="text-lg font-semibold text-[#FBBF24] font-mono-num">
                        ₹{product.price}{' '}
                        <span className="text-sm font-normal text-[#D6CFC5]">
                          · {product.size}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleAddProduct(product)}
                      className="min-h-[48px] w-full rounded-xl border border-[#FBBF24]/70 bg-[#1F1B18] px-4 py-2 text-base font-bold text-[#FBBF24] hover:bg-[#FBBF24] hover:text-[#141210] transition-colors cursor-pointer"
                    >
                      Add to cart
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        {/* Sticky Right Column: Live Cart & Demo Order */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-5">
          <div
            aria-live="polite"
            className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3D352E] pb-3">
              <div className="flex items-center gap-2.5">
                <ShoppingCart className="h-6 w-6 text-[#FBBF24]" aria-hidden="true" />
                <h2 className="text-xl font-bold text-[#FAF6F0]">
                  Your Cart{' '}
                  {cartCount > 0 && (
                    <span className="text-sm font-normal text-[#A89F94] font-mono-num">
                      ({cartCount})
                    </span>
                  )}
                </h2>
              </div>
              <p className="text-xl font-bold text-[#FBBF24] font-mono-num">
                ₹{cartTotal}
              </p>
            </div>

            {cart.length === 0 ? (
              <p className="text-base text-[#A89F94]">
                Your cart is currently empty. Add items by voice or tap any product.
              </p>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="rounded-xl border border-[#3D352E] bg-[#29231E] p-3.5 space-y-2.5"
                  >
                    <div>
                      <p className="text-base font-bold text-[#FAF6F0]">
                        {item.product.brand} {item.product.name} ({item.product.size})
                      </p>
                      <p className="text-sm text-[#FBBF24] font-mono-num">
                        ₹{item.product.price} × {item.qty} = ₹
                        {item.product.price * item.qty}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          onClick={() => updateCartQty(item.product.id, -1)}
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#4A4038] bg-[#1F1B18] text-[#FAF6F0] hover:border-[#FBBF24] cursor-pointer"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-[2rem] text-center text-lg font-bold font-mono-num">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.product.name}`}
                          onClick={() => updateCartQty(item.product.id, 1)}
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#4A4038] bg-[#1F1B18] text-[#FAF6F0] hover:border-[#FBBF24] cursor-pointer"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${item.product.name} from cart`}
                        onClick={() => removeFromCart(item.product.id)}
                        className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#F87171]/50 bg-[#2E1618] px-3 text-sm font-bold text-[#FCA5A5] hover:bg-[#3F1D20] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}

                {pendingConfirmation === 'order' ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#FBBF24]/70 bg-[#2B2214] p-4 space-y-3"
                  >
                    <p className="text-base font-bold text-[#FDE68A]">
                      {strings.askConfirmOrder}
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleConfirmOrder()}
                        className="min-h-[48px] flex-1 rounded-xl bg-[#FBBF24] px-4 py-2 text-base font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
                      >
                        Yes, place order
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCancelOrder()}
                        className="min-h-[48px] rounded-xl border border-[#4A4038] bg-[#29231E] px-4 py-2 text-base font-bold text-[#FAF6F0] hover:border-[#FBBF24] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleRequestOrder()}
                    className="min-h-[52px] w-full rounded-xl bg-[#FBBF24] px-6 py-3 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
                  >
                    Place demo order · ₹{cartTotal}
                  </button>
                )}
              </div>
            )}
          </div>

          {lastOrder && (
            <div
              role="status"
              className="rounded-2xl border border-[#34D399]/60 bg-[#14261C] p-5 space-y-3"
            >
              <div className="flex items-center gap-2.5 text-[#6EE7B7]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <h3 className="text-lg font-bold">
                  DEMO ORDER – not a real purchase
                </h3>
              </div>
              <p className="text-base text-[#FAF6F0] font-mono-num">
                Order ID: <strong className="text-[#FBBF24]">{lastOrder.orderId}</strong>{' '}
                · Total: <strong className="text-[#FBBF24]">₹{lastOrder.total}</strong>
              </p>
              <ul className="list-disc pl-5 text-sm text-[#D1FAE5] space-y-1">
                {lastOrder.items.map((c) => (
                  <li key={c.product.id}>
                    {c.qty} × {c.product.brand} {c.product.name} ({c.product.size}) — ₹
                    {c.product.price * c.qty}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
