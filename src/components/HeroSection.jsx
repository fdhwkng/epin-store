import { useEffect, useState } from 'react';
import { ArrowRight, Flame, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { formatPrice, HERO_SLIDES, PRODUCTS } from '../data/catalog';

export default function HeroSection({ currency, onOpenProduct }) {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[activeSlide];

  const handleSpotlightAction = () => {
    const found = PRODUCTS.find((p) => p.id === current.id) || PRODUCTS[0];
    if (found) onOpenProduct(found);
  };

  return (
    <section id="top" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy-card">
            <div>
              <span className="hero-eyebrow">
                <Zap size={15} />
                Rəsmi E-Pin & Rəqəmsal Məhsul Platforması
              </span>
              <h1 className="hero-title">
                Oyun valyutası, rəqəmsal kodlar və abunəliklər ani çatdırılma ilə
              </h1>
              <p className="hero-subtitle">
                PUBG Mobile UC, Free Fire almaz, Valorant VP, Steam kartları və Premium abunəlikləri
                şifrəsiz, 3D Secure təhlükəsiz ödənişlə saniyələr içində əldə edin.
              </p>

              <div className="hero-cta-row">
                <a href="#tez-al" className="btn-primary">
                  Tez al bölməsinə keç
                  <ArrowRight size={17} />
                </a>
                <a href="#kataloq" className="btn-secondary">
                  Bütün kataloqa bax
                </a>
              </div>
            </div>

            <div className="hero-stats">
              <div>
                <div className="hero-stat-value mono">&lt; 25 san</div>
                <div className="hero-stat-label">Avtomatik çatdırılma</div>
              </div>
              <div>
                <div className="hero-stat-value mono">16+ Servis</div>
                <div className="hero-stat-label">Rəsmi oyun və abunəlik</div>
              </div>
              <div>
                <div className="hero-stat-value mono">4.9 / 5.0</div>
                <div className="hero-stat-label">Təsdiqlənmiş müştəri rəyi</div>
              </div>
            </div>
          </div>

          <div className="hero-spotlight">
            <img
              src={current.image}
              alt={current.title}
              className="hero-spotlight-img"
            />
            <div className="hero-spotlight-scrim" />

            <div className="hero-spotlight-content">
              <span className="spotlight-badge">
                {activeSlide === 0 ? <Flame size={14} /> : <Sparkles size={14} />}
                {current.badge}
              </span>
              <h2 className="spotlight-title">{current.title}</h2>
              <p className="spotlight-desc">{current.subtitle}</p>

              <div className="spotlight-footer">
                <div className="spotlight-price-box">
                  <span className="spotlight-price-label">Başlanğıc qiymət</span>
                  <span className="spotlight-price-val mono">
                    {formatPrice(current.startPrice, currency)}
                  </span>
                </div>

                <button
                  type="button"
                  id="hero-buy-btn"
                  className="btn-primary"
                  onClick={handleSpotlightAction}
                >
                  <ShieldCheck size={17} />
                  Paketləri seç
                </button>
              </div>

              <div className="spotlight-dots" role="tablist" aria-label="Vitrin slaydları">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`${slide.title} slaydını göstər`}
                    className={`spotlight-dot ${idx === activeSlide ? 'active' : ''}`}
                    onClick={() => setActiveSlide(idx)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
