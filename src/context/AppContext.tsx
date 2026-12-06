import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  Product,
  VIPTier,
  SystemConfig,
  TaskOrder,
  DepositRequest,
  WithdrawalRequest,
  TeamMember,
  TickerItem,
  SupportThread,
} from '../types';
const DEFAULT_VIP_TIERS: VIPTier[] = [
  {
    level: 0,
    name: 'VIP 0 (Trial)',
    minBalance: 10,
    dailyOrders: 10,
    commissionRate: 0.003,
    badgeColor: 'bg-slate-600',
    icon: 'Award',
    benefits: ['10 Tasks Daily', '0.3% Commission', 'Standard Support', 'USDT TRC-20 Payouts'],
  },
  {
    level: 1,
    name: 'VIP 1 (Bronze)',
    minBalance: 50,
    dailyOrders: 30,
    commissionRate: 0.005,
    badgeColor: 'bg-amber-700',
    icon: 'Crown',
    benefits: ['30 Tasks Daily', '0.5% Commission', 'Fast Payouts', 'Team Commissions L1'],
  },
  {
    level: 2,
    name: 'VIP 2 (Silver)',
    minBalance: 200,
    dailyOrders: 40,
    commissionRate: 0.008,
    badgeColor: 'bg-slate-400',
    icon: 'Gem',
    benefits: ['40 Tasks Daily', '0.8% Commission', 'Priority Matching', 'Team Commissions L1-L2'],
  },
  {
    level: 3,
    name: 'VIP 3 (Gold)',
    minBalance: 500,
    dailyOrders: 50,
    commissionRate: 0.012,
    badgeColor: 'bg-amber-500',
    icon: 'Crown',
    benefits: ['50 Tasks Daily', '1.2% Commission', 'VIP Account Manager', 'Team Commissions L1-L3'],
  },
  {
    level: 4,
    name: 'VIP 4 (Platinum)',
    minBalance: 1500,
    dailyOrders: 60,
    commissionRate: 0.018,
    badgeColor: 'bg-cyan-500',
    icon: 'Sparkles',
    benefits: ['60 Tasks Daily', '1.8% Commission', 'Zero Withdrawal Fee', 'Exclusive High-Ticket Tasks'],
  },
  {
    level: 5,
    name: 'VIP 5 (Diamond Elite)',
    minBalance: 5000,
    dailyOrders: 80,
    commissionRate: 0.025,
    badgeColor: 'bg-purple-600',
    icon: 'Gem',
    benefits: ['80 Tasks Daily', '2.5% Commission', 'Instant Approval', 'All Platform Privileges'],
  },
];

const DEFAULT_PRODUCTS: Product[] = [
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
];

const DEFAULT_SYSTEM_CONFIG: SystemConfig = {
  siteName: 'Club Elite 21',
  bannerImageUrl:
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80',
  announcement:
    'Welcome to Club Elite 21! Complete daily merchant orders to earn guaranteed commissions. 24/7 Live Customer Support is available.',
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
    { id: 't1', phone: '642***8372', amount: '+178149', date: '12-06-2026' },
    { id: 't2', phone: '488***5213', amount: '+320602', date: '12-06-2026' },
    { id: 't3', phone: '605***6675', amount: '+426830', date: '12-06-2026' },
    { id: 't4', phone: '760***3460', amount: '+180561', date: '12-06-2026' },
  ],
};

interface RegisterParams {
  firstName: string;
  lastName: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  inviteCode: string;
}

interface SendSupportParams {
  threadId: string;
  userId: string | null;
  userName: string;
  userMobile: string;
  topic: 'deposit' | 'withdraw' | 'general';
  text: string;
  imageUrl?: string;
}

