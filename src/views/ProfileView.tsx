import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CreditCard,
  FileText,
  Wallet,
  Clock,
  Fingerprint,
  Lock,
  Link as LinkIcon,
  X,
  LogIn,
} from 'lucide-react';
import { CustomerSupportModal } from '../components/CustomerSupportModal';

interface ProfileViewProps {
  onOpenRecharge: () => void;
  onOpenWithdraw: () => void;
  onOpenRecords: () => void;
  onOpenAuth?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  onOpenRecords,
  onOpenAuth,
}) => {
  const { currentUser, logout, updateProfile, showNotification, setActiveTab } = useApp();
  const [copied, setCopied] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [showSupport, setShowSupport] = useState(false);
  const [supportTopic, setSupportTopic] = useState<'deposit' | 'withdraw' | 'general'>('general');
  const [newPassword, setNewPassword] = useState('');
  const [walletAddr, setWalletAddr] = useState(
    currentUser?.walletAddress || 'TY18xP76KqW99eZ1mO8pLsR54c'
  );

  const phone = currentUser ? currentUser.mobile : 'Guest Member';
  const inviteCode = currentUser ? currentUser.inviteCode : 'EHNMKF';
  const balance = currentUser ? currentUser.balance.toFixed(2) : '0.00';
  const frozen = currentUser ? currentUser.frozenBalance.toFixed(2) : '0.00';

  const handleCopyCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    showNotification('Invite code copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      showNotification('Password must be at least 6 characters');
      return;
    }
    if (currentUser) {
      updateProfile({ password: newPassword });
    }
    showNotification('Password updated successfully!');
    setActiveModal(null);
    setNewPassword('');
  };

  const handleSaveWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddr.trim()) return;
    if (currentUser) {
      updateProfile({ walletAddress: walletAddr.trim() });
    }
    showNotification('USDT TRC-20 Wallet address bound successfully!');
    setActiveModal(null);
  };

  return (
    <div className="pb-24 bg-white min-h-screen text-slate-800">
      <div className="p-4 space-y-5">
        {/* User Info Header (Screenshot 5) */}
        <div className="flex items-center gap-3.5 pt-1">
          {/* Cyan Circular Avatar */}
          <div className="w-13 h-13 rounded-full bg-[#0bb1b3] text-white flex items-center justify-center shadow-xs flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-slate-800 font-mono">{phone}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-white leading-none">
                {currentUser ? `VIP ${currentUser.vipLevel}` : 'Free'}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-1 text-xs text-slate-700">
              <span className="font-medium">Invite Code: {inviteCode}</span>
              <button
                onClick={handleCopyCode}
                className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                {copied ? 'copied' : 'copy'}
              </button>
            </div>

            <div className="text-xs text-slate-700 font-medium mt-1">
              Credit Score:{' '}
              <span className="font-bold text-slate-900">{currentUser?.creditScore ?? 100}</span>
            </div>
          </div>
        </div>

        {/* Teal Wallet Card (Screenshot 5) */}
        <div className="bg-[#0bb1b3] rounded-3xl p-5 text-white shadow-md space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[11px] text-teal-100 font-medium block">My Balance</span>
              <span className="text-xl font-black tracking-tight mt-0.5 block">{balance}$</span>
            </div>
            <div>
              <span className="text-[11px] text-teal-100 font-medium block">Frozen Amount</span>
              <span className="text-xl font-black tracking-tight mt-0.5 block">{frozen}$</span>
            </div>
          </div>

          {/* Action Buttons inside Card: [Withdraw] & [Recharge] -> opens Customer Support */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={() => {
                setSupportTopic('withdraw');
                setShowSupport(true);
              }}
              className="py-2 px-4 rounded-xl bg-slate-800/90 hover:bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs active:scale-95"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Withdraw</span>
            </button>
            <button
              onClick={() => {
                setSupportTopic('deposit');
                setShowSupport(true);
              }}
              className="py-2 px-4 rounded-xl bg-slate-800/90 hover:bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs active:scale-95"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Recharge</span>
            </button>
          </div>
        </div>

        {/* 8 Circular Dark Icons Grid (Screenshot 5) */}
        <div className="grid grid-cols-4 gap-y-5 gap-x-2 text-center pt-2">
          {/* 1. Get Order */}
          <button
            onClick={() => setActiveTab('task')}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xs group-hover:bg-[#0bb1b3] transition-colors">
              <FileText className="w-6 h-6 stroke-[1.8px]" />
            </div>
            <span className="text-[11px] font-semibold text-slate-800 mt-2">Get Order</span>
          </button>

          {/* 2. Account Details */}
          <button
            onClick={() => setActiveModal('account')}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xs group-hover:bg-[#0bb1b3] transition-colors">
              <div className="border-[1.5px] border-white rounded-xs px-1.5 py-0.5 font-bold text-xs leading-none">
                $
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#0bb1b3] underline mt-2 leading-tight">
              Account<br />Details
            </span>
          </button>

          {/* 3. Fund details */}
          <button
            onClick={() => setActiveModal('fund')}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xs group-hover:bg-[#0bb1b3] transition-colors">
              <Wallet className="w-6 h-6 stroke-[1.8px]" />
            </div>
            <span className="text-[11px] font-semibold text-slate-800 mt-2">Fund details</span>
          </button>

          {/* 4. Withdrawal records */}
          <button
            onClick={onOpenRecords}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xs group-hover:bg-[#0bb1b3] transition-colors">
              <Clock className="w-6 h-6 stroke-[1.8px]" />
            </div>
            <span className="text-[11px] font-semibold text-slate-800 mt-2 leading-tight">
              Withdrawal<br />records
            </span>
          </button>

          {/* 5. Wallet address */}
          <button
            onClick={() => setActiveModal('wallet')}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xs group-hover:bg-[#0bb1b3] transition-colors">
              <Fingerprint className="w-6 h-6 stroke-[1.8px]" />
            </div>
            <span className="text-[11px] font-semibold text-slate-800 mt-2 leading-tight">
              Wallet<br />address
            </span>
          </button>

          {/* 6. USDT */}
          <button
            onClick={() => setActiveModal('usdt')}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xs group-hover:bg-[#0bb1b3] transition-colors">
              <span className="font-serif font-black text-lg leading-none">₮</span>
            </div>
            <span className="text-[11px] font-semibold text-slate-800 mt-2">USDT</span>
          </button>

          {/* 7. Change Password */}
          <button
            onClick={() => setActiveModal('password')}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xs group-hover:bg-[#0bb1b3] transition-colors">
              <Lock className="w-6 h-6 stroke-[1.8px]" />
            </div>
            <span className="text-[11px] font-semibold text-slate-800 mt-2 leading-tight">
              Change<br />Password
            </span>
          </button>

          {/* 8. Linked Account */}
          <button
            onClick={() => setActiveModal('linked')}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xs group-hover:bg-[#0bb1b3] transition-colors">
              <LinkIcon className="w-6 h-6 stroke-[1.8px]" />
            </div>
            <span className="text-[11px] font-semibold text-slate-800 mt-2 leading-tight">
              Linked<br />Account
            </span>
          </button>
        </div>

        {/* Logout / Sign In Button */}
        <div className="pt-4 space-y-2">
          {currentUser ? (
            <button
              onClick={() => {
                logout();
                onOpenAuth?.();
              }}
              className="w-full py-3.5 rounded-full bg-[#0bb1b3] hover:bg-[#07999b] text-white font-extrabold text-sm tracking-wide shadow-md shadow-teal-500/20 active:scale-[0.98] transition-all"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => onOpenAuth?.()}
              className="w-full py-3.5 rounded-full bg-[#0bb1b3] hover:bg-[#07999b] text-white font-extrabold text-sm tracking-wide shadow-md shadow-teal-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Sign Up</span>
            </button>
          )}
        </div>
      </div>

      {/* Customer Support Modal for Withdraw & Recharge */}
      <CustomerSupportModal
        isOpen={showSupport}
        onClose={() => setShowSupport(false)}
        initialTopic={supportTopic}
      />

      {/* Account Details Modal */}
      {activeModal === 'account' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-teal-100 relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 text-slate-400 hover:text-slate-800 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-extrabold text-sm text-slate-800 mb-3">Account Details</h3>
            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="flex justify-between">
                <span>Full Name:</span>
                <span className="font-bold text-slate-900">
                  {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Guest'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Account Phone:</span>
                <span className="font-mono font-bold text-slate-900">{phone}</span>
              </div>
              <div className="flex justify-between">
                <span>Member Tier:</span>
                <span className="font-bold text-[#0bb1b3]">
                  VIP {currentUser?.vipLevel ?? 0} Member
                </span>
              </div>
              <div className="flex justify-between">
                <span>Registration Date:</span>
                <span className="font-mono">{currentUser?.createdAt || '2026-05-18 10:24'}</span>
              </div>
              <div className="flex justify-between">
                <span>Security Rating:</span>
                <span className="font-bold text-emerald-600">{currentUser?.creditScore ?? 100} / 100</span>
              </div>
            </div>
            <button
              onClick={() => setActiveModal(null)}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#0bb1b3] text-white font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Fund Details Modal */}
      {activeModal === 'fund' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-teal-100 relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 text-slate-400 hover:text-slate-800 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-extrabold text-sm text-slate-800 mb-3">Fund Details</h3>
            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="flex justify-between">
                <span>Available Settlement:</span>
                <span className="font-bold text-slate-900">${balance}</span>
              </div>
              <div className="flex justify-between">
                <span>Frozen Deposit:</span>
                <span className="font-mono">${frozen}</span>
              </div>
              <div className="flex justify-between">
                <span>Today Earnings:</span>
                <span className="font-bold text-emerald-600">
                  ${(currentUser?.todayEarnings ?? 0).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Commission Yield Rate:</span>
                <span className="font-bold text-emerald-600">0.5% ~ 2.5%</span>
              </div>
            </div>
            <button
              onClick={() => setActiveModal(null)}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#0bb1b3] text-white font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Wallet Address / USDT Modal */}
      {(activeModal === 'wallet' || activeModal === 'usdt') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-teal-100 relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 text-slate-400 hover:text-slate-800 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-extrabold text-sm text-slate-800 mb-3">
              Bind USDT TRC-20 Address
            </h3>
            <form onSubmit={handleSaveWallet} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">
                  TRC-20 Receiving Address
                </label>
                <input
                  type="text"
                  value={walletAddr}
                  onChange={(e) => setWalletAddr(e.target.value)}
                  placeholder="Starts with T..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-[#0bb1b3]"
                  required
                />
              </div>
              <p className="text-[10px] text-slate-400">
                Ensure this address is correct. Withdrawals will automatically send to this TRC20 address.
              </p>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0bb1b3] text-white font-bold text-xs"
              >
                Save Address
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {activeModal === 'password' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-teal-100 relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 text-slate-400 hover:text-slate-800 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-extrabold text-sm text-slate-800 mb-3">Change Password</h3>
            <form onSubmit={handleSavePassword} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter at least 6 characters"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#0bb1b3]"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0bb1b3] text-white font-bold text-xs"
              >
                Confirm Update
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Linked Account Modal */}
      {activeModal === 'linked' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-teal-100 relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 text-slate-400 hover:text-slate-800 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-extrabold text-sm text-slate-800 mb-3">Linked Accounts</h3>
            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="flex justify-between items-center">
                <span>Mobile Login:</span>
                <span className="font-bold text-emerald-600">✓ Linked ({phone})</span>
              </div>
              <div className="flex justify-between items-center">
                <span>USDT TRC20:</span>
                <span className="font-bold text-emerald-600">✓ Linked</span>
              </div>
            </div>
            <button
              onClick={() => setActiveModal(null)}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#0bb1b3] text-white font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
