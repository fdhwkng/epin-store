import { useState } from 'react';
import { Check, Copy, Heart, PlusCircle, Receipt, Wallet, X } from 'lucide-react';
import { formatPrice, PRODUCTS } from '../data/catalog';

const TOPUP_PRESETS = [5, 10, 25, 50, 100];

export default function WalletOrdersModal({
  initialTab = 'wallet',
  paymentOptions={manual:true,whatsapp:'',epoint:false},
  paymentBusy=false,onPay,
  currency,
  balance,
  orders,
  favorites,
  onClose,
  onTopUp,
  onOpenProduct,
  onToggleFavorite,
}) {
  const [tab, setTab] = useState(initialTab);
  const [amount, setAmount] = useState(25);
  const [copiedKey, setCopiedKey] = useState('');

  const favoriteProducts = PRODUCTS.filter((p) => favorites.includes(p.id));

  const whatsappUrl=order=>{
    const phone=String(paymentOptions.whatsapp||'').replace(/\D/g,'');
    if(!phone)return null;
    const lines=['Salam, PinAz sifarişi üçün ödəniş etmək istəyirəm.','Sifariş: '+order.id,'Məbləğ: '+Number(order.total).toFixed(2)+' AZN',...order.items.map(i=>i.title+' — '+i.subtitle+' × '+i.quantity)];
    return 'https://wa.me/'+phone+'?text='+encodeURIComponent(lines.join('\n'));
  };
  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedKey(code);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const handleTopUpSubmit = (e) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric < 1) return;
    onTopUp(numeric);
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="filter-pills">
            <button
              type="button"
              className={`pill-btn ${tab === 'wallet' ? 'active' : ''}`}
              onClick={() => setTab('wallet')}
            >
              <Wallet size={15} />
              Balans
            </button>
            <button
              type="button"
              className={`pill-btn ${tab === 'orders' ? 'active' : ''}`}
              onClick={() => setTab('orders')}
            >
              <Receipt size={15} />
              Sifarişlərim ({orders.length})
            </button>
            <button
              type="button"
              className={`pill-btn ${tab === 'favorites' ? 'active' : ''}`}
              onClick={() => setTab('favorites')}
            >
              <Heart size={15} />
              Favoritlər ({favoriteProducts.length})
            </button>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Bağla">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {tab === 'wallet' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div
                style={{
                  padding: 20,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-primary-soft)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent-primary)' }}>
                    CARİ PİNAZ BALANSI
                  </span>
                  <div className="mono" style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>
                    {formatPrice(balance, currency)}
                  </div>
                </div>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: '34ch' }}>
                  Balans artırma xidməti ödəniş inteqrasiyası tamamlandıqdan sonra aktiv olacaq.
                </span>
              </div>

              <form onSubmit={handleTopUpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-label">
                  <span>Məbləğ seçin (AZN baza)</span>
                </div>
                <div className="filter-pills">
                  {TOPUP_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`pill-btn mono ${Number(amount) === preset ? 'active' : ''}`}
                      onClick={() => setAmount(preset)}
                    >
                      +{preset} ₼
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <input
                    type="number"
                    min="1"
                    max="2000"
                    className="input-control mono"
                    style={{ flex: 1, minWidth: 160 }}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                  <button type="submit" id="topup-submit-btn" className="btn-primary">
                    <PlusCircle size={17} />
                    Balansı artır
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === 'orders' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 28, color: 'var(--text-secondary)' }}>
                  Hələ sifarişiniz yoxdur. Sifariş etdikdən sonra status və kodlar burada
                  görünəcək.
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    style={{
                      padding: 16,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                      }}
                    >
                      <div>
                        <span className="mono" style={{ fontWeight: 800, color: 'var(--accent-primary)' }}>
                          {order.id}
                        </span>
                        <span style={{ marginLeft: 10, fontSize: 12.5, color: 'var(--text-muted)' }}>
                          {order.date} · {order.paymentLabel}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className="quick-badge">{{pending:'Ödəniş gözlənilir',processing:'İşlənir',completed:'Tamamlandı',cancelled:'Ləğv edildi'}[order.status]||'Gözləyir'}</span>
                        <span className="mono" style={{ fontWeight: 800 }}>
                          {formatPrice(order.total, currency)}
                        </span>
                      </div>
                    </div>

                    {order.status==='pending'&&(
                      <div style={{background:'var(--bg-subtle)',border:'1px solid var(--border-subtle)',padding:12,borderRadius:10,display:'flex',gap:8,flexDirection:'column'}}>
                        <strong>Ödənişi tamamlayın</strong>
                        {order.paymentMethod==='epoint'?
                          <button className="btn-primary" type="button" disabled={paymentBusy||!paymentOptions.epoint} onClick={()=>onPay(order.id)}>{paymentBusy?'Keçid hazırlanır...':'Bank kartı ilə ödə'}</button>:
                          whatsappUrl(order)?<a className="btn-primary" target="_blank" rel="noopener noreferrer" href={whatsappUrl(order)}>WhatsApp-da ödəniş məlumatını göndər</a>:
                          <span style={{color:'var(--text-secondary)',fontSize:13}}>WhatsApp nömrəsi hələ təyin edilməyib. Sifariş ID-ni saxlayın və mağaza ilə əlaqə saxlayın.</span>}
                        <small style={{color:'var(--text-secondary)'}}>WhatsApp-da sifariş məlumatı hazır mətndə açılır. Ödənişiniz təsdiqlənəndən sonra çatdırılma başlayacaq.</small>
                      </div>
                    )}
                    {order.status==='processing' && <p style={{margin:0,color:'var(--text-secondary)'}}>Ödəniş təsdiqləndi. Çatdırılma hazırlanır, status avtomatik yenilənəcək.</p>}
                    {order.note && <p style={{ margin: 0, color: "var(--text-secondary)" }}>{order.note}</p>}
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          paddingTop: 10,
                          borderTop: '1px solid var(--border-subtle)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                          <strong>
                            {item.title} ({item.subtitle}) × {item.quantity}
                          </strong>
                          <span className="mono">{formatPrice(item.unitPrice * item.quantity, currency)}</span>
                        </div>

                        {item.pins?.map((pin) => (
                          <div key={pin} className="pin-code-box">
                            <span>{pin}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(pin)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                fontSize: 12,
                                fontWeight: 700,
                                color: 'var(--accent-primary)',
                              }}
                            >
                              {copiedKey === pin ? <Check size={14} /> : <Copy size={14} />}
                              {copiedKey === pin ? 'Kopyalandı' : 'Kopyala'}
                            </button>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'favorites' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {favoriteProducts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 28, color: 'var(--text-secondary)' }}>
                  Hələ favoritlərə məhsul əlavə etməmisiniz.
                </div>
              ) : (
                favoriteProducts.map((product) => (
                  <div
                    key={product.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: 56, height: 42, borderRadius: 8, objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700 }}>{product.name}</div>
                        <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                          {product.publisher}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ height: 34, padding: '0 12px', fontSize: 12.5 }}
                        onClick={() => onToggleFavorite(product.id)}
                      >
                        Çıxar
                      </button>
                      <button
                        type="button"
                        className="btn-buy-sm"
                        onClick={() => {
                          onClose();
                          onOpenProduct(product);
                        }}
                      >
                        Bax
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