interface BackendState {
  users: User[];
  products: Product[];
  systemConfig: SystemConfig;
  orders: TaskOrder[];
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
  supportThreads?: SupportThread[];
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  products: Product[];
  vipTiers: VIPTier[];
  systemConfig: SystemConfig;
  orders: TaskOrder[];
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
  supportThreads: SupportThread[];
  unreadSupportCount: number;
  activeTab: 'home' | 'task' | 'vip' | 'team' | 'mine';
  isAdminMode: boolean;
  language: 'en';
  viewingAsMobile: boolean;
  notification: string | null;
  setActiveTab: (tab: 'home' | 'task' | 'vip' | 'team' | 'mine') => void;
  setIsAdminMode: (admin: boolean) => void;
  setLanguage: (lang: 'en') => void;
  setViewingAsMobile: (val: boolean) => void;
  showNotification: (msg: string) => void;
  refreshState: () => Promise<void>;
  login: (mobile: string, pass: string) => Promise<{ success: boolean; message: string; isAdmin?: boolean }>;
  register: (params: RegisterParams) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  grabNewTask: () => Promise<{ success: boolean; task?: TaskOrder; message?: string }>;
  submitTaskOrder: (orderId: string) => Promise<{ success: boolean; commission: number; message: string }>;
  createDeposit: (
    amount: number,
    channel: any,
    txHash: string,
    screenshotUrl?: string
  ) => Promise<{ success: boolean; message: string }>;
  createWithdrawal: (
    amount: number,
    channel: any,
    accountDetails: string,
    fundPassword?: string
  ) => Promise<{ success: boolean; message: string }>;
  upgradeVIP: (targetLevel: number) => Promise<{ success: boolean; message: string }>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  getUserTeam: (userId: string) => TeamMember[];
  // Live Customer Support Methods
  sendSupportMessage: (params: SendSupportParams) => Promise<{ success: boolean; message?: string }>;
  adminReplySupport: (threadId: string, text: string, imageUrl?: string) => Promise<{ success: boolean; message?: string }>;
  markSupportRead: (threadId: string, role: 'admin' | 'user') => Promise<void>;
  adminUpdateSupportStatus: (threadId: string, status: 'open' | 'resolved') => Promise<void>;
  adminDeleteSupportThread: (threadId: string) => Promise<void>;
  // Secure Admin Auth & Restricted Password Gate
  adminLogin: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  adminLogoutSession: () => void;
  adminVerifyOwner: (
    currentPassword: string,
    masterKey: string
  ) => Promise<{ success: boolean; ownerProofToken?: string; message?: string }>;
  adminChangePassword: (params: {
    ownerProofToken: string;
    newUsername?: string;
    newPassword: string;
    confirmPassword: string;
    newMasterKey?: string;
  }) => Promise<{ success: boolean; message: string }>;
  // Comprehensive Admin Methods
  adminApproveDeposit: (depositId: string) => Promise<void>;
  adminRejectDeposit: (depositId: string, reason?: string) => Promise<void>;
  adminApproveWithdrawal: (withdrawalId: string) => Promise<void>;
  adminRejectWithdrawal: (withdrawalId: string, reason?: string) => Promise<void>;
  adminAdjustBalance: (userId: string, amount: number, isAddition: boolean) => Promise<void>;
  adminChangeUserVIP: (userId: string, level: number) => Promise<void>;
  adminToggleUserStatus: (userId: string) => Promise<void>;
  adminUpdateUserFull: (userId: string, updatedData: Partial<User>) => Promise<void>;
  adminDeleteUser: (userId: string) => Promise<void>;
  adminAddProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  adminUpdateProduct: (product: Product) => Promise<void>;
  adminDeleteProduct: (productId: string) => Promise<void>;
  adminUpdateConfig: (newConfig: Partial<SystemConfig>) => Promise<void>;
  adminUpdateTickerList: (newList: TickerItem[]) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const isPakistaniPhoneNumber = (raw: string): boolean => {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  if (!cleaned) return false;
  if (/^(\+92|0092)/.test(cleaned)) return true;
  if (/^923\d{9}$/.test(cleaned)) return true;
  if (/^03\d{9}$/.test(cleaned)) return true;
  return false;
};

function getAdminHeaders(): Record<string, string> {
  try {
    const token = sessionStorage.getItem('ce21_admin_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

async function apiJson<T = any>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && data && typeof data === 'object' && !('success' in data)) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const loadStoredId = (): string | null => {
    try {
      const item = localStorage.getItem('clubelite21_v4_currentUserId');
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  };

  const [users, setUsers] = useState<User[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(loadStoredId);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [vipTiers] = useState<VIPTier[]>(DEFAULT_VIP_TIERS);
  const [systemConfig, setSystemConfig] = useState<SystemConfig>(DEFAULT_SYSTEM_CONFIG);
  const [orders, setOrders] = useState<TaskOrder[]>([]);
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [supportThreads, setSupportThreads] = useState<SupportThread[]>([]);
  const [hasSyncedServer, setHasSyncedServer] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<'home' | 'task' | 'vip' | 'team' | 'mine'>('home');
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [language, setLanguage] = useState<'en'>('en');
  const [viewingAsMobile, setViewingAsMobile] = useState<boolean>(true);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('clubelite21_v4_currentUserId', JSON.stringify(currentUserId));
    } catch (e) {
      console.error(e);
    }
  }, [currentUserId]);

  const applyServerState = useCallback((state?: BackendState | null) => {
    if (!state) return;
    if (Array.isArray(state.users)) setUsers(state.users);
    if (Array.isArray(state.products)) setProducts(state.products);
    if (state.systemConfig) setSystemConfig(state.systemConfig);
    if (Array.isArray(state.orders)) setOrders(state.orders);
    if (Array.isArray(state.deposits)) setDeposits(state.deposits);
    if (Array.isArray(state.withdrawals)) setWithdrawals(state.withdrawals);
    if (Array.isArray(state.supportThreads)) setSupportThreads(state.supportThreads);
  }, []);

  const refreshState = useCallback(async () => {
    try {
      const res = await fetch('/api/state', { cache: 'no-store' });
      if (!res.ok) return;
      const data: BackendState = await res.json();
      applyServerState(data);
      setHasSyncedServer(true);
    } catch {
      // Keep current state if temporary network glitch occurs
    }
  }, [applyServerState]);

  // Initial sync + real-time polling so new users, approvals, and support chat update live across Admin & Client
  useEffect(() => {
    let active = true;
    const poll = async () => {
      if (!active) return;
      await refreshState();
    };
    poll();
    const interval = setInterval(poll, 2500);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [refreshState]);

  // Ensure deleted or reset user sessions are cleared after server sync
  useEffect(() => {
    if (hasSyncedServer && currentUserId && !users.some((u) => u.id === currentUserId)) {
      setCurrentUserId(null);
    }
  }, [hasSyncedServer, currentUserId, users]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const currentUser = users.find((u) => u.id === currentUserId) || null;
  const unreadSupportCount = supportThreads.filter((t) => t.unreadByAdmin).length;

  // Sign in / Login (Number + Password)
  const login = async (account: string, pass: string) => {
    const cleanAccount = account.trim();
    if (isPakistaniPhoneNumber(cleanAccount)) {
      return {
        success: false,
        message: 'This mobile number or region code is not supported. Please use a supported international number.',
      };
    }

    try {
      const data = await apiJson<{
        success: boolean;
        message: string;
        isAdmin?: boolean;
        adminToken?: string;
        user?: User;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ account: cleanAccount, password: pass }),
      });

      if (!data.success) {
        return { success: false, message: data.message || 'Login failed' };
      }

      if (data.isAdmin) {
        if (data.adminToken) {
          sessionStorage.setItem('ce21_admin_token', data.adminToken);
          sessionStorage.setItem('ce21_admin_auth', 'true');
        }
        setIsAdminMode(true);
        showNotification('Logged into Master Admin Control Panel');
        return { success: true, message: 'Welcome Administrator!', isAdmin: true };
      }

      if (data.user) {
        setUsers((prev) => (prev.some((u) => u.id === data.user!.id) ? prev : [data.user!, ...prev]));
        setCurrentUserId(data.user.id);
        await refreshState();
        showNotification(`Welcome back, ${data.user.firstName || data.user.username}!`);
        return { success: true, message: 'Login successful!' };
      }

      return { success: false, message: 'Incorrect mobile number or password.' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Unable to connect to server' };
    }
  };

  // Dedicated Master Admin Portal Login & Restricted Password Security Gate
  const adminLogin = async (username: string, password: string) => {
    try {
      const data = await apiJson<{
        success: boolean;
        token?: string;
        username?: string;
        message?: string;
      }>('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (!data.success || !data.token) {
        return { success: false, message: data.message || 'Access Denied: Incorrect Admin Credentials' };
      }

      sessionStorage.setItem('ce21_admin_token', data.token);
      sessionStorage.setItem('ce21_admin_auth', 'true');
      showNotification(data.message || 'Administrator Authenticated Successfully');
      return { success: true, message: data.message || 'Authenticated' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Unable to authenticate with server' };
    }
  };

  const adminLogoutSession = () => {
    try {
      sessionStorage.removeItem('ce21_admin_token');
      sessionStorage.removeItem('ce21_admin_auth');
    } catch {
      // Ignore storage error
    }
    setIsAdminMode(false);
    showNotification('Admin session closed');
  };

  const adminVerifyOwner = async (currentPassword: string, masterKey: string) => {
    try {
      const data = await apiJson<{
        success: boolean;
        ownerProofToken?: string;
        message?: string;
      }>('/api/admin/verify-owner', {
        method: 'POST',
        headers: getAdminHeaders(),
        body: JSON.stringify({ currentPassword, masterKey: masterKey.trim() }),
      });
      if (!data.success || !data.ownerProofToken) {
        return { success: false, message: data.message || 'Owner security verification failed' };
      }
      return { success: true, ownerProofToken: data.ownerProofToken, message: data.message };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Unable to verify owner security' };
    }
  };

  const adminChangePassword = async (params: {
    ownerProofToken: string;
    newUsername?: string;
    newPassword: string;
    confirmPassword: string;
    newMasterKey?: string;
  }) => {
    try {
      const data = await apiJson<{
        success: boolean;
        token?: string;
        message?: string;
      }>('/api/admin/change-password', {
        method: 'POST',
        headers: getAdminHeaders(),
        body: JSON.stringify(params),
      });
      if (!data.success) {
        return { success: false, message: data.message || 'Failed to update admin password' };
      }
      if (data.token) {
        sessionStorage.setItem('ce21_admin_token', data.token);
      }
      showNotification(data.message || 'Admin password updated securely!');
      return { success: true, message: data.message || 'Admin password updated securely!' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Failed to update admin password' };
    }
  };

  // Sign up (Strictly with Invite Code, No Gmail, persisted immediately to server)
  const register = async ({
    firstName,
    lastName,
    mobile,
    password,
    confirmPassword,
    inviteCode,
  }: RegisterParams) => {
    if (!firstName.trim()) return { success: false, message: 'First Name is required' };
    if (!lastName.trim()) return { success: false, message: 'Last Name is required' };
    if (!mobile.trim()) return { success: false, message: 'Mobile Number is required' };
    if (isPakistaniPhoneNumber(mobile.trim())) {
      return {
        success: false,
        message: 'This mobile number or region code is not supported. Please enter a supported international number.',
      };
    }
    if (!password || password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters' };
    }
    if (password !== confirmPassword) {
      return { success: false, message: 'Passwords do not match' };
    }
    if (!inviteCode.trim()) {
      return {
        success: false,
        message: 'Referral/Invite Code is strictly required! Registration without invite code is not allowed.',
      };
    }

    try {
      const data = await apiJson<{
        success: boolean;
        message: string;
        user?: User;
        state?: BackendState;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          mobile: mobile.trim(),
          password,
          confirmPassword,
          inviteCode: inviteCode.trim().toUpperCase(),
        }),
      });

      if (!data.success || !data.user) {
        return { success: false, message: data.message || 'Registration failed' };
      }

      if (data.state) {
        applyServerState(data.state);
      } else {
        setUsers((prev) => [data.user!, ...prev]);
      }
      setCurrentUserId(data.user.id);
      showNotification('Account created successfully! Welcome to Club Elite 21.');
      return { success: true, message: 'Registered successfully!' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Registration error' };
    }
  };

  const logout = () => {
    setCurrentUserId(null);
    showNotification('Logged out successfully');
  };

  // Grab task
  const grabNewTask = async () => {
    if (!currentUser) return { success: false, message: 'Please login first' };

    try {
      const data = await apiJson<{
        success: boolean;
        task?: TaskOrder;
        message?: string;
        state?: BackendState;
      }>('/api/tasks/grab', {
        method: 'POST',
        body: JSON.stringify({ userId: currentUser.id }),
      });

      if (data.state) applyServerState(data.state);
      if (!data.success || !data.task) {
        return { success: false, message: data.message || 'Unable to match task' };
      }
      return { success: true, task: data.task };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Unable to connect to server' };
    }
  };

  // Submit task order
  const submitTaskOrder = async (orderId: string) => {
    if (!currentUser) return { success: false, commission: 0, message: 'Not logged in' };

    try {
      const data = await apiJson<{
        success: boolean;
        commission: number;
        message: string;
        state?: BackendState;
      }>('/api/tasks/submit', {
        method: 'POST',
        body: JSON.stringify({ userId: currentUser.id, orderId }),
      });

      if (data.state) applyServerState(data.state);
      if (!data.success) {
        return { success: false, commission: 0, message: data.message || 'Submission failed' };
      }
      showNotification(`Task completed! Earned +$${Number(data.commission || 0).toFixed(2)} commission.`);
      return { success: true, commission: Number(data.commission || 0), message: data.message || 'Order submitted!' };
    } catch (err: any) {
      return { success: false, commission: 0, message: err?.message || 'Unable to submit order' };
    }
  };

  // Deposit
  const createDeposit = async (amount: number, channel: any, txHash: string, screenshotUrl?: string) => {
    if (!currentUser) return { success: false, message: 'Not logged in' };

    try {
      const data = await apiJson<{
        success: boolean;
        message: string;
        state?: BackendState;
      }>('/api/deposits', {
        method: 'POST',
        body: JSON.stringify({ userId: currentUser.id, amount, channel, txHash, screenshotUrl }),
      });

      if (data.state) applyServerState(data.state);
      if (!data.success) return { success: false, message: data.message || 'Deposit failed' };
      showNotification('Deposit order submitted for settlement verification');
      return { success: true, message: 'Deposit submitted' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Unable to submit deposit' };
    }
  };

  // Withdraw
  const createWithdrawal = async (
    amount: number,
    channel: any,
    accountDetails: string,
    fundPassword?: string
  ) => {
    if (!currentUser) return { success: false, message: 'Not logged in' };

    try {
      const data = await apiJson<{
        success: boolean;
        message: string;
        state?: BackendState;
      }>('/api/withdrawals', {
        method: 'POST',
        body: JSON.stringify({
          userId: currentUser.id,
          amount,
          channel,
          accountDetails,
          fundPassword,
        }),
      });

      if (data.state) applyServerState(data.state);
      if (!data.success) {
        showNotification(data.message || 'Withdrawal failed');
        return { success: false, message: data.message || 'Withdrawal failed' };
      }
      showNotification('Withdrawal requested! Payout processing initiated.');
      return { success: true, message: 'Withdrawal submitted' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Unable to submit withdrawal' };
    }
  };

  const upgradeVIP = async (targetLevel: number) => {
    if (!currentUser) return { success: false, message: 'Not logged in' };
    const tier = vipTiers.find((v) => v.level === targetLevel);
    if (!tier) return { success: false, message: 'Invalid tier' };

    try {
      const data = await apiJson<{ success: boolean; message: string; state?: BackendState }>('/api/vip/upgrade', {
        method: 'POST',
        body: JSON.stringify({ userId: currentUser.id, targetLevel }),
      });
      if (data.state) applyServerState(data.state);
      if (!data.success) return { success: false, message: data.message || 'VIP upgrade failed' };
      showNotification(`Upgraded to ${tier.name}`);
      return { success: true, message: 'Success' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'VIP upgrade failed' };
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!currentUser) return;
    try {
      const res = await apiJson<{ success: boolean; state?: BackendState }>(`/api/users/${currentUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
      if (res.state) applyServerState(res.state);
      showNotification('Profile updated');
    } catch {
      showNotification('Unable to update profile right now');
    }
  };

  const getUserTeam = (userId: string): TeamMember[] => {
    const user = users.find((u) => u.id === userId);
    if (!user) return [];

    const l1 = users.filter((u) => u.invitedBy === user.inviteCode);
    const l1Codes = l1.map((u) => u.inviteCode);
    const l2 = users.filter((u) => u.invitedBy && l1Codes.includes(u.invitedBy));
    const l2Codes = l2.map((u) => u.inviteCode);
    const l3 = users.filter((u) => u.invitedBy && l2Codes.includes(u.invitedBy));

    return [
      ...l1.map((u) => ({
        id: u.id,
        username: u.username || u.mobile,
        mobile: u.mobile,
        level: 1 as const,
        vipLevel: u.vipLevel,
        totalDeposit: u.balance + (u.totalEarnings || 0),
        commissionEarnedForUpline: Number((u.todayEarnings * 0.1).toFixed(2)),
        joinedAt: u.createdAt,
      })),
      ...l2.map((u) => ({
        id: u.id,
        username: u.username || u.mobile,
        mobile: u.mobile,
        level: 2 as const,
        vipLevel: u.vipLevel,
        totalDeposit: u.balance + (u.totalEarnings || 0),
        commissionEarnedForUpline: Number((u.todayEarnings * 0.05).toFixed(2)),
        joinedAt: u.createdAt,
      })),
      ...l3.map((u) => ({
        id: u.id,
        username: u.username || u.mobile,
        mobile: u.mobile,
        level: 3 as const,
        vipLevel: u.vipLevel,
        totalDeposit: u.balance + (u.totalEarnings || 0),
        commissionEarnedForUpline: Number((u.todayEarnings * 0.02).toFixed(2)),
        joinedAt: u.createdAt,
      })),
    ];
  };

  // ================= LIVE ADMIN-HANDLED CUSTOMER SUPPORT =================
  const sendSupportMessage = async (params: SendSupportParams) => {
    try {
      const data = await apiJson<{ success: boolean; message?: string; state?: BackendState }>(
        '/api/support/message',
        {
          method: 'POST',
          body: JSON.stringify(params),
        }
      );
      if (data.state) applyServerState(data.state);
      return { success: Boolean(data.success), message: data.message };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Unable to send message' };
    }
  };

  const adminReplySupport = async (threadId: string, text: string, imageUrl?: string) => {
    try {
      const data = await apiJson<{ success: boolean; message?: string; state?: BackendState }>(
        '/api/support/reply',
        {
          method: 'POST',
          body: JSON.stringify({ threadId, text, imageUrl }),
        }
      );
      if (data.state) applyServerState(data.state);
      if (data.success) showNotification('Support reply sent to user');
      return { success: Boolean(data.success), message: data.message };
    } catch (err: any) {
      showNotification('Failed to send reply');
      return { success: false, message: err?.message || 'Failed to send reply' };
    }
  };

  const markSupportRead = useCallback(
    async (threadId: string, role: 'admin' | 'user') => {
      try {
        const data = await apiJson<{ success: boolean; state?: BackendState }>(
          `/api/support/threads/${encodeURIComponent(threadId)}/read`,
          {
            method: 'POST',
            body: JSON.stringify({ role }),
          }
        );
        if (data.state) applyServerState(data.state);
      } catch {
        // Ignore silent read-receipt errors
      }
    },
    [applyServerState]
  );

  const adminUpdateSupportStatus = async (threadId: string, status: 'open' | 'resolved') => {
    try {
      const data = await apiJson<{ success: boolean; state?: BackendState }>(
        `/api/support/threads/${encodeURIComponent(threadId)}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }
      );
      if (data.state) applyServerState(data.state);
      showNotification(status === 'resolved' ? 'Ticket marked as resolved' : 'Ticket reopened');
    } catch {
      showNotification('Unable to update ticket status');
    }
  };

  const adminDeleteSupportThread = async (threadId: string) => {
    try {
      const data = await apiJson<{ success: boolean; state?: BackendState }>(
        `/api/support/threads/${encodeURIComponent(threadId)}`,
        { method: 'DELETE' }
      );
      if (data.state) applyServerState(data.state);
      showNotification('Support thread deleted');
    } catch {
      showNotification('Unable to delete support thread');
    }
  };

  // ================= FULL ADMIN CONTROLS =================
  const adminApproveDeposit = async (depositId: string) => {
    const dep = deposits.find((d) => d.id === depositId);
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/deposits/${encodeURIComponent(depositId)}/approve`,
      { method: 'POST' }
    );
    if (data.state) applyServerState(data.state);
    showNotification(`Deposit${dep ? ` of $${dep.amount}` : ''} approved!`);
  };

  const adminRejectDeposit = async (depositId: string, reason = 'Unverified transaction') => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/deposits/${encodeURIComponent(depositId)}/reject`,
      { method: 'POST', body: JSON.stringify({ reason }) }
    );
    if (data.state) applyServerState(data.state);
    showNotification('Deposit rejected');
  };

  const adminApproveWithdrawal = async (withdrawalId: string) => {
    const wd = withdrawals.find((w) => w.id === withdrawalId);
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/withdrawals/${encodeURIComponent(withdrawalId)}/approve`,
      { method: 'POST' }
    );
    if (data.state) applyServerState(data.state);
    showNotification(`Withdrawal${wd ? ` of $${wd.amount}` : ''} approved & sent!`);
  };

  const adminRejectWithdrawal = async (withdrawalId: string, reason = 'Account verification failed') => {
    const wd = withdrawals.find((w) => w.id === withdrawalId);
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/withdrawals/${encodeURIComponent(withdrawalId)}/reject`,
      { method: 'POST', body: JSON.stringify({ reason }) }
    );
    if (data.state) applyServerState(data.state);
    showNotification(`Withdrawal rejected.${wd ? ` $${wd.amount} refunded to user.` : ''}`);
  };

