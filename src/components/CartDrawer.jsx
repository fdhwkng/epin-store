import { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { formatPrice } from '../data/catalog';



export default function CartDrawer({
  cart,
  paymentOptions={manual:true,epoint:false},
  currency,
  balance,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onOpenTopUp,
}) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMsg, setPromoMsg] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(paymentOptions.manual?'whatsapp':'epoint');
  const paymentMethods=[...(paymentOptions.manual?[{id:'whatsapp',label:'WhatsApp · köçürmə'}]:[]),...(paymentOptions.epoint?[{id:'epoint',label:'Bank kartı (Epoint)'}]:[])];
  useEffect(()=>{if(!paymentMethods.some(m=>m.id===paymentMethod))setPaymentMethod(paymentMethods[0]?.id||'');},[paymentOptions.manual,paymentOptions.epoint]);
  const [checkoutError, setCheckoutError] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountRate = appliedPromo === 'PINAZ10' ? 0.1 : 0;
  const discountAmount = subtotal * discountRate;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'PINAZ10') {
      setAppliedPromo('PINAZ10');
      setPromoMsg('PINAZ10 tətbiq edildi — 10% endirim!');
    } else {
      setAppliedPromo('');
      setPromoMsg('Etibarsız kod (nümunə: PINAZ10)');
    }
  };

  const handleConfirm = () => {
    if (cart.length === 0) return;
    if(!paymentMethods.some(m=>m.id===paymentMethod)){setCheckoutError('Hazırda ödəniş üsulu mövcud deyil.');return;}
    if (paymentMethod === 'balance' && balance < finalTotal) {
      setCheckoutError('Balansınız kifayət deyil. Zəhmət olmasa balansı artırın və ya kart seçin.');
      return;
    }
    setCheckoutError('');
    onCheckout({
      items: cart,
      subtotal,
      discountAmount,
      finalTotal,
      paymentMethod,
      promoCode: appliedPromo,
    });
  };

  return (
    <div className="drawer-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Səbət">
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={19} color="var(--accent-primary)" />
            <h2 className="modal-title">Səbət ({cart.reduce((s, i) => s + i.quantity, 0)})</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Səbəti bağla">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-content">
          {cart.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', padding: 24 }}>
              <ShoppingBag size={42} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>Səbətiniz boşdur</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                Kataloqdan və ya “Tez al” bölməsindən məhsul seçib əlavə edin.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.cartKey} className="cart-item">
                <div className="cart-item-top">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{item.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      {item.subtitle}
                    </div>
                    {item.target && (
                      <div
                        className="mono"
                        style={{
                          marginTop: 4,
                          fontSize: 11.5,
                          color: 'var(--accent-primary)',
                          wordBreak: 'break-all',
                        }}
                      >
                        Hədəf: {item.target}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.cartKey)}
                    aria-label="Məhsulu sil"
                    style={{ color: 'var(--text-muted)', padding: 4 }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="cart-item-bottom">
                  <div className="qty-stepper">
                    <button
                      type="button"
                      aria-label="Azalt"
                      onClick={() => onUpdateQty(item.cartKey, item.quantity - 1)}
                    >
                      <Minus size={13} />
                    </button>
                    <span className="mono" style={{ minWidth: 20, textAlign: 'center', fontWeight: 700 }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Artır"
                      onClick={() => onUpdateQty(item.cartKey, item.quantity + 1)}
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <span className="mono" style={{ fontWeight: 800, fontSize: 15 }}>
                    {formatPrice(item.unitPrice * item.quantity, currency)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-footer">
            <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="input-control"
                style={{ height: 38, fontSize: 13 }}
                placeholder="Promokod (məs: PINAZ10)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button
                type="submit"
                className="btn-secondary"
                style={{ height: 38, padding: '0 14px', fontSize: 13, whiteSpace: 'nowrap', flexShrink: 0 }}
              >
                <Tag size={14} />
                Tətbiq et
              </button>
            </form>
            {promoMsg && (
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: appliedPromo ? 'var(--accent-primary)' : 'var(--accent-warm)',
                }}
              >
                {promoMsg}
              </div>
            )}

            <div>
              <p style={{color:"var(--text-secondary)",fontSize:12}}>Sifariş qeydə alındıqdan sonra seçdiyiniz üsulla ödəniş edin. Çatdırılma yalnız ödəniş təsdiqindən sonra başlayır.</p>
              <div className="form-label" style={{ marginBottom: 6 }}>
                <span>Ödəniş üsulu</span>
                {paymentMethod === 'balance' && (
                  <span className="mono">Mövcud: {formatPrice(balance, currency)}</span>
                )}
              </div>
              <div className="payment-methods-grid">
                {paymentMethods.map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    className={`pay-method-btn ${paymentMethod === pm.id ? 'active' : ''}`}
                    onClick={() => {
                      setPaymentMethod(pm.id);
                      setCheckoutError('');
                    }}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
            </div>

            {checkoutError && (
              <div style={{ fontSize: 12.5, color: 'var(--accent-danger)', fontWeight: 600 }}>
                {checkoutError}{' '}
                
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13.5 }}>
              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-primary)' }}>
                  <span>Endirim ({appliedPromo})</span>
                  <span className="mono">-{formatPrice(discountAmount, currency)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 800 }}>
                <span>Sifariş məbləği</span>
                <span className="mono">{formatPrice(finalTotal, currency)}</span>
              </div>
            </div>

            <button type="button" id="checkout-confirm-btn" className="btn-primary" onClick={handleConfirm}>
              <ShieldCheck size={17} />
              Sifarişi yarat
              <Check size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
