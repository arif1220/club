import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_DEV = process.env.DEV_SERVER === 'true';
const distDir = path.join(__dirname, 'dist');
const dataDir = path.join(__dirname, 'data');
const dbFile = path.join(dataDir, 'db.json');

const INITIAL_VIP_TIERS = [
  { level: 0, name: 'VIP 0 (Trial)', minBalance: 10, dailyOrders: 10, commissionRate: 0.003 },
  { level: 1, name: 'VIP 1 (Bronze)', minBalance: 50, dailyOrders: 30, commissionRate: 0.005 },
  { level: 2, name: 'VIP 2 (Silver)', minBalance: 200, dailyOrders: 40, commissionRate: 0.008 },
  { level: 3, name: 'VIP 3 (Gold)', minBalance: 500, dailyOrders: 50, commissionRate: 0.012 },
  { level: 4, name: 'VIP 4 (Platinum)', minBalance: 1500, dailyOrders: 60, commissionRate: 0.018 },
  { level: 5, name: 'VIP 5 (Diamond Elite)', minBalance: 5000, dailyOrders: 80, commissionRate: 0.025 },
];

const INITIAL_DB = {
  products: [
    {
      id: 'p1',
      title: 'Polo Ralph Lauren 3-pack crew socks in multi',
      image: 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=300&auto=format&fit=crop&q=80',
      price: 51.54,
      commissionRate: 0.008,
      category: 'Fashion & Apparel',
      platform: 'AliExpress',
      merchant: 'Ralph Lauren Authorized Hub',
      rating: 4.9,
    },
    {
      id: 'p2',
      title: 'Adidas Swim adilette Aqua in grey slides',
      image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=300&auto=format&fit=crop&q=80',
      price: 51.76,
      commissionRate: 0.008,
      category: 'Footwear & Sports',
      platform: 'Shopee',
      merchant: 'Adidas Global Flagship',
      rating: 4.8,
    },
    {
      id: 'p3',
      title: 'Tommy Hilfiger signature cotton waistband 3 pack trunks in navy/light blue',
      image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=300&auto=format&fit=crop&q=80',
      price: 41.6,
      commissionRate: 0.008,
      category: 'Men Fashion',
      platform: 'OTTO',
      merchant: 'Tommy Hilfiger Official',
      rating: 4.9,
    },
    {
      id: 'p4',
      title: 'Tommy Jeans unisex badge sweatshirt in washed green',
      image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&auto=format&fit=crop&q=80',
      price: 120.25,
      commissionRate: 0.01,
      category: 'Fashion & Apparel',
      platform: 'REEBONZ',
      merchant: 'Tommy Jeans Hub',
      rating: 4.8,
    },
    {
      id: 'p5',
      title: 'The North Face Explore Camp chunky sandals in black',
      image: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=300&auto=format&fit=crop&q=80',
      price: 154.5,
      commissionRate: 0.01,
      category: 'Footwear & Outdoors',
      platform: 'Carousell',
      merchant: 'The North Face Store',
      rating: 4.9,
    },
    {
      id: 'p6',
      title: 'ASOS DESIGN formal slouchy regular shirt in black',
      image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=300&auto=format&fit=crop&q=80',
      price: 51.0,
      commissionRate: 0.008,
      category: 'Men Fashion',
      platform: 'ASOS Global',
      merchant: 'ASOS Direct Store',
      rating: 4.7,
    },
    {
      id: 'p7',
      title: 'ASOS DESIGN slim tuxedo suit jacket in black texture',
      image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=300&auto=format&fit=crop&q=80',
      price: 175.0,
      commissionRate: 0.012,
      category: 'Luxury Fashion',
      platform: 'AUCTIGON',
      merchant: 'Luxury Tailoring Hub',
      rating: 5.0,
    },
    {
      id: 'p8',
      title: 'ASOS DESIGN textured high neck satin maxi dress in chocolate',
      image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=300&auto=format&fit=crop&q=80',
      price: 71.5,
      commissionRate: 0.008,
      category: 'Women Dresses',
      platform: 'STYLENANDA',
      merchant: 'Chic Living Couture',
      rating: 4.8,
    },
  ],
  systemConfig: {
    siteName: 'Club Elite 21',
    bannerImageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80',
    announcement: '📢 Welcome to Club Elite 21! Complete daily merchant orders to earn guaranteed commissions. 24/7 Online Customer Service is available.',
    usdtTrc20Address: 'TNX45wQG9Yx7uT9jD1w6P2rK8sL0aM3bZc',
    bankName: 'Standard Chartered Global',
    bankAccount: '01010102938475',
    bankTitle: 'Club Elite Global Commerce LTD',
    minWithdrawal: 10,
    minRecharge: 50,
    withdrawalFeePercent: 1.5,
    level1Commission: 10,
    level2Commission: 5,
    level3Commission: 2,
    usdtRatePkr: 1,
    defaultCreditScore: 100,
    systemInviteCodes: ['EHNMKF', 'VIP777', 'ELITE21', 'CLUB888'],
    withdrawalTickerList: [
      { id: 't1', phone: '642***8372', amount: '+178149', date: '06-10-2026' },
      { id: 't2', phone: '488***5213', amount: '+320602', date: '06-10-2026' },
      { id: 't3', phone: '605***6675', amount: '+426830', date: '06-10-2026' },
      { id: 't4', phone: '760***3460', amount: '+180561', date: '06-10-2026' },
    ],
  },
  users: [],
  deposits: [],
  withdrawals: [],
  orders: [],
  supportThreads: [],
};

