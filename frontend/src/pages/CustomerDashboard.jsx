import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { StatCard, Card } from '../components/Cards';
import Table from '../components/Table';
import Loading from '../components/Loading';
import ReceiptModal from '../components/ReceiptModal';
import { dashboardService } from '../services/dashboardService';
import { notificationService } from '../services/notificationService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import {
  ShoppingBag,
  CreditCard,
  Clock,
  CheckCircle,
  Bell,
  Package,
  Receipt,
  User,
  AlertCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const CustomerDashboard = () => {
  const { user, customerId } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Receipt modal
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);

  const fetchCustomerDashboard = async () => {
    if (!customerId) {
      setError('No customer account is linked to this login. Please contact the shop owner.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await dashboardService.getCustomerDashboard(customerId);
      setData(res);
      setError('');
    } catch (err) {
      console.error('Failed to load customer dashboard', err);
      setError('Unable to load customer dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerDashboard();
  }, [customerId]);

  const handleViewReceipt = (purchase) => {
    setSelectedPurchase(purchase);
    setReceiptOpen(true);
  };

  const handleMarkNotificationRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true } : n
        ),
      }));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <Loading fullScreen text="Loading your customer portal..." />;
  }

  if (error || !data) {
    return (
      <div className="alert-box alert-error">
        <p>{error || 'Customer data unavailable.'}</p>
        <button className="btn btn-secondary mt-2" onClick={fetchCustomerDashboard}>
          Retry
        </button>
      </div>
    );
  }

  const customerName = data.customer?.name || user?.fullName || 'Customer';
  const remainingCredit = Number(data.remainingCredit) || 0;

  const recentPurchaseColumns = [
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
      header: 'Items',
      key: 'items',
      render: (items) => (
        <span className="text-secondary">
          {items?.map((i) => i.productName || i.product?.name).join(', ') || 'Grocery items'}
        </span>
      ),
    },
    {
      header: 'Total Bill',
      key: 'totalAmount',
      render: (val) => <strong>{formatCurrency(val)}</strong>,
    },
    {
      header: 'Amount Paid',
      key: 'paidAmount',
      render: (val) => <span className="text-success">{formatCurrency(val)}</span>,
    },
    {
      header: 'Credit Balance',
      key: 'remainingCredit',
      render: (val) => (
        <span className={Number(val) > 0 ? 'text-danger font-bold' : 'text-muted'}>
          {formatCurrency(val)}
        </span>
      ),
    },
    {
      header: 'Date',
      key: 'purchaseDate',
      render: (val) => formatDateTime(val),
    },
    {
      header: 'Action',
      key: 'id',
      render: (_, row) => (
        <button
          className="btn-icon"
          title="View Receipt"
          onClick={() => handleViewReceipt(row)}
        >
          <Receipt size={16} />
        </button>
      ),
    },
  ];

  const paymentColumns = [
    {
      header: 'Payment #',
      key: 'paymentNumber',
      render: (val) => <strong>{val}</strong>,
    },
    {
      header: 'Amount Paid',
      key: 'amount',
      render: (val) => <strong className="text-success">+{formatCurrency(val)}</strong>,
    },
    {
      header: 'Method',
      key: 'paymentMethod',
      render: (val) => <span className="badge badge-info">{val}</span>,
    },
    {
      header: 'Date',
      key: 'paymentDate',
      render: (val) => formatDateTime(val),
    },
    {
      header: 'Notes',
      key: 'notes',
      render: (val) => val || '-',
    },
  ];

  const purchasedItemColumns = [
    {
      header: 'Item Name',
      key: 'productName',
      render: (val) => <strong>{val}</strong>,
    },
    {
      header: 'Quantity',
      key: 'quantity',
      render: (val, row) => `${val} ${row.product?.unit || 'unit'}`,
    },
    {
      header: 'Unit Price',
      key: 'unitPrice',
      render: (val) => formatCurrency(val),
    },
    {
      header: 'Total',
      key: 'totalPrice',
      render: (val) => <strong>{formatCurrency(val)}</strong>,
    },
  ];

  return (
    <div className="customer-dashboard-page">
      <div className="welcome-banner">
        <div className="welcome-content">
          <span className="welcome-tag">Customer Account</span>
          <h1 className="welcome-title">Welcome back, {customerName}!</h1>
          <p className="welcome-subtitle">
            Here is your live grocery purchase history, payment record, and khata balance.
          </p>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            <Link to="/shop" className="btn btn-sm" style={{ background: '#ffffff', color: '#1b4332' }}>
              <Package size={15} /> Shop Groceries
            </Link>
            <Link to="/cart" className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.16)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)' }}>
              View Cart
            </Link>
          </div>
        </div>
        <div className="welcome-khata-badge">
          <span>Remaining Credit (Khata):</span>
          <h2 className={remainingCredit > 0 ? 'text-danger' : 'text-success'}>
            {formatCurrency(remainingCredit)}
          </h2>
          {remainingCredit > 0 ? (
            <p className="text-xs text-danger-dark">Please settle balance with shop owner</p>
          ) : (
            <p className="text-xs text-success-dark">All bills settled!</p>
          )}
        </div>
      </div>

      {/* 3 Core Stats Requested by User Prompt */}
      <div className="stat-grid-3">
        <StatCard
          title="Total Purchases"
          value={formatCurrency(data.totalPurchases)}
          icon={ShoppingBag}
          variant="indigo"
          subtext="Lifetime grocery shopping"
        />
        <StatCard
          title="Total Paid"
          value={formatCurrency(data.totalPaid)}
          icon={CheckCircle}
          variant="emerald"
          subtext="Payments cleared to date"
        />
        <StatCard
          title="Remaining Credit"
          value={formatCurrency(data.remainingCredit)}
          icon={Clock}
          variant={remainingCredit > 0 ? 'rose' : 'emerald'}
          subtext={remainingCredit > 0 ? 'Outstanding balance to pay' : 'Zero debt'}
          badge={remainingCredit > 0 ? 'Credit Due' : 'Cleared'}
        />
      </div>

      {/* Notifications from Shop Owner */}
      {data.notifications && data.notifications.length > 0 && (
        <Card
          title="Notifications from Shop Owner"
          subtitle="Updates regarding your credit balance, received payments, and shop notices"
          className="mb-4"
        >
          <div className="customer-notification-cards">
            {data.notifications.map((n) => (
              <div
                key={n.id}
                className={`cust-notif-box ${!n.isRead ? 'unread' : ''}`}
                onClick={() => !n.isRead && handleMarkNotificationRead(n.id)}
              >
                <div className="cust-notif-header">
                  <div className="cust-notif-title-area">
                    <Bell size={16} className="text-primary" />
                    <strong>{n.title}</strong>
                  </div>
                  <span className="text-xs text-muted">{formatDateTime(n.createdAt)}</span>
                </div>
                <p className="cust-notif-body">{n.message}</p>
                {!n.isRead && (
                  <span className="badge badge-warning text-xs mt-2 inline-block">
                    New Notification
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Recent Purchases & Payments */}
      <div className="dashboard-tables-grid">
        <Card
          title="Recent Purchases"
          subtitle="Your latest grocery purchase bills"
          action={
            <Link to="/customer/purchases" className="btn btn-sm btn-link">
              View All Bills
            </Link>
          }
        >
          <Table
            columns={recentPurchaseColumns}
            data={data.recentPurchases || []}
            emptyMessage="No purchases recorded yet."
          />
        </Card>

        <Card
          title="Recent Payments"
          subtitle="Your payment history made to the shop"
          action={
            <Link to="/customer/payments" className="btn btn-sm btn-link">
              All Payments
            </Link>
          }
        >
          <Table
            columns={paymentColumns}
            data={data.paymentHistory || []}
            emptyMessage="No payments recorded yet."
          />
        </Card>
      </div>

      {/* Purchased Items List */}
      <div className="mt-4">
        <Card
          title="Purchased Grocery Items"
          subtitle="Itemized breakdown of recent products you bought"
        >
          <Table
            columns={purchasedItemColumns}
            data={data.purchasedItems || []}
            emptyMessage="No itemized grocery purchases found."
          />
        </Card>
      </div>

      {/* Printable Receipt Modal */}
      <ReceiptModal
        isOpen={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        purchase={selectedPurchase}
      />
    </div>
  );
};

export default CustomerDashboard;
