import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import { customerService } from '../services/customerService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { Users, Plus, Edit2, Trash2, Search, Phone, Mail, MapPin, CreditCard, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await customerService.getAll();
      setCustomers(data || []);
      setErrorMsg('');
    } catch (err) {
      console.error('Failed to fetch customers', err);
      setErrorMsg('Failed to load customers from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const openCreateModal = () => {
    setIsEdit(false);
    setCurrentId(null);
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setUsername('');
    setPassword('');
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (cust) => {
    setIsEdit(true);
    setCurrentId(cust.id);
    setName(cust.name || '');
    setPhone(cust.phone || '');
    setEmail(cust.email || '');
    setAddress(cust.address || '');
    setUsername(cust.user?.username || '');
    setPassword('');
    setModalError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      const payload = {
        name,
        phone,
        email,
        address,
        username: username || undefined,
        password: password || undefined,
      };

      if (isEdit) {
        await customerService.update(currentId, payload);
        setSuccessMsg('Customer updated successfully!');
      } else {
        await customerService.create(payload);
        setSuccessMsg('Customer added successfully!');
      }
      setModalOpen(false);
      fetchCustomers();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Error saving customer.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name, credit) => {
    if (credit && Number(credit) > 0) {
      alert(`Cannot delete ${name} because they have an outstanding credit balance of ${formatCurrency(credit)}.`);
      return;
    }
    if (window.confirm(`Are you sure you want to delete customer "${name}"?`)) {
      try {
        await customerService.delete(id);
        setSuccessMsg('Customer deleted successfully!');
        fetchCustomers();
        setTimeout(() => setSuccessMsg(''), 3000);
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete customer.');
      }
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.email && c.email.toLowerCase().includes(search.toLowerCase()))
  );

  const columns = [
    {
      header: 'ID',
      key: 'id',
      width: '60px',
    },
    {
      header: 'Customer Details',
      key: 'name',
      render: (val, row) => (
        <div>
          <div className="font-semibold text-primary">{val}</div>
          <div className="text-muted text-xs flex-inline-gap">
            <Phone size={12} /> {row.phone}
            {row.email && (
              <>
                <span>•</span>
                <Mail size={12} /> {row.email}
              </>
            )}
          </div>
          {row.address && (
            <div className="text-muted text-xs flex-inline-gap mt-1">
              <MapPin size={12} /> {row.address}
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Login Account',
      key: 'user',
      render: (user) =>
        user ? (
          <span className="badge badge-success">@{user.username}</span>
        ) : (
          <span className="badge badge-info">No Login</span>
        ),
    },
    {
      header: 'Total Purchases',
      key: 'totalPurchases',
      render: (val) => formatCurrency(val),
    },
    {
      header: 'Total Paid',
      key: 'totalPaid',
      render: (val) => <span className="text-success">{formatCurrency(val)}</span>,
    },
    {
      header: 'Outstanding Credit',
      key: 'outstandingCredit',
      render: (val) => (
        <span className={Number(val) > 0 ? 'text-danger font-bold' : 'text-muted'}>
          {formatCurrency(val)}
        </span>
      ),
    },
    {
      header: 'Actions',
      key: 'id',
      render: (_, row) => (
        <div className="table-actions-group">
          <Link
            to={`/admin/purchases?customerId=${row.id}`}
            className="btn-icon"
            title="Create Bill for Customer"
          >
            <ShoppingCart size={15} />
          </Link>
          <Link
            to={`/admin/payments?customerId=${row.id}`}
            className="btn-icon text-success"
            title="Record Payment / Collect Credit"
          >
            <CreditCard size={15} />
          </Link>
          <button
            className="btn-icon text-primary"
            onClick={() => openEditModal(row)}
            title="Edit Customer"
          >
            <Edit2 size={15} />
          </button>
          <button
            className="btn-icon text-danger"
            onClick={() => handleDelete(row.id, row.name, row.outstandingCredit)}
            title="Delete Customer"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="customers-page">
      <Header
        title="Customer Management"
        subtitle="Manage customer records, credit accounts, and linked customer login credentials."
        actions={
          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} /> Add New Customer
          </button>
        }
      />

      {successMsg && <div className="alert-box alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-box alert-error">{errorMsg}</div>}

      <Card>
        <div className="table-filter-bar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by name, phone, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-summary">
            Showing <strong>{filtered.length}</strong> of {customers.length} customers
          </div>
        </div>

        <Table
          columns={columns}
          data={filtered}
          loading={loading}
          emptyMessage="No customers found. Click 'Add New Customer' to register one."
        />
      </Card>

      {/* Add / Edit Customer Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isEdit ? 'Edit Customer Information' : 'Add New Customer'}
      >
        <form onSubmit={handleSubmit} className="modal-form">
          {modalError && <div className="alert-box alert-error mb-3">{modalError}</div>}

          <div className="form-group">
            <label>Customer Name *</label>
            <input
              type="text"
              placeholder="Full name (e.g. Ramesh Kumar)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Address / Ward</label>
            <textarea
              rows="2"
              placeholder="Delivery or street address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            ></textarea>
          </div>

          <div className="form-sub-header">
            <h4>Customer Portal Login (Optional)</h4>
            <p className="text-xs text-muted">
              Enable customer to login to their dashboard to check their purchases and credit balance.
            </p>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Username for login"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>{isEdit ? 'New Password (Optional)' : 'Password'}</label>
              <input
                type="password"
                placeholder={isEdit ? 'Leave blank to keep same' : 'Password (min 6 chars)'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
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
              {saving ? 'Saving...' : isEdit ? 'Update Customer' : 'Create Customer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CustomerManagement;
