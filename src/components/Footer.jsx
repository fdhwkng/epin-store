import { Lock, Mail, Phone, ShieldCheck, Verified } from 'lucide-react';

export default function Footer({ onOpenInfo, onSelectCategory, onOpenWallet }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a href="#top" className="brand-logo">
              <span className="brand-mark">P</span>
              <span>
                PinAz<span className="brand-dot">.</span>
              </span>
            </a>
            <p className="footer-desc">
              Oyun valyutaları, rəqəmsal abunəliklər və proqram lisenziyalarının Azərbaycanda
              sürətli və etibarlı onlayn satış platforması.
            </p>
            <div className="footer-badges">
              <span className="cert-badge">
                <Verified size={13} color="var(--accent-primary)" />
                Lisenziyalı
              </span>
              <span className="cert-badge">
                <Lock size={13} color="var(--accent-primary)" />
                SSL Təhlükəsiz
              </span>
              <span className="cert-badge">
                <ShieldCheck size={13} color="var(--accent-primary)" />
                Rəsmi Partnyor
              </span>
            </div>
          </div>

          <div>
            <h3 className="footer-col-title">Sürətli Keçidlər</h3>
            <ul className="footer-links">
              <li>
                <a
                  href="#kataloq"
                  className="footer-link"
                  onClick={() => onSelectCategory('all')}
                >
                  Bütün məhsullar
                </a>
              </li>
              <li>
                <a href="#tez-al" className="footer-link">
                  Tez al
                </a>
              </li>
              <li>
                <a href="#sosial-panel" className="footer-link">
                  Sosial media böyütmə
                </a>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link"
                  onClick={() => onOpenWallet('wallet')}
                >
                  Balans artır
                </button>
              </li>
              <li>
                <a href="#faq" className="footer-link">
                  Tez-tez verilən suallar
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Məlumat & Hüquqi</h3>
            <ul className="footer-links">
              <li>
                <button type="button" className="footer-link" onClick={() => onOpenInfo('about')}>
                  Haqqımızda
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={() => onOpenInfo('terms')}>
                  İstifadə şərtləri
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={() => onOpenInfo('refund')}>
                  Geri qaytarma siyasəti
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={() => onOpenInfo('privacy')}>
                  Məxfilik siyasəti
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Bizimlə əlaqə</h3>
            <ul className="footer-links">
              <li className="footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <Phone size={14} color="var(--accent-primary)" />
                <span className="mono">+994 10 218 14 34</span>
              </li>
              <li className="footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <Mail size={14} color="var(--accent-primary)" />
                <span>destek@pinaz.store</span>
              </li>
              <li style={{ marginTop: 6 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ height: 38, padding: '0 14px', fontSize: 13 }}
                  onClick={() => onOpenInfo('contact')}
                >
                  Dəstəyə yazın
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 PinAz Store. Bütün hüquqlar qorunur.</span>
          <div className="payment-pills">
            <span className="payment-pill">Visa</span>
            <span className="payment-pill">Mastercard</span>
            <span className="payment-pill">BirBank</span>
            <span className="payment-pill">m10</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
