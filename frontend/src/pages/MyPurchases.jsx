import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Table from '../components/Table';
import Loading from '../components/Loading';
import ReceiptModal from '../components/ReceiptModal';
import { purchaseService } from '../services/purchaseService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { ShoppingBag, Search, Receipt } from 'lucide-react';

const MyPurchases = () => {
  const { customerId } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  const fetchPurchases = async () => {
    if (!customerId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await purchaseService.getByCustomer(customerId);
      setPurchases(data || []);
      setError('');
    } catch (err) {
      console.error('Failed to load purchases', err);
      setError('Unable to load your purchase history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, [customerId]);

  const handleViewReceipt = (p) => {
    setSelectedPurchase(p);
    setReceiptOpen(true);
  };

  const filtered = purchases.filter((p) =>
    p.billNumber.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      header: 'Bill #',
      key: 'billNumber',
      render: (val, row) => (
        <button className="link-btn-text" onClick={() => handleViewReceipt(row)}>
          <strong>{val}</strong>
        </button>
      ),
    },
    {
      header: 'Items Purchased',
      key: 'items',
      render: (items) => (
        <span>{items?.map((i) => `${i.productName} (${i.quantity})`).join(', ') || 'Groceries'}</span>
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
      header: 'Remaining Credit',
      key: 'remainingCredit',
      render: (val) => (
        <span className={Number(val) > 0 ? 'text-danger font-bold' : 'text-muted'}>
          {formatCurrency(val)}
        </span>
      ),
    },
    {
      header: 'Payment Method',
      key: 'paymentMethod',
      render: (val) => <span className="badge badge-info">{val}</span>,
    },
    {
      header: 'Purchase Date',
      key: 'purchaseDate',
      render: (val) => formatDateTime(val),
    },
    {
      header: 'Action',
      key: 'id',
      render: (_, row) => (
        <button
          className="btn btn-sm btn-outline-primary flex-inline-gap"
          onClick={() => handleViewReceipt(row)}
        >
          <Receipt size={14} /> View Receipt
        </button>
      ),
    },
  ];

  return (
    <div className="customer-purchases-page">
      <Header
        title="My Purchase Bills"
        subtitle="Complete record of all your grocery purchases from Kirana Super Market."
      />

      {error && (
        <div className="alert-box alert-error">
          <span>{error}</span>
          <button className="btn btn-sm btn-secondary" onClick={fetchPurchases}>
            Retry
          </button>
        </div>
      )}

      <Card>
        <div className="table-filter-bar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by Bill Number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-summary">
            Showing <strong>{filtered.length}</strong> of {purchases.length} bills
          </div>
        </div>

        <Table
          columns={columns}
          data={filtered}
          loading={loading}
          emptyMessage="You have not made any purchases yet."
        />
      </Card>

      <ReceiptModal
        isOpen={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        purchase={selectedPurchase}
      />
    </div>
  );
};

export default MyPurchases;
