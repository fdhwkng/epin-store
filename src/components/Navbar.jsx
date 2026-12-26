import { useState } from 'react';
import {
  ChevronRight,
  Grid,
  Heart,
  HelpCircle,
  Menu,
  Moon,
  PhoneCall,
  Receipt,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { CURRENCIES, formatPrice, PRODUCTS, PUBLISHER_DIRECTORY } from '../data/catalog';

export default function Navbar({
  theme,
  onToggleTheme,
  currency,
  onChangeCurrency,
  balance,
  cartCount,
  favoritesCount,
  ordersCount,
  onOpenSearch,
  onOpenCart,
  onOpenWallet,
  onOpenFavorites,
  onOpenInfo,
  onSelectCategory,
  onOpenProduct,
}) {
  const [megaOpen, setMegaOpen] = useState(false);

  const handleQuickItemClick = (itemName) => {
    const lower = itemName.toLowerCase();
    const matched = PRODUCTS.find(
      (p) =>
        p.name.toLowerCase().includes(lower.split(' ')[0]) ||
        lower.includes(p.name.toLowerCase().split(' ')[0])
    );
    setMegaOpen(false);
    if (matched) {
      onOpenProduct(matched);
    } else {
      onSelectCategory('all');
      document.getElementById('kataloq')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <div className="utility-bar">
        <div className="container utility-bar-inner">
          <div className="utility-trust">
            <span className="utility-trust-item">
              <Zap size={13} />
              7/24 Ani Çatdırılma
            </span>
            <span className="utility-trust-item">
              <ShieldCheck size={13} />
              3D Secure Rəsmi Ödəniş
            </span>
          </div>

          <div className="utility-links">
            <button
              type="button"
              className="utility-link-btn"
              onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <HelpCircle size={13} />
              Kömək
            </button>
            <button type="button" className="utility-link-btn" onClick={() => onOpenInfo('contact')}>
              <PhoneCall size={13} />
              Əlaqə
            </button>
            <button type="button" className="utility-link-btn" onClick={() => onOpenWallet('orders')}>
              <Receipt size={13} />
              Sifarişlərim ({ordersCount})
            </button>
            <select
              aria-label="Valyuta seçimi"
              className="currency-select"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value)}
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container">
          <div className="header-main">
            <a href="#top" className="brand-logo" aria-label="PinAz Ana səhifə">
              <span className="brand-mark">P</span>
              <span>
                PinAz<span className="brand-dot">.</span>
              </span>
            </a>

            <button
              type="button"
              id="catalog-menu-btn"
              className="catalog-trigger"
              onClick={() => setMegaOpen((prev) => !prev)}
              aria-expanded={megaOpen}
            >
              {megaOpen ? <X size={17} /> : <Grid size={17} />}
              <span>Kataloq</span>
            </button>

            <button
              type="button"
              id="global-search-trigger"
              className="search-bar-trigger"
              onClick={onOpenSearch}
            >
              <span className="search-bar-left">
                <Search size={16} />
                <span>Nə almaq istəyirsiniz? (PUBG UC, Free Fire, Spotify...)</span>
              </span>
              <span className="kbd-shortcut">Ctrl K</span>
            </button>

            <div className="header-actions">
              <button
                type="button"
                id="theme-toggle-btn"
                className="icon-btn"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Açıq temaya keç' : 'Tünd temaya keç'}
                title={theme === 'dark' ? 'Açıq tema' : 'Tünd tema'}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>

              <button
                type="button"
                id="favorites-btn"
                className="icon-btn"
                onClick={onOpenFavorites}
                aria-label="Favoritlər"
              >
                <Heart size={17} />
                {favoritesCount > 0 && <span className="badge-count">{favoritesCount}</span>}
              </button>

              <button
                type="button"
                id="wallet-btn"
                className="wallet-btn"
                onClick={() => onOpenWallet('wallet')}
              >
                <Wallet size={17} />
                <span className="wallet-label">Balans:</span>
                <span className="mono">{formatPrice(balance, currency)}</span>
              </button>

              <button
                type="button"
                id="cart-drawer-btn"
                className="cart-btn"
                onClick={onOpenCart}
              >
                <ShoppingBag size={17} />
                <span>Səbət</span>
                {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
              </button>
            </div>
          </div>
        </div>

        <nav className="secondary-nav" aria-label="Əsas kateqoriyalar">
          <div className="container">
            <div className="secondary-nav-list">
              <a
                href="#top"
                className="secondary-nav-link active"
                onClick={() => onSelectCategory('all')}
              >
                Ana səhifə
              </a>
              <a href="#tez-al" className="secondary-nav-link">
                Tez al
              </a>
              <a
                href="#kataloq"
                className="secondary-nav-link"
                onClick={() => onSelectCategory('mobile')}
              >
                Mobil Oyunlar
              </a>
              <a
                href="#kataloq"
                className="secondary-nav-link"
                onClick={() => onSelectCategory('pc')}
              >
                PC & Konsol
              </a>
              <a
                href="#kataloq"
                className="secondary-nav-link"
                onClick={() => onSelectCategory('subscriptions')}
              >
                Abunəliklər
              </a>
              <a
                href="#kataloq"
                className="secondary-nav-link"
                onClick={() => onSelectCategory('software')}
              >
                Lisenziya & AI
              </a>
              <a href="#sosial-panel" className="secondary-nav-link">
                Sosial Media Panel <span className="tag-new">Yeni</span>
              </a>
              <button
                type="button"
                className="secondary-nav-link"
                onClick={() => onOpenWallet('orders')}
              >
                <Menu size={14} /> Sifariş İzləmə
              </button>
            </div>
          </div>
        </nav>
        {megaOpen && (
          <div
            className="mega-menu-backdrop"
            onClick={() => setMegaOpen(false)}
            role="dialog"
            aria-label="Kataloq menyusu"
          >
            <div className="mega-menu-panel" onClick={(e) => e.stopPropagation()}>
              {PUBLISHER_DIRECTORY.map((group) => (
                <div key={group.group}>
                  <h3 className="mega-group-title">{group.group}</h3>
                  <ul className="mega-group-list">
                    {group.items.map((item) => (
                      <li key={item}>
                        <button
                          type="button"
                          className="mega-item-btn"
                          onClick={() => handleQuickItemClick(item)}
                        >
                          <span>{item}</span>
                          <ChevronRight size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
