import { useState } from 'react';
import { CheckCircle2, Clock, Lock, Shield, ShoppingCart, TrendingUp } from 'lucide-react';
import { formatPrice, SOCIAL_SERVICES } from '../data/catalog';

const PLATFORMS = ['Hamısı', 'TikTok', 'Instagram', 'YouTube', 'Telegram'];

export default function SocialPanelSection({ currency, onAddSocialOrder }) {
  const [platform, setPlatform] = useState('Hamısı');
  const [serviceId, setServiceId] = useState(SOCIAL_SERVICES[0].id);
  const [quantity, setQuantity] = useState(5000);
  const [targetLink, setTargetLink] = useState('');
  const [error, setError] = useState('');

  const filteredServices =
    platform === 'Hamısı'
      ? SOCIAL_SERVICES
      : SOCIAL_SERVICES.filter((s) => s.platform === platform);

  const activeService =
    filteredServices.find((s) => s.id === serviceId) || filteredServices[0];

  const handlePlatformChange = (nextPlatform) => {
    setPlatform(nextPlatform);
    const list =
      nextPlatform === 'Hamısı'
        ? SOCIAL_SERVICES
        : SOCIAL_SERVICES.filter((s) => s.platform === nextPlatform);
    if (list.length > 0) {
      setServiceId(list[0].id);
      setQuantity((q) => Math.max(list[0].min, Math.min(list[0].max, q)));
    }
  };

  const calculatedPriceAzn = (quantity / 1000) * activeService.ratePer1k;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!targetLink.trim()) {
      setError('Zəhmət olmasa profil və ya paylaşım linkini daxil edin.');
      return;
    }
    setError('');
    onAddSocialOrder(activeService, quantity, targetLink.trim(), calculatedPriceAzn);
    setTargetLink('');
  };

  return (
    <section id="sosial-panel" className="section">
      <div className="container">
        <div className="social-panel-card">
          <div className="social-visual">
            <img src="/images/creator-studio.jpg" alt="Sosial media böyütmə xidmətləri" loading="lazy" />
            <div className="social-visual-scrim" />
            <div className="social-visual-content">
              <span className="spotlight-badge">
                <TrendingUp size={14} />
                Son 30 gündə 588+ aktiv sifariş
              </span>
              <h2>Sosial media böyütmə paneli</h2>
              <p>
                Instagram, TikTok, YouTube və Telegram üçün izləyici, bəyənmə və baxış xidmətləri.
                Miqdarı özünüz seçin, nəticə dəqiqələr içində başlasın.
              </p>

              <div className="social-guarantees">
                <span className="guarantee-chip">
                  <Shield size={15} />
                  30 gün bərpa zəmanəti
                </span>
                <span className="guarantee-chip">
                  <Lock size={15} />
                  Şifrə tələb olunmur
                </span>
                <span className="guarantee-chip">
                  <Clock size={15} />
                  {activeService.speed}
                </span>
                <span className="guarantee-chip">
                  <CheckCircle2 size={15} />
                  100 – 1M arası miqdar
                </span>
              </div>
            </div>
          </div>

          <form className="social-calculator" onSubmit={handleSubmit}>
            <div className="filter-pills" role="tablist" aria-label="Sosial platformalar">
              {PLATFORMS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`pill-btn ${platform === p ? 'active' : ''}`}
                  onClick={() => handlePlatformChange(p)}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="form-field">
              <label htmlFor="social-service-select" className="form-label">
                <span>Xidmət seçimi</span>
                <span className="mono">{formatPrice(activeService.ratePer1k, currency)} / 1000</span>
              </label>
              <select
                id="social-service-select"
                className="input-control"
                value={activeService.id}
                onChange={(e) => {
                  const next = filteredServices.find((s) => s.id === e.target.value);
                  setServiceId(e.target.value);
                  if (next) {
                    setQuantity((q) => Math.max(next.min, Math.min(next.max, q)));
                  }
                }}
              >
                {filteredServices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {formatPrice(s.ratePer1k, currency)} / 1000
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="social-quantity-input" className="form-label">
                <span>Miqdar</span>
                <span className="mono">
                  {activeService.min.toLocaleString()} – {activeService.max.toLocaleString()}
                </span>
              </label>
              <input
                id="social-quantity-input"
                type="number"
                className="input-control mono"
                min={activeService.min}
                max={activeService.max}
                step={100}
                value={quantity}
                onChange={(e) => {
                  const val = Number(e.target.value) || activeService.min;
                  setQuantity(Math.min(activeService.max, Math.max(100, val)));
                }}
              />
              <input
                type="range"
                aria-label="Miqdar sürgüsü"
                className="range-slider"
                min={activeService.min}
                max={Math.min(activeService.max, 100000)}
                step={100}
                value={Math.min(quantity, 100000)}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="social-link-input" className="form-label">
                <span>Profil və ya paylaşım linki</span>
              </label>
              <input
                id="social-link-input"
                type="text"
                className="input-control"
                placeholder="Məs: https://tiktok.com/@istifadeci/video/..."
                value={targetLink}
                onChange={(e) => {
                  setTargetLink(e.target.value);
                  if (error) setError('');
                }}
              />
              {error && (
                <span style={{ color: 'var(--accent-danger)', fontSize: 12.5, fontWeight: 600 }}>
                  {error}
                </span>
              )}
            </div>

            <div className="calc-summary-bar">
              <div>
                <span className="start-label">Cəmi məbləğ</span>
                <span className="start-price mono">{formatPrice(calculatedPriceAzn, currency)}</span>
              </div>

              <button type="submit" id="social-order-btn" className="btn-primary">
                <ShoppingCart size={17} />
                Səbətə əlavə et
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
