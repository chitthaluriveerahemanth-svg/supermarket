import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import { useCart } from '../context/CartContext';
import { productService } from '../services/productService';
import { formatCurrency } from '../utils/formatters';
import {
  EDITORIAL_SCENES,
  getCategoryImage,
  getProductImage,
  buildFallbackSvg,
} from '../utils/productImages';
import {
  ArrowRight,
  Plus,
  Check,
  Leaf,
  Wallet,
  Truck,
  Sparkles,
  Star,
  MapPin,
  Phone,
  Clock,
} from 'lucide-react';

const REVIEWS = [
  {
    name: 'Ananya Deshmukh',
    role: 'Monthly Pantry Member',
    quote:
      'Every grain bag and oil bottle arrives fresh and accurately weighed. Checking my live Khata ledger online feels effortless.',
  },
  {
    name: 'Karthik Reddy',
    role: 'Neighborhood Customer',
    quote:
      'Clean packaging, honest everyday pricing, and instant stock confirmation before checkout.',
  },
  {
    name: 'Meera Iyer',
    role: 'Verified Shopper',
    quote:
      'From morning dairy to whole spices, everything is neatly curated with transparent itemized bills.',
  },
];

const HomePage = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedId, setAddedId] = useState(null);

  const loadStorefront = async () => {
    try {
      setLoading(true);
      const [prods, cats] = await Promise.all([
        productService.getAll(),
        productService.getCategories(),
      ]);
      setProducts(Array.isArray(prods) ? prods : []);
      setCategories(Array.isArray(cats) ? cats : []);
      setError('');
    } catch (err) {
      console.error('Failed to load storefront catalog', err);
      setError('Unable to load live store inventory right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStorefront();
  }, []);

  const inStockProducts = products.filter((p) => Number(p.quantity) > 0);
  const showcaseProducts = (inStockProducts.length >= 4 ? inStockProducts : products).slice(0, 4);
  const bestSellingProducts = [...(inStockProducts.length > 0 ? inStockProducts : products)]
    .sort((a, b) => Number(a.price) - Number(b.price))
    .slice(0, 4);

  const categoryStats = categories.map((cat) => {
    const matching = products.filter((p) => p.category === cat);
    const minPrice = matching.length
      ? Math.min(...matching.map((m) => Number(m.price) || 0))
      : 0;
    return { name: cat, count: matching.length, minPrice };
  });

  const handleQuickShowcaseAdd = (product) => {
    const res = addToCart(product, 1);
    if (res.ok) {
      setAddedId(product.id);
      setTimeout(() => setAddedId(null), 1600);
    }
  };

  return (
    <StoreLayout>
      {/* 1. EDITORIAL HERO — CALM MILL / FRESH PANTRY */}
      <section className="ed-hero">
        <div className="sf-container ed-hero-inner">
          <div className="ed-hero-stage">
            <div className="ed-hero-eyebrow">
              <span>PANTRY</span>
              <span className="ed-slash">/</span>
              <span>EST. 2026</span>
            </div>

            <div className="ed-split-display">
              <span className="ed-display-word ed-word-left">FRESH</span>
              <div className="ed-center-pedestal">
                <img
                  src={EDITORIAL_SCENES.mill}
                  alt="Artisan stone-milled grains and kitchen staples"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = buildFallbackSvg('KIRANA FRESH');
                  }}
                />
              </div>
              <span className="ed-display-word ed-word-right">MARKET</span>
            </div>

            <div className="ed-hero-bottom">
              <div className="ed-hero-copy-block">
                <h1 className="ed-hero-subheadline">
                  Everything Your Home Needs, In One Place.
                </h1>
                <p>
                  Thoughtfully sourced grains, unpolished pulses, cold-pressed oils, and daily
                  essentials—live from our neighborhood shelves with transparent digital Khata.
                </p>
                <div className="ed-cta-row">
                  <Link to="/shop" className="ed-pill-btn">
                    <span>Shop now</span>
                    <span className="ed-pill-arrow">
                      <ArrowRight size={14} />
                    </span>
                  </Link>
                  <Link to="/categories" className="ed-ghost-btn">
                    Browse categories
                  </Link>
                </div>
              </div>

              <div className="ed-hero-index">
                <span className="ed-mono-index">01</span>
                <span className="ed-index-sep">/</span>
                <span className="ed-mono-muted">04</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="sf-container" style={{ marginTop: '1.5rem' }}>
          <div className="alert-box alert-error">
            <span>{error}</span>
            <button type="button" className="btn btn-sm btn-secondary" onClick={loadStorefront}>
              Retry
            </button>
          </div>
        </div>
      )}

      {/* 2. KINETIC STORY SECTION — "Stone ground" */}
      <section className="ed-story-band">
        <div className="sf-container ed-story-grid">
          <div className="ed-story-top-action">
            <Link to="/shop" className="ed-pill-btn">
              <span>Shop now</span>
              <span className="ed-pill-arrow">
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>

          <div className="ed-kinetic-stage">
            <h2 className="ed-kinetic-title">
              <span className="ed-kinetic-green">Stone</span>
              <span className="ed-kinetic-sage">ground</span>
            </h2>
            <div className="ed-kinetic-img-card">
              <img
                src={EDITORIAL_SCENES.stoneGround}
                alt="Freshly ground spices and pantry grains"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = buildFallbackSvg('Stone Ground Spices');
                }}
              />
            </div>
          </div>

          <div className="ed-story-caption">
            <span className="ed-mono-tag">02 / PURE STAPLES</span>
            <p>
              From aromatic basmati rice and unpolished toor dal to whole-wheat atta and ground
              turmeric—every pack is stocked fresh and tracked in real time.
            </p>
          </div>
        </div>
      </section>

      {/* 3. SPLIT EDITORIAL CRAFT — "POUR Pure" */}
      <section className="ed-pour-band">
        <div className="sf-container ed-pour-grid">
          <div className="ed-pour-left">
            <div className="ed-pour-heading">
              <span className="ed-pour-black">PURE</span>
              <span className="ed-pour-sage">Harvest</span>
            </div>
            <p className="ed-pour-copy">
              Cold-pressed cooking oils, rich dairy butter, and estate-picked tea—crafted for
              everyday nourishment without artificial markups.
            </p>
            <Link to="/shop?category=Oils%20%26%20Ghee" className="ed-pill-btn">
              <span>Shop oils &amp; dairy</span>
              <span className="ed-pill-arrow">
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>

          <div className="ed-pour-visual">
            <img
              src={EDITORIAL_SCENES.pour}
              alt="Pure cold-pressed golden kitchen oil"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = buildFallbackSvg('Pure Oils');
              }}
            />
          </div>
        </div>
      </section>

      {/* 4. FULL-BLEED MACRO BANNER — "PICK / PURE" */}
      <section className="ed-macro-band">
        <img
          src={EDITORIAL_SCENES.sipMacro}
          alt="Fresh tea pour and daily morning essentials"
          className="ed-macro-bg"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = buildFallbackSvg('Daily Morning Essentials');
          }}
        />
        <div className="ed-macro-overlay" />
        <div className="sf-container ed-macro-content">
          <div className="ed-macro-stack">
            <span>PICK</span>
            <span>PURE</span>
          </div>
          <p>
            Start every morning with fresh dairy, single-origin tea, and kitchen staples backed by
            live stock verification.
          </p>
          <Link to="/shop?category=Beverages" className="ed-pill-btn ed-pill-light">
            <span>Explore beverages</span>
            <span className="ed-pill-arrow ed-arrow-dark">
              <ArrowRight size={14} />
            </span>
          </Link>
        </div>
      </section>

      {/* 5. "FIND YOUR BASKET" — SIGNATURE FLOATING SHOWCASE OVER STUDIO BACKDROP */}
      <section className="ed-bowl-section">
        <div className="ed-bowl-backdrop">
          <img
            src={EDITORIAL_SCENES.bowlBackdrop}
            alt="Curated pantry grains backdrop"
            className="ed-bowl-bg-img"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = buildFallbackSvg('Find Your Basket');
            }}
          />
          <div className="ed-bowl-veil" />
          <div className="sf-container ed-bowl-header">
            <span className="ed-mono-tag">LIVE INVENTORY CURATION</span>
            <h2>
              FIND
              <br />
              YOUR BASKET
            </h2>
            <Link to="/shop" className="ed-pill-btn">
              <span>Shop now</span>
              <span className="ed-pill-arrow">
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>
        </div>

        <div className="sf-container ed-floating-cards-wrap">
          {loading ? (
            <Loading text="Loading featured basket items..." />
          ) : (
            <div className="ed-floating-cards">
              {showcaseProducts.map((product, index) => {
                const isAdded = addedId === product.id;
                const outOfStock = (Number(product.quantity) || 0) <= 0;
                return (
                  <div key={product.id} className="ed-mini-card">
                    <div className="ed-mini-top">
                      <span className="ed-mini-kicker">
                        0{index + 1} &middot; {product.category}
                      </span>
                      <Link to={`/product/${product.id}`} className="ed-mini-thumb-link">
                        <img
                          src={getProductImage(product)}
                          alt={product.name}
                          className="ed-mini-thumb"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = buildFallbackSvg(product.name);
                          }}
                        />
                      </Link>
                    </div>

                    <Link to={`/product/${product.id}`} className="ed-mini-title">
                      {product.name}
                    </Link>

                    <div className="ed-mini-meta">
                      <strong>{formatCurrency(product.price)}</strong>
                      <span>
                        / {product.unit} &bull; {product.quantity} left
                      </span>
                    </div>

                    <div className="ed-mini-actions">
                      <button
                        type="button"
                        className={`ed-mini-btn ${isAdded ? 'added' : ''}`}
                        disabled={outOfStock}
                        onClick={() => handleQuickShowcaseAdd(product)}
                      >
                        {isAdded ? (
                          <>
                            <Check size={13} /> Added
                          </>
                        ) : outOfStock ? (
                          'Out of stock'
                        ) : (
                          'Add to cart'
                        )}
                      </button>
                      <Link
                        to={`/product/${product.id}`}
                        className="ed-mini-plus"
                        title={`View ${product.name}`}
                        aria-label={`View ${product.name}`}
                      >
                        <Plus size={14} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 6. POPULAR CATEGORIES */}
      <section className="sf-section">
        <div className="sf-container">
          <div className="sf-section-head">
            <div>
              <div className="sf-section-kicker">Shop by Department</div>
              <h2 className="sf-section-title">Popular Grocery Categories</h2>
              <p className="sf-section-sub">
                Live supermarket aisles synced directly with our store database.
              </p>
            </div>
            <Link to="/categories" className="sf-link-pill">
              All Categories <ArrowRight size={15} />
            </Link>
          </div>

          <div className="sf-category-grid">
            {categoryStats.slice(0, 8).map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="sf-category-card"
              >
                <div className="sf-category-img">
                  <img
                    src={getCategoryImage(cat.name)}
                    alt={cat.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = buildFallbackSvg(cat.name);
                    }}
                  />
                </div>
                <div className="sf-category-body">
                  <div>
                    <h3>{cat.name}</h3>
                    <span>
                      {cat.count} {cat.count === 1 ? 'item' : 'items'}
                      {cat.minPrice > 0 ? ` · From ${formatCurrency(cat.minPrice)}` : ''}
                    </span>
                  </div>
                  <div className="sf-category-arrow">
                    <ArrowRight size={15} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. BEST-SELLING PRODUCTS */}
      <section className="sf-section sf-section-white">
        <div className="sf-container">
          <div className="sf-section-head">
            <div>
              <div className="sf-section-kicker">Everyday Favorites</div>
              <h2 className="sf-section-title">Best-Selling Daily Groceries</h2>
              <p className="sf-section-sub">
                Select quantities directly and add to your basket from live inventory.
              </p>
            </div>
            <Link to="/shop" className="sf-link-pill">
              Shop Full Catalog <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <Loading text="Loading groceries..." />
          ) : (
            <div className="sf-product-grid">
              {bestSellingProducts.map((product) => (
                <ProductCard key={product.id} product={product} badgeText="Popular" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 8. WHY CHOOSE US */}
      <section className="sf-section">
        <div className="sf-container">
          <div className="sf-section-head">
            <div>
              <div className="sf-section-kicker">The Kirana Fresh Standard</div>
              <h2 className="sf-section-title">Why Neighborhood Families Choose Us</h2>
            </div>
          </div>

          <div className="sf-pillars-grid">
            <div className="sf-pillar-card">
              <div className="sf-pillar-icon">
                <Leaf size={22} />
              </div>
              <h3>Quality Checked Staples</h3>
              <p>
                Grains, pulses, oils, and dairy sourced for freshness with live shelf stock checks.
              </p>
            </div>
            <div className="sf-pillar-card">
              <div className="sf-pillar-icon">
                <Wallet size={22} />
              </div>
              <h3>Transparent Digital Khata</h3>
              <p>
                Every order, payment, and remaining credit balance syncs directly to your customer
                portal.
              </p>
            </div>
            <div className="sf-pillar-card">
              <div className="sf-pillar-icon">
                <Truck size={22} />
              </div>
              <h3>Flexible Payment Options</h3>
              <p>
                Pay via Cash, UPI, Card, or Bank Transfer upon delivery or counter confirmation.
              </p>
            </div>
            <div className="sf-pillar-card">
              <div className="sf-pillar-icon">
                <Sparkles size={22} />
              </div>
              <h3>Itemized Digital Receipts</h3>
              <p>
                View or print detailed purchase bills anytime from your My Orders dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CUSTOMER REVIEWS */}
      <section className="sf-section sf-section-white">
        <div className="sf-container">
          <div className="sf-section-head">
            <div>
              <div className="sf-section-kicker">Community Trust</div>
              <h2 className="sf-section-title">Loved by Regular Shoppers</h2>
            </div>
          </div>

          <div className="sf-reviews-grid">
            {REVIEWS.map((review) => (
              <div key={review.name} className="sf-review-card">
                <div className="sf-review-stars" aria-label="5 out of 5 stars">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} size={15} fill="currentColor" />
                  ))}
                </div>
                <p className="sf-review-quote">&ldquo;{review.quote}&rdquo;</p>
                <div className="sf-review-author">
                  <strong>{review.name}</strong>
                  <span>{review.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. CONTACT INFORMATION */}
      <section className="sf-section">
        <div className="sf-container">
          <div className="sf-contact-band">
            <div className="sf-contact-item">
              <div className="sf-contact-icon">
                <MapPin size={20} />
              </div>
              <div>
                <h4>Store Address</h4>
                <p>12 Market Square, Main Road, Green Park</p>
              </div>
            </div>
            <div className="sf-contact-item">
              <div className="sf-contact-icon">
                <Phone size={20} />
              </div>
              <div>
                <h4>Order &amp; Billing Desk</h4>
                <p>+91 98765 43210 &middot; support@kiranafresh.in</p>
              </div>
            </div>
            <div className="sf-contact-item">
              <div className="sf-contact-icon">
                <Clock size={20} />
              </div>
              <div>
                <h4>Store Hours</h4>
                <p>Open Daily: 7:00 AM – 10:00 PM</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </StoreLayout>
  );
};

export default HomePage;