  const adminAdjustBalance = async (userId: string, amount: number, isAddition: boolean) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/users/${encodeURIComponent(userId)}/adjust-balance`,
      { method: 'POST', body: JSON.stringify({ amount, isAddition }) }
    );
    if (data.state) applyServerState(data.state);
    showNotification(`User balance adjusted by ${isAddition ? '+' : '-'}$${amount}`);
  };

  const adminChangeUserVIP = async (userId: string, level: number) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/users/${encodeURIComponent(userId)}/vip`,
      { method: 'POST', body: JSON.stringify({ level }) }
    );
    if (data.state) applyServerState(data.state);
    showNotification(`VIP tier updated to VIP ${level}`);
  };

  const adminToggleUserStatus = async (userId: string) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/users/${encodeURIComponent(userId)}/toggle-status`,
      { method: 'POST' }
    );
    if (data.state) applyServerState(data.state);
    showNotification('User status updated');
  };

  const adminUpdateUserFull = async (userId: string, updatedData: Partial<User>) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/users/${encodeURIComponent(userId)}`,
      { method: 'PATCH', body: JSON.stringify(updatedData) }
    );
    if (data.state) applyServerState(data.state);
    showNotification('User profile and credentials updated in full!');
  };

  const adminDeleteUser = async (userId: string) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/users/${encodeURIComponent(userId)}`,
      { method: 'DELETE' }
    );
    if (data.state) applyServerState(data.state);
    showNotification('User account deleted');
  };

  const adminAddProduct = async (product: Omit<Product, 'id'>) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
    if (data.state) applyServerState(data.state);
    showNotification('Product added to task pool');
  };

  const adminUpdateProduct = async (product: Product) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/products/${encodeURIComponent(product.id)}`,
      { method: 'PATCH', body: JSON.stringify(product) }
    );
    if (data.state) applyServerState(data.state);
    showNotification('Product updated');
  };

  const adminDeleteProduct = async (productId: string) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>(
      `/api/admin/products/${encodeURIComponent(productId)}`,
      { method: 'DELETE' }
    );
    if (data.state) applyServerState(data.state);
    showNotification('Product removed');
  };

  const adminUpdateConfig = async (newConfig: Partial<SystemConfig>) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>('/api/admin/config', {
      method: 'PUT',
      body: JSON.stringify(newConfig),
    });
    if (data.state) applyServerState(data.state);
    showNotification('System parameters saved!');
  };

  const adminUpdateTickerList = async (newList: TickerItem[]) => {
    const data = await apiJson<{ success: boolean; state?: BackendState }>('/api/admin/ticker', {
      method: 'PUT',
      body: JSON.stringify({ withdrawalTickerList: newList }),
    });
    if (data.state) applyServerState(data.state);
    showNotification('Home withdrawal ticker updated!');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        products,
        vipTiers,
        systemConfig,
        orders,
        deposits,
        withdrawals,
        supportThreads,
        unreadSupportCount,
        activeTab,
        isAdminMode,
        language,
        viewingAsMobile,
        notification,
        setActiveTab,
        setIsAdminMode,
        setLanguage,
        setViewingAsMobile,
        showNotification,
        refreshState,
        login,
        register,
        logout,
        grabNewTask,
        submitTaskOrder,
        createDeposit,
        createWithdrawal,
        upgradeVIP,
        updateProfile,
        getUserTeam,
        sendSupportMessage,
        adminReplySupport,
        markSupportRead,
        adminUpdateSupportStatus,
        adminDeleteSupportThread,
        adminLogin,
        adminLogoutSession,
        adminVerifyOwner,
        adminChangePassword,
        adminApproveDeposit,
        adminRejectDeposit,
        adminApproveWithdrawal,
        adminRejectWithdrawal,
        adminAdjustBalance,
        adminChangeUserVIP,
        adminToggleUserStatus,
        adminUpdateUserFull,
        adminDeleteUser,
        adminAddProduct,
        adminUpdateProduct,
        adminDeleteProduct,
        adminUpdateConfig,
        adminUpdateTickerList,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