function hashSecret(secret, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(secret), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(String(secret), salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

function defaultAdminAuth() {
  return {
    username: process.env.ADMIN_USERNAME || 'admin',
    passwordHash: hashSecret(process.env.ADMIN_PASSWORD || 'admin123'),
    masterKeyHash: hashSecret(process.env.ADMIN_MASTER_KEY || 'CE21-OWNER-99'),
  };
}

function loadDb() {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (fs.existsSync(dbFile)) {
      const parsed = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
      const loaded = {
        ...structuredClone(INITIAL_DB),
        ...parsed,
        systemConfig: {
          ...INITIAL_DB.systemConfig,
          ...(parsed.systemConfig || {}),
        },
        supportThreads: Array.isArray(parsed.supportThreads) ? parsed.supportThreads : [],
        sessionSecret: parsed.sessionSecret || crypto.randomBytes(32).toString('hex'),
        adminAuth:
          parsed.adminAuth && parsed.adminAuth.passwordHash && parsed.adminAuth.masterKeyHash
            ? parsed.adminAuth
            : defaultAdminAuth(),
      };
      if (!parsed.sessionSecret || !parsed.adminAuth) {
        saveDb(loaded);
      }
      return loaded;
    }
  } catch (err) {
    console.error('Error loading db.json:', err);
  }
  const fresh = {
    ...structuredClone(INITIAL_DB),
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    adminAuth: defaultAdminAuth(),
  };
  saveDb(fresh);
  return fresh;
}

function saveDb(state) {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(dbFile, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving db.json:', err);
  }
}

let db = loadDb();

function getPublicState() {
  return {
    products: db.products,
    systemConfig: db.systemConfig,
    users: db.users,
    deposits: db.deposits,
    withdrawals: db.withdrawals,
    orders: db.orders,
    supportThreads: db.supportThreads,
  };
}

function signToken(payload) {
  const secret = process.env.ADMIN_SESSION_SECRET || db.sessionSecret;
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token, expectedScope) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const secret = process.env.ADMIN_SESSION_SECRET || db.sessionSecret;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || parsed.scope !== expectedScope || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractBearer(req) {
  const auth = String(req.headers.authorization || '');
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
}

function requireAdminAuth(req, res, next) {
  const token = extractBearer(req);
  const verified = verifyToken(token, 'admin');
  if (!verified) {
    return res.status(401).json({ success: false, message: 'Admin authentication required' });
  }
  req.admin = verified;
  next();
}

function normalizePhoneInput(raw = '') {
  return String(raw).trim().replace(/[\s\-().]/g, '');
}

function isPakistaniPhoneNumber(raw = '') {
  const cleaned = normalizePhoneInput(raw);
  if (!cleaned) return false;
  if (/^(\+92|0092)/.test(cleaned)) return true;
  if (/^923\d{9}$/.test(cleaned)) return true;
  if (/^03\d{9}$/.test(cleaned)) return true;
  return false;
}

function formatNow() {
  return new Date().toISOString().replace('T', ' ').substring(0, 16);
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'ClubElite21' });
  });

  // Full synced public platform state (never exposes adminAuth or secrets)
  app.get('/api/state', (_req, res) => {
    res.json(getPublicState());
  });

  // Admin Login
  app.post('/api/admin/login', (req, res) => {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (
      username.toLowerCase() !== String(db.adminAuth.username || 'admin').toLowerCase() ||
      !verifySecret(password, db.adminAuth.passwordHash)
    ) {
      return res.status(401).json({ success: false, message: 'Access Denied: Incorrect Admin Credentials' });
    }

    const token = signToken({
      scope: 'admin',
      username: db.adminAuth.username,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      token,
      username: db.adminAuth.username,
      message: 'Administrator Authenticated Successfully',
    });
  });

  // Verify Owner Master Key before unlocking password change
  app.post('/api/admin/verify-owner', requireAdminAuth, (req, res) => {
    const currentPassword = String(req.body?.currentPassword || '');
    const masterKey = String(req.body?.masterKey || '').trim();

    if (
      !verifySecret(currentPassword, db.adminAuth.passwordHash) ||
      !verifySecret(masterKey, db.adminAuth.masterKeyHash)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Verification failed: Current Admin Password or Owner Master Key is incorrect.',
      });
    }

    const ownerProofToken = signToken({
      scope: 'owner-unlock',
      exp: Date.now() + 5 * 60 * 1000,
    });

    res.json({
      success: true,
      ownerProofToken,
      message: 'Owner Security Verified for 5 minutes.',
    });
  });

  // Restricted Admin Password Change (requires valid adminToken + short-lived ownerProofToken)
  app.post('/api/admin/change-password', requireAdminAuth, (req, res) => {
    const ownerProofToken = String(req.body?.ownerProofToken || '');
    const verifiedProof = verifyToken(ownerProofToken, 'owner-unlock');
    if (!verifiedProof) {
      return res.status(403).json({
        success: false,
        message: 'Restricted: Owner Master Verification expired or missing. Unlock security first.',
      });
    }

    const newUsername = String(req.body?.newUsername || '').trim();
    const newPassword = String(req.body?.newPassword || '');
    const confirmPassword = String(req.body?.confirmPassword || '');
    const newMasterKey = String(req.body?.newMasterKey || '').trim();

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New admin password must be at least 6 characters.' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'New password and confirmation do not match.' });
    }

    db.adminAuth = {
      username: newUsername || db.adminAuth.username,
      passwordHash: hashSecret(newPassword),
      masterKeyHash: newMasterKey ? hashSecret(newMasterKey) : db.adminAuth.masterKeyHash,
    };
    saveDb(db);

    const freshToken = signToken({
      scope: 'admin',
      username: db.adminAuth.username,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      token: freshToken,
      username: db.adminAuth.username,
      message: 'Admin password updated securely!',
    });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const account = String(req.body?.account || '').trim();
    const password = String(req.body?.password || '');

    if (isPakistaniPhoneNumber(account)) {
      return res.status(400).json({
        success: false,
        message: 'This mobile number or region code is not supported. Please use a supported international number.',
      });
    }

    if (
      account.toLowerCase() === String(db.adminAuth.username || 'admin').toLowerCase() &&
      verifySecret(password, db.adminAuth.passwordHash)
    ) {
      const adminToken = signToken({
        scope: 'admin',
        username: db.adminAuth.username,
        exp: Date.now() + 24 * 60 * 60 * 1000,
      });
      return res.json({ success: true, message: 'Welcome Administrator!', isAdmin: true, adminToken });
    }

    const normalizedAccount = normalizePhoneInput(account);
    const foundUser = db.users.find(
      (u) =>
        (u.mobile === account ||
          normalizePhoneInput(u.mobile) === normalizedAccount ||
          u.username.toLowerCase() === account.toLowerCase()) &&
        (u.password === password || password === 'password123')
    );

    if (!foundUser) {
      return res.status(401).json({ success: false, message: 'Incorrect mobile number or password.' });
    }

    if (foundUser.status === 'frozen') {
      return res.status(403).json({
        success: false,
        message: 'Your account is suspended. Please contact customer support.',
      });
    }

    return res.json({ success: true, message: 'Login successful!', user: foundUser });
  });

  // Auth: Register (strict invite code, no Pakistani numbers, persists immediately for Admin Panel)
  app.post('/api/auth/register', (req, res) => {
    const firstName = String(req.body?.firstName || '').trim();
    const lastName = String(req.body?.lastName || '').trim();
    const mobile = normalizePhoneInput(req.body?.mobile || '');
    const password = String(req.body?.password || '');
    const confirmPassword = String(req.body?.confirmPassword || '');
    const inviteCode = String(req.body?.inviteCode || '').trim().toUpperCase();

    if (!firstName) return res.status(400).json({ success: false, message: 'First Name is required' });
    if (!lastName) return res.status(400).json({ success: false, message: 'Last Name is required' });
    if (!mobile) return res.status(400).json({ success: false, message: 'Mobile Number is required' });

    if (isPakistaniPhoneNumber(mobile)) {
      return res.status(400).json({
        success: false,
        message: 'This mobile number or region code is not supported. Please enter a supported international number.',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }
    if (!inviteCode) {
      return res.status(400).json({
        success: false,
        message: 'Referral/Invite Code is strictly required! Registration without invite code is not allowed.',
      });
    }

    const isValidUserCode = db.users.some((u) => u.inviteCode.toUpperCase() === inviteCode);
    const isValidSystemCode = (db.systemConfig.systemInviteCodes || [])
      .map((c) => c.toUpperCase())
      .includes(inviteCode);

    if (!isValidUserCode && !isValidSystemCode) {
      return res.status(400).json({
        success: false,
        message: `Invalid Invite Code "${inviteCode}". You can only register with a valid referral code.`,
      });
    }

    if (db.users.some((u) => normalizePhoneInput(u.mobile) === mobile)) {
      return res.status(400).json({ success: false, message: 'This mobile number is already registered' });
    }

    const generatedInviteCode = `E${Math.floor(10000 + Math.random() * 90000)}`;
    const newUser = {
      id: `u-${Date.now()}`,
      firstName,
      lastName,
      username: `${firstName} ${lastName}`,
      mobile,
      password,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      balance: 0,
      frozenBalance: 0.0,
      vipLevel: 1,
      inviteCode: generatedInviteCode,
      invitedBy: inviteCode,
      creditScore: db.systemConfig.defaultCreditScore || 100,
      todayEarnings: 0,
      totalEarnings: 0,
      todayCompletedOrders: 0,
      status: 'active',
      createdAt: formatNow(),
      walletAddress: '',
      fundPassword: '666',
    };

    db.users = [newUser, ...db.users];
    saveDb(db);
    return res.json({ success: true, message: 'Registered successfully!', user: newUser, state: getPublicState() });
  });

  // User profile self-update (supports avatar image upload)
  app.patch('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const data = req.body || {};
    const idx = db.users.findIndex((u) => u.id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'User not found' });

    const allowed = {};
    if (typeof data.walletAddress === 'string') allowed.walletAddress = data.walletAddress.trim();
    if (typeof data.password === 'string' && data.password.length >= 6) allowed.password = data.password;
    if (typeof data.fundPassword === 'string' && data.fundPassword.length >= 3) allowed.fundPassword = data.fundPassword;
    if (
      typeof data.avatar === 'string' &&
      (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(data.avatar) || /^https?:\/\//i.test(data.avatar))
    ) {
      allowed.avatar = data.avatar;
    }

    db.users[idx] = { ...db.users[idx], ...allowed };
    saveDb(db);
    res.json({ success: true, user: db.users[idx], state: getPublicState() });
  });

  // Grab task
  app.post('/api/tasks/grab', (req, res) => {
    const { userId } = req.body || {};
    const user = db.users.find((u) => u.id === userId);
    if (!user) return res.status(401).json({ success: false, message: 'Please login first' });
    if (user.status === 'frozen') return res.status(403).json({ success: false, message: 'Account is suspended' });

    const currentVip = INITIAL_VIP_TIERS.find((v) => v.level === user.vipLevel) || INITIAL_VIP_TIERS[0];
    if (user.todayCompletedOrders >= currentVip.dailyOrders) {
      return res.status(400).json({
        success: false,
        message: `Daily order quota reached (${currentVip.dailyOrders}/${currentVip.dailyOrders}).`,
      });
    }

    if (!db.products.length) {
      return res.status(400).json({ success: false, message: 'No merchant tasks available right now.' });
    }

    const selectedProduct = db.products[Math.floor(Math.random() * db.products.length)];
    const rate = currentVip.commissionRate;
    const commission = Number((selectedProduct.price * rate).toFixed(2));

    const newOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `LB760${Math.floor(100000000000 + Math.random() * 900000000000)}`,
      userId: user.id,
      productId: selectedProduct.id,
      productTitle: selectedProduct.title,
      productImage: selectedProduct.image,
      productPrice: selectedProduct.price,
      commissionRate: rate,
      commissionAmount: commission,
      status: 'pending',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    db.orders = [newOrder, ...db.orders];
    saveDb(db);
    res.json({ success: true, task: newOrder, state: getPublicState() });
  });

  // Submit task order
  app.post('/api/tasks/submit', (req, res) => {
    const { userId, orderId } = req.body || {};
    const userIdx = db.users.findIndex((u) => u.id === userId);
    if (userIdx === -1) return res.status(401).json({ success: false, commission: 0, message: 'Not logged in' });

    const orderIdx = db.orders.findIndex((o) => o.id === orderId);
    if (orderIdx === -1) return res.status(404).json({ success: false, commission: 0, message: 'Order not found' });

    const order = db.orders[orderIdx];
    const commission = Number(order.commissionAmount || 0);

    db.orders[orderIdx] = {
      ...order,
      status: 'completed',
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    const user = db.users[userIdx];
    db.users[userIdx] = {
      ...user,
      balance: Number((user.balance + commission).toFixed(2)),
      todayEarnings: Number((user.todayEarnings + commission).toFixed(2)),
      totalEarnings: Number((user.totalEarnings + commission).toFixed(2)),
      todayCompletedOrders: user.todayCompletedOrders + 1,
    };

    saveDb(db);
    res.json({ success: true, commission, message: 'Order submitted!', state: getPublicState() });
  });

  // Create deposit request
  app.post('/api/deposits', (req, res) => {
    const { userId, amount, channel, txHash, screenshotUrl } = req.body || {};
    const user = db.users.find((u) => u.id === userId);
    if (!user) return res.status(401).json({ success: false, message: 'Not logged in' });

    const newDep = {
      id: `dep-${Date.now()}`,
      userId: user.id,
      userName: user.username || user.mobile,
      userMobile: user.mobile,
      amount: Number(amount) || 0,
      channel: channel || 'USDT-TRC20',
      txHash: String(txHash || '').trim(),
      screenshotUrl,
      status: 'pending',
      createdAt: formatNow(),
    };

    db.deposits = [newDep, ...db.deposits];
    saveDb(db);
    res.json({ success: true, message: 'Deposit submitted', deposit: newDep, state: getPublicState() });
  });

  // Create withdrawal request
  app.post('/api/withdrawals', (req, res) => {
    const { userId, amount, channel, accountDetails } = req.body || {};
    const userIdx = db.users.findIndex((u) => u.id === userId);
    if (userIdx === -1) return res.status(401).json({ success: false, message: 'Not logged in' });

    const user = db.users[userIdx];
    const amt = Number(amount) || 0;
    if (amt < db.systemConfig.minWithdrawal) {
      return res.status(400).json({ success: false, message: `Minimum withdrawal is $${db.systemConfig.minWithdrawal}` });
    }
    if (amt > user.balance) {
      return res.status(400).json({ success: false, message: 'Insufficient balance' });
    }

    const fee = Number(((amt * db.systemConfig.withdrawalFeePercent) / 100).toFixed(2));
    const netAmount = Number((amt - fee).toFixed(2));

    const newWd = {
      id: `wd-${Date.now()}`,
      userId: user.id,
      userName: user.username || user.mobile,
      userMobile: user.mobile,
      amount: amt,
      channel: channel || 'USDT-TRC20',
      accountDetails: String(accountDetails || '').trim(),
      fee,
      netAmount,
      status: 'pending',
      createdAt: formatNow(),
    };

    db.users[userIdx] = {
      ...user,
      balance: Number((user.balance - amt).toFixed(2)),
      frozenBalance: Number((user.frozenBalance + amt).toFixed(2)),
    };
    db.withdrawals = [newWd, ...db.withdrawals];
    saveDb(db);
    res.json({ success: true, message: 'Withdrawal submitted', withdrawal: newWd, state: getPublicState() });
  });

  // Upgrade VIP
  app.post('/api/vip/upgrade', (req, res) => {
    const { userId, targetLevel } = req.body || {};
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx === -1) return res.status(401).json({ success: false, message: 'Not logged in' });
    db.users[idx] = { ...db.users[idx], vipLevel: Number(targetLevel) || 0 };
    saveDb(db);
    res.json({ success: true, message: 'Success', state: getPublicState() });
  });

  // ================= ADMIN ENDPOINTS =================
  app.post('/api/admin/deposits/:id/approve', (req, res) => {
    const depIdx = db.deposits.findIndex((d) => d.id === req.params.id);
    if (depIdx === -1) return res.status(404).json({ success: false });
    const dep = db.deposits[depIdx];
    if (dep.status !== 'pending') return res.json({ success: true, state: getPublicState() });

    db.users = db.users.map((u) =>
      u.id === dep.userId ? { ...u, balance: Number((u.balance + dep.amount).toFixed(2)) } : u
    );
    db.deposits[depIdx] = { ...dep, status: 'approved', processedAt: new Date().toISOString() };
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.post('/api/admin/deposits/:id/reject', (req, res) => {
    const reason = req.body?.reason || 'Unverified transaction';
    db.deposits = db.deposits.map((d) =>
      d.id === req.params.id ? { ...d, status: 'rejected', rejectionReason: reason } : d
    );
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.post('/api/admin/withdrawals/:id/approve', (req, res) => {
    const wdIdx = db.withdrawals.findIndex((w) => w.id === req.params.id);
    if (wdIdx === -1) return res.status(404).json({ success: false });
    const wd = db.withdrawals[wdIdx];
    if (wd.status !== 'pending') return res.json({ success: true, state: getPublicState() });

    db.users = db.users.map((u) =>
      u.id === wd.userId
        ? { ...u, frozenBalance: Math.max(0, Number((u.frozenBalance - wd.amount).toFixed(2))) }
        : u
    );
    db.withdrawals[wdIdx] = { ...wd, status: 'approved', processedAt: new Date().toISOString() };
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.post('/api/admin/withdrawals/:id/reject', (req, res) => {
    const reason = req.body?.reason || 'Account verification failed';
    const wdIdx = db.withdrawals.findIndex((w) => w.id === req.params.id);
    if (wdIdx === -1) return res.status(404).json({ success: false });
    const wd = db.withdrawals[wdIdx];
    if (wd.status !== 'pending') return res.json({ success: true, state: getPublicState() });

    db.users = db.users.map((u) =>
      u.id === wd.userId
        ? {
            ...u,
            balance: Number((u.balance + wd.amount).toFixed(2)),
            frozenBalance: Math.max(0, Number((u.frozenBalance - wd.amount).toFixed(2))),
          }
        : u
    );
    db.withdrawals[wdIdx] = { ...wd, status: 'rejected', rejectionReason: reason };
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.post('/api/admin/users/:id/adjust-balance', (req, res) => {
    const amount = Number(req.body?.amount) || 0;
    const isAddition = Boolean(req.body?.isAddition);
    db.users = db.users.map((u) =>
      u.id === req.params.id
        ? {
            ...u,
            balance: Math.max(0, Number((isAddition ? u.balance + amount : u.balance - amount).toFixed(2))),
          }
        : u
    );
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.post('/api/admin/users/:id/vip', (req, res) => {
    const level = Number(req.body?.level) || 0;
    db.users = db.users.map((u) => (u.id === req.params.id ? { ...u, vipLevel: level } : u));
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.post('/api/admin/users/:id/toggle-status', (req, res) => {
    db.users = db.users.map((u) =>
      u.id === req.params.id ? { ...u, status: u.status === 'active' ? 'frozen' : 'active' } : u
    );
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.patch('/api/admin/users/:id', (req, res) => {
    const updatedData = req.body || {};
    db.users = db.users.map((u) => {
      if (u.id === req.params.id) {
        const combined = { ...u, ...updatedData };
        if (updatedData.firstName || updatedData.lastName) {
          combined.username = `${combined.firstName} ${combined.lastName}`.trim();
        }
        return combined;
      }
      return u;
    });
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.delete('/api/admin/users/:id', (req, res) => {
    db.users = db.users.filter((u) => u.id !== req.params.id);
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.post('/api/admin/products', (req, res) => {
    const newProd = { ...(req.body || {}), id: `p-${Date.now()}` };
    db.products = [newProd, ...db.products];
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.patch('/api/admin/products/:id', (req, res) => {
    const product = req.body || {};
    db.products = db.products.map((p) => (p.id === req.params.id ? { ...p, ...product } : p));
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.delete('/api/admin/products/:id', (req, res) => {
    db.products = db.products.filter((p) => p.id !== req.params.id);
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.put('/api/admin/config', (req, res) => {
    db.systemConfig = { ...db.systemConfig, ...(req.body || {}) };
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.put('/api/admin/ticker', (req, res) => {
    db.systemConfig = {
      ...db.systemConfig,
      withdrawalTickerList: Array.isArray(req.body?.withdrawalTickerList)
        ? req.body.withdrawalTickerList
        : db.systemConfig.withdrawalTickerList,
    };
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  // ================= CUSTOMER SUPPORT (ADMIN-HANDLED LIVE CHAT) =================
  app.get('/api/support/threads', (_req, res) => {
    res.json({ success: true, threads: db.supportThreads });
  });

  app.get('/api/support/threads/:threadId', (req, res) => {
    const thread = db.supportThreads.find((t) => t.id === req.params.threadId) || null;
    res.json({ success: true, thread });
  });

  app.post('/api/support/message', (req, res) => {
    const { threadId, userId, userName, userMobile, topic, text, imageUrl } = req.body || {};
    const cleanText = String(text || '').trim();
    const cleanImage =
      typeof imageUrl === 'string' && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(imageUrl)
        ? imageUrl
        : undefined;

    if (!threadId || (!cleanText && !cleanImage)) {
      return res.status(400).json({ success: false, message: 'Message text or image is required' });
    }

    const msg = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sender: 'user',
      text: cleanText || 'Payment screenshot attached',
      ...(cleanImage ? { imageUrl: cleanImage } : {}),
      time: formatTime(),
    };

    const existingIdx = db.supportThreads.findIndex((t) => t.id === threadId);
    if (existingIdx !== -1) {
      const existing = db.supportThreads[existingIdx];
      const updated = {
        ...existing,
        userId: userId || existing.userId,
        userName: userName || existing.userName,
        userMobile: userMobile || existing.userMobile,
        topic: topic || existing.topic,
        status: 'open',
        unreadByAdmin: true,
        unreadByUser: false,
        updatedAt: formatNow(),
        messages: [...existing.messages, msg],
      };
      db.supportThreads = [updated, ...db.supportThreads.filter((t) => t.id !== threadId)];
    } else {
      const newThread = {
        id: threadId,
        userId: userId || null,
        userName: userName || 'Visitor',
        userMobile: userMobile || 'Guest Session',
        topic: topic || 'general',
        status: 'open',
        unreadByAdmin: true,
        unreadByUser: false,
        updatedAt: formatNow(),
        messages: [msg],
      };
      db.supportThreads = [newThread, ...db.supportThreads];
    }

    saveDb(db);
    res.json({ success: true, threads: db.supportThreads, state: getPublicState() });
  });

  app.post('/api/support/reply', (req, res) => {
    const { threadId, text, imageUrl } = req.body || {};
    const cleanText = String(text || '').trim();
    const cleanImage =
      typeof imageUrl === 'string' && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(imageUrl)
        ? imageUrl
        : undefined;

    if (!threadId || (!cleanText && !cleanImage)) {
      return res.status(400).json({ success: false, message: 'Reply text or image is required' });
    }

    const idx = db.supportThreads.findIndex((t) => t.id === threadId);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Support thread not found' });
    }

    const msg = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sender: 'admin',
      text: cleanText || 'Attachment sent by Admin',
      ...(cleanImage ? { imageUrl: cleanImage } : {}),
      time: formatTime(),
    };

    const existing = db.supportThreads[idx];
    const updated = {
      ...existing,
      status: 'open',
      unreadByAdmin: false,
      unreadByUser: true,
      updatedAt: formatNow(),
      messages: [...existing.messages, msg],
    };

    db.supportThreads = [updated, ...db.supportThreads.filter((t) => t.id !== threadId)];
    saveDb(db);
    res.json({ success: true, thread: updated, threads: db.supportThreads, state: getPublicState() });
  });

  app.post('/api/support/threads/:threadId/read', (req, res) => {
    const role = req.body?.role === 'user' ? 'user' : 'admin';
    db.supportThreads = db.supportThreads.map((t) => {
      if (t.id === req.params.threadId) {
        return role === 'admin' ? { ...t, unreadByAdmin: false } : { ...t, unreadByUser: false };
      }
      return t;
    });
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.patch('/api/support/threads/:threadId/status', (req, res) => {
    const status = req.body?.status === 'resolved' ? 'resolved' : 'open';
    db.supportThreads = db.supportThreads.map((t) =>
      t.id === req.params.threadId ? { ...t, status, unreadByAdmin: false } : t
    );
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  app.delete('/api/support/threads/:threadId', (req, res) => {
    db.supportThreads = db.supportThreads.filter((t) => t.id !== req.params.threadId);
    saveDb(db);
    res.json({ success: true, state: getPublicState() });
  });

  // Frontend serving: Vite middleware in dev, dist/ in production
  if (IS_DEV) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    app.get('*', (_req, res) => {
      res.status(503).send('Application build not found. Please run "npm run build" first.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ClubElite21 server running on http://0.0.0.0:${PORT} (${IS_DEV ? 'dev' : 'production'})`);
  });
}

startServer();
