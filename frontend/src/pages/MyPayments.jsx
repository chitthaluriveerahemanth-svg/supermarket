import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Table from '../components/Table';
import Loading from '../components/Loading';
import { paymentService } from '../services/paymentService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { CreditCard, Search } from 'lucide-react';

const MyPayments = () => {
  const { customerId } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchPayments = async () => {
    if (!customerId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await paymentService.getByCustomer(customerId);
      setPayments(data || []);
      setError('');
    } catch (err) {
      console.error('Failed to load payments', err);
      setError('Unable to load your payment history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [customerId]);

  const filtered = payments.filter(
    (p) =>
      p.paymentNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.paymentMethod.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      header: 'Payment #',
      key: 'paymentNumber',
      render: (val) => <strong>{val}</strong>,
    },
    {
      header: 'Amount Paid',
      key: 'amount',
      render: (val) => <strong className="text-success text-base">+{formatCurrency(val)}</strong>,
    },
    {
      header: 'Payment Method',
      key: 'paymentMethod',
      render: (val) => <span className="badge badge-info">{val}</span>,
    },
    {
      header: 'Payment Date',
      key: 'paymentDate',
      render: (val) => formatDateTime(val),
    },
    {
      header: 'Notes / Remarks',
      key: 'notes',
      render: (val) => val || '-',
    },
  ];

  return (
    <div className="customer-payments-page">
      <Header
        title="My Payment History"
        subtitle="Receipts of all payments made towards your grocery purchases and credit clearance."
      />

      {error && (
        <div className="alert-box alert-error">
          <span>{error}</span>
          <button className="btn btn-sm btn-secondary" onClick={fetchPayments}>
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
              placeholder="Search by Payment Number or Method..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-summary">
            Showing <strong>{filtered.length}</strong> of {payments.length} payments
          </div>
        </div>

        <Table
          columns={columns}
          data={filtered}
          loading={loading}
          emptyMessage="No payments recorded yet."
        />
      </Card>
    </div>
  );
};

export default MyPayments;
