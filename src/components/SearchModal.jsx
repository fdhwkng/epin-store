import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { formatPrice, PRODUCTS } from '../data/catalog';

export default function SearchModal({ currency, onClose, onOpenProduct }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const trimmed = query.trim().toLowerCase();

  const matches = PRODUCTS.filter((p) => {
    if (!trimmed) return true;
    const inName = p.name.toLowerCase().includes(trimmed);
    const inPub = p.publisher.toLowerCase().includes(trimmed);
    const inPkgs = p.packages.some((pkg) => pkg.label.toLowerCase().includes(trimmed));
    return inName || inPub || inPkgs;
  });

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Məhsul axtarışı">
      <div className="search-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="search-modal-input-row">
          <Search size={18} color="var(--text-secondary)" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Oyun, paket və ya abunəlik axtarın (məs: 60 UC, Valorant, Netflix)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="modal-close" onClick={onClose} aria-label="Axtarışı bağla">
            <X size={16} />
          </button>
        </div>

        <div className="search-results-list">
          {matches.length === 0 ? (
            <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-secondary)' }}>
              “{query}” üzrə nəticə tapılmadı.
            </div>
          ) : (
            matches.map((product) => {
              const minPrice = Math.min(...product.packages.map((pkg) => pkg.price));
              return (
                <button
                  key={product.id}
                  type="button"
                  className="search-result-row"
                  onClick={() => {
                    onClose();
                    onOpenProduct(product);
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{ width: 44, height: 34, borderRadius: 8, objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{product.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {product.publisher} · {product.deliveryBadge}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                      {formatPrice(minPrice, currency)}
                    </span>
                    <ArrowRight size={15} color="var(--text-muted)" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
