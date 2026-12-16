/**
 * VendLex Safaricom Daraja 2.0 API Integration
 * Handles M-Pesa STK Push (Lipa na M-Pesa Online), OAuth Token Generation, 
 * Callback processing, and Transaction Status Query.
 */

export interface DarajaConfig {
  environment: "sandbox" | "production";
  consumerKey: string;
  consumerSecret: string;
  passkey: string;
  shortcode: string; // Business Shortcode (Paybill or Buy Goods Till / Store Number)
  partyB?: string; // Till Number if different from store number
  transactionType?: "CustomerPayBillOnline" | "CustomerBuyGoodsOnline";
  callbackUrl: string;
  accountReference?: string;
  transactionDesc?: string;
}

export interface STKPushParams {
  phoneNumber: string;
  amount: number;
  accountReference?: string;
  transactionDesc?: string;
  metadata?: Record<string, any>;
}

export interface STKPushResponse {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
}

export interface STKQueryResponse {
  ResponseCode: string;
  ResponseDescription: string;
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResultCode: string;
  ResultDesc: string;
}

// Authoritative Daraja Configuration (VendLex Enterprises Till: 1204207)
export function getDarajaConfig(): DarajaConfig {
  const shortcode = process.env.MPESA_SHORTCODE || "1204207";
  const partyB = process.env.MPESA_PARTY_B || process.env.MPESA_SHORTCODE || "1204207";
  const rawTxType = process.env.MPESA_TRANSACTION_TYPE;
  const transactionType: "CustomerPayBillOnline" | "CustomerBuyGoodsOnline" =
    rawTxType === "CustomerPayBillOnline" || rawTxType === "CustomerBuyGoodsOnline"
      ? rawTxType
      : (shortcode.length >= 7 ? "CustomerBuyGoodsOnline" : "CustomerPayBillOnline");

  return {
    environment: (process.env.MPESA_ENVIRONMENT as "sandbox" | "production") || "production",
    consumerKey: process.env.MPESA_CONSUMER_KEY || "AkRPE5UmfQAZUb1A0HmleBAhRP1aYBErGfLbRIdYdU7YYGUy",
    consumerSecret: process.env.MPESA_CONSUMER_SECRET || "yni13wMf4l3nJIFv972U5ljOUKAPOEdenB4sV6c16cqZxXyf2j6y61qgjq2nVyHB",
    passkey: process.env.MPESA_PASSKEY || "bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919",
    shortcode,
    partyB,
    transactionType,
    callbackUrl: process.env.MPESA_CALLBACK_URL || "https://vendlex.vercel.app/api/mpesa/callback",
    accountReference: "VENDLEX",
    transactionDesc: "VendLex Marketplace Payment",
  };
}

export const DEFAULT_DARAJA_CONFIG: DarajaConfig = getDarajaConfig();

/**
 * Format Kenyan phone number to 2547XXXXXXXX or 2541XXXXXXXX
 */
export function formatPhoneForDaraja(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0")) {
    return `254${cleaned.slice(1)}`;
  }
  if (cleaned.startsWith("7") || cleaned.startsWith("1")) {
    return `254${cleaned}`;
  }
  if (cleaned.startsWith("254")) {
    return cleaned;
  }
  return cleaned;
}

/**
 * Generate 14-digit Daraja Timestamp (YYYYMMDDHHmmss in UTC+3 East Africa Time)
 */
export function getDarajaTimestamp(): string {
  const now = new Date();
  // Adjust to East Africa Time (UTC+3)
  const eatDate = new Date(now.getTime() + 3 * 3600 * 1000);
  
  const year = eatDate.getUTCFullYear();
  const month = String(eatDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(eatDate.getUTCDate()).padStart(2, "0");
  const hours = String(eatDate.getUTCHours()).padStart(2, "0");
  const minutes = String(eatDate.getUTCMinutes()).padStart(2, "0");
  const seconds = String(eatDate.getUTCSeconds()).padStart(2, "0");
  
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

/**
 * Generate Base64 Encoded Password for Daraja STK Push
 */
export function generateDarajaPassword(shortcode: string, passkey: string, timestamp: string): string {
  const str = `${shortcode}${passkey}${timestamp}`;
  return Buffer.from(str).toString("base64");
}

/**
 * Fetch OAuth Access Token from Safaricom Daraja
 */
export async function getDarajaAccessToken(config: DarajaConfig = getDarajaConfig()): Promise<string> {
  const baseUrl = config.environment === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

  const auth = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString("base64");

  const res = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
    method: "GET",
    headers: {
      Authorization: `Basic ${auth}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("[Daraja OAuth Error]:", errText);
    throw new Error(`Safaricom Daraja authentication failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  if (!data.access_token) {
    throw new Error("Safaricom Daraja did not return an access token.");
  }
  return data.access_token;
}

/**
 * Initiate Daraja STK Push (Lipa na M-Pesa Online)
 */
export async function initiateSTKPush(
  params: STKPushParams,
  config: DarajaConfig = getDarajaConfig()
): Promise<STKPushResponse> {
  const token = await getDarajaAccessToken(config);
  const timestamp = getDarajaTimestamp();
  const password = generateDarajaPassword(config.shortcode, config.passkey, timestamp);
  const formattedPhone = formatPhoneForDaraja(params.phoneNumber);

  const baseUrl = config.environment === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

  const payload = {
    BusinessShortCode: config.shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: config.transactionType || "CustomerPayBillOnline",
    Amount: Math.round(params.amount),
    PartyA: formattedPhone,
    PartyB: config.partyB || config.shortcode,
    PhoneNumber: formattedPhone,
    CallBackURL: (() => {
      const secret = process.env.MPESA_CALLBACK_SECRET;
      if (!secret || config.callbackUrl.includes("secret=")) return config.callbackUrl;
      return `${config.callbackUrl}${config.callbackUrl.includes("?") ? "&" : "?"}secret=${encodeURIComponent(secret)}`;
    })(),
    AccountReference: (params.accountReference || config.accountReference || "VENDLEX").replace(/[^a-zA-Z0-9]/g, "").slice(0, 12) || "VENDLEX",
    TransactionDesc: (params.transactionDesc || config.transactionDesc || "Listing Fee").replace(/[^a-zA-Z0-9 ]/g, "").slice(0, 30) || "Payment",
  };

  const res = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || (data.ResponseCode && data.ResponseCode !== "0")) {
    const errorMessage = data.errorMessage || data.ResponseDescription || data.error || `Safaricom STK Push failed with status ${res.status}`;
    console.error("[Daraja STK Push Error]:", errorMessage);
    throw new Error(errorMessage);
  }

  return data as STKPushResponse;
}

/**
 * Query STK Push Transaction Status
 */
export async function querySTKPushStatus(
  checkoutRequestId: string,
  config: DarajaConfig = getDarajaConfig()
): Promise<STKQueryResponse> {
  const token = await getDarajaAccessToken(config);
  const timestamp = getDarajaTimestamp();
  const password = generateDarajaPassword(config.shortcode, config.passkey, timestamp);

  const baseUrl = config.environment === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

  const payload = {
    BusinessShortCode: config.shortcode,
    Password: password,
    Timestamp: timestamp,
    CheckoutRequestID: checkoutRequestId,
  };

  const res = await fetch(`${baseUrl}/mpesa/stkpushquery/v1/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.errorMessage || data.ResponseDescription || `Daraja STK Query failed with status ${res.status}`);
  }

  return data as STKQueryResponse;
}
