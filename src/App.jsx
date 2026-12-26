import { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import QuickBuySection from './components/QuickBuySection';
import CatalogSection from './components/CatalogSection';
import SocialPanelSection from './components/SocialPanelSection';
import ReviewsAndFaqSection from './components/ReviewsAndFaqSection';
import Footer from './components/Footer';
import ProductModal from './components/ProductModal';
import SearchModal from './components/SearchModal';
import CartDrawer from './components/CartDrawer';
import WalletOrdersModal from './components/WalletOrdersModal';
import InfoModal from './components/InfoModal';
import { PRODUCTS } from './data/catalog.js';
import { getCustomerToken, requestStore } from './storeApi.js';

const STORAGE_KEYS = {
  theme: 'pinaz_theme',
  currency: 'pinaz_currency',
  balance: 'pinaz_balance',
  cart: 'pinaz_cart',
  orders: 'pinaz_orders',
  favorites: 'pinaz_favorites',
};

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export default function App() {
  const [theme, setTheme] = useState(() => readStorage(STORAGE_KEYS.theme, 'dark'));
  const [currency, setCurrency] = useState(() => readStorage(STORAGE_KEYS.currency, 'AZN'));
  const [balance] = useState(0);
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState(() => []);
  const [paymentOptions,setPaymentOptions]=useState({manual:false,whatsapp:'',epoint:false});
  const [paymentBusy,setPaymentBusy]=useState(false);
  const [favorites, setFavorites] = useState(() =>
    readStorage(STORAGE_KEYS.favorites, ['pubg-mobile-uc', 'valorant-vp'])
  );

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeProduct, setActiveProduct] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [walletTab, setWalletTab] = useState(() => new URLSearchParams(window.location.search).has('payment')?'orders':null);
  const [infoSection, setInfoSection] = useState(null);
  const [toasts, setToasts] = useState([]);
  const submitting = useRef(false);
  useEffect(() => {
    let active=true, running=false;
    const refresh = async () => { if(running)return;running=true;try{const data=await requestStore('my-orders',{token:getCustomerToken()},40000);if(active){setOrders(data.orders);if(data.payment)setPaymentOptions(data.payment);}}catch{}finally{running=false;}};
    requestStore('payment-options').then(data=>{if(active)setPaymentOptions(data)}).catch(()=>{});
    refresh();
    const timer = setInterval(refresh, 30000);
    return () => {active=false;clearInterval(timer);};
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(currency));
  }, [currency]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.balance, JSON.stringify(balance));
  }, [balance]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.removeItem(STORAGE_KEYS.orders);
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const notify = (text) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const handleToggleFavorite = (productId) => {
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      notify(exists ? 'Favoritlərdən silindi' : 'Favoritlərə əlavə edildi');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleAddToCart = (product, pkg, quantity, target) => {
    const cartKey = `${product.id}__${pkg.id}__${target || 'pin'}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          packageId: pkg.id,
          title: product.name,
          subtitle: pkg.label,
          unitPrice: pkg.price,
          quantity,
          target,
          requiresPlayerId: product.requiresPlayerId,
        },
      ];
    });
    notify(`${product.name} (${pkg.label}) səbətə əlavə edildi`);
  };

  const handleAddSocialOrder = (service, quantity, targetLink, totalPriceAzn) => {
    const cartKey = `social__${service.id}__${quantity}__${targetLink}`;
    setCart((prev) => [
      ...prev,
      {
        cartKey: `${cartKey}_${Date.now()}`,
        productId: service.id,
        serviceQuantity: quantity,
        title: service.name,
        subtitle: `${quantity.toLocaleString()} ədəd`,
        unitPrice: totalPriceAzn,
        quantity: 1,
        target: targetLink,
        requiresPlayerId: true,
      },
    ]);
    notify(`${service.name} (${quantity.toLocaleString()}) səbətə əlavə edildi`);
    setCartOpen(true);
  };

  const createCompletedOrder = async ({ items, paymentMethod, promoCode }) => {
    if (submitting.current) return;
    submitting.current = true;
    try {
      const sanitized = items.map(i => ({...i, packageId: i.packageId || PRODUCTS.find(p=>p.id===i.productId)?.packages.find(k=>k.label===i.subtitle)?.id, serviceQuantity: i.serviceQuantity || (i.productId?.includes('-') ? Number(String(i.subtitle).replace(/[^0-9]/g,'')) : undefined)}));
      const newOrder = await requestStore('orders', { token: getCustomerToken(), items: sanitized, paymentMethod, promoCode });
      setOrders(prev => [newOrder, ...prev.filter(o=>o.id!==newOrder.id)]);
      setCart([]);
      setCartOpen(false);
      setWalletTab('orders');
      notify('Sifariş qeydə alındı! '+newOrder.id+' · Ödəniş üsulunu tamamlayın.');
    } catch(e) {
      notify(e.message || 'Sifariş alınmadı. Yenidən yoxlayın.');
    } finally { submitting.current = false; }
  };

  const handleInstantBuy = (product,pkg,quantity,target) => {
    handleAddToCart(product,pkg,quantity,target);setCartOpen(true);
  };
  const handlePay = async id => {
    if(paymentBusy)return;
    setPaymentBusy(true);
    try{const data=await requestStore('payment-start',{id,token:getCustomerToken()},30000);window.location.assign(data.url);}
    catch(e){notify(e.message);}finally{setPaymentBusy(false);}
  };

  const handleUpdateQty = (cartKey, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.cartKey === cartKey ? { ...item, quantity: nextQty } : item))
    );
  };

  const handleRemoveCartItem = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleTopUp = () => {
    notify('Balans artırma üçün ödəniş sistemi hələ aktiv deyil.');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        currency={currency}
        onChangeCurrency={setCurrency}
        balance={balance}
        cartCount={cartCount}
        favoritesCount={favorites.length}
        ordersCount={orders.length}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenWallet={(tab) => setWalletTab(tab)}
        onOpenFavorites={() => setWalletTab('favorites')}
        onOpenInfo={(sec) => setInfoSection(sec)}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          document.getElementById('kataloq')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenProduct={(product, pkgId) => setActiveProduct({ product, packageId: pkgId })}
      />

      <main>
        <HeroSection
          currency={currency}
          onOpenProduct={(product, pkgId) => setActiveProduct({ product, packageId: pkgId })}
        />

        <QuickBuySection
          currency={currency}
          onOpenProduct={(product, pkgId) => setActiveProduct({ product, packageId: pkgId })}
          onAddToCart={handleAddToCart}
        />

        <CatalogSection
          currency={currency}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onOpenProduct={(product, pkgId) => setActiveProduct({ product, packageId: pkgId })}
        />

        <SocialPanelSection currency={currency} onAddSocialOrder={handleAddSocialOrder} />

        <ReviewsAndFaqSection />
      </main>

      <Footer
        paymentOptions={paymentOptions}
        onOpenInfo={(sec) => setInfoSection(sec)}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          document.getElementById('kataloq')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenWallet={(tab) => setWalletTab(tab)}
      />

      {activeProduct && (
        <ProductModal
          key={`${activeProduct.product.id}-${activeProduct.packageId || 'default'}`}
          product={activeProduct.product}
          initialPackageId={activeProduct.packageId}
          currency={currency}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
          onInstantBuy={handleInstantBuy}
        />
      )}

      {searchOpen && (
        <SearchModal
          currency={currency}
          onClose={() => setSearchOpen(false)}
          onOpenProduct={(product) => setActiveProduct({ product })}
        />
      )}

      {cartOpen && (
        <CartDrawer
          paymentOptions={paymentOptions}
          cart={cart}
          currency={currency}
          balance={balance}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveCartItem}
          onCheckout={createCompletedOrder}
          onOpenTopUp={() => {
            setCartOpen(false);
            setWalletTab('wallet');
          }}
        />
      )}

      {walletTab && (
        <WalletOrdersModal
          paymentOptions={paymentOptions}
          paymentBusy={paymentBusy}
          onPay={handlePay}
          initialTab={walletTab}
          currency={currency}
          balance={balance}
          orders={orders}
          favorites={favorites}
          onClose={() => setWalletTab(null)}
          onTopUp={handleTopUp}
          onOpenProduct={(product) => setActiveProduct({ product })}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      {infoSection && (
        <InfoModal section={infoSection} onClose={() => setInfoSection(null)} onNotify={notify} />
      )}

      <div className="toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-item">
            <CheckCircle2 size={17} />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </>
  );
}
