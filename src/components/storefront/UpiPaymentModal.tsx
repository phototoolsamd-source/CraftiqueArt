import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight, MessageCircle, AlertCircle, CreditCard, Lock, RefreshCw, Globe } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

interface UpiPaymentModalProps {
  orderNumber: string;
  amount: number;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  initialFailureMessage?: string | null;
  onPaymentSubmitted: () => void;
  onClose?: () => void;
}

export const UpiPaymentModal: React.FC<UpiPaymentModalProps> = ({
  orderNumber,
  amount,
  customerName,
  customerPhone,
  customerEmail,
  initialFailureMessage = null,
  onPaymentSubmitted,
  onClose
}) => {
  const { settings } = useSettings();
  const BUSINESS_NAME = settings.business_name || 'Craftique';
  const cleanAmount = Math.round(amount);
  const payuEnabled = Boolean(settings.payu_enabled);

  const [payuLoading, setPayuLoading] = useState(false);
  const [verifyingStatus, setVerifyingStatus] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialFailureMessage);

  useEffect(() => {
    setErrorMsg(initialFailureMessage || null);
  }, [initialFailureMessage]);

  const handlePayWithPayU = async () => {
    setErrorMsg(null);
    setPayuLoading(true);
    try {
      const res = await fetch('/api/payment/payu/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_number: orderNumber,
          amount: cleanAmount,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || 'Could not start PayU Checkout.');
      }

      if (json.data.flow === 'oauth' && json.data.paymentLink) {
        try {
          localStorage.setItem(
            'craftique_pending_payu_order',
            JSON.stringify({
              order_number: orderNumber,
              grand_total: cleanAmount,
              customer_name: customerName,
              customer_phone: customerPhone || '',
              invoiceNumber: json.data.invoiceNumber || '',
              createdAt: Date.now()
            })
          );
        } catch {}
        window.location.href = json.data.paymentLink;
        return;
      }

      const { gatewayUrl, fields } = json.data;
      if (!gatewayUrl || !fields) {
        throw new Error('Invalid PayU checkout payload returned.');
      }
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = gatewayUrl;
      Object.entries(fields).forEach(([k, v]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = k;
        input.value = String(v ?? '');
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to connect to PayU gateway.');
      setPayuLoading(false);
    }
  };

  const handleRecheckPayU = async () => {
    setErrorMsg(null);
    setVerifyingStatus(true);
    try {
      let pendingInvoice = '';
      try {
        const saved = localStorage.getItem('craftique_pending_payu_order');
        if (saved) pendingInvoice = JSON.parse(saved)?.invoiceNumber || '';
      } catch {}

      const res = await fetch('/api/payment/payu/verify-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_number: orderNumber, invoice: pendingInvoice || undefined })
      });
      const json = await res.json();
      if (res.ok && json.verified) {
        try {
          localStorage.removeItem('craftique_pending_payu_order');
        } catch {}
        onPaymentSubmitted();
        return;
      }
      setErrorMsg(json.message || json.error || 'Payment not confirmed yet. Click "Pay Now via PayU" to complete checkout.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to check PayU payment status.');
    } finally {
      setVerifyingStatus(false);
    }
  };

  const cleanPhone = String(settings.whatsapp_number || '916354871446').replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hello ${BUSINESS_NAME},\n\nI need assistance with PayU payment for Order ${orderNumber} (₹${cleanAmount.toLocaleString('en-IN')}).\nCustomer: ${customerName}`
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-2xl max-w-lg w-full overflow-hidden my-8 animate-scale-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-stone-900 text-white p-6 text-center relative">
          <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-semibold text-emerald-50 mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            {BUSINESS_NAME} PayU Verified Checkout
          </div>
          <h2 className="font-extrabold text-3xl">
            Pay ₹{cleanAmount.toLocaleString('en-IN')}
          </h2>
          <p className="text-xs text-emerald-100 mt-1">
            Order Reference: <span className="font-mono font-bold tracking-wider">{orderNumber}</span>
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-800 dark:text-rose-200 rounded-xl text-xs flex items-center gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/70 dark:from-emerald-950/40 dark:to-stone-900 border-2 border-emerald-300 dark:border-emerald-800 space-y-4 shadow-sm">
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-700 text-white">
                <ShieldCheck className="w-3 h-3" />
                100% Automated Verification
              </span>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-2">
                Secure Payment via PayU India
              </h3>
              <p className="text-xs text-slate-600 dark:text-stone-300 mt-1 leading-relaxed">
                Supports UPI (GPay, PhonePe, Paytm, BHIM), Credit/Debit Cards, NetBanking, Wallets, and PayPal / International Cards. Order confirms automatically in seconds.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-slate-700 dark:text-stone-200">
              <div className="bg-white/90 dark:bg-stone-950/80 border border-emerald-200/80 dark:border-emerald-900/60 rounded-xl py-2 px-1">
                UPI / QR
              </div>
              <div className="bg-white/90 dark:bg-stone-950/80 border border-emerald-200/80 dark:border-emerald-900/60 rounded-xl py-2 px-1">
                Cards &amp; NetBank
              </div>
              <div className="bg-white/90 dark:bg-stone-950/80 border border-emerald-200/80 dark:border-emerald-900/60 rounded-xl py-2 px-1 flex items-center justify-center gap-1">
                <Globe className="w-3 h-3 text-blue-600" />
                PayPal / Intl
              </div>
            </div>

            {payuEnabled ? (
              <button
                type="button"
                disabled={payuLoading}
                onClick={handlePayWithPayU}
                className="w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white font-extrabold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 text-sm shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
              >
                {payuLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Connecting to PayU Secure Checkout...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Pay ₹{cleanAmount.toLocaleString('en-IN')} Now via PayU</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 font-semibold">
                PayU Gateway is not yet activated in Admin Settings / Vercel Environment Variables. Please contact studio support on WhatsApp.
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-stone-400">
              <Lock className="w-3 h-3 text-emerald-600" />
              <span>Secured by PayU.in ({settings.payu_mode === 'test' ? 'Sandbox Mode' : 'Live Production'})</span>
            </div>
          </div>

          {payuEnabled && (
            <button
              type="button"
              disabled={verifyingStatus}
              onClick={handleRecheckPayU}
              className="w-full py-2.5 px-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-bold text-slate-700 dark:text-stone-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${verifyingStatus ? 'animate-spin' : ''}`} />
              <span>{verifyingStatus ? 'Checking PayU status...' : 'Already paid? Verify Order Status'}</span>
            </button>
          )}

          <div className="flex items-center justify-between pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-600 dark:text-stone-400 hover:text-emerald-700 dark:hover:text-emerald-400 flex items-center gap-1.5 font-medium"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              WhatsApp Studio Support
            </a>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-stone-200 cursor-pointer"
              >
                Close
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
