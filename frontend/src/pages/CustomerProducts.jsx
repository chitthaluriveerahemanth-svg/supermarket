import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Table from '../components/Table';
import Loading from '../components/Loading';
import { productService } from '../services/productService';
import { formatCurrency } from '../utils/formatters';
import { Package, Search, Tag, CheckCircle, AlertTriangle } from 'lucide-react';

const CustomerProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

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

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const columns = [
    {
      header: 'Product Name',
      key: 'name',
      render: (val, row) => (
        <div>
          <div className="font-semibold text-primary">{val}</div>
          {row.description && <div className="text-muted text-xs">{row.description}</div>}
        </div>
      ),
    },
    {
      header: 'Category',
      key: 'category',
      render: (val) => <span className="badge badge-info">{val}</span>,
    },
    {
      header: 'Price',
      key: 'price',
      render: (val, row) => (
        <strong className="text-base text-primary">
          {formatCurrency(val)} / {row.unit}
        </strong>
      ),
    },
    {
      header: 'Availability',
      key: 'quantity',
      render: (qty, row) =>
        qty > 0 ? (
          <span className="badge badge-success flex-inline-gap">
            <CheckCircle size={12} /> In Stock ({qty} {row.unit} left)
          </span>
        ) : (
          <span className="badge badge-danger flex-inline-gap">
            <AlertTriangle size={12} /> Out of Stock
          </span>
        ),
    },
  ];

  return (
    <div className="customer-products-page">
      <Header
        title="Store Products & Price Catalog"
        subtitle="Browse fresh groceries, grains, oils, dairy, and household essentials available at the shop."
      />

      {error && (
        <div className="alert-box alert-error">
          <span>{error}</span>
          <button className="btn btn-sm btn-secondary" onClick={loadProducts}>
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
              placeholder="Search product by name or brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-select-group">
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
          </div>
        </div>

        <Table
          columns={columns}
          data={filtered}
          loading={loading}
          emptyMessage="No products match your search."
        />
      </Card>
    </div>
  );
};

export default CustomerProducts;
