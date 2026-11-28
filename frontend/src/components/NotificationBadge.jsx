import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCheck, Clock, AlertTriangle, CreditCard, ShoppingBag, Info } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { formatDateTime } from '../utils/formatters';

const NotificationBadge = ({ customerId = null }) => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      let data = [];
      if (customerId) {
        data = await notificationService.getByCustomer(customerId);
      } else {
        data = await notificationService.getAll();
      }
      setNotifications(data || []);
      const unread = (data || []).filter((n) => !n.isRead).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000); // refresh every 20s
    return () => clearInterval(interval);
  }, [customerId]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id, e) => {
    e.stopPropagation();
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking read', err);
    }
  };

  const handleMarkAll = async () => {
    try {
      await notificationService.markAllAsRead(customerId);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all as read', err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'CREDIT_DUE':
        return <Clock size={16} className="text-warning" />;
      case 'PAYMENT_RECEIVED':
        return <CreditCard size={16} className="text-success" />;
      case 'LOW_STOCK':
        return <AlertTriangle size={16} className="text-danger" />;
      case 'PURCHASE':
        return <ShoppingBag size={16} className="text-info" />;
      default:
        return <Info size={16} className="text-primary" />;
    }
  };

  return (
    <div className="notification-bell-container" ref={dropdownRef}>
      <button
        className="notification-bell-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="notification-counter">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-dropdown-header">
            <h4>Notifications {unreadCount > 0 && `(${unreadCount} new)`}</h4>
            {unreadCount > 0 && (
              <button className="mark-all-btn" onClick={handleMarkAll}>
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>

          <div className="notification-dropdown-list">
            {notifications.length === 0 ? (
              <div className="notification-empty">No notifications yet</div>
            ) : (
              notifications.slice(0, 8).map((n) => (
                <div
                  key={n.id}
                  className={`notification-item ${!n.isRead ? 'unread' : ''}`}
                  onClick={(e) => !n.isRead && handleMarkAsRead(n.id, e)}
                >
                  <div className="notification-icon">{getIcon(n.type)}</div>
                  <div className="notification-content">
                    <p className="notification-title">{n.title}</p>
                    <p className="notification-msg">{n.message}</p>
                    <span className="notification-time">{formatDateTime(n.createdAt)}</span>
                  </div>
                  {!n.isRead && (
                    <span className="unread-dot" title="Unread"></span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBadge;
