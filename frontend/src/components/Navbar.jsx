import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import NotificationBadge from './NotificationBadge';
import { Store, LogOut, User, Menu } from 'lucide-react';

const Navbar = ({ onToggleSidebar }) => {
  const { user, isAdmin, isCustomer, customerId, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <header className="main-navbar">
      <div className="navbar-left">
        <button
          className="sidebar-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          <Menu size={22} />
        </button>
        <Link to={isAdmin ? '/admin' : '/customer'} className="navbar-brand">
          <div className="brand-icon">
            <Store size={22} />
          </div>
          <div className="brand-text">
            <span className="brand-name">KIRANA SHOP</span>
            <span className="brand-tag">Super Market System</span>
          </div>
        </Link>
      </div>

      <div className="navbar-right">
        {/* Role Badge */}
        <span className={`role-pill ${isAdmin ? 'admin-pill' : 'customer-pill'}`}>
          {isAdmin ? 'ADMIN' : 'CUSTOMER'}
        </span>

        {/* Notifications */}
        <NotificationBadge customerId={isCustomer ? customerId : null} />

        {/* User Profile info */}
        <div className="user-dropdown-area">
          <Link
            to={isAdmin ? '/admin/profile' : '/customer/profile'}
            className="user-profile-trigger"
            title="View Profile"
          >
            <div className="user-avatar">{getInitials(user?.fullName || user?.username)}</div>
            <div className="user-details hide-mobile">
              <span className="user-fullname">{user?.fullName || user?.username}</span>
              <span className="user-subrole">{user?.phone || user?.email || 'User'}</span>
            </div>
          </Link>

          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <LogOut size={18} />
            <span className="hide-mobile">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
