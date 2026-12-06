export type UserRole = 'user' | 'admin';

export interface VIPTier {
  level: number;
  name: string;
  minBalance: number;
  dailyOrders: number;
  commissionRate: number; // e.g. 0.005 = 0.5%
  badgeColor: string;
  icon: string;
  benefits: string[];
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  username: string; // Combined firstName + lastName or nickname
  mobile: string;
  password?: string;
  avatar: string;
  balance: number;
  frozenBalance: number;
  vipLevel: number;
  inviteCode: string;
  invitedBy?: string;
  creditScore: number;
  todayEarnings: number;
  totalEarnings: number;
  todayCompletedOrders: number;
  status: 'active' | 'frozen';
  createdAt: string;
  walletAddress?: string;
  bankName?: string;
  bankAccount?: string;
  fundPassword?: string;
}

export interface Product {
  id: string;
  title: string;
  image: string;
  price: number;
  commissionRate: number;
  category: string;
  platform: 'AliExpress' | 'Alibaba' | 'Amazon' | 'Shopee' | 'Lazada' | 'OTTO' | 'REEBONZ' | 'Carousell' | 'AUCTIGON' | 'STYLENANDA' | 'Gmarket' | 'HipVan' | string;
  merchant: string;
  rating: number;
}

export interface TaskOrder {
  id: string;
  orderNumber: string;
  userId: string;
  productId: string;
  productTitle: string;
  productImage: string;
  productPrice: number;
  commissionRate: number;
  commissionAmount: number;
  status: 'pending' | 'completed' | 'frozen' | 'cancelled';
  createdAt: string;
  submittedAt?: string;
}

export interface DepositRequest {
  id: string;
  userId: string;
  userName: string;
  userMobile: string;
  amount: number;
  channel: 'USDT-TRC20' | 'USDT-BEP20' | 'Crypto';
  txHash: string;
  screenshotUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  processedAt?: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  userMobile: string;
  amount: number;
  channel: 'USDT-TRC20';
  accountDetails: string;
  fee: number;
  netAmount: number;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  processedAt?: string;
}

export interface TeamMember {
  id: string;
  username: string;
  mobile: string;
  level: 1 | 2 | 3;
  vipLevel: number;
  totalDeposit: number;
  commissionEarnedForUpline: number;
  joinedAt: string;
}

export interface TickerItem {
  id: string;
  phone: string;
  amount: string;
  date: string;
}

export interface SystemConfig {
  siteName: string;
  bannerImageUrl: string;
  announcement: string;
  usdtTrc20Address: string;
  bankName: string;
  bankAccount: string;
  bankTitle: string;
  minWithdrawal: number;
  minRecharge: number;
  withdrawalFeePercent: number;
  level1Commission: number; // e.g. 10%
  level2Commission: number; // e.g. 5%
  level3Commission: number; // e.g. 2%
  usdtRatePkr: number; // e.g. 280
  defaultCreditScore: number;
  systemInviteCodes: string[];
  withdrawalTickerList: TickerItem[];
}

export interface SupportMessage {
  id: string;
  sender: 'user' | 'admin';
  text: string;
  imageUrl?: string;
  time: string;
}

export interface SupportThread {
  id: string;
  userId: string | null;
  userName: string;
  userMobile: string;
  topic: 'deposit' | 'withdraw' | 'general';
  status: 'open' | 'resolved';
  unreadByAdmin: boolean;
  unreadByUser: boolean;
  updatedAt: string;
  messages: SupportMessage[];
}

