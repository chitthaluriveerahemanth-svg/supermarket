import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Loading from '../components/Loading';
import { authService } from '../services/authService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { User, Phone, Mail, MapPin, Shield, Calendar, CreditCard, ShoppingBag } from 'lucide-react';

const ProfilePage = () => {
  const { user, isAdmin, isCustomer } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await authService.getCurrentUser();
        setProfile(data);
      } catch (err) {
        console.error('Failed to load profile', err);
        setProfile(user);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  if (loading) {
    return <Loading fullScreen text="Loading user profile..." />;
  }

  const p = profile || user;

  return (
    <div className="profile-page">
      <Header
        title="User Account Profile"
        subtitle="Manage personal contact details and review your system account information."
      />

      <div className="profile-grid">
        {/* User Card */}
        <Card className="profile-main-card">
          <div className="profile-avatar-banner">
            <div className="profile-large-avatar">
              <User size={48} />
            </div>
            <div className="profile-name-info">
              <h2>{p?.fullName || p?.username}</h2>
              <span className={`role-pill ${isAdmin ? 'admin-pill' : 'customer-pill'}`}>
                {isAdmin ? 'Store Owner / Admin' : 'Registered Customer'}
              </span>
            </div>
          </div>

          <div className="profile-info-list">
            <div className="profile-info-item">
              <div className="info-icon">
                <Shield size={18} />
              </div>
              <div className="info-text">
                <span className="info-label">Username</span>
                <span className="info-val">@{p?.username}</span>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="info-icon">
                <Phone size={18} />
              </div>
              <div className="info-text">
                <span className="info-label">Phone Number</span>
                <span className="info-val">{p?.phone || 'Not provided'}</span>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="info-icon">
                <Mail size={18} />
              </div>
              <div className="info-text">
                <span className="info-label">Email Address</span>
                <span className="info-val">{p?.email || 'Not provided'}</span>
              </div>
            </div>

            {p?.address && (
              <div className="profile-info-item">
                <div className="info-icon">
                  <MapPin size={18} />
                </div>
                <div className="info-text">
                  <span className="info-label">Address</span>
                  <span className="info-val">{p.address}</span>
                </div>
              </div>
            )}

            <div className="profile-info-item">
              <div className="info-icon">
                <Calendar size={18} />
              </div>
              <div className="info-text">
                <span className="info-label">Member Since</span>
                <span className="info-val">{formatDateTime(p?.createdAt) || 'Active'}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Customer Account Statistics Card */}
        {isCustomer && (
          <Card
            title="Khata Account Overview"
            subtitle="Financial ledger associated with this customer profile"
          >
            <div className="profile-khata-stats">
              <div className="khata-stat-box">
                <ShoppingBag size={20} className="text-primary" />
                <span className="khata-box-label">All-time Purchases</span>
                <strong className="khata-box-val">{formatCurrency(p?.totalPurchases)}</strong>
              </div>

              <div className="khata-stat-box">
                <CreditCard size={20} className="text-success" />
                <span className="khata-box-label">Total Amount Paid</span>
                <strong className="khata-box-val text-success">
                  {formatCurrency(p?.totalPaid)}
                </strong>
              </div>

              <div className="khata-stat-box highlight-box">
                <span className="khata-box-label">Current Outstanding Balance</span>
                <strong
                  className={`khata-box-val text-xl ${
                    Number(p?.outstandingCredit) > 0 ? 'text-danger' : 'text-success'
                  }`}
                >
                  {formatCurrency(p?.outstandingCredit)}
                </strong>
                <span className="text-xs text-muted mt-1">
                  {Number(p?.outstandingCredit) > 0
                    ? 'Payment due to Kirana Shop'
                    : 'Account completely settled'}
                </span>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
