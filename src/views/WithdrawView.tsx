import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Wallet, AlertCircle, Shield, CheckCircle, Headphones, MessageCircle } from 'lucide-react';
import { CustomerSupportModal } from '../components/CustomerSupportModal';

interface WithdrawViewProps {
  onBack: () => void;
}

export const WithdrawView: React.FC<WithdrawViewProps> = ({ onBack }) => {
  const { currentUser, systemConfig, createWithdrawal, showNotification } = useApp();
  const [channel, setChannel] = useState<'USDT-TRC20'>('USDT-TRC20');
  const [amount, setAmount] = useState<string>('50');
  const [accountDetails, setAccountDetails] = useState('');
  const [fundPassword, setFundPassword] = useState('666');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSupport, setShowSupport] = useState(false);

  if (!currentUser) return null;

  const withdrawNum = parseFloat(amount) || 0;
  const feeAmount = (withdrawNum * systemConfig.withdrawalFeePercent) / 100;
  const netReceived = Math.max(0, withdrawNum - feeAmount);

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (withdrawNum < systemConfig.minWithdrawal) {
      showNotification(`Minimum withdrawal is $${systemConfig.minWithdrawal}`);
      return;
    }
    if (withdrawNum > currentUser.balance) {
      showNotification('Insufficient wallet balance');
      return;
    }
    if (!accountDetails.trim()) {
      showNotification('Please provide your recipient USDT TRC-20 wallet address');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const res = createWithdrawal(withdrawNum, 'USDT-TRC20', accountDetails.trim(), fundPassword);
      setIsSubmitting(false);
      if (res.success) {
        showNotification('Withdrawal requested! Please contact Supervisor for expedited clearance.');
        setShowSupport(true);
      }
    }, 700);
  };

  return (
    <div className="min-h-screen bg-[#f4f7f7] pb-16">
      {/* Top Header */}
      <header className="bg-[#33a4a5] text-white sticky top-0 z-20 shadow-md">
        <div className="max-w-[500px] mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={onBack} className="p-2 rounded-full hover:bg-teal-600 transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h2 className="font-bold text-base tracking-wide">Cash Withdrawal</h2>
          <button
            onClick={() => setShowSupport(true)}
            className="p-1.5 rounded-full hover:bg-teal-600 transition-colors"
            title="Customer Support"
          >
            <Headphones className="w-5 h-5 text-white" />
          </button>
        </div>
      </header>

      <div className="max-w-[500px] mx-auto p-4 space-y-4">
        {/* Direct Customer Support Supervisor Banner */}
        <div
          onClick={() => setShowSupport(true)}
          className="p-3.5 bg-gradient-to-r from-teal-500 to-[#0bb1b3] text-white rounded-2xl shadow-sm flex items-center justify-between cursor-pointer hover:opacity-95 transition-all active:scale-[0.99]"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              <Headphones className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-xs block">Withdrawal Customer Support</span>
              <span className="text-[11px] text-teal-100 block">Click here to speak to supervisor for instant cashout</span>
            </div>
          </div>
          <span className="px-2.5 py-1 bg-white text-[#0bb1b3] font-bold text-[10px] rounded-full uppercase tracking-wider">
            Contact
          </span>
        </div>

        {/* Balance Card */}
        <div className="p-4 bg-gradient-to-r from-teal-800 to-slate-900 rounded-2xl text-white shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-teal-200 block">Available Withdrawable Balance</span>
            <span className="text-2xl font-black">${currentUser.balance.toFixed(2)}</span>
            <span className="text-[11px] text-slate-300 block mt-0.5">
              Frozen: ${currentUser.frozenBalance.toFixed(2)}
            </span>
          </div>
          <Wallet className="w-10 h-10 text-teal-300 opacity-80" />
        </div>

        {/* Withdrawal Form */}
        <form onSubmit={handleWithdrawSubmit} className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Payout Settlement Channel
            </label>
            <div className="w-full">
              <div className="py-2.5 px-3.5 rounded-xl border border-[#33a4a5] bg-teal-50 text-[#33a4a5] text-xs font-bold flex items-center justify-between">
                <span>USDT (TRC-20) Crypto Settlement</span>
                <span className="text-[10px] font-mono bg-[#33a4a5] text-white px-2 py-0.5 rounded-full">
                  Fast 24/7
                </span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-700">Withdraw Amount ($)</label>
              <button
                type="button"
                onClick={() => setAmount(currentUser.balance.toString())}
                className="text-xs text-teal-600 font-bold hover:underline"
              >
                Withdraw All
              </button>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center font-bold text-slate-400 text-sm">
                $
              </span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Minimum $10"
                className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-[#33a4a5]"
                min="10"
                max={currentUser.balance}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Recipient USDT TRC-20 Wallet Address
            </label>
            <input
              type="text"
              value={accountDetails}
              onChange={(e) => setAccountDetails(e.target.value)}
              placeholder="Enter your USDT TRC20 address (Starts with T...)"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-[#33a4a5]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-teal-600" />
              <span>Fund Security Password</span>
            </label>
            <input
              type="password"
              value={fundPassword}
              onChange={(e) => setFundPassword(e.target.value)}
              placeholder="Default: 666"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#33a4a5]"
            />
          </div>

          {/* Fee & Net Summary */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Handling Fee ({systemConfig.withdrawalFeePercent}%)</span>
              <span>${feeAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
              <span>Net Amount to Receive</span>
              <span className="text-emerald-600 text-sm">${netReceived.toFixed(2)} USDT</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-full bg-[#33a4a5] hover:bg-[#258586] text-white font-bold text-sm shadow-md shadow-teal-500/20 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? 'Processing Request...' : 'Confirm Withdrawal'}
          </button>
        </form>

        {/* Withdrawal notice */}
        <div className="p-3 bg-teal-50/70 border border-teal-100 rounded-xl text-[11px] text-teal-900 space-y-1">
          <span className="font-bold block">Important Withdrawal Notice:</span>
          <p>• Payouts operate 24/7 via USDT TRC-20 network. Average arrival time is 5 to 30 minutes.</p>
          <p>• For expedited clearance, contact your 24/7 dedicated Customer Support supervisor.</p>
        </div>
      </div>

      {/* Customer Support Modal */}
      <CustomerSupportModal
        isOpen={showSupport}
        onClose={() => setShowSupport(false)}
        initialTopic="withdraw"
      />
    </div>
  );
};
