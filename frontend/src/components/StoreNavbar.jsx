import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';
import {
  ShoppingBag,
  Search,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Bell,
} from 'lucide-react';

const StoreNavbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileOpen(false);
    setSearchOpen(false);
    if (q) {
      navigate(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/shop');
    }
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const portalPath = isAdmin ? '/admin' : '/customer';

  return (
    <header className="sf-header">
      <div className="sf-nav-wrap">
        <div className="sf-container sf-nav-inner">
          <Link to="/" className="sf-brand" onClick={() => setMobileOpen(false)}>
            <span className="sf-wordmark">
              KIRANA <span className="sf-wordmark-slash">/</span> FRESH
            </span>
          </Link>

          <nav className="sf-nav-links">
            <NavLink to="/" end className={({ isActive }) => `sf-nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/shop" className={({ isActive }) => `sf-nav-link ${isActive ? 'active' : ''}`}>
              Shop
            </NavLink>
            <NavLink to="/categories" className={({ isActive }) => `sf-nav-link ${isActive ? 'active' : ''}`}>
              Categories
            </NavLink>
            {isAuthenticated && (
              <NavLink to={portalPath} className={({ isActive }) => `sf-nav-link ${isActive ? 'active' : ''}`}>
                {isAdmin ? 'Admin' : 'My Account'}
              </NavLink>
            )}
          </nav>

          <div className="sf-nav-actions">
            {searchOpen ? (
              <form onSubmit={handleSearchSubmit} className="sf-inline-search">
                <Search size={15} className="sf-nav-search-icon" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search groceries..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search groceries"
                />
                <button
                  type="button"
                  className="sf-search-close"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                >
                  <X size={14} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                className="sf-icon-btn"
                onClick={() => setSearchOpen(true)}
                title="Search Catalog"
                aria-label="Search Catalog"
              >
                <Search size={18} />
              </button>
            )}

            {isAuthenticated && !isAdmin && (
              <Link to="/customer/notifications" className="sf-icon-btn" title="Notifications">
                <Bell size={18} />
              </Link>
            )}

            <Link to="/cart" className="sf-icon-btn sf-bag-btn" title="Shopping Cart" aria-label="Shopping Cart">
              <ShoppingBag size={18} />
              {itemCount > 0 && <span className="sf-bag-count">{itemCount}</span>}
            </Link>

            {isAuthenticated ? (
              <div className="sf-account-group">
                <Link to={portalPath} className="sf-account-pill" title="Open Dashboard">
                  <LayoutDashboard size={14} />
                  <span>{user?.fullName?.split(' ')[0] || user?.username}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="sf-icon-btn sf-logout-icon"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="sf-auth-nav-group">
                <Link to="/login" className="sf-login-text-link">
                  Log in
                </Link>
                <Link to="/login?mode=register" className="sf-signup-pill">
                  Sign up
                </Link>
              </div>
            )}

            <button
              type="button"
              className="sf-mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="sf-mobile-drawer">
          <div className="sf-container sf-mobile-drawer-inner">
            <form onSubmit={handleSearchSubmit} className="sf-mobile-search">
              <Search size={16} className="sf-nav-search-icon" />
              <input
                type="text"
                placeholder="Search groceries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
            <Link to="/" className="sf-mobile-link" onClick={() => setMobileOpen(false)}>
              Home
            </Link>
            <Link to="/shop" className="sf-mobile-link" onClick={() => setMobileOpen(false)}>
              Shop All Products
            </Link>
            <Link to="/categories" className="sf-mobile-link" onClick={() => setMobileOpen(false)}>
              Grocery Categories
            </Link>
            <Link to="/cart" className="sf-mobile-link" onClick={() => setMobileOpen(false)}>
              Shopping Bag ({itemCount})
            </Link>
            {isAuthenticated ? (
              <>
                <Link to={portalPath} className="sf-mobile-link" onClick={() => setMobileOpen(false)}>
                  {isAdmin ? 'Admin Dashboard' : 'Customer Dashboard'}
                </Link>
                {!isAdmin && (
                  <>
                    <Link to="/customer/purchases" className="sf-mobile-link" onClick={() => setMobileOpen(false)}>
                      My Orders
                    </Link>
                    <Link to="/customer/credit" className="sf-mobile-link" onClick={() => setMobileOpen(false)}>
                      My Credit &amp; Khata
                    </Link>
                    <Link to="/customer/profile" className="sf-mobile-link" onClick={() => setMobileOpen(false)}>
                      My Profile
                    </Link>
                  </>
                )}
                <button type="button" className="sf-mobile-link sf-mobile-logout" onClick={handleLogout}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="sf-mobile-link" onClick={() => setMobileOpen(false)}>
                  Log in
                </Link>
                <Link to="/login?mode=register" className="sf-mobile-link sf-mobile-cta" onClick={() => setMobileOpen(false)}>
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default StoreNavbar;
