import { useState } from 'react';
import { Heart, Star, Zap } from 'lucide-react';
import { CATEGORIES, formatPrice, PRODUCTS } from '../data/catalog';

export default function CatalogSection({
  currency,
  selectedCategory,
  onSelectCategory,
  favorites,
  onToggleFavorite,
  onOpenProduct,
}) {
  const [sortBy, setSortBy] = useState('popular');

  const getMinPrice = (product) => Math.min(...product.packages.map((p) => p.price));

  const filtered = PRODUCTS.filter((p) =>
    selectedCategory === 'all' ? true : p.category === selectedCategory
  ).sort((a, b) => {
    if (sortBy === 'price-asc') return getMinPrice(a) - getMinPrice(b);
    if (sortBy === 'price-desc') return getMinPrice(b) - getMinPrice(a);
    return a.popularRank - b.popularRank;
  });

  return (
    <section id="kataloq" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Populyar oyunlar və servislər</h2>
            <p className="section-subtitle">
              Rəsmi oyun kodları, abunəliklər və proqram lisenziyaları — ödəniş təsdiqindən sonra çatdırılma
            </p>
          </div>
        </div>

        <div className="catalog-controls">
          <div className="filter-pills" role="tablist" aria-label="Kateqoriya filtrləri">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`pill-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => onSelectCategory(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <select
            aria-label="Məhsulları sırala"
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="popular">Sıralama: Populyarlıq</option>
            <option value="price-asc">Qiymət: Ucuzdan bahaya</option>
            <option value="price-desc">Qiymət: Bahadan ucuza</option>
          </select>
        </div>

        <div className="product-grid">
          {filtered.map((product) => {
            const minPrice = getMinPrice(product);
            const isFav = favorites.includes(product.id);

            return (
              <article key={product.id} className="product-card">
                <div className="product-media" onClick={() => onOpenProduct(product)}>
                  <img src={product.image} alt={product.name} loading="lazy" />
                  <div className="product-media-overlay" />
                  <span className="delivery-tag">
                    <Zap size={12} />
                    {product.deliveryBadge}
                  </span>
                  <button
                    type="button"
                    className={`fav-float-btn ${isFav ? 'active' : ''}`}
                    aria-label={isFav ? 'Favoritlərdən çıxar' : 'Favoritlərə əlavə et'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(product.id);
                    }}
                  >
                    <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="product-body">
                  <div>
                    <div className="product-publisher">
                      <span>{product.publisher}</span>
                      <span className="product-rating">
                        <Star size={13} fill="currentColor" />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>
                    <h3 className="product-name" onClick={() => onOpenProduct(product)}>
                      {product.name}
                    </h3>
                  </div>

                  <div className="product-footer">
                    <div>
                      <span className="start-label">başlanğıc</span>
                      <span className="start-price mono">{formatPrice(minPrice, currency)}</span>
                    </div>

                    <button
                      type="button"
                      className="btn-select-pkg"
                      onClick={() => onOpenProduct(product)}
                    >
                      Paket seç ({product.packages.length})
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
