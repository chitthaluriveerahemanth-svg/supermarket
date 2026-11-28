import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import ReceiptModal from '../components/ReceiptModal';
import { purchaseService } from '../services/purchaseService';
import { customerService } from '../services/customerService';
import { productService } from '../services/productService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import {
  ShoppingCart,
  Plus,
  Trash2,
  Search,
  Receipt,
  User,
  CreditCard,
  DollarSign,
  Package,
  AlertCircle,
} from 'lucide-react';

const PurchaseManagement = () => {
  const [purchases, setPurchases] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Bill creation modal state
  const [billModalOpen, setBillModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [paidAmount, setPaidAmount] = useState('');

  // Multi-item cart
  const [cartItems, setCartItems] = useState([
    { productId: '', quantity: 1, unitPrice: 0, totalPrice: 0, maxStock: 0, unit: '' },
  ]);

  // Receipt Modal state
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const location = useLocation();

  const loadData = async () => {
    try {
      setLoading(true);
      const [purchList, custList, prodList] = await Promise.all([
        purchaseService.getAll(),
        customerService.getAll(),
        productService.getAll(),
      ]);
      setPurchases(purchList || []);
      setCustomers(custList || []);
      setProducts(prodList || []);

      // Check query param e.g. /admin/purchases?customerId=1
      const params = new URLSearchParams(location.search);
      const custIdParam = params.get('customerId');
      if (custIdParam) {
        setSelectedCustomerId(custIdParam);
        setBillModalOpen(true);
      }
    } catch (err) {
      console.error('Failed to load purchase data', err);
      setErrorMsg('Failed to fetch data from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNewBillModal = () => {
    setSelectedCustomerId(customers[0]?.id || '');
    setSelectedPaymentMethod('Cash');
    setNotes('');
    setPaidAmount('');
    setCartItems([
      { productId: '', quantity: 1, unitPrice: 0, totalPrice: 0, maxStock: 0, unit: '' },
    ]);
    setModalError('');
    setBillModalOpen(true);
  };

  // Cart item management
  const handleItemProductChange = (index, prodId) => {
    const prod = products.find((p) => p.id === Number(prodId));
    const newItems = [...cartItems];
    if (prod) {
      newItems[index] = {
        ...newItems[index],
        productId: prod.id,
        unitPrice: prod.price,
        maxStock: prod.quantity,
        unit: prod.unit,
        totalPrice: prod.price * newItems[index].quantity,
      };
    } else {
      newItems[index] = {
        productId: '',
        quantity: 1,
        unitPrice: 0,
        totalPrice: 0,
        maxStock: 0,
        unit: '',
      };
    }
    setCartItems(newItems);
  };

  const handleItemQuantityChange = (index, qty) => {
    const numQty = parseInt(qty, 10) || 0;
    const newItems = [...cartItems];
    const item = newItems[index];
    newItems[index] = {
      ...item,
      quantity: numQty,
      totalPrice: (item.unitPrice || 0) * numQty,
    };
    setCartItems(newItems);
  };

  const handleItemPriceChange = (index, price) => {
    const numPrice = parseFloat(price) || 0;
    const newItems = [...cartItems];
    const item = newItems[index];
    newItems[index] = {
      ...item,
      unitPrice: numPrice,
      totalPrice: numPrice * (item.quantity || 1),
    };
    setCartItems(newItems);
  };

  const addCartRow = () => {
    setCartItems([
      ...cartItems,
      { productId: '', quantity: 1, unitPrice: 0, totalPrice: 0, maxStock: 0, unit: '' },
    ]);
  };

  const removeCartRow = (index) => {
    if (cartItems.length === 1) return;
    const updated = cartItems.filter((_, i) => i !== index);
    setCartItems(updated);
  };

  // Calculations
  const calculatedGrandTotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.totalPrice) || 0),
    0
  );
  const numPaid = parseFloat(paidAmount) || 0;
  const calculatedRemainingCredit = Math.max(0, calculatedGrandTotal - numPaid);

  const handleCreatePurchase = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!selectedCustomerId) {
      setModalError('Please select a customer');
      return;
    }

    const validItems = cartItems.filter((i) => i.productId && i.quantity > 0);
    if (validItems.length === 0) {
      setModalError('Please select at least one valid product with quantity > 0');
      return;
    }

    // Aggregate quantities per product across cart rows before checking stock
    const qtyByProduct = new Map();
    for (const item of validItems) {
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + item.quantity);
    }
    for (const [prodId, totalQty] of qtyByProduct.entries()) {
      const prod = products.find((p) => p.id === prodId);
      if (prod && totalQty > prod.quantity) {
        setModalError(
          `Cannot buy ${totalQty} ${prod.unit} of "${prod.name}". Only ${prod.quantity} available in stock.`
        );
        return;
      }
    }

    if (numPaid < 0) {
      setModalError('Paid amount cannot be negative');
      return;
    }
    if (numPaid > calculatedGrandTotal) {
      setModalError('Paid amount cannot exceed the total bill amount');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        customerId: Number(selectedCustomerId),
        items: validItems.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
        paidAmount: numPaid,
        paymentMethod: selectedPaymentMethod,
        notes,
      };

      const created = await purchaseService.create(payload);
      setSuccessMsg(`Purchase bill #${created.billNumber} created successfully!`);
      setBillModalOpen(false);

      // Reload purchases and products (stock updated)
      loadData();

      // Show receipt right away
      setActiveReceipt(created);
      setReceiptOpen(true);

      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to record purchase');
    } finally {
      setSaving(false);
    }
  };

  const handleViewReceipt = (purchase) => {
    setActiveReceipt(purchase);
    setReceiptOpen(true);
  };

  const filtered = purchases.filter(
    (p) =>
      p.billNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.customer?.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.customer?.phone && p.customer.phone.includes(search))
  );

  const columns = [
    {
      header: 'Bill Number',
      key: 'billNumber',
      render: (val, row) => (
        <button className="link-btn-text" onClick={() => handleViewReceipt(row)}>
          <strong>{val}</strong>
        </button>
      ),
    },
    {
      header: 'Customer',
      key: 'customer',
      render: (cust) => (
        <div>
          <div className="font-semibold text-primary">{cust?.name || 'Walk-in'}</div>
          {cust?.phone && <div className="text-muted text-xs">{cust.phone}</div>}
        </div>
      ),
    },
    {
      header: 'Items Count',
      key: 'items',
      render: (items) => (
        <span className="badge badge-info">{items?.length || 0} items</span>
      ),
    },
    {
      header: 'Total Bill',
      key: 'totalAmount',
      render: (val) => <strong>{formatCurrency(val)}</strong>,
    },
    {
      header: 'Paid Amount',
      key: 'paidAmount',
      render: (val) => <span className="text-success">{formatCurrency(val)}</span>,
    },
    {
      header: 'Credit Due',
      key: 'remainingCredit',
      render: (val) => (
        <span className={Number(val) > 0 ? 'text-danger font-bold' : 'text-muted'}>
          {formatCurrency(val)}
        </span>
      ),
    },
    {
      header: 'Payment Mode',
      key: 'paymentMethod',
      render: (val) => <span className="badge badge-info">{val}</span>,
    },
    {
      header: 'Date',
      key: 'purchaseDate',
      render: (val) => formatDateTime(val),
    },
    {
      header: 'Actions',
      key: 'id',
      render: (_, row) => (
        <button
          className="btn btn-sm btn-outline-primary flex-inline-gap"
          onClick={() => handleViewReceipt(row)}
        >
          <Receipt size={14} /> View Bill
        </button>
      ),
    },
  ];

  const selectedCustomerObj = customers.find((c) => c.id === Number(selectedCustomerId));

  return (
    <div className="purchases-page">
      <Header
        title="Purchase & Billing Management"
        subtitle="Create itemized grocery purchases, calculate instant credit balances, and automatically deduct stock."
        actions={
          <button className="btn btn-primary" onClick={openNewBillModal}>
            <Plus size={16} /> Create New Purchase Bill
          </button>
        }
      />

      {successMsg && <div className="alert-box alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-box alert-error">{errorMsg}</div>}

      <Card>
        <div className="table-filter-bar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by Bill #, Customer Name, or Phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-summary">
            Showing <strong>{filtered.length}</strong> of {purchases.length} purchases
          </div>
        </div>

        <Table
          columns={columns}
          data={filtered}
          loading={loading}
          emptyMessage="No purchases recorded yet. Click 'Create New Purchase Bill' to record the first sale."
        />
      </Card>

      {/* New Purchase Bill Modal */}
      <Modal
        isOpen={billModalOpen}
        onClose={() => setBillModalOpen(false)}
        title="🛒 Create New Purchase Bill (POS)"
        maxWidth="750px"
      >
        <form onSubmit={handleCreatePurchase} className="billing-modal-form">
          {modalError && <div className="alert-box alert-error mb-3">{modalError}</div>}

          {/* Customer Selection Row */}
          <div className="billing-customer-section">
            <div className="form-group flex-1">
              <label>Select Customer *</label>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="custom-select"
                required
              >
                <option value="">-- Choose Customer --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone}) - Current Credit: {formatCurrency(c.outstandingCredit)}
                  </option>
                ))}
              </select>
            </div>

            {selectedCustomerObj && (
              <div className="customer-quick-khata">
                <span className="khata-label">Previous Outstanding Khata:</span>
                <strong className={Number(selectedCustomerObj.outstandingCredit) > 0 ? 'text-danger' : 'text-success'}>
                  {formatCurrency(selectedCustomerObj.outstandingCredit)}
                </strong>
              </div>
            )}
          </div>

          {/* Multi-Item Cart */}
          <div className="billing-items-header">
            <h4>Grocery Products</h4>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={addCartRow}
            >
              <Plus size={14} /> Add Another Product
            </button>
          </div>

          <div className="cart-items-table-wrapper">
            <table className="cart-items-table">
              <thead>
                <tr>
                  <th style={{ width: '45%' }}>Product</th>
                  <th style={{ width: '18%' }}>Quantity</th>
                  <th style={{ width: '18%' }}>Unit Price (₹)</th>
                  <th style={{ width: '14%' }}>Total (₹)</th>
                  <th style={{ width: '5%' }}></th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item, index) => (
                  <tr key={index}>
                    <td>
                      <select
                        value={item.productId}
                        onChange={(e) => handleItemProductChange(index, e.target.value)}
                        className="custom-select-sm"
                        required
                      >
                        <option value="">-- Select Product --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.quantity <= 0}>
                            {p.name} ({formatCurrency(p.price)}/{p.unit}) {p.quantity <= 0 ? ' [OUT OF STOCK]' : ` [Stock: ${p.quantity}]`}
                          </option>
                        ))}
                      </select>
                      {item.productId && (
                        <span className="text-xs text-muted">
                          Available: <strong>{item.maxStock} {item.unit}</strong>
                        </span>
                      )}
                    </td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        max={item.maxStock || 9999}
                        value={item.quantity}
                        onChange={(e) => handleItemQuantityChange(index, e.target.value)}
                        className="custom-input-sm"
                        required
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => handleItemPriceChange(index, e.target.value)}
                        className="custom-input-sm"
                        required
                      />
                    </td>
                    <td>
                      <strong>{formatCurrency(item.totalPrice)}</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-icon-danger"
                        onClick={() => removeCartRow(index)}
                        disabled={cartItems.length === 1}
                        title="Remove Item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bill Summary & Payment Settlement */}
          <div className="billing-summary-box">
            <div className="summary-left">
              <div className="form-group">
                <label>Payment Method</label>
                <select
                  value={selectedPaymentMethod}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                  className="custom-select"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                  <option value="Card">Credit / Debit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div className="form-group mt-2">
                <label>Notes / Remarks (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Regular monthly provisions"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="summary-right">
              <div className="calc-row">
                <span>Total Bill Amount:</span>
                <strong className="text-xl">{formatCurrency(calculatedGrandTotal)}</strong>
              </div>

              <div className="calc-row">
                <span>Amount Paid Now (₹):</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={calculatedGrandTotal}
                  placeholder="0.00"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="custom-input paid-input"
                  required
                />
              </div>

              <div className="calc-row highlight-calc">
                <span>Remaining Credit (Khata):</span>
                <strong className={calculatedRemainingCredit > 0 ? 'text-danger' : 'text-success'}>
                  {formatCurrency(calculatedRemainingCredit)}
                </strong>
              </div>

              {selectedCustomerObj && (
                <div className="calc-row text-xs text-muted">
                  <span>New Customer Total Debt will be:</span>
                  <strong className="text-danger">
                    {formatCurrency(
                      (Number(selectedCustomerObj.outstandingCredit) || 0) + calculatedRemainingCredit
                    )}
                  </strong>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setBillModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || calculatedGrandTotal <= 0}
            >
              {saving ? 'Processing Bill...' : 'Complete & Generate Receipt'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Receipt Modal */}
      <ReceiptModal
        isOpen={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        purchase={activeReceipt}
      />
    </div>
  );
};

export default PurchaseManagement;
