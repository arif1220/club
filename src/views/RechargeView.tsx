import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CreditCard,
  Copy,
  Check,
  Headphones,
  X,
  ShieldCheck,
} from 'lucide-react';
import { CustomerSupportModal } from '../components/CustomerSupportModal';

interface RechargeViewProps {
  onBack?: () => void;
}

export const RechargeView: React.FC<RechargeViewProps> = ({ onBack }) => {
  const { systemConfig, showNotification } = useApp();
  const [amount, setAmount] = useState<string>('100.00');
  const [showSupport, setShowSupport] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Preset amounts from Screenshot 2
  const presetAmounts = [
    '100.00',
    '200.00',
    '500.00',
    '1000.00',
    '2000.00',
    '3000.00',
    '5000.00',
    '8000.00',
  ];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    showNotification('USDT TRC-20 Address copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRechargeClick = () => {
    // Directs to Customer Support as requested by user!
    setShowSupport(true);
  };

  return (
    <div className="pb-24 bg-white min-h-screen text-slate-800">
      <div className="p-4 space-y-4">
        {/* Title: recharge amount (Screenshot 2) */}
        <div className="text-center pt-2">
          <label className="text-xs font-medium text-slate-600">recharge amount</label>
          <div className="mt-1.5 max-w-xs mx-auto relative">
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="00|00"
              className="w-full text-center py-2.5 px-6 rounded-full border border-slate-300 text-sm font-semibold tracking-wider text-slate-800 focus:outline-none focus:border-[#0bb1b3] shadow-2xs"
            />
          </div>
        </div>

        {/* 2x4 Quick Preset Amounts Grid (Screenshot 2) */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {presetAmounts.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setAmount(val)}
              className={`py-3 rounded-xl border text-xs font-semibold tracking-wide transition-all ${
                amount === val
                  ? 'border-[#0bb1b3] bg-teal-50/40 text-[#0bb1b3] shadow-xs'
                  : 'border-slate-200 text-slate-700 hover:border-slate-300 bg-white'
              }`}
            >
              {val}
            </button>
          ))}
        </div>

        {/* PLEASE SELECT PAYMENT METHOD (Screenshot 2) */}
        <div className="pt-2">
          <h3 className="text-xs font-bold text-slate-800 tracking-wide mb-3">
            PLEASE SELECT PAYMENT METHOD
          </h3>

          {/* Teal Card with [💳 RECHARGE] and USDT $50 ~ $1000000 */}
          <div
            onClick={handleRechargeClick}
            className="w-full bg-[#0bb1b3] rounded-2xl p-4 text-white shadow-md cursor-pointer hover:opacity-95 transition-opacity active:scale-[0.99]"
          >
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-white/80 bg-white/10 text-white font-bold text-xs uppercase tracking-wider mb-3">
              <CreditCard className="w-3.5 h-3.5" />
              <span>RECHARGE</span>
            </div>

            <div className="font-extrabold text-sm tracking-wide">USDT</div>
            <div className="text-xs text-teal-100 font-mono mt-0.5">$50 ~ $1000000</div>
          </div>

          {/* Carousel dot */}
          <div className="flex justify-center mt-2.5">
            <span className="w-2 h-2 rounded-full bg-slate-900 inline-block"></span>
          </div>
        </div>

        {/* Quick Direct Customer Support Button */}
        <div className="pt-1">
          <button
            type="button"
            onClick={handleRechargeClick}
            className="w-full py-3 rounded-xl bg-teal-50 border border-teal-200 text-[#0bb1b3] font-bold text-xs flex items-center justify-center gap-2 hover:bg-teal-100 transition-colors shadow-2xs"
          >
            <Headphones className="w-4 h-4" />
            <span>Click here to contact Supervisor for Deposit (${amount})</span>
          </button>
        </div>

        {/* Notice Box (*1. The payment amount must be... *2. If you do not...) */}
        <div className="mt-4 p-4 rounded-2xl border border-slate-200/90 bg-slate-50/40 text-[11px] text-slate-500 space-y-2 leading-relaxed">
          <p>
            *1. The payment amount must be the same as the order amount, otherwise it will not arrive automatically
          </p>
          <p>
            *2. If you do not receive recharge and withdrawal, please consult your supervisor to solve other problems .
          </p>
        </div>
      </div>

      {/* Customer Support Modal for Deposit Assistance */}
      <CustomerSupportModal
        isOpen={showSupport}
        onClose={() => setShowSupport(false)}
        initialTopic="deposit"
      />
    </div>
  );
};
