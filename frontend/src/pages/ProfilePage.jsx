import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Loading from '../components/Loading';
import { authService } from '../services/authService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Shield,
  Calendar,
  CreditCard,
  ShoppingBag,
  Edit3,
  Save,
  X,
} from 'lucide-react';

const ProfilePage = () => {
  const { user, isAdmin, isCustomer, updateUserProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await authService.getCurrentUser();
        setProfile(data);
        setFullName(data?.fullName || '');
        setEmail(data?.email || '');
        setPhone(data?.phone || '');
        setAddress(data?.address || '');
      } catch (err) {
        console.error('Failed to load profile', err);
        setProfile(user);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!fullName.trim()) {
      setErrorMsg('Full name is required.');
      return;
    }
    setSaving(true);
    try {
      const updated = await updateUserProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      setProfile(updated);
      setEditing(false);
      setSuccessMsg('Profile updated successfully.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to update profile right now.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loading fullScreen text="Loading user profile..." />;
  }

  const p = profile || user;

  return (
    <div className="profile-page">
      <Header
        title="My Profile & Account"
        subtitle="Manage your personal contact details, delivery address, and review your Khata ledger."
        actions={
          !editing && (
            <button type="button" className="btn btn-primary" onClick={() => setEditing(true)}>
              <Edit3 size={16} /> Edit Profile
            </button>
          )
        }
      />

      {errorMsg && <div className="alert-box alert-error mb-4">{errorMsg}</div>}
      {successMsg && <div className="alert-box alert-success mb-4">{successMsg}</div>}

      <div className="profile-grid">
        <Card className="profile-main-card">
          <div className="profile-avatar-banner">
            <div className="profile-large-avatar">
              <User size={44} />
            </div>
            <div className="profile-name-info">
              <h2>{p?.fullName || p?.username}</h2>
              <span className={`role-pill ${isAdmin ? 'admin-pill' : 'customer-pill'}`}>
                {isAdmin ? 'Store Owner / Admin' : 'Registered Customer'}
              </span>
            </div>
          </div>

          {editing ? (
            <form onSubmit={handleSaveProfile} className="auth-form">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              {isCustomer && (
                <div className="form-group">
                  <label>Delivery Address</label>
                  <textarea
                    rows="2"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House/Flat No., Street, Area"
                  />
                </div>
              )}
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditing(false);
                    setErrorMsg('');
                    setFullName(p?.fullName || '');
                    setEmail(p?.email || '');
                    setPhone(p?.phone || '');
                    setAddress(p?.address || '');
                  }}
                >
                  <X size={16} /> Cancel
                </button>
              </div>
            </form>
          ) : (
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

              {isCustomer && (
                <div className="profile-info-item">
                  <div className="info-icon">
                    <MapPin size={18} />
                  </div>
                  <div className="info-text">
                    <span className="info-label">Delivery Address</span>
                    <span className="info-val">{p?.address || 'Not provided yet'}</span>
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
          )}
        </Card>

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
                    ? 'Payment due to Kirana Fresh'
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
