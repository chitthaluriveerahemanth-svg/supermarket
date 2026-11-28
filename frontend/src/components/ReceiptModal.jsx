import React from 'react';
import Modal from './Modal';
import { Printer, CheckCircle, Clock } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const ReceiptModal = ({ isOpen, onClose, purchase }) => {
  if (!purchase) return null;

  const handlePrint = () => {
    window.print();
  };

  const isCreditDue = purchase.remainingCredit && Number(purchase.remainingCredit) > 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Purchase Bill & Receipt" maxWidth="520px">
      <div className="receipt-container" id="printable-receipt">
        <div className="receipt-header">
          <div className="receipt-logo">🛒 KIRANA SUPER MARKET</div>
          <p className="receipt-tagline">Fresh Groceries & Daily Needs</p>
          <p className="receipt-address">Gandhi Road, Main Market, Ward 4 | Ph: 9876543210</p>
          <div className="receipt-divider"></div>
        </div>

        <div className="receipt-meta">
          <div className="receipt-meta-row">
            <span>Bill No:</span>
            <strong>{purchase.billNumber}</strong>
          </div>
          <div className="receipt-meta-row">
            <span>Date & Time:</span>
            <span>{formatDateTime(purchase.purchaseDate)}</span>
          </div>
          <div className="receipt-meta-row">
            <span>Customer:</span>
            <strong>{purchase.customer?.name || 'Walk-in Customer'}</strong>
          </div>
          {purchase.customer?.phone && (
            <div className="receipt-meta-row">
              <span>Contact:</span>
              <span>{purchase.customer.phone}</span>
            </div>
          )}
          <div className="receipt-meta-row">
            <span>Payment Mode:</span>
            <span>{purchase.paymentMethod || 'Cash'}</span>
          </div>
        </div>

        <div className="receipt-divider"></div>

        <table className="receipt-table">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Item</th>
              <th style={{ textAlign: 'center' }}>Qty</th>
              <th style={{ textAlign: 'right' }}>Price</th>
              <th style={{ textAlign: 'right' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {purchase.items && purchase.items.length > 0 ? (
              purchase.items.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td>{item.productName || item.product?.name}</td>
                  <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>{formatCurrency(item.unitPrice)}</td>
                  <td style={{ textAlign: 'right' }}>{formatCurrency(item.totalPrice)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center' }}>No items recorded</td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="receipt-divider"></div>

        <div className="receipt-summary">
          <div className="receipt-summary-row">
            <span>Grand Total:</span>
            <strong>{formatCurrency(purchase.totalAmount)}</strong>
          </div>
          <div className="receipt-summary-row">
            <span>Amount Paid:</span>
            <span>{formatCurrency(purchase.paidAmount)}</span>
          </div>
          <div className="receipt-summary-row highlight">
            <span>Remaining Credit:</span>
            <strong className={isCreditDue ? 'text-danger' : 'text-success'}>
              {formatCurrency(purchase.remainingCredit)}
            </strong>
          </div>
        </div>

        {purchase.notes && (
          <div className="receipt-notes">
            <span>Notes:</span> {purchase.notes}
          </div>
        )}

        <div className="receipt-status-badge">
          {isCreditDue ? (
            <span className="receipt-badge warning">
              <Clock size={14} /> Credit Due: {formatCurrency(purchase.remainingCredit)}
            </span>
          ) : (
            <span className="receipt-badge success">
              <CheckCircle size={14} /> Fully Paid
            </span>
          )}
        </div>

        <div className="receipt-footer">
          <p className="barcode-font">||| | ||||| || |||| ||||| ||</p>
          <p className="thank-you">Thank you for shopping with us! Visit again.</p>
        </div>
      </div>

      <div className="receipt-actions no-print">
        <button className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        <button className="btn btn-primary" onClick={handlePrint}>
          <Printer size={16} /> Print Receipt
        </button>
      </div>
    </Modal>
  );
};

export default ReceiptModal;
