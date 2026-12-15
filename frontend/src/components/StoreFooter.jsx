import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ShoppingBag, MapPin, Phone, Mail, Clock, ShieldCheck } from 'lucide-react';

const StoreFooter = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <footer className="sf-footer">
      <div className="sf-container sf-footer-grid">
        <div className="sf-footer-brand-col">
          <div className="sf-footer-brand">
            <div className="sf-brand-mark">
              <ShoppingBag size={20} />
            </div>
            <div>
              <div className="sf-footer-brand-name">Kirana Fresh</div>
              <div className="sf-footer-brand-sub">Modern Neighborhood Supermarket</div>
            </div>
          </div>
          <p className="sf-footer-desc">
            Fresh pantry staples, hand-selected grains, cold-pressed oils, dairy, and household
            essentials—backed by honest pricing and transparent digital Khata billing.
          </p>
          <div className="sf-footer-trust">
            <ShieldCheck size={16} />
            <span>100% Live Store Inventory &amp; Verified Bills</span>
          </div>
        </div>

        <div>
          <h4 className="sf-footer-heading">Storefront</h4>
          <ul className="sf-footer-list">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/shop">Shop All Products</Link></li>
            <li><Link to="/categories">Grocery Categories</Link></li>
            <li><Link to="/cart">Shopping Cart</Link></li>
            <li><Link to="/checkout">Checkout</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="sf-footer-heading">Customer Portal</h4>
          <ul className="sf-footer-list">
            {isAuthenticated ? (
              <>
                <li><Link to={isAdmin ? '/admin' : '/customer'}>{isAdmin ? 'Admin Dashboard' : 'My Dashboard'}</Link></li>
                {!isAdmin && (
                  <>
                    <li><Link to="/customer/purchases">My Orders</Link></li>
                    <li><Link to="/customer/payments">My Payment History</Link></li>
                    <li><Link to="/customer/credit">My Outstanding Credit</Link></li>
                    <li><Link to="/customer/notifications">Notifications</Link></li>
                    <li><Link to="/customer/profile">My Profile</Link></li>
                  </>
                )}
              </>
            ) : (
              <>
                <li><Link to="/login">Customer Sign In</Link></li>
                <li><Link to="/login?mode=register">Create Account</Link></li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h4 className="sf-footer-heading">Visit &amp; Contact</h4>
          <ul className="sf-footer-contact">
            <li>
              <MapPin size={16} />
              <span>12 Market Square, Main Road, Green Park</span>
            </li>
            <li>
              <Phone size={16} />
              <span>+91 98765 43210</span>
            </li>
            <li>
              <Mail size={16} />
              <span>support@kiranafresh.in</span>
            </li>
            <li>
              <Clock size={16} />
              <span>Mon – Sun: 7:00 AM – 10:00 PM</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="sf-footer-bottom">
        <div className="sf-container sf-footer-bottom-inner">
          <span>&copy; {new Date().getFullYear()} Kirana Fresh Supermarket. All rights reserved.</span>
          <span className="sf-payment-pills">
            Accepted at Store &amp; Delivery: Cash &bull; UPI &bull; Card &bull; Bank Transfer
          </span>
        </div>
      </div>
    </footer>
  );
};

export default StoreFooter;
