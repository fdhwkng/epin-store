import { useEffect, useState } from 'react';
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

const generatePinCode = (prefix = 'PIN') => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${prefix}-${block()}-${block()}-${block()}`;
};

export default function App() {
  const [theme, setTheme] = useState(() => readStorage(STORAGE_KEYS.theme, 'dark'));
  const [currency, setCurrency] = useState(() => readStorage(STORAGE_KEYS.currency, 'AZN'));
  const [balance, setBalance] = useState(() => readStorage(STORAGE_KEYS.balance, 25));
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, []));
  const [favorites, setFavorites] = useState(() =>
    readStorage(STORAGE_KEYS.favorites, ['pubg-mobile-uc', 'valorant-vp'])
  );

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeProduct, setActiveProduct] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [walletTab, setWalletTab] = useState(null);
  const [infoSection, setInfoSection] = useState(null);
  const [toasts, setToasts] = useState([]);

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
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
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

  const createCompletedOrder = ({ items, finalTotal, paymentMethod }) => {
    const paymentLabels = {
      balance: 'PinAz Balans',
      card: 'Visa / Mastercard',
      birbank: 'BirBank',
      m10: 'm10',
    };

    if (paymentMethod === 'balance') {
      setBalance((prev) => Math.max(0, Number((prev - finalTotal).toFixed(2))));
    }

    const orderItemsWithPins = items.map((item) => {
      const pins = [];
      for (let i = 0; i < item.quantity; i += 1) {
        if (item.requiresPlayerId && item.target) {
          pins.push(`YÜKLƏNDİ → ${item.target}`);
        } else {
          const prefix = item.title.slice(0, 4).toUpperCase().replace(/[^A-Z]/g, 'P');
          pins.push(generatePinCode(prefix || 'EPIN'));
        }
      }
      return { ...item, pins };
    });

    const newOrder = {
      id: `#PIN-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleString('az-AZ', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      total: finalTotal,
      paymentLabel: paymentLabels[paymentMethod] || 'Kart',
      items: orderItemsWithPins,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setCartOpen(false);
    setWalletTab('orders');
    notify(`Sifariş tamamlandı! ${newOrder.id} təhvil verildi.`);
  };

  const handleInstantBuy = (product, pkg, quantity, target) => {
    const total = pkg.price * quantity;
    const useBalance = balance >= total;
    createCompletedOrder({
      items: [
        {
          cartKey: `${product.id}_${pkg.id}`,
          productId: product.id,
          title: product.name,
          subtitle: pkg.label,
          unitPrice: pkg.price,
          quantity,
          target,
          requiresPlayerId: product.requiresPlayerId,
        },
      ],
      finalTotal: total,
      paymentMethod: useBalance ? 'balance' : 'card',
    });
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

  const handleTopUp = (amountAzn) => {
    setBalance((prev) => Number((prev + amountAzn).toFixed(2)));
    notify(`Balansınıza +${amountAzn.toFixed(2)} ₼ əlavə edildi`);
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
