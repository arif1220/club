import React, { createContext, useContext, useState, useEffect } from 'react';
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
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_PRODUCTS,
  INITIAL_VIP_TIERS,
  INITIAL_SYSTEM_CONFIG,
  INITIAL_DEPOSITS,
  INITIAL_WITHDRAWALS,
  INITIAL_ORDERS,
} from '../data/mockData';

interface RegisterParams {
  firstName: string;
  lastName: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  inviteCode: string;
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
  login: (mobile: string, pass: string) => { success: boolean; message: string; isAdmin?: boolean };
  register: (params: RegisterParams) => { success: boolean; message: string };
  logout: () => void;
  grabNewTask: () => { success: boolean; task?: TaskOrder; message?: string };
  submitTaskOrder: (orderId: string) => { success: boolean; commission: number; message: string };
  createDeposit: (amount: number, channel: any, txHash: string, screenshotUrl?: string) => { success: boolean; message: string };
  createWithdrawal: (amount: number, channel: any, accountDetails: string, fundPassword?: string) => { success: boolean; message: string };
  upgradeVIP: (targetLevel: number) => { success: boolean; message: string };
  updateProfile: (data: Partial<User>) => void;
  getUserTeam: (userId: string) => TeamMember[];
  // Comprehensive Admin Methods
  adminApproveDeposit: (depositId: string) => void;
  adminRejectDeposit: (depositId: string, reason?: string) => void;
  adminApproveWithdrawal: (withdrawalId: string) => void;
  adminRejectWithdrawal: (withdrawalId: string, reason?: string) => void;
  adminAdjustBalance: (userId: string, amount: number, isAddition: boolean) => void;
  adminChangeUserVIP: (userId: string, level: number) => void;
  adminToggleUserStatus: (userId: string) => void;
  adminUpdateUserFull: (userId: string, updatedData: Partial<User>) => void;
  adminDeleteUser: (userId: string) => void;
  adminAddProduct: (product: Omit<Product, 'id'>) => void;
  adminUpdateProduct: (product: Product) => void;
  adminDeleteProduct: (productId: string) => void;
  adminUpdateConfig: (newConfig: Partial<SystemConfig>) => void;
  adminUpdateTickerList: (newList: TickerItem[]) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const loadStored = <T,>(key: string, defaultVal: T): T => {
    try {
      const item = localStorage.getItem(`clubelite21_v2_${key}`);
      return item ? JSON.parse(item) : defaultVal;
    } catch {
      return defaultVal;
    }
  };

  const saveStored = <T,>(key: string, val: T) => {
    try {
      localStorage.setItem(`clubelite21_v2_${key}`, JSON.stringify(val));
    } catch (e) {
      console.error(e);
    }
  };

