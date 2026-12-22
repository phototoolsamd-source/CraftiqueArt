import React, { useState, useEffect } from 'react';
import { Product, Category, Order } from './types';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { CartDrawer } from './components/common/CartDrawer';
import { Hero } from './components/storefront/Hero';
import { CategorySidebar } from './components/storefront/CategorySidebar';
import { ProductCard } from './components/storefront/ProductCard';
import { ProductCustomizer } from './components/storefront/ProductCustomizer';
import { HowItWorks } from './components/storefront/HowItWorks';
import { CheckoutModal } from './components/storefront/CheckoutModal';
import { UpiPaymentModal } from './components/storefront/UpiPaymentModal';
import { OrderSuccessModal } from './components/storefront/OrderSuccessModal';
import { OrderTrackingView } from './components/storefront/OrderTrackingView';
import { CustomerAuthModal } from './components/storefront/CustomerAuthModal';
import { CustomerOrdersModal } from './components/storefront/CustomerOrdersModal';
import { ShareProductModal } from './components/storefront/ShareProductModal';
import { ALL_FRAME_LAYOUTS_COUNT, FrameGallerySection } from './components/storefront/FrameGallerySection';
import { PhotoFrameDesigner } from './components/storefront/PhotoFrameDesigner';
import { FRAME_LAYOUTS, FrameLayoutDefinition } from './data/frameLayouts';
import { FRAME_LAYOUTS_V2 } from './data/frameLayoutsV2';

const ALL_FRAME_LAYOUTS: FrameLayoutDefinition[] = [...FRAME_LAYOUTS, ...FRAME_LAYOUTS_V2];

// Admin components
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { OrdersManager } from './components/admin/OrdersManager';
import { PaymentVerification } from './components/admin/PaymentVerification';
import { ProductionPanel } from './components/admin/ProductionPanel';
import { QualityControlPanel } from './components/admin/QualityControlPanel';
import { DispatchPanel } from './components/admin/DispatchPanel';
import { DesignApprovalPanel } from './components/admin/DesignApprovalPanel';
import { ProductAdmin } from './components/admin/ProductAdmin';
import { CategoryAdmin } from './components/admin/CategoryAdmin';
import { CatalogSyncPanel } from './components/admin/CatalogSyncPanel';
import { ReportsAnalytics } from './components/admin/ReportsAnalytics';
import { AdminSettings } from './components/admin/AdminSettings';

import { useCart } from './context/CartContext';
import { useAuth } from './context/AuthContext';
import { Sparkles, ArrowLeft, Filter, Heart, MessageCircle, Share2 } from 'lucide-react';

