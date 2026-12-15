import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import { useCart } from '../context/CartContext';
import { productService } from '../services/productService';
import { formatCurrency } from '../utils/formatters';
import { getProductImage, buildFallbackSvg } from '../utils/productImages';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, ArrowLeft, AlertTriangle } from 'lucide-react';

const CartPage = () => {
  const { items, itemCount, subtotal, updateQuantity, removeFromCart, clearCart, syncWithCatalog } =
    useCart();
  const [liveProducts, setLiveProducts] = useState([]);
  const [syncError, setSyncError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const verifyLiveStock = async () => {
      try {
        const prods = await productService.getAll();
        if (Array.isArray(prods)) {
          setLiveProducts(prods);
          syncWithCatalog(prods);
        }
        setSyncError('');
      } catch (err) {
        console.warn('Could not refresh live catalog in cart', err);
        setSyncError('Live stock check could not refresh right now; quantities will be verified at checkout.');
      }
    };
    if (items.length > 0) {
      verifyLiveStock();
    }
  }, []);

  const stockMap = new Map(liveProducts.map((p) => [p.id, Number(p.quantity) || 0]));
  const hasStockIssue = items.some((item) => {
    const liveStock = stockMap.has(item.productId) ? stockMap.get(item.productId) : item.maxStock;
    return liveStock <= 0 || item.quantity > liveStock;
  });

  return (
    <StoreLayout>
      <section className="sf-page-hero">
        <div className="sf-container">
          <div className="sf-section-kicker">Your Basket</div>
          <h1>Shopping Cart</h1>
          <p>Review your selected groceries, adjust quantities, and proceed to checkout.</p>
        </div>
      </section>

      <section className="sf-section" style={{ paddingTop: '2.25rem' }}>
        <div className="sf-container">
          {syncError && (
            <div className="alert-box alert-warning" style={{ marginBottom: '1.25rem' }}>
              <AlertTriangle size={16} />
              <span>{syncError}</span>
            </div>
          )}

          {items.length === 0 ? (
            <div className="sf-panel" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
              <ShoppingCart size={46} className="text-muted" style={{ margin: '0 auto 0.9rem' }} />
              <h2 style={{ marginBottom: '0.5rem' }}>Your shopping cart is empty</h2>
              <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
                Explore fresh grains, oils, dairy, and daily household essentials from our catalog.
              </p>
              <Link to="/shop" className="sf-btn-primary">
                Browse Groceries <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="sf-cart-grid">
              <div className="sf-panel">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.75rem',
                    paddingBottom: '0.75rem',
                    borderBottom: '1px solid var(--cream-border)',
                  }}
                >
                  <h3 style={{ color: 'var(--primary-dark)' }}>
                    Cart Items ({itemCount} {itemCount === 1 ? 'unit' : 'units'})
                  </h3>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={clearCart}
                  >
                    Clear Cart
                  </button>
                </div>

                {items.map((item) => {
                  const liveStock = stockMap.has(item.productId)
                    ? stockMap.get(item.productId)
                    : item.maxStock;
                  const outOfStock = liveStock <= 0;

                  return (
                    <div key={item.productId} className="sf-cart-item">
                      <img
                        src={getProductImage(item)}
                        alt={item.name}
                        className="sf-cart-thumb"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = buildFallbackSvg(item.name);
                        }}
                      />

                      <div>
                        <Link
                          to={`/product/${item.productId}`}
                          style={{ fontWeight: 700, color: 'var(--primary-dark)', display: 'block' }}
                        >
                          {item.name}
                        </Link>
                        <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                          {item.category} &middot; {formatCurrency(item.price)} / {item.unit}
                        </span>
                        <div style={{ marginTop: '0.25rem' }}>
                          {outOfStock ? (
                            <span className="sf-stock-badge out">Out of stock</span>
                          ) : (
                            <span className="sf-stock-badge in">
                              {liveStock} {item.unit} available
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="sf-qty-stepper">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1, liveStock)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1, liveStock)}
                          disabled={outOfStock || item.quantity >= liveStock}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 700,
                            color: 'var(--primary-dark)',
                            marginBottom: '0.35rem',
                          }}
                        >
                          {formatCurrency(item.price * item.quantity)}
                        </div>
                        <button
                          type="button"
                          className="btn-icon btn-icon-danger"
                          onClick={() => removeFromCart(item.productId)}
                          title="Remove item"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div style={{ marginTop: '1.25rem' }}>
                  <Link to="/shop" className="sf-link-pill">
                    <ArrowLeft size={15} /> Continue Shopping
                  </Link>
                </div>
              </div>

              <aside className="sf-panel">
                <h3 style={{ color: 'var(--primary-dark)', marginBottom: '1rem' }}>Order Summary</h3>

                <div className="sf-summary-row">
                  <span>Items Subtotal ({itemCount} units)</span>
                  <strong>{formatCurrency(subtotal)}</strong>
                </div>
                <div className="sf-summary-row">
                  <span>Neighborhood Store Delivery</span>
                  <span className="text-success font-semibold">Free</span>
                </div>
                <div className="sf-summary-row sf-summary-total">
                  <span>Estimated Total</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>

                {hasStockIssue && (
                  <div className="alert-box alert-error" style={{ marginTop: '1rem' }}>
                    <span>Some items exceed available stock. Please adjust or remove them.</span>
                  </div>
                )}

                <button
                  type="button"
                  className="sf-btn-primary"
                  style={{ width: '100%', marginTop: '1.25rem' }}
                  disabled={hasStockIssue || items.length === 0}
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout <ArrowRight size={17} />
                </button>

                <p className="text-muted" style={{ fontSize: '0.78rem', marginTop: '0.85rem', textAlign: 'center' }}>
                  Supports Cash, UPI, Card, or Bank Transfer on delivery or at counter.
                </p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </StoreLayout>
  );
};

export default CartPage;
