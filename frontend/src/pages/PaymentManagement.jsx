import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import { Card } from '../components/Cards';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import { paymentService } from '../services/paymentService';
import { customerService } from '../services/customerService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import {
  CreditCard,
  Plus,
  Search,
  CheckCircle,
  User,
  ArrowDownLeft,
  Calendar,
  AlertCircle,
} from 'lucide-react';

const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Payment recording modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const location = useLocation();

  const loadData = async () => {
    try {
      setLoading(true);
      const [payList, custList] = await Promise.all([
        paymentService.getAll(),
        customerService.getAll(),
      ]);
      setPayments(payList || []);
      setCustomers(custList || []);

      // Check query param e.g. /admin/payments?customerId=1
      const params = new URLSearchParams(location.search);
      const custIdParam = params.get('customerId');
      if (custIdParam) {
        const targetCust = custList.find((c) => c.id === Number(custIdParam));
        if (targetCust) {
          openPaymentModalForCustomer(targetCust);
        }
      }
    } catch (err) {
      console.error('Failed to load payment data', err);
      setErrorMsg('Failed to load payment information from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openPaymentModal = () => {
    const defaultCust = customers.find((c) => Number(c.outstandingCredit) > 0) || customers[0];
    setSelectedCustomerId(defaultCust?.id || '');
    setAmount(defaultCust && Number(defaultCust.outstandingCredit) > 0 ? defaultCust.outstandingCredit : '');
    setPaymentMethod('UPI');
    setNotes('');
    setModalError('');
    setModalOpen(true);
  };

  const openPaymentModalForCustomer = (cust) => {
    setSelectedCustomerId(cust.id);
    setAmount(Number(cust.outstandingCredit) > 0 ? cust.outstandingCredit : '');
    setPaymentMethod('UPI');
    setNotes(`Settlement of outstanding balance`);
    setModalError('');
    setModalOpen(true);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setModalError('');

    const numAmount = parseFloat(amount);
    if (!selectedCustomerId) {
      setModalError('Please select a customer');
      return;
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      setModalError('Payment amount must be greater than zero');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        customerId: Number(selectedCustomerId),
        amount: numAmount,
        paymentMethod,
        notes,
      };

      const res = await paymentService.recordPayment(payload);
      setSuccessMsg(
        `Payment of ${formatCurrency(numAmount)} recorded successfully! (Receipt #${res.paymentNumber})`
      );
      setModalOpen(false);
      loadData();
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Error recording payment');
    } finally {
      setSaving(false);
    }
  };

  const filtered = payments.filter(
    (p) =>
      p.paymentNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.customer?.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.customer?.phone && p.customer.phone.includes(search)) ||
      p.paymentMethod.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      header: 'Payment #',
      key: 'paymentNumber',
      render: (val) => <strong>{val}</strong>,
    },
    {
      header: 'Customer',
      key: 'customer',
      render: (cust) => (
        <div>
          <div className="font-semibold text-primary">{cust?.name}</div>
          <div className="text-muted text-xs">{cust?.phone}</div>
        </div>
      ),
    },
    {
      header: 'Amount Paid',
      key: 'amount',
      render: (val) => <strong className="text-success text-base">+{formatCurrency(val)}</strong>,
    },
    {
      header: 'Payment Method',
      key: 'paymentMethod',
      render: (val) => <span className="badge badge-info">{val}</span>,
    },
    {
      header: 'Date & Time',
      key: 'paymentDate',
      render: (val) => formatDateTime(val),
    },
    {
      header: 'Notes / Remarks',
      key: 'notes',
      render: (val) => val || <span className="text-muted text-xs">-</span>,
    },
  ];

  const selectedCustomerObj = customers.find((c) => c.id === Number(selectedCustomerId));
  const customersWithDebt = customers.filter((c) => Number(c.outstandingCredit) > 0);

  return (
    <div className="payments-page">
      <Header
        title="Payment & Credit Settlement"
        subtitle="Record payments received from customers and automatically adjust their outstanding khata balances."
        actions={
          <button className="btn btn-primary" onClick={openPaymentModal}>
            <Plus size={16} /> Record New Payment
          </button>
        }
      />

      {successMsg && <div className="alert-box alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert-box alert-error">{errorMsg}</div>}

      {/* Quick Credit Collection Bar */}
      {customersWithDebt.length > 0 && (
        <Card
          title="Pending Credit Balances"
          subtitle="One-click quick settlement for customers with outstanding debt"
          className="mb-4"
        >
          <div className="debt-chips-container">
            {customersWithDebt.map((c) => (
              <div key={c.id} className="debt-chip">
                <div className="chip-info">
                  <span className="chip-name">{c.name}</span>
                  <span className="chip-amount">{formatCurrency(c.outstandingCredit)}</span>
                </div>
                <button
                  className="btn btn-xs btn-primary"
                  onClick={() => openPaymentModalForCustomer(c)}
                >
                  Collect
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Payment History Table */}
      <Card title="Payment Transaction History">
        <div className="table-filter-bar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by Payment #, Customer, or Payment Method..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-summary">
            Showing <strong>{filtered.length}</strong> of {payments.length} transactions
          </div>
        </div>

        <Table
          columns={columns}
          data={filtered}
          loading={loading}
          emptyMessage="No payments recorded yet. Click 'Record New Payment' to record customer deposits."
        />
      </Card>

      {/* Record Payment Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="💳 Record Customer Payment"
      >
        <form onSubmit={handleRecordPayment} className="modal-form">
          {modalError && <div className="alert-box alert-error mb-3">{modalError}</div>}

          <div className="form-group">
            <label>Select Customer *</label>
            <select
              value={selectedCustomerId}
              onChange={(e) => {
                setSelectedCustomerId(e.target.value);
                const cust = customers.find((c) => c.id === Number(e.target.value));
                if (cust && Number(cust.outstandingCredit) > 0) {
                  setAmount(cust.outstandingCredit);
                }
              }}
              className="custom-select"
              required
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone}) - Outstanding Credit: {formatCurrency(c.outstandingCredit)}
                </option>
              ))}
            </select>
          </div>

          {selectedCustomerObj && (
            <div className="customer-payment-preview-card">
              <div className="preview-row">
                <span>Current Outstanding Debt:</span>
                <strong className={Number(selectedCustomerObj.outstandingCredit) > 0 ? 'text-danger' : 'text-success'}>
                  {formatCurrency(selectedCustomerObj.outstandingCredit)}
                </strong>
              </div>
              <div className="preview-row">
                <span>All-time Purchases:</span>
                <span>{formatCurrency(selectedCustomerObj.totalPurchases)}</span>
              </div>
              <div className="preview-row">
                <span>All-time Paid:</span>
                <span>{formatCurrency(selectedCustomerObj.totalPaid)}</span>
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Payment Amount (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Payment Method *</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="custom-select"
                required
              >
                <option value="UPI">UPI (GPay, PhonePe, Paytm)</option>
                <option value="Cash">Cash</option>
                <option value="Card">Debit / Credit Card</option>
                <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Notes / Transaction ID (Optional)</label>
            <textarea
              rows="2"
              placeholder="e.g. UPI Ref #4392817293, Part payment for monthly groceries"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            ></textarea>
          </div>

          {selectedCustomerObj && amount && (
            <div className="new-credit-calc">
              <span>New Remaining Debt after this payment:</span>
              <strong className="text-success">
                {formatCurrency(
                  Math.max(
                    0,
                    (Number(selectedCustomerObj.outstandingCredit) || 0) - (parseFloat(amount) || 0)
                  )
                )}
              </strong>
            </div>
          )}

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Recording Payment...' : 'Confirm & Save Payment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PaymentManagement;
