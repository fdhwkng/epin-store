import { useState } from 'react';
import { Plus, Zap } from 'lucide-react';
import { formatPrice, PRODUCTS, QUICK_BUY_ITEMS } from '../data/catalog';

const QUICK_FILTERS = [
  { id: 'all', label: 'Hamısı' },
  { id: 'pubg', label: 'PUBG Mobile UC' },
  { id: 'freefire', label: 'Free Fire Almaz' },
  { id: 'pointblank', label: 'Point Blank TG' },
];

export default function QuickBuySection({ currency, onOpenProduct, onAddToCart }) {
  const [filter, setFilter] = useState('all');

  const visibleItems =
    filter === 'all'
      ? QUICK_BUY_ITEMS
      : QUICK_BUY_ITEMS.filter((item) => item.filter === filter);

  const handleOpen = (item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    if (product) {
      onOpenProduct(product, item.packageId);
    }
  };

  const handleQuickCart = (item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    const pkg = product?.packages.find((p) => p.id === item.packageId);
    if (product && pkg) {
      if (product.requiresPlayerId) {
        onOpenProduct(product, pkg.id);
      } else {
        onAddToCart(product, pkg, 1, '');
      }
    }
  };

  return (
    <section id="tez-al" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Tez al — Ən çox alınanlar</h2>
            <p className="section-subtitle">
              Ən populyar oyun valyutalarını bir kliklə seçib dərhal əldə edin
            </p>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Tez al filtri">
            {QUICK_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`pill-btn ${filter === f.id ? 'active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="quick-buy-grid">
          {visibleItems.map((item) => (
            <article key={`${item.productId}-${item.packageId}`} className="quick-card">
              <div>
                <div className="quick-card-top">
                  <span className="rank-num">#{item.rank}</span>
                  <span className="quick-badge">
                    <Zap size={11} style={{ display: 'inline', marginRight: 4 }} />
                    {item.badge}
                  </span>
                </div>
                <div style={{ marginTop: 12 }}>
                  <div className="quick-brand">{item.categoryLabel}</div>
                  <h3 className="quick-title">
                    {item.brand} {item.title}
                  </h3>
                </div>
              </div>

              <div className="quick-card-bottom">
                <span className="quick-price mono">{formatPrice(item.price, currency)}</span>
                <div className="quick-actions">
                  <button
                    type="button"
                    className="btn-cart-sm"
                    onClick={() => handleQuickCart(item)}
                    aria-label={`${item.brand} ${item.title} səbətə at`}
                    title="Səbətə at"
                  >
                    <Plus size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn-buy-sm"
                    onClick={() => handleOpen(item)}
                  >
                    Al
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
