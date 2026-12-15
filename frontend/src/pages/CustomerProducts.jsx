import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import { useCart } from '../context/CartContext';
import { productService } from '../services/productService';
import { Search, ShoppingCart } from 'lucide-react';

const CustomerProducts = () => {
  const { itemCount } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('featured');

  const loadProducts = async () => {
    try {
      setLoading(true);
      const [prods, cats] = await Promise.all([
        productService.getAll(),
        productService.getCategories(),
      ]);
      setProducts(prods || []);
      setCategories(cats || []);
      setError('');
    } catch (err) {
      console.error('Failed to load store products', err);
      setError('Unable to load store products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q);
      const matchCat = selectedCategory === 'ALL' || p.category === selectedCategory;
      return matchSearch && matchCat;
    });
    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => Number(a.price) - Number(b.price));
    if (sortBy === 'price-desc') sorted.sort((a, b) => Number(b.price) - Number(a.price));
    if (sortBy === 'name-asc') sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    return sorted;
  }, [products, search, selectedCategory, sortBy]);

  return (
    <div className="customer-products-page">
      <Header
        title="Shop Groceries & Live Catalog"
        subtitle="Add fresh groceries directly to your cart and place orders from live store inventory."
        actions={
          <Link to="/cart" className="btn btn-primary">
            <ShoppingCart size={16} /> View Cart ({itemCount})
          </Link>
        }
      />

      {error && (
        <div className="alert-box alert-error">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-secondary" onClick={loadProducts}>
            Retry
          </button>
        </div>
      )}

      <Card>
        <div className="table-filter-bar flex-wrap">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search product by name or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-select-group" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="custom-select"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="custom-select"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {loading ? (
          <Loading text="Loading store catalog..." />
        ) : filtered.length === 0 ? (
          <p className="text-muted" style={{ textAlign: 'center', padding: '2rem 0' }}>
            No products match your search.
          </p>
        ) : (
          <div className="sf-product-grid" style={{ marginTop: '1rem' }}>
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default CustomerProducts;
