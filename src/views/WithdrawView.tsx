import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowLeft,
  Wallet,
  Shield,
  Headphones,
  UploadCloud,
  X,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { CustomerSupportModal } from '../components/CustomerSupportModal';
import { Tilt3D } from '../components/Tilt3D';
import { readAndCompressImage } from '../utils/imageUpload';

interface WithdrawViewProps {
  onBack: () => void;
}

export const WithdrawView: React.FC<WithdrawViewProps> = ({ onBack }) => {
  const { currentUser, systemConfig, createWithdrawal, sendSupportMessage, showNotification } = useApp();
  const [amount, setAmount] = useState<string>('50');
  const [accountDetails, setAccountDetails] = useState(currentUser?.walletAddress || '');
  const [fundPassword, setFundPassword] = useState('666');
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [readingImage, setReadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!currentUser) return null;

  const withdrawNum = parseFloat(amount) || 0;
  const feeAmount = (withdrawNum * systemConfig.withdrawalFeePercent) / 100;
  const netReceived = Math.max(0, withdrawNum - feeAmount);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReadingImage(true);
    try {
      const compressed = await readAndCompressImage(file);
      setQrImage(compressed);
      showNotification('Wallet QR / verification image attached!');
    } catch (err: any) {
      showNotification(err?.message || 'Unable to load image');
    } finally {
      setReadingImage(false);
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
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
    const res = await createWithdrawal(withdrawNum, 'USDT-TRC20', accountDetails.trim(), fundPassword);
    if (res.success && qrImage) {
      await sendSupportMessage({
        threadId: `user_${currentUser.id}`,
        userId: currentUser.id,
        userName: currentUser.username || currentUser.firstName,
        userMobile: currentUser.mobile,
        topic: 'withdraw',
        text: `Withdrawal Request: $${withdrawNum.toFixed(2)} to ${accountDetails.trim()} (Wallet QR / Screenshot attached)`,
        imageUrl: qrImage,
      });
    }
    setIsSubmitting(false);
    if (res.success) {
      setQrImage(null);
      showNotification('Withdrawal requested! Please contact Supervisor for expedited clearance.');
      setShowSupport(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7f7] pb-16 perspective-1000">
      {/* Top Header */}
      <header className="bg-gradient-to-r from-[#279395] to-[#0bb1b3] text-white sticky top-0 z-20 shadow-md">
        <div className="max-w-[500px] mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={onBack} className="p-2 rounded-full hover:bg-teal-700/50 transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h2 className="font-bold text-base tracking-wide">Cash Withdrawal</h2>
          <button
            onClick={() => setShowSupport(true)}
            className="p-1.5 rounded-full hover:bg-teal-700/50 transition-colors"
            title="Customer Support"
          >
            <Headphones className="w-5 h-5 text-white" />
          </button>
        </div>
      </header>

      <div className="max-w-[500px] mx-auto p-4 space-y-4">
        {/* Direct Customer Support Supervisor Banner */}
        <Tilt3D maxTilt={6} scale={1.01}>
          <div
            onClick={() => setShowSupport(true)}
            className="p-3.5 bg-gradient-to-r from-teal-500 to-[#0bb1b3] text-white rounded-2xl shadow-md card-3d shine-3d-sweep flex items-center justify-between cursor-pointer"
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
            <span className="px-2.5 py-1 bg-white text-[#0bb1b3] font-bold text-[10px] rounded-full uppercase tracking-wider shadow-xs">
              Contact
            </span>
          </div>
        </Tilt3D>

        {/* Balance Card */}
        <Tilt3D maxTilt={8} scale={1.015}>
          <div className="p-4 bg-gradient-to-br from-teal-800 via-slate-900 to-slate-950 rounded-2xl text-white shadow-lg card-3d shine-3d-sweep flex items-center justify-between">
            <div>
              <span className="text-[11px] text-teal-200 block">Available Withdrawable Balance</span>
              <span className="text-2xl font-black">${currentUser.balance.toFixed(2)}</span>
              <span className="text-[11px] text-slate-300 block mt-0.5">
                Frozen: ${currentUser.frozenBalance.toFixed(2)}
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-teal-400/15 border border-teal-300/20 flex items-center justify-center animate-float-3d">
              <Wallet className="w-7 h-7 text-teal-300" />
            </div>
          </div>
        </Tilt3D>

        {/* Withdrawal Form */}
        <form onSubmit={handleWithdrawSubmit} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-4 animate-slide-in-3d">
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

          {/* Optional Wallet QR / Verification Screenshot Upload */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Upload Wallet QR / Payment Image (Optional)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            {!qrImage ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={readingImage}
                className="w-full py-3.5 px-3 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/30 hover:bg-teal-50 text-slate-600 flex items-center justify-center gap-2 text-xs font-bold transition-colors"
              >
                {readingImage ? (
                  <Loader2 className="w-4 h-4 text-[#0bb1b3] animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4 text-[#0bb1b3]" />
                )}
                <span>{readingImage ? 'Processing Image...' : 'Tap to Upload Wallet QR / Screenshot'}</span>
              </button>
            ) : (
              <div className="relative rounded-xl overflow-hidden border border-teal-200 bg-slate-50 p-2">
                <img src={qrImage} alt="Wallet QR preview" className="max-h-36 mx-auto object-contain rounded-lg" />
                <button
                  type="button"
                  onClick={() => setQrImage(null)}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-rose-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <div className="mt-1 flex items-center justify-center gap-1 text-[10px] font-bold text-emerald-600">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Image attached — will deliver to Admin Support</span>
                </div>
              </div>
            )}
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
            className="w-full py-3 rounded-full btn-3d-teal text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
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
