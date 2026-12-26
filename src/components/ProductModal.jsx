import { useState } from 'react';
import { CheckCircle2, Globe, Minus, Plus, ShieldCheck, ShoppingCart, X, Zap } from 'lucide-react';
import { formatPrice } from '../data/catalog';

export default function ProductModal({
  product,
  initialPackageId,
  currency,
  onClose,
  onAddToCart,
  onInstantBuy,
}) {
  const [selectedPkgId, setSelectedPkgId] = useState(
    initialPackageId || product.packages[0].id
  );
  const [playerId, setPlayerId] = useState('');
  const [verifiedName, setVerifiedName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  const selectedPkg =
    product.packages.find((p) => p.id === selectedPkgId) || product.packages[0];
  const totalPrice = selectedPkg.price * quantity;

  const handleVerifyId = () => {
    if (!playerId.trim() || playerId.trim().length < 4) {
      setError('Yoxlamaq üçün düzgün ID və ya hesab məlumatı yazın.');
      setVerifiedName('');
      return;
    }
    setError('');
    setVerifiedName(playerId.trim());
  };

  const validateAndBuild = () => {
    if (selectedPkg.stock != null && selectedPkg.stock < quantity) { setError('Bu paket üzrə kifayət qədər stok yoxdur.'); return false; }
    if (product.requiresPlayerId && !playerId.trim()) {
      setError(`Zəhmət olmasa "${product.playerIdLabel}" sahəsini doldurun.`);
      return false;
    }
    setError('');
    return true;
  };

  const handleAdd = () => {
    if (!validateAndBuild()) return;
    onAddToCart(product, selectedPkg, quantity, playerId.trim());
    onClose();
  };

  const handleInstant = () => {
    if (!validateAndBuild()) return;
    onInstantBuy(product, selectedPkg, quantity, playerId.trim());
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span style={{ fontSize: 12, color: 'var(--accent-primary)', fontWeight: 700 }}>
              {product.publisher} · {product.deliveryType}
            </span>
            <h2 className="modal-title">{product.name}</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Bağla">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="product-modal-grid">
            <div>
              <div className="product-modal-cover">
                <img src={product.image} alt={product.name} />
              </div>

              <div
                style={{
                  marginTop: 14,
                  padding: 14,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <Zap size={15} color="var(--accent-primary)" />
                  <strong>Çatdırılma:</strong> {product.deliveryBadge}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <Globe size={15} color="var(--accent-sky)" />
                  <strong>Region:</strong> {product.region}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <ShieldCheck size={15} color="var(--accent-warm)" />
                  <strong>Zəmanət:</strong> Rəsmi və şifrəsiz əməliyyat
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {product.description}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <div className="form-label" style={{ marginBottom: 10 }}>
                  <span>Paket seçin ({product.packages.length} variant)</span>
                </div>
                <div className="packages-grid">
                  {product.packages.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      className={`pkg-option ${selectedPkg.id === pkg.id ? 'selected' : ''}`}
                      onClick={() => setSelectedPkgId(pkg.id)}
                    >
                      <div className="pkg-top-row">
                        <span className="pkg-label">{pkg.label}</span>
                        {pkg.stock === 0 ? <span className="pkg-bonus">Stok bitib</span> : pkg.bonus && <span className="pkg-bonus">{pkg.bonus}</span>}
                      </div>
                      <div className="pkg-price-row">
                        <span className="pkg-price mono">{formatPrice(pkg.price, currency)}</span>
                        {pkg.oldPrice && (
                          <span className="pkg-old mono">{formatPrice(pkg.oldPrice, currency)}</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {product.requiresPlayerId ? (
                <div className="form-field">
                  <label htmlFor="product-player-id" className="form-label">
                    <span>{product.playerIdLabel}</span>
                  </label>
                  <div className="id-verify-row">
                    <input
                      id="product-player-id"
                      type="text"
                      className="input-control mono"
                      placeholder={product.playerIdPlaceholder}
                      value={playerId}
                      onChange={(e) => {
                        setPlayerId(e.target.value);
                        setVerifiedName('');
                        if (error) setError('');
                      }}
                    />
                    <button type="button" className="btn-verify" onClick={handleVerifyId}>
                      Formatı yoxla
                    </button>
                  </div>
                  {verifiedName && (
                    <div className="verify-result">
                      <CheckCircle2 size={15} />
                      ID formatı qəbul edildi: <strong className="mono">{verifiedName}</strong>
                    </div>
                  )}
                </div>
              ) : (
                <div className="form-field">
                  <label htmlFor="product-email-note" className="form-label">
                    <span>Çatdırılma qeydi / E-poçt (ixtiyari)</span>
                  </label>
                  <input
                    id="product-email-note"
                    type="text"
                    className="input-control"
                    placeholder="Kod ödənişdən sonra dərhal açılacaq"
                    value={playerId}
                    onChange={(e) => setPlayerId(e.target.value)}
                  />
                </div>
              )}

              {error && (
                <div style={{ color: 'var(--accent-danger)', fontSize: 13, fontWeight: 600 }}>
                  {error}
                </div>
              )}

              <div className="calc-summary-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      aria-label="Sayını azalt"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="mono" style={{ minWidth: 22, textAlign: 'center', fontWeight: 700 }}>
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Sayını artır"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div>
                    <span className="start-label">Cəmi</span>
                    <span className="start-price mono">{formatPrice(totalPrice, currency)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="btn-secondary" onClick={handleAdd}>
                    <ShoppingCart size={16} />
                    Səbətə at
                  </button>
                  <button type="button" id="modal-instant-buy-btn" className="btn-primary" onClick={handleInstant}>
                    İndi al
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