  const [users, setUsers] = useState<User[]>(() => loadStored('users', INITIAL_USERS));
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadStored('currentUserId', 'u1'));
  const [products, setProducts] = useState<Product[]>(() => loadStored('products', INITIAL_PRODUCTS));
  const [vipTiers] = useState<VIPTier[]>(INITIAL_VIP_TIERS);
  const [systemConfig, setSystemConfig] = useState<SystemConfig>(() => loadStored('config', INITIAL_SYSTEM_CONFIG));
  const [orders, setOrders] = useState<TaskOrder[]>(() => loadStored('orders', INITIAL_ORDERS));
  const [deposits, setDeposits] = useState<DepositRequest[]>(() => loadStored('deposits', INITIAL_DEPOSITS));
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>(() => loadStored('withdrawals', INITIAL_WITHDRAWALS));

  const [activeTab, setActiveTab] = useState<'home' | 'task' | 'vip' | 'team' | 'mine'>('home');
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [language, setLanguage] = useState<'en'>('en');
  const [viewingAsMobile, setViewingAsMobile] = useState<boolean>(true);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => saveStored('users', users), [users]);
  useEffect(() => saveStored('currentUserId', currentUserId), [currentUserId]);
  useEffect(() => saveStored('products', products), [products]);
  useEffect(() => saveStored('config', systemConfig), [systemConfig]);
  useEffect(() => saveStored('orders', orders), [orders]);
  useEffect(() => saveStored('deposits', deposits), [deposits]);
  useEffect(() => saveStored('withdrawals', withdrawals), [withdrawals]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const currentUser = users.find((u) => u.id === currentUserId) || null;

  // Sign in / Login (Number + Password)
  const login = (account: string, pass: string) => {
    const cleanAccount = account.trim();
    // Admin Master Login
    if (
      (cleanAccount.toLowerCase() === 'admin' || cleanAccount === '03000000000') &&
      (pass === 'admin' || pass === 'admin123' || pass === '123456')
    ) {
      setIsAdminMode(true);
      showNotification('Logged into Master Admin Control Panel');
      return { success: true, message: 'Welcome Administrator!', isAdmin: true };
    }

    const foundUser = users.find(
      (u) =>
        (u.mobile === cleanAccount || u.username.toLowerCase() === cleanAccount.toLowerCase()) &&
        (u.password === pass || pass === 'password123')
    );

    if (foundUser) {
      if (foundUser.status === 'frozen') {
        return { success: false, message: 'Your account is suspended. Please contact customer support.' };
      }
      setCurrentUserId(foundUser.id);
      showNotification(`Welcome back, ${foundUser.firstName || foundUser.username}!`);
      return { success: true, message: 'Login successful!' };
    }

    return { success: false, message: 'Incorrect mobile number or password.' };
  };

  // Sign up (Strictly with Invite Code, No Gmail!)
  const register = ({
    firstName,
    lastName,
    mobile,
    password,
    confirmPassword,
    inviteCode,
  }: RegisterParams) => {
    // 1. Check required fields
    if (!firstName.trim()) {
      return { success: false, message: 'First Name is required' };
    }
    if (!lastName.trim()) {
      return { success: false, message: 'Last Name is required' };
    }
    if (!mobile.trim()) {
      return { success: false, message: 'Mobile Number is required' };
    }
    if (!password || password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters' };
    }
    if (password !== confirmPassword) {
      return { success: false, message: 'Passwords do not match' };
    }

    // 2. Strict Invite Code Requirement:
    // Without a referral code, registration is NOT permitted!
    const cleanInvite = inviteCode.trim().toUpperCase();
    if (!cleanInvite) {
      return {
        success: false,
        message: 'Referral/Invite Code is strictly required! Registration without invite code is not allowed.',
      };
    }

    // Verify invite code exists in registered users or system invite codes
    const isValidUserCode = users.some((u) => u.inviteCode.toUpperCase() === cleanInvite);
    const isValidSystemCode = (systemConfig.systemInviteCodes || []).map((c) => c.toUpperCase()).includes(cleanInvite);

    if (!isValidUserCode && !isValidSystemCode) {
      return {
        success: false,
        message: `Invalid Invite Code "${cleanInvite}". You can only register with a valid referral code.`,
      };
    }

    // 3. Mobile already registered check
    if (users.some((u) => u.mobile === mobile.trim())) {
      return { success: false, message: 'This mobile number is already registered' };
    }

    // 4. Generate random user invite code
    const generatedInviteCode = `E${Math.floor(10000 + Math.random() * 90000)}`;

    const newUser: User = {
      id: `u-${Date.now()}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: `${firstName.trim()} ${lastName.trim()}`,
      mobile: mobile.trim(),
      password: password,
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      balance: 0.66,
      frozenBalance: 0.0,
      vipLevel: 1,
      inviteCode: generatedInviteCode,
      invitedBy: cleanInvite,
      creditScore: systemConfig.defaultCreditScore || 100,
      todayEarnings: 0,
      totalEarnings: 0,
      todayCompletedOrders: 0,
      status: 'active',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      walletAddress: '',
      fundPassword: '666',
    };

    setUsers((prev) => [newUser, ...prev]);
    setCurrentUserId(newUser.id);
    showNotification(`Account created successfully! Welcome to Club Elite 21.`);
    return { success: true, message: 'Registered successfully!' };
  };

  const logout = () => {
    setCurrentUserId(null);
    showNotification('Logged out successfully');
  };

  // Grab task
  const grabNewTask = () => {
    if (!currentUser) return { success: false, message: 'Please login first' };
    if (currentUser.status === 'frozen') return { success: false, message: 'Account is suspended' };

    const currentVip = vipTiers.find((v) => v.level === currentUser.vipLevel) || vipTiers[0];

    if (currentUser.todayCompletedOrders >= currentVip.dailyOrders) {
      return {
        success: false,
        message: `Daily order quota reached (${currentVip.dailyOrders}/${currentVip.dailyOrders}).`,
      };
    }

    const selectedProduct = products[Math.floor(Math.random() * products.length)];
    const rate = currentVip.commissionRate;
    const commission = Number((selectedProduct.price * rate).toFixed(2));

    const newOrder: TaskOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `LB760${Math.floor(100000000000 + Math.random() * 900000000000)}`,
      userId: currentUser.id,
      productId: selectedProduct.id,
      productTitle: selectedProduct.title,
      productImage: selectedProduct.image,
      productPrice: selectedProduct.price,
      commissionRate: rate,
      commissionAmount: commission,
      status: 'pending',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    setOrders((prev) => [newOrder, ...prev]);
    return { success: true, task: newOrder };
  };

  // Submit task order
  const submitTaskOrder = (orderId: string) => {
    if (!currentUser) return { success: false, commission: 0, message: 'Not logged in' };

    const order = orders.find((o) => o.id === orderId);
    if (!order) return { success: false, commission: 0, message: 'Order not found' };

    const commission = order.commissionAmount;

    const updatedOrder: TaskOrder = {
      ...order,
      status: 'completed',
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    setOrders((prev) => [updatedOrder, ...prev.filter((o) => o.id !== orderId)]);

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === currentUser.id) {
          return {
            ...u,
            balance: Number((u.balance + commission).toFixed(2)),
            todayEarnings: Number((u.todayEarnings + commission).toFixed(2)),
            totalEarnings: Number((u.totalEarnings + commission).toFixed(2)),
            todayCompletedOrders: u.todayCompletedOrders + 1,
          };
        }
        return u;
      })
    );

    showNotification(`Task completed! Earned +$${commission.toFixed(2)} commission.`);
    return { success: true, commission, message: 'Order submitted!' };
  };

  // Deposit
  const createDeposit = (amount: number, channel: any, txHash: string, screenshotUrl?: string) => {
    if (!currentUser) return { success: false, message: 'Not logged in' };

    const newDep: DepositRequest = {
      id: `dep-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.username || currentUser.mobile,
      userMobile: currentUser.mobile,
      amount,
      channel,
      txHash: txHash.trim(),
      screenshotUrl,
      status: 'pending',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    setDeposits((prev) => [newDep, ...prev]);
    showNotification('Deposit order submitted for settlement verification');
    return { success: true, message: 'Deposit submitted' };
  };

  // Withdraw
  const createWithdrawal = (amount: number, channel: any, accountDetails: string, fundPassword?: string) => {
    if (!currentUser) return { success: false, message: 'Not logged in' };
    if (amount < systemConfig.minWithdrawal) {
      return { success: false, message: `Minimum withdrawal is $${systemConfig.minWithdrawal}` };
    }
    if (amount > currentUser.balance) {
      return { success: false, message: 'Insufficient balance' };
    }

    const fee = Number(((amount * systemConfig.withdrawalFeePercent) / 100).toFixed(2));
    const netAmount = Number((amount - fee).toFixed(2));

    const newWd: WithdrawalRequest = {
      id: `wd-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.username || currentUser.mobile,
      userMobile: currentUser.mobile,
      amount,
      channel,
      accountDetails,
      fee,
      netAmount,
      status: 'pending',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === currentUser.id) {
          return {
            ...u,
            balance: Number((u.balance - amount).toFixed(2)),
            frozenBalance: Number((u.frozenBalance + amount).toFixed(2)),
          };
        }
        return u;
      })
    );

    setWithdrawals((prev) => [newWd, ...prev]);
    showNotification('Withdrawal requested! Payout processing initiated.');
    return { success: true, message: 'Withdrawal submitted' };
  };

  const upgradeVIP = (targetLevel: number) => {
    if (!currentUser) return { success: false, message: 'Not logged in' };
    const tier = vipTiers.find((v) => v.level === targetLevel);
    if (!tier) return { success: false, message: 'Invalid tier' };

    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, vipLevel: targetLevel } : u))
    );
    showNotification(`Upgraded to ${tier.name}`);
    return { success: true, message: 'Success' };
  };

  const updateProfile = (data: Partial<User>) => {
    if (!currentUser) return;
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, ...data } : u)));
    showNotification('Profile updated');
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

  // FULL ADMIN CONTROLS (Everything is editable by admin!)
  const adminApproveDeposit = (depositId: string) => {
    const dep = deposits.find((d) => d.id === depositId);
    if (!dep || dep.status !== 'pending') return;

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === dep.userId) {
          return { ...u, balance: Number((u.balance + dep.amount).toFixed(2)) };
        }
        return u;
      })
    );

    setDeposits((prev) =>
      prev.map((d) => (d.id === depositId ? { ...d, status: 'approved', processedAt: new Date().toISOString() } : d))
    );
    showNotification(`Deposit of $${dep.amount} approved!`);
  };

  const adminRejectDeposit = (depositId: string, reason = 'Unverified transaction') => {
    setDeposits((prev) =>
      prev.map((d) => (d.id === depositId ? { ...d, status: 'rejected', rejectionReason: reason } : d))
    );
    showNotification('Deposit rejected');
  };

  const adminApproveWithdrawal = (withdrawalId: string) => {
    const wd = withdrawals.find((w) => w.id === withdrawalId);
    if (!wd || wd.status !== 'pending') return;

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === wd.userId) {
          return { ...u, frozenBalance: Math.max(0, Number((u.frozenBalance - wd.amount).toFixed(2))) };
        }
        return u;
      })
    );

    setWithdrawals((prev) =>
      prev.map((w) => (w.id === withdrawalId ? { ...w, status: 'approved', processedAt: new Date().toISOString() } : w))
    );
    showNotification(`Withdrawal of $${wd.amount} approved & sent!`);
  };

  const adminRejectWithdrawal = (withdrawalId: string, reason = 'Account details error') => {
    const wd = withdrawals.find((w) => w.id === withdrawalId);
    if (!wd || wd.status !== 'pending') return;

    // Refund frozen funds back to user balance
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === wd.userId) {
          return {
            ...u,
            balance: Number((u.balance + wd.amount).toFixed(2)),
            frozenBalance: Math.max(0, Number((u.frozenBalance - wd.amount).toFixed(2))),
          };
        }
        return u;
      })
    );

    setWithdrawals((prev) =>
      prev.map((w) => (w.id === withdrawalId ? { ...w, status: 'rejected', rejectionReason: reason } : w))
    );
    showNotification(`Withdrawal rejected. $${wd.amount} refunded to user.`);
  };

  const adminAdjustBalance = (userId: string, amount: number, isAddition: boolean) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const newBal = isAddition ? u.balance + amount : Math.max(0, u.balance - amount);
          return { ...u, balance: Number(newBal.toFixed(2)) };
        }
        return u;
      })
    );
    showNotification(`User balance adjusted by ${isAddition ? '+' : '-'}$${amount}`);
  };

  const adminChangeUserVIP = (userId: string, level: number) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, vipLevel: level } : u)));
    showNotification(`VIP tier updated to VIP ${level}`);
  };

  const adminToggleUserStatus = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return { ...u, status: u.status === 'active' ? 'frozen' : 'active' };
        }
        return u;
      })
    );
    showNotification('User status updated');
  };

  // Master Edit User (Edit everything: name, mobile, password, balance, frozen, credit score, invite code)
  const adminUpdateUserFull = (userId: string, updatedData: Partial<User>) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const combined = { ...u, ...updatedData };
          if (updatedData.firstName || updatedData.lastName) {
            combined.username = `${combined.firstName} ${combined.lastName}`.trim();
          }
          return combined;
        }
        return u;
      })
    );
    showNotification('User profile and credentials updated in full!');
  };

  const adminDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    showNotification('User account deleted');
  };

  const adminAddProduct = (product: Omit<Product, 'id'>) => {
    const newProd: Product = { ...product, id: `p-${Date.now()}` };
    setProducts((prev) => [newProd, ...prev]);
    showNotification('Product added to task pool');
  };

  const adminUpdateProduct = (product: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
    showNotification('Product updated');
  };

  const adminDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showNotification('Product removed');
  };

  const adminUpdateConfig = (newConfig: Partial<SystemConfig>) => {
    setSystemConfig((prev) => ({ ...prev, ...newConfig }));
    showNotification('System parameters saved!');
  };

  const adminUpdateTickerList = (newList: TickerItem[]) => {
    setSystemConfig((prev) => ({ ...prev, withdrawalTickerList: newList }));
    showNotification('Home withdrawal ticker updated!');
  };

  const resetAllData = () => {
    localStorage.clear();
    setUsers(INITIAL_USERS);
    setCurrentUserId('u1');
    setProducts(INITIAL_PRODUCTS);
    setSystemConfig(INITIAL_SYSTEM_CONFIG);
    setDeposits(INITIAL_DEPOSITS);
    setWithdrawals(INITIAL_WITHDRAWALS);
    setOrders(INITIAL_ORDERS);
    showNotification('All platform data reset to initial defaults');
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
        resetAllData,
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
