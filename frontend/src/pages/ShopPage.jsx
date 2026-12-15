import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import { productService } from '../services/productService';
import { Search, SlidersHorizontal, PackageOpen } from 'lucide-react';

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'ALL';
  const initialSort = searchParams.get('sort') || 'featured';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState(initialSort);
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'ALL');
    setSortBy(searchParams.get('sort') || 'featured');
  }, [searchParams]);

  const loadCatalog = async () => {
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
      console.error('Failed to load catalog', err);
      setError('Unable to load products from the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const updateCategory = (cat) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'ALL') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q);
      const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
      const matchesStock = !inStockOnly || Number(p.quantity) > 0;
      return matchesQuery && matchesCategory && matchesStock;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return sorted;
  }, [products, search, selectedCategory, sortBy, inStockOnly]);

  return (
    <StoreLayout>
      <section className="sf-page-hero">
        <div className="sf-container">
          <div className="sf-section-kicker">Fresh Supermarket Catalog</div>
          <h1>Shop All Groceries</h1>
          <p>
            Browse our full store inventory with live stock availability, category filters, and
            price sorting.
          </p>
        </div>
      </section>

      <section className="sf-section" style={{ paddingTop: '2rem' }}>
        <div className="sf-container">
          {error && (
            <div className="alert-box alert-error" style={{ marginBottom: '1.5rem' }}>
              <span>{error}</span>
              <button type="button" className="btn btn-sm btn-secondary" onClick={loadCatalog}>
                Retry
              </button>
            </div>
          )}

          <div className="sf-shop-controls">
            <div className="sf-shop-search">
              <Search size={17} className="sf-nav-search-icon" />
              <input
                type="text"
                placeholder="Search by product name, category, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.88rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              In Stock Only
            </label>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <SlidersHorizontal size={16} className="text-muted" />
              <select
                className="sf-shop-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          <div className="sf-chip-row">
            <button
              type="button"
              className={`sf-chip ${selectedCategory === 'ALL' ? 'active' : ''}`}
              onClick={() => updateCategory('ALL')}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                className={`sf-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => updateCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <Loading text="Fetching live products..." />
          ) : filteredProducts.length === 0 ? (
            <div className="sf-panel" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
              <PackageOpen size={42} className="text-muted" style={{ margin: '0 auto 0.75rem' }} />
              <h3 style={{ marginBottom: '0.4rem' }}>No matching groceries found</h3>
              <p className="text-muted" style={{ marginBottom: '1rem' }}>
                Try clearing your search or selecting a different category.
              </p>
              <button
                type="button"
                className="sf-btn-primary"
                onClick={() => {
                  setSearch('');
                  setInStockOnly(false);
                  updateCategory('ALL');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <p className="text-muted" style={{ marginBottom: '1.1rem', fontSize: '0.88rem' }}>
                Showing <strong>{filteredProducts.length}</strong> of {products.length} products
              </p>
              <div className="sf-product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </StoreLayout>
  );
};

export default ShopPage;
