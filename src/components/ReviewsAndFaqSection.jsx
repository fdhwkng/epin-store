import { useState } from 'react';
import { Award, BadgeCheck, ChevronDown, CreditCard, Headphones, Star, Zap } from 'lucide-react';
import { FAQS, REVIEWS } from '../data/catalog';

const PILLARS = [
  {
    icon: Zap,
    title: 'Rəqəmsal Çatdırılma',
    desc: 'Ödəniş təsdiqləndikdən və məhsul hazır olduqdan sonra kod Sifarişlərim bölməsində görünür.',
  },
  {
    icon: CreditCard,
    title: 'Təhlükəsiz Ödəniş',
    desc: 'WhatsApp vasitəsilə ödəniş məlumatı alınır və daxil olan köçürmə admin tərəfindən yoxlanılır.',
  },
  {
    icon: Award,
    title: 'Sərfəli Qiymət',
    desc: 'Məhsulların qiymətini və paketini sifarişdən əvvəl müqayisə edin.',
  },
  {
    icon: Headphones,
    title: 'Müştəri Məmnuniyyəti',
    desc: 'Sifarişdən əvvəl və sonra canlı dəstək komandamız hər zaman yanınızdadır.',
  },
];

export default function ReviewsAndFaqSection() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      <section className="section">
        <div className="container">
          <div className="trust-grid">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="trust-card">
                  <div className="trust-icon-box">
                    <Icon size={20} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Müştərilərimiz nə deyir?</h2>
              <p className="section-subtitle">
                Real alıcıların təsdiqlənmiş təcrübələri — hər rəy alınan məhsulla birlikdə
              </p>
            </div>
          </div>

          <div className="reviews-grid">
            {REVIEWS.map((rev) => (
              <article key={rev.id} className="review-card">
                <div>
                  <div className="review-stars" aria-label={`${rev.rating} ulduz`}>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} size={14} fill="currentColor" />
                    ))}
                  </div>
                  <p className="review-text" style={{ marginTop: 12 }}>
                    “{rev.comment}”
                  </p>
                </div>

                <div className="review-meta">
                  <span className="review-author" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    {rev.author}
                    <BadgeCheck size={14} color="var(--accent-primary)" />
                  </span>
                  <span className="review-product">{rev.product}</span>
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{rev.date}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Tez-tez verilən suallar</h2>
              <p className="section-subtitle">
                Çatdırılma, ödəniş və promokod istifadəsi haqqında əsas cavablar
              </p>
            </div>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 180ms ease',
                      }}
                    />
                  </button>
                  {isOpen && <div className="faq-answer">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
