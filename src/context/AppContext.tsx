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
import {
  DEFAULT_VIP_TIERS,
  DEFAULT_PRODUCTS,
  DEFAULT_SYSTEM_CONFIG,
} from '../data/defaults';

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
  if (/^(\+92|0092|923\d{7,9})/.test(cleaned)) return true;
  if (/^03\d{8,9}$/.test(cleaned)) return true;
  return false;
};

async function apiJson<T = any>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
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
        message: 'Pakistani numbers (+92 / 03xx) are not supported. Please use an international number.',
      };
    }

    try {
      const data = await apiJson<{
        success: boolean;
        message: string;
        isAdmin?: boolean;
        user?: User;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ account: cleanAccount, password: pass }),
      });

      if (!data.success) {
        return { success: false, message: data.message || 'Login failed' };
      }

      if (data.isAdmin) {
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
        message: 'Pakistani numbers (+92 / 03xx) are not permitted for registration. Please enter an international number.',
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
