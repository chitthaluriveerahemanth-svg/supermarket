import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/formatters';
import { getProductImage, buildFallbackSvg } from '../utils/productImages';
import { ShoppingCart, Plus, Minus, Check, AlertTriangle, Eye } from 'lucide-react';

const ProductCard = ({ product, badgeText }) => {
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [feedback, setFeedback] = useState(null);

  const stock = Number(product.quantity) || 0;
  const minStock = Number(product.minimumStock) || 10;
  const outOfStock = stock <= 0;
  const lowStock = !outOfStock && stock <= minStock;

  const handleDecrease = () => {
    setQty((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setQty((prev) => (stock > 0 ? Math.min(stock, prev + 1) : 1));
  };

  const handleAdd = () => {
    const res = addToCart(product, qty);
    setFeedback(res);
    setTimeout(() => setFeedback(null), 2200);
  };

  return (
    <article className="sf-product-card">
      <Link to={`/product/${product.id}`} className="sf-product-img-wrap">
        <img
          src={getProductImage(product)}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = buildFallbackSvg(product.name);
          }}
        />
        <span className="sf-product-cat-pill">{product.category}</span>
        {badgeText && <span className="sf-product-promo-pill">{badgeText}</span>}
        <span className="sf-product-view-hint">
          <Eye size={14} /> View details
        </span>
      </Link>

      <div className="sf-product-body">
        <div className="sf-product-stock-row">
          {outOfStock ? (
            <span className="sf-stock-badge out">
              <AlertTriangle size={12} /> Out of stock
            </span>
          ) : lowStock ? (
            <span className="sf-stock-badge low">
              Only {stock} {product.unit} left
            </span>
          ) : (
            <span className="sf-stock-badge in">
              In stock ({stock} {product.unit})
            </span>
          )}
        </div>

        <Link to={`/product/${product.id}`} className="sf-product-title">
          {product.name}
        </Link>

        {product.description && (
          <p className="sf-product-desc">{product.description}</p>
        )}

        <div className="sf-product-price-row">
          <span className="sf-product-price">{formatCurrency(product.price)}</span>
          <span className="sf-product-unit">per {product.unit || 'unit'}</span>
        </div>

        <div className="sf-product-actions">
          <div className="sf-qty-stepper" aria-label="Quantity selector">
            <button
              type="button"
              onClick={handleDecrease}
              disabled={outOfStock || qty <= 1}
              aria-label="Decrease quantity"
            >
              <Minus size={14} />
            </button>
            <span>{outOfStock ? 0 : qty}</span>
            <button
              type="button"
              onClick={handleIncrease}
              disabled={outOfStock || qty >= stock}
              aria-label="Increase quantity"
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            type="button"
            className={`sf-add-btn ${feedback?.ok ? 'added' : ''}`}
            disabled={outOfStock}
            onClick={handleAdd}
          >
            {feedback?.ok ? (
              <>
                <Check size={15} /> Added
              </>
            ) : (
              <>
                <ShoppingCart size={15} /> {outOfStock ? 'Unavailable' : 'Add to Cart'}
              </>
            )}
          </button>
        </div>

        {feedback && !feedback.ok && (
          <p className="sf-card-warning">{feedback.message}</p>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
