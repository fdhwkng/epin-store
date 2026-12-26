import { useState } from 'react';
import { Send, X } from 'lucide-react';

const INFO_CONTENT = {
  about: {
    title: 'PinAz Haqqında',
    body: [
      'PinAz — Azərbaycanda oyun valyutaları, rəqəmsal hədiyyə kartları, proqram lisenziyaları və abunəliklərin 7/24 sürətli satışını həyata keçirən müasir platformadır.',
      'Bütün məhsullar rəsmi təchizat zənciri vasitəsilə təqdim olunur və ödənişdən dərhal sonra avtomatik sistemlə çatdırılır.',
    ],
  },
  terms: {
    title: 'İstifadə şərtləri',
    body: [
      'Sifariş zamanı daxil edilən Oyunçu ID, server və e-poçt məlumatlarının düzgünlüyü alıcı tərəfindən təsdiqlənir.',
      'Bütün rəqəmsal kodlar (e-pin) unikal şəkildə sistem tərəfindən təqdim olunur və aktivləşdirmə məsuliyyəti alıcıya aiddir.',
    ],
  },
  refund: {
    title: 'Geri qaytarma siyasəti',
    body: [
      'İstifadə edilməmiş və texniki səbəbdən təqdim olunmamış rəqəmsal sifarişlər üzrə 100% balans və ya kart geri ödənişi tətbiq edilir.',
      'Artıq hesabınıza yüklənmiş UC, almaz və ya aktivləşdirilmiş e-pin kodları rəqəmsal təbiətinə görə geri qaytarılmır.',
    ],
  },
  privacy: {
    title: 'Məxfilik siyasəti',
    body: [
      'Ödəniş əməliyyatları 3D Secure və SSL şifrələmə standartları ilə qorunur. Kart məlumatları serverlərimizdə saxlanılmır.',
      'Müştəri məlumatları yalnız sifarişin çatdırılması və dəstək xidməti məqsədilə istifadə olunur.',
    ],
  },
};

export default function InfoModal({ section, onClose, onNotify }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    onNotify('Müraciətiniz dəstək komandasına göndərildi. Tezliklə cavab veriləcək.');
    onClose();
  };

  const doc = INFO_CONTENT[section];

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{section === 'contact' ? 'Bizimlə əlaqə və dəstək' : doc?.title}</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Bağla">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {section === 'contact' ? (
            <form onSubmit={handleSupportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
                Sifarişiniz və ya məhsullar barədə sualınız varsa mesaj göndərin — orta cavab müddəti 5 dəqiqədir.
              </p>
              <div className="form-field">
                <label className="form-label">Adınız</label>
                <input
                  type="text"
                  required
                  className="input-control"
                  placeholder="Məs: Murad"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Əlaqə (WhatsApp / Telegram / E-poçt)</label>
                <input
                  type="text"
                  required
                  className="input-control"
                  placeholder="+994 50 000 00 00"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Mesajınız</label>
                <textarea
                  rows={4}
                  required
                  className="input-control"
                  style={{ height: 'auto', padding: 12, resize: 'vertical' }}
                  placeholder="Sifariş nömrəsi və ya sualınızı yazın..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                <Send size={16} />
                Mesaj göndər
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14.5, lineHeight: 1.65, color: 'var(--text-secondary)' }}>
              {doc?.body.map((paragraph, idx) => (
                <p key={idx} style={{ margin: 0 }}>
                  {paragraph}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
