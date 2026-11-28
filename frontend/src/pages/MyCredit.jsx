import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import { StatCard, Card } from '../components/Cards';
import Loading from '../components/Loading';
import { customerService } from '../services/customerService';
import { purchaseService } from '../services/purchaseService';
import { paymentService } from '../services/paymentService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import {
  Clock,
  CheckCircle,
  ShoppingBag,
  CreditCard,
  AlertCircle,
  HelpCircle,
  QrCode,
} from 'lucide-react';

const MyCredit = () => {
  const { customerId } = useAuth();
  const [customer, setCustomer] = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCreditData = async () => {
    if (!customerId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [cust, purch, pay] = await Promise.all([
        customerService.getById(customerId),
        purchaseService.getByCustomer(customerId),
        paymentService.getByCustomer(customerId),
      ]);
      setCustomer(cust);
      setPurchases(purch || []);
      setPayments(pay || []);
      setError('');
    } catch (err) {
      console.error('Failed to load credit details', err);
      setError('Unable to load your credit ledger. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCreditData();
  }, [customerId]);

  if (loading) {
    return <Loading fullScreen text="Calculating your credit balance..." />;
  }

  if (error) {
    return (
      <div className="alert-box alert-error">
        <span>{error}</span>
        <button className="btn btn-sm btn-secondary" onClick={loadCreditData}>
          Retry
        </button>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="alert-box alert-error">
        Customer credit record not found. Please contact the shop administrator.
      </div>
    );
  }

  const totalPurchases = Number(customer.totalPurchases) || 0;
  const totalPaid = Number(customer.totalPaid) || 0;
  const remainingCredit = Number(customer.outstandingCredit) || 0;

  const paidPercentage = totalPurchases > 0
    ? Math.min(100, Math.round((totalPaid / totalPurchases) * 100))
    : 100;

  return (
    <div className="customer-credit-page">
      <Header
        title="My Credit (Khata) Balance"
        subtitle="Transparent ledger of your grocery store credit, repayments, and outstanding dues."
      />

      {/* 3 Core Stats */}
      <div className="stat-grid-3">
        <StatCard
          title="Total Purchases"
          value={formatCurrency(totalPurchases)}
          icon={ShoppingBag}
          variant="indigo"
          subtext="Total items billed to your account"
        />
        <StatCard
          title="Total Amount Paid"
          value={formatCurrency(totalPaid)}
          icon={CheckCircle}
          variant="emerald"
          subtext="Total amount deposited or paid"
        />
        <StatCard
          title="Remaining Credit / Debt"
          value={formatCurrency(remainingCredit)}
          icon={Clock}
          variant={remainingCredit > 0 ? 'rose' : 'emerald'}
          subtext={remainingCredit > 0 ? 'Outstanding balance to pay' : 'Zero debt! All clear'}
          badge={remainingCredit > 0 ? 'Due' : 'Cleared'}
        />
      </div>

      {/* Credit Progress Banner */}
      <div className="credit-summary-card">
        <div className="credit-card-left">
          <h3>Khata Settlement Status</h3>
          <p className="text-secondary">
            You have paid <strong>{paidPercentage}%</strong> of your all-time grocery bills.
          </p>

          <div className="progress-bar-bg-large mt-3">
            <div
              className={`progress-bar-fill-large ${
                remainingCredit > 0 ? 'bg-amber' : 'bg-emerald'
              }`}
              style={{ width: `${paidPercentage}%` }}
            ></div>
          </div>

          <div className="credit-milestones mt-2">
            <span>₹0 Paid</span>
            <span>{paidPercentage}% Cleared</span>
            <span>{formatCurrency(totalPurchases)} Total</span>
          </div>

          {remainingCredit > 0 ? (
            <div className="alert-box alert-warning mt-4">
              <AlertCircle size={18} />
              <div>
                <strong>Outstanding Balance: {formatCurrency(remainingCredit)}</strong>
                <p className="text-xs">
                  Please pay this amount via UPI or Cash at the shop counter to keep your khata account in good standing.
                </p>
              </div>
            </div>
          ) : (
            <div className="alert-box alert-success mt-4">
              <CheckCircle size={18} />
              <div>
                <strong>All Dues Cleared!</strong>
                <p className="text-xs">Thank you for being a valued customer with zero outstanding balance.</p>
              </div>
            </div>
          )}
        </div>

        {/* UPI Payment Info Box */}
        <div className="credit-card-right">
          <div className="payment-guidance-box">
            <div className="upi-qr-placeholder">
              <QrCode size={48} className="text-primary" />
              <p className="text-xs font-semibold mt-1">Kirana Shop UPI QR</p>
            </div>
            <h4>How to Clear Your Debt</h4>
            <ul className="guidance-list">
              <li>
                <strong>At Counter:</strong> Pay in Cash or Card at the billing counter.
              </li>
              <li>
                <strong>Via UPI:</strong> Send payment to <code>kirana@upi</code> and mention your phone number ({customer.phone}).
              </li>
              <li>
                <strong>Instant Credit:</strong> Once recorded, your remaining balance updates automatically.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bills with Credit History */}
      <div className="mt-4">
        <Card
          title="Purchases with Credit Balances"
          subtitle="Bills where partial payment or credit was recorded"
        >
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Bill #</th>
                  <th>Date</th>
                  <th>Bill Amount</th>
                  <th>Amount Paid</th>
                  <th>Remaining Credit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {purchases.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center' }}>
                      No purchase bills found.
                    </td>
                  </tr>
                ) : (
                  purchases.map((p) => {
                    const isCredit = Number(p.remainingCredit) > 0;
                    return (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.billNumber}</strong>
                        </td>
                        <td>{formatDateTime(p.purchaseDate)}</td>
                        <td>{formatCurrency(p.totalAmount)}</td>
                        <td className="text-success">{formatCurrency(p.paidAmount)}</td>
                        <td>
                          <span className={isCredit ? 'text-danger font-bold' : 'text-muted'}>
                            {formatCurrency(p.remainingCredit)}
                          </span>
                        </td>
                        <td>
                          {isCredit ? (
                            <span className="badge badge-warning">Credit Due</span>
                          ) : (
                            <span className="badge badge-success">Fully Paid</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MyCredit;
