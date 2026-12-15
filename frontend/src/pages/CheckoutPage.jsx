import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import Loading from '../components/Loading';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';
import { productService } from '../services/productService';
import { purchaseService } from '../services/purchaseService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import {
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Phone,
  User,
  CreditCard,
  AlertCircle,
  ArrowRight,
  Lock,
  ShoppingBag,
} from 'lucide-react';

const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Bank Transfer'];

const CheckoutPage = () => {
  const { user, isAuthenticated, isAdmin, customerId, updateUserProfile } = useAuth();
  const { items, subtotal, clearCart, syncWithCatalog } = useCart();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');

  const [validatingStock, setValidatingStock] = useState(true);
  const [liveProducts, setLiveProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    setFullName(user?.fullName || '');
    setPhone(user?.phone || '');
    setAddress(user?.address || '');
  }, [user]);

  useEffect(() => {
    const checkCatalog = async () => {
      try {
        setValidatingStock(true);
        const prods = await productService.getAll();
        if (Array.isArray(prods)) {
          setLiveProducts(prods);
          syncWithCatalog(prods);
        }
      } catch (err) {
        console.warn('Could not refresh catalog before checkout', err);
      } finally {
        setValidatingStock(false);
      }
    };
    checkCatalog();
  }, []);

  if (confirmedOrder) {
    return (
      <StoreLayout>
        <section className="sf-section">
          <div className="sf-container" style={{ maxWidth: '760px' }}>
            <div className="sf-panel" style={{ padding: '2.5rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div
                  style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '999px',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <CheckCircle2 size={36} />
                </div>
                <div className="sf-section-kicker">Order Placed Successfully</div>
                <h1 className="sf-serif" style={{ color: 'var(--primary-dark)', marginBottom: '0.4rem' }}>
                  Thank You for Your Order!
                </h1>
                <p className="text-secondary">
                  Bill <strong>{confirmedOrder.billNumber}</strong> recorded on{' '}
                  {formatDateTime(confirmedOrder.purchaseDate)}.
                </p>
              </div>

              <div className="alert-box alert-warning" style={{ marginBottom: '1.5rem' }}>
                <AlertCircle size={18} />
                <div>
                  <strong>Payment Status: Pending Store Confirmation ({confirmedOrder.paymentMethod})</strong>
                  <p style={{ fontSize: '0.84rem', marginTop: '0.15rem' }}>
                    Because payments are verified at delivery or counter, your order is recorded with{' '}
                    <strong>{formatCurrency(confirmedOrder.paidAmount)}</strong> paid and{' '}
                    <strong>{formatCurrency(confirmedOrder.remainingCredit)}</strong> due until confirmed by the store.
                  </p>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--cream-border)', paddingTop: '1rem' }}>
                <h3 style={{ marginBottom: '0.75rem', color: 'var(--primary-dark)' }}>Order Items</h3>
                {(confirmedOrder.items || []).map((item) => (
                  <div key={item.id || item.productName} className="sf-summary-row">
                    <span>
                      {item.productName} &times; {item.quantity}
                    </span>
                    <strong>{formatCurrency(item.totalPrice)}</strong>
                  </div>
                ))}
                <div className="sf-summary-row sf-summary-total">
                  <span>Order Total</span>
                  <span>{formatCurrency(confirmedOrder.totalAmount)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', marginTop: '1.75rem' }}>
                <Link to="/customer/purchases" className="sf-btn-primary">
                  View My Orders <ArrowRight size={16} />
                </Link>
                <Link to="/shop" className="sf-btn-secondary">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </section>
      </StoreLayout>
    );
  }

  if (validatingStock) {
    return (
      <StoreLayout>
        <Loading fullScreen text="Verifying live store inventory..." />
      </StoreLayout>
    );
  }

  const stockMap = new Map(liveProducts.map((p) => [p.id, Number(p.quantity) || 0]));

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    if (!customerId) {
      setError('Your login is not linked to a customer profile. Please sign in as a customer account.');
      return;
    }

    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setError('Please provide your full name, phone number, and delivery address.');
      return;
    }

    for (const item of items) {
      const available = stockMap.has(item.productId) ? stockMap.get(item.productId) : item.maxStock;
      if (available <= 0 || item.quantity > available) {
        setError(
          `Insufficient stock for "${item.name}". Available: ${available} ${item.unit}, Requested: ${item.quantity}.`
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      // Save updated delivery details to the customer's profile if changed
      if (
        fullName.trim() !== (user?.fullName || '') ||
        phone.trim() !== (user?.phone || '') ||
        address.trim() !== (user?.address || '')
      ) {
        await updateUserProfile({
          fullName: fullName.trim(),
          email: user?.email || '',
          phone: phone.trim(),
          address: address.trim(),
        });
      }

      const combinedNotes = [
        `Delivery Address: ${address.trim()}`,
        `Contact Phone: ${phone.trim()}`,
        notes.trim() ? `Customer Note: ${notes.trim()}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const payload = {
        customerId,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
        paidAmount: 0,
        paymentMethod,
        notes: combinedNotes,
      };

      const created = await purchaseService.create(payload);
      clearCart();
      setConfirmedOrder(created);
    } catch (err) {
      console.error('Checkout failed', err);
      setError(
        err.response?.data?.message ||
          'Unable to place order right now. Please verify stock and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StoreLayout>
      <section className="sf-page-hero">
        <div className="sf-container">
          <div className="sf-section-kicker">Secure Store Checkout</div>
          <h1>Checkout &amp; Order Confirmation</h1>
          <p>
            Confirm your delivery details and preferred payment method to create your official store
            bill.
          </p>
        </div>
      </section>

      <section className="sf-section" style={{ paddingTop: '2.25rem' }}>
        <div className="sf-container">
          {items.length === 0 ? (
            <div className="sf-panel" style={{ textAlign: 'center', padding: '3rem' }}>
              <ShoppingBag size={44} className="text-muted" style={{ margin: '0 auto 0.8rem' }} />
              <h2 style={{ marginBottom: '0.5rem' }}>No items to check out</h2>
              <p className="text-muted" style={{ marginBottom: '1.25rem' }}>
                Add groceries to your cart before proceeding to checkout.
              </p>
              <Link to="/shop" className="sf-btn-primary">
                Go to Shop
              </Link>
            </div>
          ) : !isAuthenticated ? (
            <div className="sf-panel" style={{ maxWidth: '620px', margin: '0 auto', textAlign: 'center', padding: '2.5rem' }}>
              <Lock size={40} className="text-primary" style={{ margin: '0 auto 0.9rem' }} />
              <h2 style={{ marginBottom: '0.5rem' }}>Sign In to Complete Your Order</h2>
              <p className="text-secondary" style={{ marginBottom: '1.5rem' }}>
                Your {items.length} cart item(s) ({formatCurrency(subtotal)}) are safely saved. Sign
                in or register a customer account so your order and receipt are linked to your profile.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/login?redirect=/checkout" className="sf-btn-primary">
                  Sign In to Checkout <ArrowRight size={16} />
                </Link>
                <Link to="/login?mode=register&redirect=/checkout" className="sf-btn-secondary">
                  Create Customer Account
                </Link>
              </div>
            </div>
          ) : isAdmin ? (
            <div className="sf-panel" style={{ maxWidth: '660px', margin: '0 auto', padding: '2.25rem' }}>
              <h2 style={{ marginBottom: '0.6rem', color: 'var(--primary-dark)' }}>
                Signed in as Store Admin
              </h2>
              <p className="text-secondary" style={{ marginBottom: '1.25rem' }}>
                Admin accounts create bills for any customer directly from the POS Billing console.
                To place a self-service customer order from the storefront, please sign in with a
                customer account.
              </p>
              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/admin/purchases" className="sf-btn-primary">
                  Open Admin POS Billing
                </Link>
                <Link to="/cart" className="sf-btn-secondary">
                  Back to Cart
                </Link>
              </div>
            </div>
          ) : (
            <div className="sf-checkout-grid">
              <form onSubmit={handlePlaceOrder} className="sf-panel">
                <h3 style={{ color: 'var(--primary-dark)', marginBottom: '1.25rem' }}>
                  1. Customer &amp; Delivery Details
                </h3>

                {error && (
                  <div className="alert-box alert-error" style={{ marginBottom: '1.25rem' }}>
                    <AlertCircle size={17} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <div className="input-with-icon">
                      <User size={16} className="input-icon" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Phone Number *</label>
                    <div className="input-with-icon">
                      <Phone size={16} className="input-icon" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Delivery Address *</label>
                  <div className="input-with-icon">
                    <MapPin size={16} className="input-icon" />
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House/Flat No., Street, Landmark"
                      required
                    />
                  </div>
                </div>

                <h3 style={{ color: 'var(--primary-dark)', margin: '1.5rem 0 0.85rem' }}>
                  2. Payment Method (Confirmed on Delivery / Store)
                </h3>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                    gap: '0.65rem',
                    marginBottom: '1rem',
                  }}
                >
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      type="button"
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`sf-chip ${paymentMethod === method ? 'active' : ''}`}
                      style={{
                        padding: '0.7rem 0.9rem',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <CreditCard size={15} /> {method}
                    </button>
                  ))}
                </div>

                <div className="alert-box alert-info" style={{ marginBottom: '1.15rem', fontSize: '0.84rem' }}>
                  <ShieldCheck size={17} />
                  <span>
                    Orders are placed with <strong>Payment Pending Confirmation</strong>. Once you
                    settle via {paymentMethod} at delivery or counter, the store records your payment
                    and updates your Khata balance.
                  </span>
                </div>

                <div className="form-group">
                  <label>Delivery / Packing Notes (Optional)</label>
                  <textarea
                    rows="2"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred delivery time or packing instructions..."
                  />
                </div>

                <button
                  type="submit"
                  className="sf-btn-primary"
                  style={{ width: '100%', marginTop: '0.5rem' }}
                  disabled={submitting}
                >
                  {submitting
                    ? 'Creating Your Order...'
                    : `Place Order (${formatCurrency(subtotal)})`}
                </button>
              </form>

              <aside className="sf-panel">
                <h3 style={{ color: 'var(--primary-dark)', marginBottom: '1rem' }}>
                  Order Items ({items.length})
                </h3>

                {items.map((item) => (
                  <div key={item.productId} className="sf-summary-row">
                    <span>
                      {item.name} &times; {item.quantity} {item.unit}
                    </span>
                    <strong>{formatCurrency(item.price * item.quantity)}</strong>
                  </div>
                ))}

                <div className="sf-summary-row" style={{ marginTop: '0.75rem' }}>
                  <span>Delivery</span>
                  <span className="text-success font-semibold">Free</span>
                </div>
                <div className="sf-summary-row">
                  <span>Paid Now</span>
                  <span>{formatCurrency(0)} (Pay on {paymentMethod})</span>
                </div>
                <div className="sf-summary-row sf-summary-total">
                  <span>Total Due</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </StoreLayout>
  );
};

export default CheckoutPage;
