import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import { productService } from '../services/productService';
import { formatCurrency } from '../utils/formatters';
import { Package, Plus, Edit2, Trash2, Search, AlertTriangle, Layers, Tag, Barcode } from 'lucide-react';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minimumStock, setMinimumStock] = useState('10');
  const [unit, setUnit] = useState('kg');
  const [barcode, setBarcode] = useState('');
  const [description, setDescription] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const [prods, cats] = await Promise.all([
        productService.getAll(),
        productService.getCategories(),
      ]);
      setProducts(prods || []);
      setCategories(cats || []);
      setErrorMsg('');
    } catch (err) {
      console.error('Failed to load products', err);
      setErrorMsg('Failed to load products from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openCreateModal = () => {
    setIsEdit(false);
    setCurrentId(null);
    setName('');
    setCategory(categories[0] || 'Grains & Rice');
    setPrice('');
    setQuantity('');
    setMinimumStock('10');
    setUnit('kg');
    setBarcode('');
    setDescription('');
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setIsEdit(true);
    setCurrentId(p.id);
    setName(p.name || '');
    setCategory(p.category || '');
    setPrice(p.price?.toString() || '');
    setQuantity(p.quantity?.toString() || '0');
    setMinimumStock(p.minimumStock?.toString() || '10');
    setUnit(p.unit || 'unit');
    setBarcode(p.barcode || '');
    setDescription(p.description || '');
    setModalError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    const numPrice = parseFloat(price);
    const numQty = parseInt(quantity, 10);
    const numMin = parseInt(minimumStock, 10);

    if (isNaN(numPrice) || numPrice <= 0) {
      setModalError('Price must be greater than zero');
      return;
    }
    if (isNaN(numQty) || numQty < 0) {
      setModalError('Quantity cannot be negative');
      return;
    }
    if (isNaN(numMin) || numMin < 0) {
      setModalError('Minimum stock cannot be negative');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        category,
        price: numPrice,
        quantity: numQty,
        minimumStock: numMin,
        unit,
        barcode,
        description,
      };

      if (isEdit) {
        await productService.update(currentId, payload);
        setSuccessMsg('Product updated successfully!');
      } else {
        await productService.create(payload);
        setSuccessMsg('Product added to inventory!');
      }

      setModalOpen(false);
      fetchProducts();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Error saving product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, prodName) => {
    if (window.confirm(`Are you sure you want to delete product "${prodName}"?`)) {
      try {
        await productService.delete(id);
        setSuccessMsg('Product deleted successfully');
        fetchProducts();
        setTimeout(() => setSuccessMsg(''), 3000);
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete product. It may have purchase references.');
      }
    }
  };

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.includes(search));
    const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchesLowStock = !filterLowStockOnly || p.quantity <= p.minimumStock;
    return matchesSearch && matchesCat && matchesLowStock;
  });

  const columns = [
    {
      header: 'ID',
      key: 'id',
      width: '60px',
    },
    {
      header: 'Product Name',
      key: 'name',
      render: (val, row) => (
        <div>
          <div className="font-semibold text-primary">{val}</div>
          {row.description && <div className="text-muted text-xs">{row.description}</div>}
          {row.barcode && (
            <div className="text-muted text-xs flex-inline-gap">
              <Barcode size={12} /> {row.barcode}
            </div>
          )}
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
        <strong>
          {formatCurrency(val)} / {row.unit}
        </strong>
      ),
    },
    {
      header: 'Stock Level',
      key: 'quantity',
      render: (val, row) => {
        const isLow = val <= row.minimumStock;
        return (
          <div>
            <span className={`badge ${isLow ? 'badge-danger' : 'badge-success'}`}>
              {val} {row.unit}
            </span>
            <div className="text-muted text-xs mt-1">Min: {row.minimumStock} {row.unit}</div>
          </div>
        );
      },
    },
    {
      header: 'Status',
      key: 'id',
      render: (_, row) => {
        const isLow = row.quantity <= row.minimumStock;
        return isLow ? (
          <span className="badge-danger-outline flex-inline-gap">
            <AlertTriangle size={12} /> LOW STOCK
          </span>
        ) : (
          <span className="badge-success-outline">In Stock</span>
        );
      },
    },
    {
      header: 'Actions',
      key: 'id',
      render: (_, row) => (
        <div className="table-actions-group">
          <button
            className="btn-icon text-primary"
            onClick={() => openEditModal(row)}
            title="Edit Product / Update Stock"
          >
            <Edit2 size={15} />
          </button>
          <button
            className="btn-icon text-danger"
            onClick={() => handleDelete(row.id, row.name)}
            title="Delete Product"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="products-page">
      <Header
        title="Product & Stock Management"
        subtitle="Manage grocery products, unit prices, real-time stock levels, and minimum inventory alerts."
        actions={
          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} /> Add New Product
          </button>
        }
      />

      {successMsg && <div className="alert-box alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-box alert-error">{errorMsg}</div>}

      <Card>
        <div className="table-filter-bar flex-wrap">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search product name, category, or barcode..."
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

            <button
              className={`filter-toggle-btn ${filterLowStockOnly ? 'active' : ''}`}
              onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
            >
              <AlertTriangle size={15} />
              Low Stock Only
            </button>
          </div>
        </div>

        <Table
          columns={columns}
          data={filtered}
          loading={loading}
          emptyMessage="No products match your search or filter."
        />
      </Card>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isEdit ? 'Update Product & Stock' : 'Add New Inventory Product'}
      >
        <form onSubmit={handleSubmit} className="modal-form">
          {modalError && <div className="alert-box alert-error mb-3">{modalError}</div>}

          <div className="form-group">
            <label>Product Name *</label>
            <input
              type="text"
              placeholder="e.g. Basmati Rice (Premium)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <input
                type="text"
                list="category-suggestions"
                placeholder="e.g. Grains & Rice"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />
              <datalist id="category-suggestions">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
                <option value="Grains & Rice" />
                <option value="Oils & Ghee" />
                <option value="Pulses & Dals" />
                <option value="Flours & Grains" />
                <option value="Spices & Staples" />
                <option value="Dairy" />
                <option value="Beverages" />
                <option value="Snacks & Packaged" />
                <option value="Personal Care" />
                <option value="Household Cleaning" />
              </datalist>
            </div>

            <div className="form-group">
              <label>Unit Type *</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="custom-select"
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="gram">gram</option>
                <option value="liter">liter</option>
                <option value="ml">ml</option>
                <option value="packet">packet</option>
                <option value="piece">piece</option>
                <option value="pack">pack</option>
                <option value="box">box</option>
                <option value="bottle">bottle</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Selling Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Current Stock Quantity *</label>
              <input
                type="number"
                min="0"
                placeholder="Available stock"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Minimum Stock Threshold *</label>
              <input
                type="number"
                min="0"
                placeholder="Trigger low stock warning"
                value={minimumStock}
                onChange={(e) => setMinimumStock(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Barcode / SKU (Optional)</label>
              <input
                type="text"
                placeholder="890103000..."
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description (Optional)</label>
            <textarea
              rows="2"
              placeholder="Product details, brand, packaging info..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProductManagement;
