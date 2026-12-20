const crypto = require('crypto');
const QRCode = require('qrcode');
const db = require('./db');

function sha512Hex(str) {
  return crypto.createHash('sha512').update(String(str), 'utf8').digest('hex').toLowerCase();
}

function constantTimeEqualHex(a, b) {
  const s1 = String(a || '').trim().toLowerCase();
  const s2 = String(b || '').trim().toLowerCase();
  if (!s1 || s1.length !== s2.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(s1, 'utf8'), Buffer.from(s2, 'utf8'));
  } catch {
    return false;
  }
}

class PaymentService {
  getUpiUri({ orderNumber, amount, note = null }) {
    const settings = db.getSettings();
    const upiId = settings.upi_id || 'aksharstudio-3@okisbii';
    const businessName = settings.business_name || 'Craftique';
    const cleanAmount = Math.round(Number(amount));
    const txnNote = encodeURIComponent(note || orderNumber);
    const payeeName = encodeURIComponent(businessName);

    return `upi://pay?pa=${upiId}&pn=${payeeName}&am=${cleanAmount}&cu=INR&tn=${txnNote}`;
  }

  async generateDynamicQrCode(orderNumber, amount) {
    const upiUri = this.getUpiUri({ orderNumber, amount });
    try {
      const qrDataUrl = await QRCode.toDataURL(upiUri, {
        errorCorrectionLevel: 'M',
        margin: 2,
        width: 320,
        color: {
          dark: '#1e293b',
          light: '#ffffff'
        }
      });
      return {
        success: true,
        upiUri,
        qrDataUrl,
        amount: Math.round(Number(amount)),
        orderNumber
      };
    } catch (err) {
      console.error('Error generating QR code:', err);
      throw err;
    }
  }

  getMobileUpiLinks(orderNumber, amount) {
    const rawUri = this.getUpiUri({ orderNumber, amount });
    const paramsOnly = rawUri.replace('upi://pay?', '');
    return {
      generic: rawUri,
      gpay: `tez://upi/pay?${paramsOnly}`,
      phonepe: `phonepe://pay?${paramsOnly}`,
      paytm: `paytmmp://pay?${paramsOnly}`
    };
  }

  // ==========================================
  // PAYU INDIA (payu.in) OAUTH2 PAYMENT LINKS + HOSTED GATEWAY HELPERS
  // ==========================================
  getPayuOAuthEndpoints(mode = 'live') {
    if (mode === 'test') {
      return {
        tokenUrl: 'https://uat-accounts.payu.in/oauth/token',
        paymentLinksUrl: 'https://uatoneapi.payu.in/payment-links'
      };
    }
    return {
      tokenUrl: 'https://accounts.payu.in/oauth/token',
      paymentLinksUrl: 'https://oneapi.payu.in/payment-links'
    };
  }

