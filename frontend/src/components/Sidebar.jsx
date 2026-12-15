import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  CreditCard,
  Bell,
  User,
  ShoppingBag,
  Clock,
  Sparkles,
  Store,
} from 'lucide-react';

const Sidebar = ({ isOpen, onCloseMobile }) => {
  const { isAdmin, isCustomer } = useAuth();

  const adminNavItems = [
    { label: 'Admin Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Products & Stock', path: '/admin/products', icon: Package },
    { label: 'Purchases (Billing)', path: '/admin/purchases', icon: ShoppingCart },
    { label: 'Payments & Credit', path: '/admin/payments', icon: CreditCard },
    { label: 'Send Notifications', path: '/admin/notifications', icon: Bell },
    { label: 'My Profile', path: '/admin/profile', icon: User },
    { label: 'Storefront Home', path: '/', icon: Store },
  ];

  const customerNavItems = [
    { label: 'Customer Dashboard', path: '/customer', icon: LayoutDashboard },
    { label: 'Shop Groceries', path: '/customer/products', icon: Package },
    { label: 'Shopping Cart', path: '/cart', icon: ShoppingCart },
    { label: 'My Orders', path: '/customer/purchases', icon: ShoppingBag },
    { label: 'My Payments', path: '/customer/payments', icon: CreditCard },
    { label: 'My Credit / Debt', path: '/customer/credit', icon: Clock },
    { label: 'Notifications', path: '/customer/notifications', icon: Bell },
    { label: 'My Profile', path: '/customer/profile', icon: User },
    { label: 'Storefront Home', path: '/', icon: Store },
  ];

  const navItems = isAdmin ? adminNavItems : customerNavItems;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="sidebar-mobile-backdrop" onClick={onCloseMobile}></div>}

      <aside className={`main-sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-section-title">
          {isAdmin ? 'ADMINISTRATION' : 'CUSTOMER PORTAL'}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin' || item.path === '/customer'}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
                onClick={onCloseMobile}
              >
                <div className="link-icon">
                  <Icon size={19} />
                </div>
                <span className="link-label">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer-card">
          <div className="footer-card-inner">
            <div className="footer-card-icon">
              <Sparkles size={18} />
            </div>
            <div>
              <p className="footer-card-title">Kirana Smart POS</p>
              <p className="footer-card-sub">Instant Billing & Khata</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
