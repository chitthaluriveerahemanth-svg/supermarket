import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Table from '../components/Table';
import Loading from '../components/Loading';
import { notificationService } from '../services/notificationService';
import { formatDateTime } from '../utils/formatters';
import { Bell, CheckCheck, Clock, CreditCard, ShoppingBag, Info, AlertTriangle } from 'lucide-react';

const CustomerNotificationsPage = () => {
  const { customerId } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotifications = async () => {
    if (!customerId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await notificationService.getByCustomer(customerId);
      setNotifications(data || []);
      setError('');
    } catch (err) {
      console.error('Failed to load notifications', err);
      setError('Unable to load notifications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [customerId]);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead(customerId);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'CREDIT_DUE':
        return <Clock size={16} className="text-warning" />;
      case 'PAYMENT_RECEIVED':
        return <CreditCard size={16} className="text-success" />;
      case 'PURCHASE':
        return <ShoppingBag size={16} className="text-info" />;
      default:
        return <Info size={16} className="text-primary" />;
    }
  };

  const columns = [
    {
      header: 'Type',
      key: 'type',
      width: '60px',
      render: (val) => getTypeIcon(val),
    },
    {
      header: 'Title & Notification Details',
      key: 'title',
      render: (val, row) => (
        <div>
          <div className="font-semibold text-primary">{val}</div>
          <div className="text-secondary text-sm mt-1">{row.message}</div>
        </div>
      ),
    },
    {
      header: 'Date & Time',
      key: 'createdAt',
      width: '180px',
      render: (val) => formatDateTime(val),
    },
    {
      header: 'Status',
      key: 'isRead',
      width: '120px',
      render: (isRead, row) =>
        isRead ? (
          <span className="text-muted text-xs flex-inline-gap">
            <CheckCheck size={14} className="text-success" /> Read
          </span>
        ) : (
          <button
            className="btn btn-xs btn-outline-primary"
            onClick={() => handleMarkAsRead(row.id)}
          >
            Mark Read
          </button>
        ),
    },
  ];

  return (
    <div className="customer-notifications-page">
      <Header
        title="Store Notifications"
        subtitle="Notifications regarding payments, grocery bills, and credit account updates."
        actions={
          <button className="btn btn-secondary" onClick={handleMarkAllRead}>
            <CheckCheck size={16} /> Mark All Read
          </button>
        }
      />

      {error && (
        <div className="alert-box alert-error">
          <span>{error}</span>
          <button className="btn btn-sm btn-secondary" onClick={fetchNotifications}>
            Retry
          </button>
        </div>
      )}

      <Card>
        <Table
          columns={columns}
          data={notifications}
          loading={loading}
          emptyMessage="No notifications received yet."
        />
      </Card>
    </div>
  );
};

export default CustomerNotificationsPage;