  async getPayuOAuthToken(payu) {
    const cacheKey = `${payu.mode}:${payu.clientId}`;
    this._oauthTokenCache = this._oauthTokenCache || {};
    const cached = this._oauthTokenCache[cacheKey];
    if (cached && cached.expiresAt > Date.now() + 60_000) {
      return cached.token;
    }

    const { tokenUrl } = this.getPayuOAuthEndpoints(payu.mode);
    const body = new URLSearchParams({
      client_id: payu.clientId,
      client_secret: payu.clientSecret,
      grant_type: 'client_credentials',
      scope: 'create_payment_links read_payment_links'
    });

    const res = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json'
      },
      body: body.toString(),
      signal: AbortSignal.timeout(10000)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
      throw new Error(data.error_description || data.message || `PayU OAuth failed (HTTP ${res.status})`);
    }

    const expiresInSec = Number(data.expires_in) || 7200;
    this._oauthTokenCache[cacheKey] = {
      token: data.access_token,
      expiresAt: Date.now() + expiresInSec * 1000
    };
    return data.access_token;
  }

  async createPayuPaymentLink({ order, baseUrl }) {
    const payu = db.getPayuConfig();
    if (!payu.oauthConfigured) {
      throw new Error('PayU OAuth Client ID, Client Secret, and Merchant ID are required.');
    }
    if (!payu.enabled) {
      throw new Error('PayU Payment Gateway is currently disabled.');
    }

    const token = await this.getPayuOAuthToken(payu);
    const { paymentLinksUrl } = this.getPayuOAuthEndpoints(payu.mode);

    const invoiceNumber = `CQ${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const subAmount = Math.round(Number(order.grand_total) * 100) / 100;
    const customerName = String(order.customer_name || 'Customer').trim().slice(0, 60) || 'Customer';
    const cleanPhone = String(order.customer_phone || '').replace(/[^0-9]/g, '').slice(-10) || '9999999999';
    const email = String(order.customer_email || '').trim() || `${cleanPhone}@customer.craftique.in`;
    const cleanBaseUrl = String(baseUrl).replace(/\/+$/, '');

    const successURL = `${cleanBaseUrl}/?payu_oauth=1&payu_status=success&order=${encodeURIComponent(order.order_number)}&invoice=${encodeURIComponent(invoiceNumber)}`;
    const failureURL = `${cleanBaseUrl}/?payu_oauth=1&payu_status=failure&order=${encodeURIComponent(order.order_number)}&invoice=${encodeURIComponent(invoiceNumber)}`;

    const istExpiry = new Date(Date.now() + 24 * 3600 * 1000 + 5.5 * 3600 * 1000);
    const expiryDate = istExpiry.toISOString().slice(0, 19).replace('T', ' ');

    const payload = {
      subAmount,
      currency: 'INR',
      expiryDate,
      maxPaymentsAllowed: 1,
      isAmountFilledByCustomer: false,
      isPartialPaymentAllowed: false,
      description: `Craftique Art Order ${order.order_number}`,
      source: 'API',
      invoiceNumber,
      viaEmail: false,
      viaSms: false,
      customer: {
        name: customerName,
        phone: cleanPhone,
        email
      },
      successURL,
      failureURL,
      udf: {
        udf1: String(order.order_number),
        udf2: 'CraftiqueArt'
      }
    };

    const res = await fetch(paymentLinksUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        merchantId: payu.merchantId,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12000)
    });

    const data = await res.json().catch(() => ({}));
    const paymentLink = data?.result?.paymentLink || data?.paymentLink;
    if (!res.ok || !paymentLink) {
      throw new Error(data?.message || data?.error || `PayU Payment Link failed (HTTP ${res.status})`);
    }

    db.updateOrder(order.order_number, {
      payu_txnid: invoiceNumber,
      payu_invoice_number: invoiceNumber,
      payu_payment_link: paymentLink,
      payment_gateway: 'PayU'
    });

    return {
      flow: 'oauth',
      mode: payu.mode,
      invoiceNumber: data?.result?.invoiceNumber || invoiceNumber,
      paymentLink,
      txnid: invoiceNumber
    };
  }

  async verifyPayuPaymentLink(invoiceNumber) {
    const payu = db.getPayuConfig();
    if (!payu.oauthConfigured) {
      throw new Error('PayU OAuth credentials are not configured.');
    }
    const cleanInvoice = String(invoiceNumber || '').trim();
    if (!cleanInvoice) {
      throw new Error('Invoice number is required.');
    }

    const token = await this.getPayuOAuthToken(payu);
    const { paymentLinksUrl } = this.getPayuOAuthEndpoints(payu.mode);

    const res = await fetch(`${paymentLinksUrl}/${encodeURIComponent(cleanInvoice)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        merchantId: payu.merchantId,
        Accept: 'application/json'
      },
      signal: AbortSignal.timeout(10000)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || data?.error || `PayU verification error (HTTP ${res.status})`);
    }

    const result = data?.result || data || {};
    const statuses = [result.paymentStatus, result.status, result.amountStatus]
      .filter(Boolean)
      .map(s => String(s).trim().toLowerCase());
    const totalAmountPaid = Number(
      result.totalAmountCollected ??
        result.summary?.totalRevenue ??
        result.totalAmountPaid ??
        result.amountCollected ??
        result.amountReceived ??
        0
    );
    const subAmount = Number(result.subAmount || result.totalAmount || result.amount || 0);
    const txns = Array.isArray(result.transactions) ? result.transactions : [];
    const hasPaidTxn = txns.some(t =>
      ['paid', 'captured', 'success', 'completed', 'settled', 'fully_paid'].includes(
        String(t?.status || '').trim().toLowerCase()
      )
    );
    const paid =
      statuses.some(s =>
        ['paid', 'captured', 'success', 'completed', 'settled', 'fully_paid'].includes(s)
      ) ||
      hasPaidTxn ||
      (totalAmountPaid > 0 && subAmount > 0 && totalAmountPaid >= subAmount - 1);

    const firstTxn = Array.isArray(result.transactions) && result.transactions.length > 0 ? result.transactions[0] : {};
    const displayStatus =
      result.paymentStatus && String(result.paymentStatus).toLowerCase() !== 'unpaid'
        ? result.paymentStatus
        : result.status || result.amountStatus || 'unknown';
    return {
      ok: true,
      paid,
      status: displayStatus,
      totalAmountPaid,
      subAmount,
      mihpayid: String(firstTxn?.mihpayid || firstTxn?.payuId || result?.mihpayid || ''),
      bankRefNum: String(firstTxn?.bankRefNum || firstTxn?.bank_ref_num || ''),
      paymentMode: String(firstTxn?.mode || firstTxn?.paymentMode || 'Online'),
      raw: result
    };
  }

  getPayuEndpoints(mode = 'live') {
    if (mode === 'test') {
      return {
        paymentUrl: 'https://test.payu.in/_payment',
        verifyUrl: 'https://test.payu.in/merchant/postservice.php?form=2'
      };
    }
    return {
      paymentUrl: 'https://secure.payu.in/_payment',
      verifyUrl: 'https://info.payu.in/merchant/postservice.php?form=2'
    };
  }

  buildPayuCheckoutPayload({ order, baseUrl }) {
    const payu = db.getPayuConfig();
    if (!payu.hostedConfigured) {
      throw new Error('PayU Merchant Key and Salt are not configured.');
    }
    if (!payu.enabled) {
      throw new Error('PayU Payment Gateway is currently disabled.');
    }

    const txnid = `CQ${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const amount = Number(order.grand_total).toFixed(2);
    const productinfo = `Craftique Order ${order.order_number}`;
    const rawFirstName = String(order.customer_name || 'Customer')
      .trim()
      .split(/\s+/)[0]
      .replace(/[^a-zA-Z0-9 _.-]/g, '');
    const firstname = rawFirstName || 'Customer';
    const cleanPhone = String(order.customer_phone || '').replace(/[^0-9]/g, '').slice(-10) || '9999999999';
    const email = String(order.customer_email || '').trim() || `${cleanPhone}@customer.craftique.in`;

    const cleanBaseUrl = String(baseUrl).replace(/\/+$/, '');
    const surl = `${cleanBaseUrl}/api/payment/payu/callback`;
    const furl = `${cleanBaseUrl}/api/payment/payu/callback`;

    const hashString = [
      payu.key,
      txnid,
      amount,
      productinfo,
      firstname,
      email,
      String(order.order_number),
      '', '', '', '',
      '', '', '', '', '',
      payu.salt
    ].join('|');

    const hash = sha512Hex(hashString);
    const { paymentUrl } = this.getPayuEndpoints(payu.mode);

    db.updateOrder(order.order_number, {
      payu_txnid: txnid,
      payment_gateway: 'PayU'
    });

    return {
      gatewayUrl: paymentUrl,
      mode: payu.mode,
      txnid,
      fields: {
        key: payu.key,
        txnid,
        amount,
        productinfo,
        firstname,
        email,
        phone: cleanPhone,
        surl,
        furl,
        udf1: String(order.order_number),
        udf2: '',
        udf3: '',
        udf4: '',
        udf5: '',
        hash
      }
    };
  }

  verifyPayuResponseHash(payload) {
    const payu = db.getPayuConfig();
    if (!payu.hostedConfigured || !payload || !payload.hash) return false;

    const status = String(payload.status || '');
    const udf1 = String(payload.udf1 || '');
    const udf2 = String(payload.udf2 || '');
    const udf3 = String(payload.udf3 || '');
    const udf4 = String(payload.udf4 || '');
    const udf5 = String(payload.udf5 || '');
    const email = String(payload.email || '');
    const firstname = String(payload.firstname || '');
    const productinfo = String(payload.productinfo || '');
    const amount = String(payload.amount || '');
    const txnid = String(payload.txnid || '');
    const key = String(payload.key || payu.key);
    const additionalCharges = String(payload.additionalCharges ?? payload.additional_charges ?? '').trim();

    const baseParts = [
      payu.salt,
      status,
      '', '', '', '', '',
      udf5, udf4, udf3, udf2, udf1,
      email, firstname, productinfo, amount, txnid, key
    ];
    if (additionalCharges !== '') {
      baseParts.unshift(additionalCharges);
    }

    const expectedHash = sha512Hex(baseParts.join('|'));
    return constantTimeEqualHex(expectedHash, payload.hash);
  }

  async verifyPayuTransactionApi(txnid) {
    const payu = db.getPayuConfig();
    if (!payu.hostedConfigured) {
      throw new Error('PayU Key/Salt credentials are not configured.');
    }
    const cleanTxnId = String(txnid || '').trim();
    if (!cleanTxnId) {
      throw new Error('Transaction ID is required.');
    }

    const { verifyUrl } = this.getPayuEndpoints(payu.mode);
    const command = 'verify_payment';
    const hash = sha512Hex(`${payu.key}|${command}|${cleanTxnId}|${payu.salt}`);

    const params = new URLSearchParams({
      key: payu.key,
      command,
      var1: cleanTxnId,
      hash
    });

    const res = await fetch(verifyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
      signal: AbortSignal.timeout(10000)
    });

    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error('Unexpected response from PayU verification API.');
    }

    const detailsMap = json?.transaction_details || {};
    const txnDetails = detailsMap[cleanTxnId] || Object.values(detailsMap)[0] || null;
    return {
      ok: json?.status === 1 && Boolean(txnDetails),
      raw: json,
      txnDetails
    };
  }
}

module.exports = new PaymentService();
