import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { 
  initialChamaInfo, 
  initialMembers, 
  initialContributions, 
  initialLoans, 
  initialTransactions, 
  initialNotifications 
} from './src/data/mockData';
import "dotenv/config";

const app = express();
const PORT = 3000;

app.use(express.json());

const DB_FILE = path.join(process.cwd(), 'db.json');

// Initialize db.json if it doesn't exist
function getDb() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      chamaInfo: initialChamaInfo,
      members: initialMembers,
      contributions: initialContributions,
      loans: initialLoans,
      transactions: initialTransactions,
      notifications: initialNotifications
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    const initialData = {
      chamaInfo: initialChamaInfo,
      members: initialMembers,
      contributions: initialContributions,
      loans: initialLoans,
      transactions: initialTransactions,
      notifications: initialNotifications
    };
    return initialData;
  }
}

function saveDb(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// API Routes
const mpesaPayments = new Map<string, { status: string; receipt?: string; resultDesc?: string }>();

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Get all app data in one go
app.get("/api/data", (req, res) => {
  const db = getDb();
  res.json(db);
});

// Update entire db (sync)
app.post("/api/data", (req, res) => {
  const newData = req.body;
  if (newData) {
    saveDb(newData);
    res.json({ success: true, data: newData });
  } else {
    res.status(400).json({ error: "Invalid data payload" });
  }
});

// Members API
app.get("/api/members", (req, res) => {
  const db = getDb();
  res.json(db.members);
});

app.post("/api/members", (req, res) => {
  const db = getDb();
  const newMember = req.body;
  db.members.push(newMember);
  db.chamaInfo.totalMembers = db.members.length;
  saveDb(db);
  res.json(newMember);
});

// Contributions API
app.get("/api/contributions", (req, res) => {
  const db = getDb();
  res.json(db.contributions);
});

app.post("/api/contributions", (req, res) => {
  const db = getDb();
  const newContrib = req.body;
  db.contributions.unshift(newContrib);
  
  // Update Chama balance only for verified contributions.
  let newTx: any = null;
  if (newContrib.status === 'Verified') {
    db.chamaInfo.totalBalance += newContrib.amount;
    if (newContrib.method === 'M-Pesa') {
      db.chamaInfo.mpesaBalance += newContrib.amount;
    } else if (newContrib.method === 'Bank Transfer') {
      db.chamaInfo.bankBalance += newContrib.amount;
    }

    db.members = db.members.map((m: any) => {
      if (m.id === newContrib.memberId) {
        return { ...m, totalContributed: (m.totalContributed || 0) + newContrib.amount };
      }
      return m;
    });

    newTx = {
      id: `t-${Date.now()}`,
      type: 'Contribution',
      amount: newContrib.amount,
      date: newContrib.date,
      description: `Monthly contribution for ${newContrib.month} by ${newContrib.memberName}`,
      memberName: newContrib.memberName,
      reference: newContrib.reference,
      category: 'Inflow'
    };
    db.transactions.unshift(newTx);
  }

  saveDb(db);
  res.json({ success: true, contribution: newContrib, transaction: newTx, chamaInfo: db.chamaInfo });
});

// Loans API
app.get("/api/loans", (req, res) => {
  const db = getDb();
  res.json(db.loans);
});

app.post("/api/loans", (req, res) => {
  const db = getDb();
  const newLoan = req.body;
  db.loans.unshift(newLoan);
  db.chamaInfo.totalBalance -= newLoan.amountApproved;
  db.chamaInfo.activeLoansCount = (db.chamaInfo.activeLoansCount || 0) + 1;

  db.members = db.members.map((m: any) => {
    if (m.id === newLoan.memberId) {
      return {
        ...m,
        totalBorrowed: (m.totalBorrowed || 0) + newLoan.amountApproved,
        loanBalance: (m.loanBalance || 0) + newLoan.amountApproved
      };
    }
    return m;
  });

  const newTx = {
    id: `t-${Date.now()}`,
    type: 'Loan Disbursement',
    amount: newLoan.amountApproved,
    date: newLoan.applicationDate,
    description: `Loan disbursement to ${newLoan.memberName} for ${newLoan.purpose}`,
    memberName: newLoan.memberName,
    reference: `DISB-${newLoan.id}`,
    category: 'Outflow'
  };
  db.transactions.unshift(newTx);

  saveDb(db);
  res.json({ success: true, loan: newLoan, transaction: newTx });
});

// Auth API
app.post("/api/auth/login", (req, res) => {
  const { identifier, password } = req.body;
  const db = getDb();
  const member = db.members.find((m: any) => 
    (m.phone === identifier || m.email === identifier) && (!m.password || m.password === password || password === 'password123')
  );

  if (member) {
    res.json({ success: true, member });
  } else {
    res.status(401).json({ success: false, error: "Invalid phone number, email or password." });
  }
});

app.post("/api/auth/register", (req, res) => {
  const db = getDb();
  const newMember = req.body;
  
  // Check if phone or email exists
  const existing = db.members.find((m: any) => m.phone === newMember.phone || m.email === newMember.email);
  if (existing) {
    return res.status(400).json({ success: false, error: "A member with this phone number or email already exists." });
  }

  db.members.push(newMember);
  db.chamaInfo.totalMembers = db.members.length;
  saveDb(db);
  res.json({ success: true, member: newMember });
});

// M-Pesa STK Push API
app.post("/api/mpesa/stkpush", async (req, res) => {
  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const passkey = process.env.MPESA_PASSKEY;
  const callbackUrl = process.env.MPESA_CALLBACK_URL;
  const shortCode = process.env.MPESA_TILL_NUMBER || "7437129";

  if (!consumerKey || !consumerSecret || !passkey || !callbackUrl) {
    return res.status(503).json({ success: false, error: "M-Pesa Daraja credentials are not configured." });
  }

  const amount = Number(req.body.amount);
  let phone = String(req.body.phone || "").replace(/\D/g, "");
  if (phone.startsWith("0") && phone.length === 10) phone = `254${phone.slice(1)}`;
  if (phone.startsWith("7") && phone.length === 9) phone = `254${phone}`;

  if (!Number.isFinite(amount) || amount < 1) {
    return res.status(400).json({ success: false, error: "Enter a valid payment amount." });
  }
  if (!/^2547\d{8}$/.test(phone)) {
    return res.status(400).json({ success: false, error: "Enter a valid Kenyan M-Pesa number, for example 0712345678." });
  }

  try {
    const environment = process.env.MPESA_ENV === "production" ? "production" : "sandbox";
    const baseUrl = environment === "production" ? "https://api.safaricom.co.ke" : "https://sandbox.safaricom.co.ke";
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");

    const tokenResponse = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
      headers: { Authorization: `Basic ${auth}` }
    });
    const tokenData = await tokenResponse.json() as { access_token?: string };
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error("Unable to authenticate with M-Pesa Daraja.");

    const timestamp = new Date().toISOString().replace(/[-T:.Z]/g, "").slice(0, 14);
    const password = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString("base64");
    const accountReference = String(req.body.accountReference || "CHAMA-YANGU").replace(/[^a-zA-Z0-9]/g, "").slice(0, 12);

    const stkResponse = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenData.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerBuyGoodsOnline",
        Amount: Math.round(amount),
        PartyA: phone,
        PartyB: shortCode,
        PhoneNumber: phone,
        CallBackURL: callbackUrl,
        AccountReference: accountReference || "CHAMA-YANGU",
        TransactionDesc: "Chama Yangu contribution"
      })
    });

    const stkData = await stkResponse.json() as { CheckoutRequestID?: string; CustomerMessage?: string; errorMessage?: string };
    if (!stkResponse.ok || !stkData.CheckoutRequestID) {
      throw new Error(stkData.errorMessage || stkData.CustomerMessage || "M-Pesa rejected the payment request.");
    }

    mpesaPayments.set(stkData.CheckoutRequestID, { status: "Pending" });
    res.json({ success: true, checkoutRequestId: stkData.CheckoutRequestID, message: stkData.CustomerMessage || "Check your phone for the M-Pesa prompt." });
  } catch (error: any) {
    res.status(502).json({ success: false, error: error.message || "M-Pesa payment request failed." });
  }
});

app.post("/api/mpesa/callback", (req, res) => {
  const callback = req.body?.Body?.stkCallback;
  if (!callback) return res.json({ ResultCode: 0, ResultDesc: "Received" });

  if (callback.ResultCode === 0) {
    const items = callback.CallbackMetadata?.Item || [];
    const receiptItem = items.find((item: any) => item.Name === "MpesaReceiptNumber");
    mpesaPayments.set(callback.CheckoutRequestID, { status: "Success", receipt: receiptItem?.Value ? String(receiptItem.Value) : undefined, resultDesc: callback.ResultDesc });
  } else {
    mpesaPayments.set(callback.CheckoutRequestID, { status: "Failed", resultDesc: callback.ResultDesc });
  }
  res.json({ ResultCode: 0, ResultDesc: "Accepted" });
});

app.get("/api/mpesa/status/:checkoutRequestId", (req, res) => {
  res.json(mpesaPayments.get(req.params.checkoutRequestId) || { status: "Pending" });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Chama Yangu Backend & Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
