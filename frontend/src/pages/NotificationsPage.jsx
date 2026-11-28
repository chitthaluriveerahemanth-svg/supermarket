import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import { notificationService } from '../services/notificationService';
import { customerService } from '../services/customerService';
import { formatDateTime } from '../utils/formatters';
import {
  Bell,
  Plus,
  Send,
  CheckCheck,
  Clock,
  CreditCard,
  AlertTriangle,
  Info,
  ShoppingBag,
} from 'lucide-react';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('GENERAL');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [notifs, custs] = await Promise.all([
        notificationService.getAll(),
        customerService.getAll(),
      ]);
      setNotifications(notifs || []);
      setCustomers(custs || []);
    } catch (err) {
      console.error('Failed to load notifications', err);
      setErrorMsg('Failed to load notifications from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openSendModal = () => {
    setSelectedCustomerId('');
    setTitle('');
    setMessage('');
    setType('CREDIT_DUE');
    setModalError('');
    setModalOpen(true);
  };

  // Quick Templates
  const applyTemplate = (templateType) => {
    const cust = customers.find((c) => c.id === Number(selectedCustomerId));
    const debt = cust ? `₹${cust.outstandingCredit}` : '₹1,500';
    const name = cust ? cust.name : 'Customer';

    if (templateType === 'CREDIT_REMINDER') {
      setTitle('Outstanding Balance Reminder');
      setMessage(`Dear ${name}, your current outstanding balance is ${debt}. Please make the payment at your earliest convenience.`);
      setType('CREDIT_DUE');
    } else if (templateType === 'PAYMENT_RECEIVED') {
      setTitle('Payment Received With Thanks');
      setMessage(`Dear ${name}, your payment has been received successfully. Thank you for your prompt settlement!`);
      setType('PAYMENT_RECEIVED');
    } else if (templateType === 'DISCOUNT') {
      setTitle('Special Kirana Shop Weekend Offer');
      setMessage(`Enjoy exciting discounts on premium Basmati Rice, Atta, and Cooking Oils this weekend! Visit us today.`);
      setType('GENERAL');
    }
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    setModalError('');
    setSaving(true);
    try {
      const payload = {
        customerId: selectedCustomerId ? Number(selectedCustomerId) : null,
        title,
        message,
        type,
      };

      await notificationService.create(payload);
      setSuccessMsg('Notification sent successfully to customer!');
      setModalOpen(false);
      loadData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Error sending notification');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead(null);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all read', err);
    }
  };

  const getTypeBadge = (notifType) => {
    switch (notifType) {
      case 'CREDIT_DUE':
        return (
          <span className="badge badge-warning flex-inline-gap">
            <Clock size={12} /> Credit Due
          </span>
        );
      case 'PAYMENT_RECEIVED':
        return (
          <span className="badge badge-success flex-inline-gap">
            <CreditCard size={12} /> Payment Received
          </span>
        );
      case 'LOW_STOCK':
        return (
          <span className="badge badge-danger flex-inline-gap">
            <AlertTriangle size={12} /> Low Stock Alert
          </span>
        );
      case 'PURCHASE':
        return (
          <span className="badge badge-info flex-inline-gap">
            <ShoppingBag size={12} /> Purchase Bill
          </span>
        );
      default:
        return (
          <span className="badge badge-info flex-inline-gap">
            <Info size={12} /> General
          </span>
        );
    }
  };

  const columns = [
    {
      header: 'Type',
      key: 'type',
      render: (val) => getTypeBadge(val),
    },
    {
      header: 'Title & Message',
      key: 'title',
      render: (val, row) => (
        <div>
          <div className="font-semibold text-primary">{val}</div>
          <div className="text-secondary text-sm">{row.message}</div>
        </div>
      ),
    },
    {
      header: 'Recipient',
      key: 'customer',
      render: (cust) =>
        cust ? (
          <div>
            <strong>{cust.name}</strong>
            <div className="text-muted text-xs">{cust.phone}</div>
          </div>
        ) : (
          <span className="badge badge-info">Store Broadcast (All)</span>
        ),
    },
    {
      header: 'Date & Time',
      key: 'createdAt',
      render: (val) => formatDateTime(val),
    },
    {
      header: 'Status',
      key: 'isRead',
      render: (val, row) =>
        val ? (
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
    <div className="notifications-page">
      <Header
        title="Notification System"
        subtitle="Broadcast shop announcements, payment receipts, and send outstanding credit reminders to customers."
        actions={
          <div className="header-action-group">
            <button className="btn btn-secondary" onClick={handleMarkAllRead}>
              <CheckCheck size={16} /> Mark All Read
            </button>
            <button className="btn btn-primary" onClick={openSendModal}>
              <Send size={16} /> Send Custom Notification
            </button>
          </div>
        }
      />

      {successMsg && <div className="alert-box alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-box alert-error">{errorMsg}</div>}

      <Card title="All Shop Notifications">
        <Table
          columns={columns}
          data={notifications}
          loading={loading}
          emptyMessage="No notifications found."
        />
      </Card>

      {/* Send Notification Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="📢 Send Notification to Customer"
      >
        <form onSubmit={handleSendNotification} className="modal-form">
          {modalError && <div className="alert-box alert-error mb-3">{modalError}</div>}

          <div className="form-group">
            <label>Recipient Customer</label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="custom-select"
            >
              <option value="">-- All Customers (Store Broadcast) --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone}) - Outstanding Credit: ₹{c.outstandingCredit}
                </option>
              ))}
            </select>
          </div>

          <div className="quick-template-bar">
            <span>Quick Templates:</span>
            <button
              type="button"
              className="template-pill"
              onClick={() => applyTemplate('CREDIT_REMINDER')}
            >
              💳 Credit Due Notice
            </button>
            <button
              type="button"
              className="template-pill"
              onClick={() => applyTemplate('PAYMENT_RECEIVED')}
            >
              ✅ Payment Received
            </button>
            <button
              type="button"
              className="template-pill"
              onClick={() => applyTemplate('DISCOUNT')}
            >
              🎉 Special Offer
            </button>
          </div>

          <div className="form-row mt-3">
            <div className="form-group flex-2">
              <label>Notification Title *</label>
              <input
                type="text"
                placeholder="e.g. Outstanding Balance Reminder"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group flex-1">
              <label>Category *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="custom-select"
              >
                <option value="CREDIT_DUE">Credit Due</option>
                <option value="PAYMENT_RECEIVED">Payment Received</option>
                <option value="GENERAL">General Message</option>
                <option value="PURCHASE">Purchase Update</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Message Content *</label>
            <textarea
              rows="4"
              placeholder="Write the message that the customer will see in their dashboard..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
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
              {saving ? 'Sending...' : 'Send Notification'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default NotificationsPage;
