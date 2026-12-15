import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import { productService } from '../services/productService';
import { formatCurrency } from '../utils/formatters';
import { getCategoryImage, buildFallbackSvg } from '../utils/productImages';
import { ArrowRight, Layers } from 'lucide-react';

const CategoriesPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [prods, cats] = await Promise.all([
          productService.getAll(),
          productService.getCategories(),
        ]);
        const safeCats = Array.isArray(cats) ? cats : [];
        setProducts(Array.isArray(prods) ? prods : []);
        setCategories(safeCats);
        if (safeCats.length > 0) {
          setActiveCategory(safeCats[0]);
        }
        setError('');
      } catch (err) {
        console.error('Failed to load categories', err);
        setError('Unable to load grocery categories.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const selectedProducts = products.filter((p) => p.category === activeCategory);

  return (
    <StoreLayout>
      <section className="sf-page-hero">
        <div className="sf-container">
          <div className="sf-section-kicker">Organized Store Aisles</div>
          <h1>Grocery Categories</h1>
          <p>
            Select any department to explore live inventory, compare prices, and add items straight
            to your cart.
          </p>
        </div>
      </section>

      <section className="sf-section" style={{ paddingTop: '2.25rem' }}>
        <div className="sf-container">
          {error && <div className="alert-box alert-error">{error}</div>}

          {loading ? (
            <Loading text="Loading store aisles..." />
          ) : (
            <>
              <div className="sf-category-grid" style={{ marginBottom: '3rem' }}>
                {categories.map((cat) => {
                  const catProducts = products.filter((p) => p.category === cat);
                  const minPrice = catProducts.length
                    ? Math.min(...catProducts.map((p) => Number(p.price) || 0))
                    : 0;
                  const isActive = activeCategory === cat;

                  return (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className="sf-category-card"
                      style={{
                        textAlign: 'left',
                        cursor: 'pointer',
                        borderColor: isActive ? 'var(--primary)' : undefined,
                        boxShadow: isActive ? '0 0 0 2px rgba(45,106,79,0.22)' : undefined,
                      }}
                    >
                      <div className="sf-category-img">
                        <img
                          src={getCategoryImage(cat)}
                          alt={cat}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = buildFallbackSvg(cat);
                          }}
                        />
                      </div>
                      <div className="sf-category-body">
                        <div>
                          <h3>{cat}</h3>
                          <span>
                            {catProducts.length} items
                            {minPrice > 0 ? ` · From ${formatCurrency(minPrice)}` : ''}
                          </span>
                        </div>
                        <div className="sf-category-arrow">
                          <Layers size={15} />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeCategory && (
                <div>
                  <div className="sf-section-head">
                    <div>
                      <div className="sf-section-kicker">Selected Department</div>
                      <h2 className="sf-section-title">{activeCategory}</h2>
                      <p className="sf-section-sub">
                        {selectedProducts.length} products currently listed in {activeCategory}.
                      </p>
                    </div>
                    <Link
                      to={`/shop?category=${encodeURIComponent(activeCategory)}`}
                      className="sf-link-pill"
                    >
                      Open in Shop <ArrowRight size={15} />
                    </Link>
                  </div>

                  <div className="sf-product-grid">
                    {selectedProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </StoreLayout>
  );
};

export default CategoriesPage;