const ORDERED_CATEGORIES = [
  "Canvas Hanging",
  "Canvas Frame",
  "Personalized Photo Frame",
  "Personalized Artwork Frame",
  "Miniature Frame",
  "Paper Frame",
  "Photo Albums",
  "Magazine Albums",
  "Photo Magnets",
  "Insta Photo Cards",
  "Birthday Party Supplies",
  "Personalized Labels",
  "Personalized Stickers",
  "Personalized Invitation Cards",
  "Personalized Business Cards"
];

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'home' | 'product-detail' | 'frames' | 'frame-designer' | 'track' | 'admin'>('home');
  const [adminTab, setAdminTab] = useState<string>('dashboard');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedFrameLayout, setSelectedFrameLayout] = useState<FrameLayoutDefinition | null>(FRAME_LAYOUTS[0]);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [priceFilter, setPriceFilter] = useState<number>(3000);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [trackingOrderNumber, setTrackingOrderNumber] = useState<string>('');

  // Modals
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeCreatedOrder, setActiveCreatedOrder] = useState<Order | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [verifyingPayu, setVerifyingPayu] = useState(false);
  const [paymentFailureMsg, setPaymentFailureMsg] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isCustomerAuthOpen, setIsCustomerAuthOpen] = useState(false);
  const [isCustomerOrdersOpen, setIsCustomerOrdersOpen] = useState(false);
  const [sharingProduct, setSharingProduct] = useState<Product | null>(null);

  // Products and Categories data
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const { setIsCartOpen } = useCart();
  const { role } = useAuth();

  const sortCategories = (cats: Category[]) => {
    return [...cats].sort((a, b) => {
      const idxA = ORDERED_CATEGORIES.findIndex(c => c.toLowerCase() === a.name.toLowerCase() || c.toLowerCase().replace(/[^a-z0-9]+/g, '-') === a.slug);
      const idxB = ORDERED_CATEGORIES.findIndex(c => c.toLowerCase() === b.name.toLowerCase() || c.toLowerCase().replace(/[^a-z0-9]+/g, '-') === b.slug);
      const posA = idxA === -1 ? 999 : idxA;
      const posB = idxB === -1 ? 999 : idxB;
      return posA - posB;
    });
  };

  const loadData = async () => {
    try {
      const buster = `?t=${Date.now()}`;
      const [pRes, cRes] = await Promise.all([
        fetch(`/api/products${buster}`, { cache: 'no-store' }).then(r => r.json()).catch(() => null),
        fetch(`/api/categories${buster}`, { cache: 'no-store' }).then(r => r.json()).catch(() => null)
      ]);
      if (pRes?.data && pRes.data.length > 0) {
        setProducts(pRes.data);
      } else {
        const staticData = await fetch(`/data/catalog.json${buster}`, { cache: 'no-store' }).then(r => r.json()).catch(() => null);
        if (staticData?.products) setProducts(staticData.products);
      }

      if (cRes?.data && cRes.data.length > 0) {
        setCategories(sortCategories(cRes.data));
      } else {
        const staticData = await fetch(`/data/catalog.json${buster}`, { cache: 'no-store' }).then(r => r.json()).catch(() => null);
        if (staticData?.categories) setCategories(sortCategories(staticData.categories));
      }
    } catch (e) {
      console.error('Error loading initial data, fetching static backup:', e);
      try {
        const staticData = await fetch(`/data/catalog.json?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json());
        if (staticData?.products) setProducts(staticData.products);
        if (staticData?.categories) setCategories(sortCategories(staticData.categories));
      } catch (err) {
        console.error('Static backup failed:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Check URL query parameters or path for secret admin access or PayU return
    const params = new URLSearchParams(window.location.search);
    const payuStatus = params.get('payu_status');
    const payuOAuth = params.get('payu_oauth');
    const payuInvoice = params.get('invoice');
    const payuOrderNum = params.get('order');
    const payuErrMsg = params.get('msg');

    let pendingOrder: any = null;
    try {
      const raw = localStorage.getItem('craftique_pending_payu_order');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.order_number && Date.now() - Number(parsed.createdAt || 0) < 3600_000) {
          pendingOrder = parsed;
        }
      }
    } catch {}

    const targetOrderNum = payuOrderNum || pendingOrder?.order_number || '';
    const targetInvoice = payuInvoice || pendingOrder?.invoiceNumber || '';

    if (
      window.location.pathname === '/admin' ||
      params.get('portal') === 'admin' ||
      params.get('view') === 'admin' ||
      params.has('admin')
    ) {
      setCurrentView('admin');
    } else if (window.location.pathname === '/frames') {
      setCurrentView('frames');
    } else if (window.location.pathname.startsWith('/frames/')) {
      const fSku = decodeURIComponent(window.location.pathname.replace('/frames/', '')).toLowerCase();
      const matchedFrame = ALL_FRAME_LAYOUTS.find(l => l.sku.toLowerCase() === fSku || l.id.toLowerCase() === fSku);
      if (matchedFrame) {
        setSelectedFrameLayout(matchedFrame);
        setCurrentView('frame-designer');
      } else {
        setCurrentView('frames');
      }
    } else if ((payuStatus || payuOAuth) && targetOrderNum) {
      try {
        window.history.replaceState({}, '', '/');
      } catch {}

      const verifyAndRestoreOrder = async () => {
        if (payuOAuth === '1' || targetInvoice) {
          setVerifyingPayu(true);
          const qs = new URLSearchParams({ order: targetOrderNum });
          if (targetInvoice) qs.set('invoice', targetInvoice);
          const maxAttempts = payuStatus === 'failure' ? 1 : 4;
          let vRes: any = null;

          for (let attempt = 0; attempt < maxAttempts; attempt++) {
            vRes = await fetch(`/api/payment/payu/verify-link?${qs.toString()}`, { cache: 'no-store' })
              .then(r => (r.ok ? r.json() : null))
              .catch(() => null);
            if (vRes?.verified) break;
            if (attempt < maxAttempts - 1) {
              await new Promise(r => setTimeout(r, 2000));
            }
          }
          setVerifyingPayu(false);

          const orderObj = vRes?.order || pendingOrder || {
            order_number: targetOrderNum,
            grand_total: pendingOrder?.grand_total || 0,
            customer_name: pendingOrder?.customer_name || 'Customer',
            customer_phone: pendingOrder?.customer_phone || '',
            payment_status: vRes?.verified ? 'Verified' : 'Verification Required'
          };
          setActiveCreatedOrder(orderObj as Order);
          if (vRes?.verified) {
            setPaymentFailureMsg(null);
            setShowPaymentModal(false);
            setShowSuccessModal(true);
            try { localStorage.removeItem('craftique_pending_payu_order'); } catch {}
          } else {
            setPaymentFailureMsg(payuErrMsg || 'PayU payment could not be completed. Please retry via PayU.');
            setShowSuccessModal(false);
            setShowPaymentModal(true);
          }
          return;
        }

        const res = await fetch(`/api/orders/${encodeURIComponent(targetOrderNum)}?t=${Date.now()}`, { cache: 'no-store' })
          .then(r => (r.ok ? r.json() : null))
          .catch(() => null);
        const orderObj = res?.data || pendingOrder;
        if (orderObj) {
          setActiveCreatedOrder(orderObj);
          if (payuStatus === 'success' && (orderObj.payment_status === 'Verified' || !res?.data)) {
            setPaymentFailureMsg(null);
            setShowPaymentModal(false);
            setShowSuccessModal(true);
            try { localStorage.removeItem('craftique_pending_payu_order'); } catch {}
          } else {
            setPaymentFailureMsg(payuErrMsg || 'PayU payment could not be completed. Please retry via PayU.');
            setShowSuccessModal(false);
            setShowPaymentModal(true);
          }
        }
      };

      verifyAndRestoreOrder().catch(() => setVerifyingPayu(false));
    }

    // Owner shortcut: Ctrl+Shift+A or Cmd+Shift+A toggles admin gate
    const handleAdminKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setCurrentView(prev => (prev === 'admin' ? 'home' : 'admin'));
      }
    };
    window.addEventListener('keydown', handleAdminKey);
    return () => window.removeEventListener('keydown', handleAdminKey);
  }, []);

  // Deep-link routing for /p/<sku>, /product/<sku>, or ?product=<sku>
  useEffect(() => {
    if (products.length > 0 && currentView !== 'admin') {
      const params = new URLSearchParams(window.location.search);
      let prodParam = params.get('product') || params.get('p') || params.get('sku');

      if (!prodParam && window.location.pathname) {
        const segments = window.location.pathname.split('/').filter(Boolean);
        if (segments.length >= 2 && (segments[0] === 'p' || segments[0] === 'product' || segments[0] === 'share')) {
          prodParam = decodeURIComponent(segments[1]);
        }
      }

      if (prodParam) {
        const needle = prodParam.toLowerCase();
        const matched = products.find(p => 
          p.sku?.toLowerCase() === needle ||
          p.id?.toLowerCase() === needle ||
          p.category_slug?.toLowerCase() === needle ||
          p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').includes(needle.replace(/[^a-z0-9]+/g, '-'))
        );
        if (matched) {
          setSelectedProduct(matched);
          setCurrentView('product-detail');
        }
      }
    }
  }, [products]);

  // Handle browser back & forward navigation smoothly
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      let prodParam = params.get('product') || params.get('p') || params.get('sku');

      if (!prodParam && window.location.pathname) {
        const segments = window.location.pathname.split('/').filter(Boolean);
        if (segments.length >= 2 && (segments[0] === 'p' || segments[0] === 'product' || segments[0] === 'share')) {
          prodParam = decodeURIComponent(segments[1]);
        }
      }

      if (prodParam && products.length > 0) {
        const needle = prodParam.toLowerCase();
        const matched = products.find(p => 
          p.sku?.toLowerCase() === needle ||
          p.id?.toLowerCase() === needle ||
          p.category_slug?.toLowerCase() === needle
        );
        if (matched) {
          setSelectedProduct(matched);
          setCurrentView('product-detail');
          return;
        }
      }
      if (!prodParam && currentView === 'product-detail') {
        setCurrentView('home');
        setSelectedProduct(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [products, currentView]);

  const handleBackToCollections = () => {
    setCurrentView('home');
    setSelectedProduct(null);
    try {
      window.history.pushState({}, '', '/');
    } catch (e) {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: string, param?: string) => {
    if (view === 'category') {
      setSelectedCategorySlug(param || 'all');
      handleBackToCollections();
      window.scrollTo({ top: 400, behavior: 'smooth' });
    } else if (view === 'frames') {
      setCurrentView('frames');
      try { window.history.pushState({}, '', '/frames'); } catch {}
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'track') {
      if (param) setTrackingOrderNumber(param);
      setCurrentView('track');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'admin') {
      if (param) setAdminTab(param);
      setCurrentView('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'home') {
      handleBackToCollections();
    }
  };

  const handleSelectFrameLayout = (layout: FrameLayoutDefinition) => {
    setSelectedFrameLayout(layout);
    setCurrentView('frame-designer');
    try { window.history.pushState({ frameSku: layout.sku }, '', `/frames/${encodeURIComponent(layout.sku)}`); } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product-detail');
    try {
      window.history.pushState({ sku: product.sku }, '', `/p/${encodeURIComponent(product.sku)}`);
    } catch (e) {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderCreated = (order: Order) => {
    setIsCheckoutOpen(false);
    setActiveCreatedOrder(order);
    try {
      sessionStorage.setItem('craftique_pending_payu_order', JSON.stringify(order));
    } catch {}
    setPaymentFailureMsg(null);
    setShowPaymentModal(true);
  };

  const handlePaymentSubmitted = () => {
    setShowPaymentModal(false);
    setShowSuccessModal(true);
  };

  // Filter & sort products for storefront
  const filteredProducts = products
    .filter(p => {
      if (selectedCategorySlug !== 'all') {
        const pCatSlug = p.category_slug || p.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const matchCat = pCatSlug === selectedCategorySlug ||
                         p.category.toLowerCase() === selectedCategorySlug.toLowerCase() ||
                         p.category.toLowerCase().includes(selectedCategorySlug.toLowerCase().replace(/-/g, ' '));
        if (!matchCat) return false;
      }
      if (priceFilter < 3000) {
        if (p.selling_price > priceFilter) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = p.name.toLowerCase().includes(q);
        const matchSku = p.sku.toLowerCase().includes(q);
        const matchCat = p.category.toLowerCase().includes(q);
        const matchTags = p.tags?.some(t => t.toLowerCase().includes(q));
        return matchName || matchSku || matchCat || matchTags;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.selling_price - b.selling_price;
      if (sortBy === 'price-desc') return b.selling_price - a.selling_price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      // 'featured' / default: strictly sort by the 15 categories in sequence 01 to 15!
      const idxA = ORDERED_CATEGORIES.findIndex(c => c.toLowerCase() === (a.category || '').toLowerCase());
      const idxB = ORDERED_CATEGORIES.findIndex(c => c.toLowerCase() === (b.category || '').toLowerCase());
      const posA = idxA === -1 ? 999 : idxA;
      const posB = idxB === -1 ? 999 : idxB;
      if (posA !== posB) return posA - posB;
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });

  const handleResetFilters = () => {
    setSelectedCategorySlug('all');
    setPriceFilter(3000);
    setSortBy('featured');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#121110] flex flex-col text-slate-800 dark:text-stone-100 transition-colors duration-200">
      {verifyingPayu && (
        <div className="bg-emerald-700 text-white text-xs font-bold py-2.5 px-4 text-center">
          Verifying your PayU payment automatically, please wait...
        </div>
      )}
      {/* If in Admin view, render AdminLayout */}
      {currentView === 'admin' ? (
        <AdminLayout
          currentTab={adminTab}
          onTabChange={setAdminTab}
          onExitAdmin={() => setCurrentView('home')}
        >
          {adminTab === 'dashboard' && <AdminDashboard onNavigateTab={(t, p) => { setAdminTab(t); }} />}
          {adminTab === 'orders' && <OrdersManager />}
          {adminTab === 'payments' && <PaymentVerification />}
          {adminTab === 'production' && <ProductionPanel />}
          {adminTab === 'qc' && <QualityControlPanel />}
          {adminTab === 'dispatch' && <DispatchPanel />}
          {adminTab === 'design' && <DesignApprovalPanel />}
          {adminTab === 'products' && <ProductAdmin />}
          {adminTab === 'categories' && <CategoryAdmin />}
          {adminTab === 'sync' && <CatalogSyncPanel />}
          {adminTab === 'reports' && <ReportsAnalytics />}
          {adminTab === 'settings' && <AdminSettings />}
        </AdminLayout>
      ) : (
        /* Storefront View */
        <>
          <Navbar
            currentView={currentView}
            onNavigate={handleNavigate}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenCustomerAuth={() => setIsCustomerAuthOpen(true)}
            onOpenCustomerAccount={() => setIsCustomerOrdersOpen(true)}
            categories={categories}
            selectedCategory={selectedCategorySlug}
            onSelectCategory={(slug) => {
              setSelectedCategorySlug(slug);
              setCurrentView('home');
              setSelectedProduct(null);
              try {
                window.history.pushState({}, '', '/');
              } catch {}
              setTimeout(() => {
                const el = document.getElementById('catalog-section');
                el?.scrollIntoView({ behavior: 'smooth' });
              }, 60);
            }}
          />

          <main className="flex-1">
            {currentView === 'home' && (
              <>
                <Hero
                  onExplore={() => {
                    const el = document.getElementById('catalog-section');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  onCustomise={(sku) => {
                    const match = products.find(p => p.sku === sku) || products[0];
                    if (match) handleSelectProduct(match);
                  }}
                  featuredProduct={products.find(p => p.name.includes('Wrap Canvas') || p.featured) || products[0]}
                  products={products}
                />

                {/* Catalog Products Section with Left Sidebar & Widescreen Grid */}
                <section id="catalog-section" className="scroll-mt-36 py-10 w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
                  <div className="flex flex-col lg:flex-row items-start gap-8">
                    {/* Left Sticky Category & Filter Sidebar */}
                    <CategorySidebar
                      categories={categories}
                      products={products}
                      selectedCategory={selectedCategorySlug}
                      onSelectCategory={(slug) => {
                        setSelectedCategorySlug(slug);
                        const el = document.getElementById('catalog-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      priceFilter={priceFilter}
                      onPriceFilterChange={setPriceFilter}
                      sortBy={sortBy}
                      onSortByChange={setSortBy}
                      onReset={handleResetFilters}
                    />

                    {/* Right Product Grid Area */}
                    <div className="flex-1 w-full min-w-0">
                      {/* Section Header Info Bar */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 bg-white dark:bg-[#1A1816] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-stone-800 shadow-xs">
                        <div>
                          <div className="text-xs uppercase font-bold tracking-widest text-[#B45309] dark:text-amber-400">
                            {selectedCategorySlug === 'all' ? 'All Handcrafted Collections' : selectedCategorySlug.replace(/-/g, ' ')}
                          </div>
                          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-stone-100 mt-0.5">
                            Bespoke Products & Custom Printing
                          </h2>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-500 dark:text-stone-400 bg-slate-50 dark:bg-stone-800 px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-stone-700">
                            {selectedCategorySlug === 'personalized-photo-frame' ? (
                              <>
                                <span className="font-bold text-[#B45309] dark:text-amber-400">{ALL_FRAME_LAYOUTS_COUNT}</span> Live Frames + <span className="font-bold text-slate-800 dark:text-stone-100">{filteredProducts.length}</span> products
                              </>
                            ) : (
                              <>
                                Showing <span className="font-bold text-slate-800 dark:text-stone-100">{filteredProducts.length}</span> of {products.length} products
                              </>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Live Interactive Photo Frame Studio shown inside the Personalized Photo Frame category */}
                      {selectedCategorySlug === 'personalized-photo-frame' && (
                        <FrameGallerySection onSelectLayout={handleSelectFrameLayout} embedded />
                      )}

                      {filteredProducts.length === 0 ? (
                        <div className="text-center py-16 bg-white dark:bg-[#1A1816] rounded-3xl border border-slate-200 dark:border-stone-800 space-y-3">
                          <p className="text-sm font-semibold text-slate-600 dark:text-stone-300">No products match your search or filter.</p>
                          <button
                            onClick={handleResetFilters}
                            className="text-xs font-bold text-amber-800 dark:text-amber-400 underline hover:text-amber-900 dark:hover:text-amber-300 cursor-pointer"
                          >
                            Reset All Filters
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-6">
                          {filteredProducts.map((p) => (
                            <ProductCard
                              key={p.id}
                              product={p}
                              onSelect={handleSelectProduct}
                              onShare={(prod) => setSharingProduct(prod)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                <HowItWorks />
              </>
            )}

            {/* Product Customizer Detail View */}
            {currentView === 'product-detail' && selectedProduct && (
              <div className="w-full max-w-[1880px] 2xl:max-w-[2200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={handleBackToCollections}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/80 border border-amber-200/80 dark:border-amber-800 px-4 py-2 rounded-full transition-colors cursor-pointer shadow-xs"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Collections</span>
                  </button>

                  <button
                    onClick={() => setSharingProduct(selectedProduct)}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700/80 px-4 py-2 rounded-full transition-all cursor-pointer shadow-xs hover:shadow-sm"
                  >
                    <Share2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Share This Product</span>
                    <span className="hidden sm:inline text-[11px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-medium">WhatsApp / Link</span>
                  </button>
                </div>

                <ProductCustomizer
                  product={selectedProduct}
                  onAddedToCart={() => {
                    // Drawer automatically opens via CartContext
                  }}
                  onShare={(prod) => setSharingProduct(prod)}
                />
              </div>
            )}

            {/* Photo Frames Full Gallery View */}
            {currentView === 'frames' && (
              <FrameGallerySection onSelectLayout={handleSelectFrameLayout} />
            )}

            {/* Live Interactive Photo Frame Designer View */}
            {currentView === 'frame-designer' && selectedFrameLayout && (
              <PhotoFrameDesigner
                initialLayout={selectedFrameLayout}
                onBack={() => {
                  setCurrentView('frames');
                  try { window.history.pushState({}, '', '/frames'); } catch {}
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* Order Tracking View */}
            {currentView === 'track' && (
              <OrderTrackingView
                initialOrderNumber={trackingOrderNumber}
                onNavigateHome={() => setCurrentView('home')}
              />
            )}
          </main>

          <Footer onNavigate={handleNavigate} />
        </>
      )}

      {/* Cart Drawer */}
      <CartDrawer onCheckout={() => setIsCheckoutOpen(true)} />

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          onOrderCreated={handleOrderCreated}
          onOpenCustomerAuth={() => setIsCustomerAuthOpen(true)}
        />
      )}

      {/* PayU Online Payment Modal */}
      {showPaymentModal && activeCreatedOrder && (
        <UpiPaymentModal
          orderNumber={activeCreatedOrder.order_number}
          amount={activeCreatedOrder.grand_total}
          customerName={activeCreatedOrder.customer_name}
          customerPhone={activeCreatedOrder.customer_phone}
          customerEmail={activeCreatedOrder.customer_email}
          initialFailureMessage={paymentFailureMsg}
          onPaymentSubmitted={handlePaymentSubmitted}
          onClose={() => setShowPaymentModal(false)}
        />
      )}

      {/* Order Success & Celebration Modal */}
      {showSuccessModal && activeCreatedOrder && (
        <OrderSuccessModal
          order={activeCreatedOrder}
          onTrackOrder={(num) => {
            setShowSuccessModal(false);
            setTrackingOrderNumber(num);
            setCurrentView('track');
          }}
          onClose={() => {
            setShowSuccessModal(false);
            setCurrentView('home');
          }}
        />
      )}

      {/* Customer Mobile OTP Auth Modal */}
      <CustomerAuthModal
        isOpen={isCustomerAuthOpen}
        onClose={() => setIsCustomerAuthOpen(false)}
        onSuccess={() => {
          setIsCustomerAuthOpen(false);
          setIsCustomerOrdersOpen(true);
        }}
      />

      {/* Customer Account & Order History Modal */}
      <CustomerOrdersModal
        isOpen={isCustomerOrdersOpen}
        onClose={() => setIsCustomerOrdersOpen(false)}
        onTrackOrder={(num) => {
          setIsCustomerOrdersOpen(false);
          setTrackingOrderNumber(num);
          setCurrentView('track');
        }}
        onStartShopping={() => {
          setIsCustomerOrdersOpen(false);
          setCurrentView('home');
          setSelectedCategorySlug('all');
        }}
      />

      {/* Share Product Modal */}
      <ShareProductModal
        isOpen={Boolean(sharingProduct)}
        product={sharingProduct}
        onClose={() => setSharingProduct(null)}
      />
    </div>
  );
};
