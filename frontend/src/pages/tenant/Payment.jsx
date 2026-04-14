import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiCheckCircle } from 'react-icons/fi';

const Payment = () => {
  const [formConfig, setFormConfig] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const [paymentType, setPaymentType] = useState('FULL_RENT');
  const [amount, setAmount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [screenshot, setScreenshot] = useState(null);

  const loadForm = () => {
    api.get('/payments/form')
      .then(res => {
        const data = res.data.data;
        setFormConfig(data);
        
        // Default to security deposit if due, otherwise full rent
        if (data.isSecurityDepositDue) {
          setPaymentType('SECURITY_DEPOSIT');
          setAmount(data.depositAmount);
        } else {
          setPaymentType('FULL_RENT');
          setAmount(data.remainingDueAmount);
        }
      })
      .catch(e => {
        setErrorMsg(e.response?.data?.message || 'Failed to load payment form.');
        toast.error(e.response?.data?.message || 'Failed to load payment form.');
      });
  };

  useEffect(() => { loadForm(); }, []);

  const handleTypeChange = (e) => {
    const type = e.target.value;
    setPaymentType(type);
    if (!formConfig) return;

    if (type === 'FULL_RENT') {
      setAmount(formConfig.remainingDueAmount);
    } else if (type === 'SECURITY_DEPOSIT') {
      setAmount(formConfig.depositAmount);
    } else {
      setAmount('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('paymentType', paymentType);
    formData.append('amount', amount);
    formData.append('transactionId', transactionId);
    if (remarks) formData.append('remarks', remarks);
    formData.append('screenshot', screenshot);

    try {
      const res = await api.post('/payments/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Payment submitted successfully! Awaiting owner approval.', { duration: 5000 });
      setSubmittedData(res.data.data);
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment submission failed');
    }
  };

  const inputCls = "w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-50 focus:border-primary-500 outline-none transition-all bg-white shadow-sm";
  const labelCls = "block text-sm font-semibold text-gray-700 mb-1.5";

  if (errorMsg) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center text-gray-500">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">⚠️</span>
        </div>
        <h2 className="text-xl font-bold text-gray-700 mb-2">Unavailable</h2>
        <p className="text-sm">{errorMsg}</p>
      </div>
    </div>
  );

  if (!formConfig) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center text-gray-500">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm">Loading payment form...</p>
      </div>
    </div>
  );

  if (submitted && submittedData) {
    return (
      <div className="max-w-lg mx-auto mt-10 animate-slide-up">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden text-center">
          <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 p-10">
            <FiCheckCircle className="text-white mx-auto mb-3" size={56} />
            <h2 className="text-2xl font-extrabold text-white">Payment Submitted!</h2>
            <p className="text-emerald-100 mt-2">Your payment is pending owner approval</p>
          </div>
          <div className="p-8 space-y-4">
            <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm text-left">
              <div className="flex justify-between">
                <span className="text-gray-500">Transaction ID</span>
                <span className="font-mono font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded">{submittedData.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Amount Paid</span>
                <span className="font-bold text-emerald-700">₹{submittedData.amount?.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Type</span>
                <span className="font-semibold text-gray-700">{submittedData.paymentType?.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">PENDING APPROVAL</span>
              </div>
            </div>
            <button
              onClick={() => {
                setSubmitted(false);
                setSubmittedData(null);
                setTransactionId('');
                setRemarks('');
                setScreenshot(null);
                loadForm();
              }}
              className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold transition hover:-translate-y-0.5 shadow-lg shadow-primary-500/30"
            >
              Submit Another Payment
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-slide-up">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Pay Rent</h1>
        <p className="text-gray-500 mt-1">Complete the form below and upload your payment screenshot</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-5">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-5">Payment Summary</h3>
            <ul className="space-y-3 text-sm">
              {[
                { label: 'Property', value: formConfig.propertyName },
                { label: 'Unit', value: formConfig.unitLabel },
                { label: 'Rent Period', value: formConfig.rentPeriod || 'N/A' },
                { label: 'Monthly Rent', value: `₹${formConfig.monthlyRent?.toLocaleString('en-IN')}` },
                { label: 'Security Deposit', value: `₹${formConfig.depositAmount?.toLocaleString('en-IN')}` },
              ].map(({ label, value }) => (
                <li key={label} className="flex justify-between text-gray-600">
                  <span>{label}</span>
                  <span className="font-semibold text-gray-900">{value}</span>
                </li>
              ))}
              <li className="flex justify-between pt-3 border-t border-gray-100">
                <span className="font-bold text-gray-800">Remaining Due</span>
                <div className="text-right">
                  <span className="font-extrabold text-lg text-red-600">
                    ₹{((formConfig.remainingDueAmount || 0) + (formConfig.isSecurityDepositDue ? (formConfig.depositAmount || 0) : 0)).toLocaleString('en-IN')}
                  </span>
                  {formConfig.isSecurityDepositDue && (
                    <div className="text-[10px] text-gray-400 font-medium">(Rent + Deposit)</div>
                  )}
                </div>
              </li>
            </ul>
          </div>

          {formConfig.ownerQrImageBase64 && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
              <p className="text-sm font-bold text-gray-800 mb-1">Scan to Pay via UPI</p>
              <p className="text-xs text-gray-500 mb-4 font-mono">{formConfig.ownerUpiId}</p>
              <img
                src={`data:image/png;base64,${formConfig.ownerQrImageBase64}`}
                alt="Owner QR Code"
                className="mx-auto h-48 w-48 object-contain border border-gray-100 rounded-xl p-2"
              />
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-5">Payment Details</h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className={labelCls}>Payment Type</label>
              <select value={paymentType} onChange={handleTypeChange} className={inputCls}>
                {formConfig.isSecurityDepositDue && <option value="SECURITY_DEPOSIT">🛡️ Security Deposit</option>}
                <option value="FULL_RENT">💳 Full Rent</option>
                <option value="PARTIAL_RENT">💸 Partial Rent</option>
              </select>
            </div>

            <div>
              <label className={labelCls}>Amount (₹)</label>
              <input
                type="number" step="1" required
                value={amount}
                onChange={e => setAmount(e.target.value)}
                disabled={paymentType === 'FULL_RENT' || paymentType === 'SECURITY_DEPOSIT'}
                className={`${inputCls} ${(paymentType === 'FULL_RENT' || paymentType === 'SECURITY_DEPOSIT') ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : ''}`}
              />
              {paymentType === 'FULL_RENT' && <p className="text-xs text-gray-400 mt-1">Auto-filled as remaining due amount</p>}
              {paymentType === 'SECURITY_DEPOSIT' && <p className="text-xs text-gray-400 mt-1">Fixed security deposit (2 months rent)</p>}
            </div>

            <div>
              <label className={labelCls}>UPI Transaction ID/UTR Number <span className="text-red-500">*</span></label>
              <input
                type="text" required
                placeholder="e.g. 123456789012"
                pattern="^[0-9]{12}$"
                title="Transaction ID must be exactly 12 digits"
                value={transactionId}
                onChange={e => setTransactionId(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Payment Screenshot <span className="text-red-500">*</span></label>
              <input
                type="file" required accept="image/*"
                onChange={e => setScreenshot(e.target.files[0])}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 border border-gray-200 rounded-xl p-1 cursor-pointer"
              />
            </div>

            <div>
              <label className={labelCls}>Remarks <span className="text-gray-400 font-normal">(Optional)</span></label>
              <textarea
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                className={inputCls}
                rows="2"
                placeholder="Any additional note for the owner..."
              />
            </div>

            <button type="submit" className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-primary-500/30 mt-2">
              Submit Payment Record
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Payment;
