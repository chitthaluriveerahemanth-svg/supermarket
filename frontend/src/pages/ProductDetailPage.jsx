import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/formatters';
import { getProductImage, buildFallbackSvg } from '../utils/productImages';
import {
  ArrowLeft,
  ShoppingCart,
  Plus,
  Minus,
  Check,
  ShieldCheck,
  Barcode,
  PackageCheck,
  AlertTriangle,
} from 'lucide-react';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const [item, allProducts] = await Promise.all([
          productService.getById(id),
          productService.getAll(),
        ]);
        setProduct(item);
        setQty(1);
        setFeedback(null);
        const rel = (allProducts || [])
          .filter((p) => p.id !== item.id && p.category === item.category)
          .slice(0, 4);
        setRelated(rel);
        setError('');
      } catch (err) {
        console.error('Failed to load product details', err);
        setError('Product not found or unable to reach the server.');
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <StoreLayout>
        <Loading fullScreen text="Loading product details..." />
      </StoreLayout>
    );
  }

  if (error || !product) {
    return (
      <StoreLayout>
        <div className="sf-container" style={{ padding: '4rem 1.5rem' }}>
          <div className="sf-panel" style={{ textAlign: 'center', padding: '3rem' }}>
            <h2 style={{ marginBottom: '0.6rem' }}>Product Unavailable</h2>
            <p className="text-muted" style={{ marginBottom: '1.25rem' }}>{error}</p>
            <Link to="/shop" className="sf-btn-primary">
              <ArrowLeft size={16} /> Back to Shop
            </Link>
          </div>
        </div>
      </StoreLayout>
    );
  }

  const stock = Number(product.quantity) || 0;
  const outOfStock = stock <= 0;
  const lowStock = !outOfStock && stock <= (Number(product.minimumStock) || 10);

  const handleAddToCart = () => {
    const res = addToCart(product, qty);
    setFeedback(res);
  };

  return (
    <StoreLayout>
      <section className="sf-section" style={{ paddingTop: '2rem' }}>
        <div className="sf-container">
          <div style={{ marginBottom: '1.5rem' }}>
            <Link to="/shop" className="sf-link-pill">
              <ArrowLeft size={15} /> Back to Shop All
            </Link>
          </div>

          <div className="sf-detail-grid">
            <div className="sf-detail-gallery">
              <img
                src={getProductImage(product)}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = buildFallbackSvg(product.name);
                }}
              />
            </div>

            <div className="sf-detail-panel">
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <Link
                  to={`/shop?category=${encodeURIComponent(product.category)}`}
                  className="sf-chip"
                >
                  {product.category}
                </Link>
                {outOfStock ? (
                  <span className="sf-stock-badge out">
                    <AlertTriangle size={13} /> Out of Stock
                  </span>
                ) : lowStock ? (
                  <span className="sf-stock-badge low">
                    Low Stock &middot; {stock} {product.unit} left
                  </span>
                ) : (
                  <span className="sf-stock-badge in">
                    <PackageCheck size={13} /> In Stock ({stock} {product.unit} available)
                  </span>
                )}
              </div>

              <h1>{product.name}</h1>

              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                {product.description ||
                  `Fresh ${product.name} sourced directly for Kirana Fresh customers.`}
              </p>

              <div className="sf-detail-price">
                {formatCurrency(product.price)}{' '}
                <span style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                  / {product.unit || 'unit'}
                </span>
              </div>

              <div className="sf-detail-meta">
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '0.76rem' }}>
                    Unit Measurement
                  </span>
                  <strong>Sold per {product.unit || 'unit'}</strong>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '0.76rem' }}>
                    Store Barcode / SKU
                  </span>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Barcode size={14} /> {product.barcode || `KF-${product.id}`}
                  </strong>
                </div>
              </div>

              <div className="sf-product-actions" style={{ marginTop: '1.25rem' }}>
                <div className="sf-qty-stepper" style={{ height: '48px' }}>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={outOfStock || qty <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>
                  <span style={{ minWidth: '34px' }}>{outOfStock ? 0 : qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(stock, q + 1))}
                    disabled={outOfStock || qty >= stock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  className="sf-btn-primary"
                  style={{ flex: 1, height: '48px' }}
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                >
                  {feedback?.ok ? (
                    <>
                      <Check size={17} /> Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={17} /> {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                    </>
                  )}
                </button>
              </div>

              {feedback && (
                <div
                  className={`alert-box ${feedback.ok ? 'alert-success' : 'alert-error'}`}
                  style={{ marginTop: '1rem' }}
                >
                  <span>{feedback.message}</span>
                  {feedback.ok && (
                    <Link to="/cart" className="btn btn-sm btn-primary">
                      View Cart
                    </Link>
                  )}
                </div>
              )}

              <div
                style={{
                  marginTop: '1.5rem',
                  paddingTop: '1.25rem',
                  borderTop: '1px solid var(--cream-border)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  color: 'var(--text-secondary)',
                  fontSize: '0.86rem',
                }}
              >
                <ShieldCheck size={18} className="text-primary" />
                <span>
                  Stock is verified in real time at checkout. Available payment methods: Cash, UPI,
                  Card, or Bank Transfer.
                </span>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div style={{ marginTop: '4rem' }}>
              <div className="sf-section-head">
                <div>
                  <div className="sf-section-kicker">More in {product.category}</div>
                  <h2 className="sf-section-title">Related Products</h2>
                </div>
              </div>
              <div className="sf-product-grid">
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </StoreLayout>
  );
};

export default ProductDetailPage;
