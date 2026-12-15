import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import { StatCard, Card } from '../components/Cards';
import Table from '../components/Table';
import Loading from '../components/Loading';
import ReceiptModal from '../components/ReceiptModal';
import { dashboardService } from '../services/dashboardService';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import {
  Users,
  Package,
  DollarSign,
  TrendingUp,
  CreditCard,
  AlertTriangle,
  ShoppingCart,
  PlusCircle,
  Eye,
  CheckCircle,
  ArrowUpRight,
  Receipt,
} from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getAdminDashboard();
      setData(res);
      setError('');
    } catch (err) {
      console.error('Failed to load admin dashboard', err);
      setError('Failed to load dashboard data. Please make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleViewReceipt = (purchase) => {
    setSelectedPurchase(purchase);
    setReceiptOpen(true);
  };

  if (loading) {
    return <Loading fullScreen text="Loading Shop Dashboard..." />;
  }

  if (error) {
    return (
      <div className="alert-box alert-error">
        <p>{error}</p>
        <button className="btn btn-secondary mt-2" onClick={fetchDashboardData}>
          Retry
        </button>
      </div>
    );
  }

  const recentPurchaseColumns = [
    {
      header: 'Bill #',
      key: 'billNumber',
      render: (val, row) => (
        <button className="link-btn-text" onClick={() => handleViewReceipt(row)}>
          <strong>{val}</strong>
        </button>
      ),
    },
    {
      header: 'Customer',
      key: 'customer',
      render: (cust) => cust?.name || 'Walk-in',
    },
    {
      header: 'Total',
      key: 'totalAmount',
      render: (val) => formatCurrency(val),
    },
    {
      header: 'Paid',
      key: 'paidAmount',
      render: (val) => <span className="text-success">{formatCurrency(val)}</span>,
    },
    {
      header: 'Credit Due',
      key: 'remainingCredit',
      render: (val) => (
        <span className={Number(val) > 0 ? 'text-danger font-bold' : 'text-muted'}>
          {formatCurrency(val)}
        </span>
      ),
    },
    {
      header: 'Date',
      key: 'purchaseDate',
      render: (val) => formatDateTime(val),
    },
    {
      header: 'Action',
      key: 'id',
      render: (_, row) => (
        <button
          className="btn-icon"
          title="View Receipt"
          onClick={() => handleViewReceipt(row)}
        >
          <Receipt size={16} />
        </button>
      ),
    },
  ];

  const recentPaymentColumns = [
    {
      header: 'Payment #',
      key: 'paymentNumber',
    },
    {
      header: 'Customer',
      key: 'customer',
      render: (cust) => cust?.name,
    },
    {
      header: 'Amount',
      key: 'amount',
      render: (val) => <strong className="text-success">{formatCurrency(val)}</strong>,
    },
    {
      header: 'Method',
      key: 'paymentMethod',
      render: (val) => <span className="badge badge-info">{val}</span>,
    },
    {
      header: 'Date',
      key: 'paymentDate',
      render: (val) => formatDateTime(val),
    },
  ];

  const customerCreditColumns = [
    {
      header: 'Customer',
      key: 'name',
      render: (val, row) => (
        <div>
          <strong>{val}</strong>
          <div className="text-muted text-xs">{row.phone}</div>
        </div>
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
      render: (val) => formatCurrency(val),
    },
    {
      header: 'Outstanding Balance',
      key: 'outstandingCredit',
      render: (val) => <strong className="text-danger">{formatCurrency(val)}</strong>,
    },
    {
      header: 'Action',
      key: 'id',
      render: (_, row) => (
        <Link to={`/admin/payments?customerId=${row.id}`} className="btn btn-sm btn-outline-primary">
          Collect
        </Link>
      ),
    },
  ];

  const lowStockColumns = [
    {
      header: 'Product',
      key: 'name',
    },
    {
      header: 'Category',
      key: 'category',
    },
    {
      header: 'Current Stock',
      key: 'quantity',
      render: (val, row) => (
        <span className="badge badge-danger">
          {val} {row.unit}
        </span>
      ),
    },
    {
      header: 'Min Threshold',
      key: 'minimumStock',
      render: (val, row) => `${val} ${row.unit}`,
    },
    {
      header: 'Status',
      key: 'id',
      render: () => <span className="badge-danger-outline">LOW STOCK</span>,
    },
  ];

  // Maximum value for scaling the sales chart
  const maxSales = Math.max(
    ...((data.salesChart || []).map((d) => Math.max(Number(d.sales) || 0, Number(d.payments) || 0))),
    1000
  );

  return (
    <div className="admin-dashboard-page">
      <Header
        title="Super Market Admin Dashboard"
        subtitle="Real-time overview of sales, credit balances, products, and customer payments."
        actions={
          <div className="header-action-group">
            <Link to="/admin/purchases" className="btn btn-primary">
              <ShoppingCart size={16} /> New Billing
            </Link>
            <Link to="/admin/payments" className="btn btn-secondary">
              <CreditCard size={16} /> Record Payment
            </Link>
            <Link to="/admin/customers" className="btn btn-outline-primary">
              <Users size={16} /> Customers
            </Link>
            <Link to="/" className="btn btn-outline-primary">
              Storefront
            </Link>
          </div>
        }
      />

      {/* Primary KPI Cards */}
      <div className="stat-grid-7">
        <StatCard
          title="Total Customers"
          value={data.totalCustomers}
          icon={Users}
          variant="indigo"
          subtext="Active in store khata"
        />
        <StatCard
          title="Total Products"
          value={data.totalProducts}
          icon={Package}
          variant="sky"
          subtext="Inventory catalog"
        />
        <StatCard
          title="Today's Sales"
          value={formatCurrency(data.todaySales)}
          icon={TrendingUp}
          variant="emerald"
          subtext="Recorded today"
        />
        <StatCard
          title="Total Sales"
          value={formatCurrency(data.totalSales)}
          icon={DollarSign}
          variant="emerald"
          subtext="All-time revenue"
        />
        <StatCard
          title="Total Payments"
          value={formatCurrency(data.totalPayments)}
          icon={CheckCircle}
          variant="indigo"
          subtext="Collected so far"
        />
        <StatCard
          title="Outstanding Credit"
          value={formatCurrency(data.totalOutstandingCredit)}
          icon={CreditCard}
          variant="rose"
          badge="Credit Due"
          subtext="To be recovered"
        />
        <StatCard
          title="Low Stock Products"
          value={data.lowStockCount}
          icon={AlertTriangle}
          variant={data.lowStockCount > 0 ? 'rose' : 'emerald'}
          subtext={data.lowStockCount > 0 ? 'Immediate restock needed' : 'All stocks healthy'}
        />
      </div>

      {/* Visual Analytics / Charts Row */}
      <div className="dashboard-charts-grid">
        {/* Sales & Payment Trend Chart */}
        <Card
          title="Sales & Payments Trend (Last 7 Days)"
          subtitle="Compare daily billing sales vs payment collections"
          className="chart-card"
        >
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-indicator legend-sales"></span>
              <span>Sales (₹)</span>
            </div>
            <div className="legend-item">
              <span className="legend-indicator legend-payments"></span>
              <span>Payments Collected (₹)</span>
            </div>
          </div>
          <div className="bar-chart-container">
            {data.salesChart && data.salesChart.length > 0 ? (
              data.salesChart.map((item, idx) => {
                const salesHeight = Math.max(8, (Number(item.sales) / maxSales) * 160);
                const paymentHeight = Math.max(8, (Number(item.payments) / maxSales) * 160);
                return (
                  <div key={idx} className="chart-bar-group">
                    <div className="bar-pair">
                      <div
                        className="bar bar-sales"
                        style={{ height: `${salesHeight}px` }}
                        title={`Sales: ${formatCurrency(item.sales)}`}
                      >
                        <span className="bar-tooltip">{formatCurrency(item.sales)}</span>
                      </div>
                      <div
                        className="bar bar-payments"
                        style={{ height: `${paymentHeight}px` }}
                        title={`Payments: ${formatCurrency(item.payments)}`}
                      >
                        <span className="bar-tooltip">{formatCurrency(item.payments)}</span>
                      </div>
                    </div>
                    <span className="bar-label">{item.date}</span>
                  </div>
                );
              })
            ) : (
              <p className="text-muted text-center py-4">No sales data recorded yet</p>
            )}
          </div>
        </Card>

        {/* Payment Methods & Debtors Distribution */}
        <Card
          title="Payment Methods & Credit Breakdown"
          subtitle="Collected payments by channel and highest balance debtors"
          className="distribution-card"
        >
          <h4 className="sub-section-heading">Payment Modes Share</h4>
          <div className="payment-methods-list">
            {data.paymentsChart && data.paymentsChart.length > 0 ? (
              data.paymentsChart.map((pm, idx) => (
                <div key={idx} className="payment-method-item">
                  <div className="pm-info">
                    <span className="pm-name">{pm.method}</span>
                    <span className="pm-amount">{formatCurrency(pm.amount)}</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${Math.min(
                          100,
                          (Number(pm.amount) / (Number(data.totalPayments) || 1)) * 100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted text-xs">No payments recorded yet</p>
            )}
          </div>

          <h4 className="sub-section-heading mt-4">Top Outstanding Credit Balances</h4>
          <div className="debtor-list">
            {data.creditDistribution && data.creditDistribution.length > 0 ? (
              data.creditDistribution.map((d, idx) => (
                <div key={idx} className="debtor-item">
                  <span className="debtor-name">{d.customerName}</span>
                  <span className="debtor-credit">{formatCurrency(d.credit)}</span>
                </div>
              ))
            ) : (
              <p className="text-muted text-xs">All customer credit accounts are fully cleared!</p>
            )}
          </div>
        </Card>
      </div>

      {/* Tables Grid: Customer Credit List & Low Stock Alerts */}
      <div className="dashboard-tables-grid">
        {/* Customer Credit List */}
        <Card
          title="Customer Credit (Khata) Balance"
          subtitle="Customers with pending outstanding credit balances"
          action={
            <Link to="/admin/payments" className="btn btn-sm btn-link">
              View All Payments <ArrowUpRight size={14} />
            </Link>
          }
        >
          <Table
            columns={customerCreditColumns}
            data={data.customerCreditList || []}
            emptyMessage="No customers currently have outstanding credit balance."
          />
        </Card>

        {/* Low Stock Alerts */}
        <Card
          title="Low Stock Products"
          subtitle="Products that have reached or fallen below minimum stock"
          action={
            <Link to="/admin/products" className="btn btn-sm btn-link">
              Manage Products <ArrowUpRight size={14} />
            </Link>
          }
        >
          <Table
            columns={lowStockColumns}
            data={data.lowStockProducts || []}
            emptyMessage="All products have healthy inventory above minimum stock threshold."
          />
        </Card>
      </div>

      {/* Recent Purchases & Payments */}
      <div className="dashboard-tables-grid mt-4">
        {/* Recent Purchases */}
        <Card
          title="Recent Purchases"
          subtitle="Latest customer grocery purchases and bills"
          action={
            <Link to="/admin/purchases" className="btn btn-sm btn-link">
              All Purchases <ArrowUpRight size={14} />
            </Link>
          }
        >
          <Table
            columns={recentPurchaseColumns}
            data={data.recentPurchases || []}
            emptyMessage="No purchases recorded yet."
          />
        </Card>

        {/* Recent Payments */}
        <Card
          title="Recent Payments"
          subtitle="Latest payments received from customers"
          action={
            <Link to="/admin/payments" className="btn btn-sm btn-link">
              Payment Log <ArrowUpRight size={14} />
            </Link>
          }
        >
          <Table
            columns={recentPaymentColumns}
            data={data.recentPayments || []}
            emptyMessage="No payments recorded yet."
          />
        </Card>
      </div>

      {/* Printable Receipt Modal */}
      <ReceiptModal
        isOpen={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        purchase={selectedPurchase}
      />
    </div>
  );
};

export default AdminDashboard;
