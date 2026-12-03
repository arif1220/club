import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, Headphones, ExternalLink, MessageCircle, ShieldCheck, ArrowRight } from 'lucide-react';

interface CustomerSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: 'deposit' | 'withdraw' | 'general';
}

export const CustomerSupportModal: React.FC<CustomerSupportModalProps> = ({
  isOpen,
  onClose,
  initialTopic = 'general',
}) => {
  const { systemConfig, currentUser } = useApp();

  const getGreeting = (topic: string) => {
    if (topic === 'deposit') {
      return `Hello ${currentUser?.firstName || currentUser?.username || 'Member'}! You have requested to Deposit / Recharge funds. Our official settlement gateway accepts USDT TRC-20. Please let our supervisor know how much you wish to recharge or obtain the official payment address below.`;
    }
    if (topic === 'withdraw') {
      return `Hello ${currentUser?.firstName || currentUser?.username || 'Member'}! You have requested a Cash Withdrawal. Please provide your USDT TRC-20 receiving wallet address and the amount you wish to withdraw to our supervisor for instant clearance.`;
    }
    return `Hello ${currentUser?.firstName || currentUser?.username || 'Member'}! Welcome to Club Elite 21 24/7 Official Support. How can our supervisor assist you with your tasks, recharge, or withdrawal today?`;
  };

  const [messages, setMessages] = useState<Array<{ sender: 'agent' | 'user'; text: string; time: string }>>([
    {
      sender: 'agent',
      text: getGreeting(initialTopic),
      time: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMessages([
        {
          sender: 'agent',
          text: getGreeting(initialTopic),
          time: 'Just now',
        },
      ]);
    }
  }, [isOpen, initialTopic]);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText.trim();
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: userMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ]);
    setInputText('');

    setTimeout(() => {
      let reply = 'Thank you for contacting Club Elite 21 supervisor. Your request has been queued for instant verification.';
      const lower = userMsg.toLowerCase();
      if (lower.includes('recharge') || lower.includes('deposit') || lower.includes('usdt') || lower.includes('address')) {
        reply = `Official USDT TRC-20 Deposit Address:\n${systemConfig.usdtTrc20Address}\n\nMinimum recharge is $${systemConfig.minRecharge || 50}. After transferring, please reply with your TxHash or screenshot for instant credit to your account.`;
      } else if (lower.includes('withdraw')) {
        reply = `Withdrawal processing operates around the clock. Standard arrival is 5 to 30 minutes via USDT TRC-20. Minimum withdrawal is $${systemConfig.minWithdrawal}. Please provide your receiving wallet address.`;
      } else if (lower.includes('code') || lower.includes('invite') || lower.includes('referral')) {
        reply = `Club Elite 21 is an invitation-only club. You must have a verified sponsor invite code (such as EHNMKF or VIP777) to join and unlock task order matching.`;
      }

      setMessages((prev) => [
        ...prev,
        { sender: 'agent', text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      ]);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full h-[540px] flex flex-col overflow-hidden shadow-2xl border border-teal-100">
        {/* Header */}
        <div className="bg-[#0bb1b3] text-white p-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <Headphones className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight">Club Elite 21 Supervisor Helpline</h3>
              <p className="text-[11px] text-teal-100 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse inline-block"></span>
                Official Supervisor Online (24/7)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-teal-700/50 hover:bg-teal-700 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Direct External Channels */}
        <div className="bg-slate-50 p-2.5 border-b border-slate-200 flex items-center justify-around text-xs">
          <a
            href={`https://t.me/${systemConfig.telegramSupport.replace('@', '')}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-sky-700 font-bold hover:underline"
          >
            <MessageCircle className="w-4 h-4 text-sky-500" />
            <span>Telegram Supervisor</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>
          <span className="text-slate-300">|</span>
          <a
            href={`https://wa.me/${systemConfig.whatsappSupport.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-emerald-700 font-bold hover:underline"
          >
            <MessageCircle className="w-4 h-4 text-emerald-500" />
            <span>WhatsApp Helpline</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>
        </div>

        {/* Topic Context Alert Banner */}
        {initialTopic === 'deposit' && (
          <div className="bg-teal-50 px-3 py-1.5 text-[11px] text-teal-900 border-b border-teal-100 flex items-center justify-between">
            <span className="font-semibold">Recharge Inquiry Channel</span>
            <span className="text-[10px] bg-[#0bb1b3] text-white px-1.5 py-0.2 rounded font-mono font-bold">
              USDT TRC-20
            </span>
          </div>
        )}
        {initialTopic === 'withdraw' && (
          <div className="bg-rose-50 px-3 py-1.5 text-[11px] text-rose-900 border-b border-rose-100 flex items-center justify-between">
            <span className="font-semibold">Withdrawal Assistance Channel</span>
            <span className="text-[10px] bg-rose-600 text-white px-1.5 py-0.2 rounded font-mono font-bold">
              Fast Clearance
            </span>
          </div>
        )}

        {/* Chat message box */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#f8fafc]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                  m.sender === 'user'
                    ? 'bg-[#0bb1b3] text-white rounded-br-none'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none whitespace-pre-line'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1">{m.time}</span>
            </div>
          ))}
        </div>

        {/* Quick Action Chips */}
        <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px] whitespace-nowrap">
          <button
            onClick={() => setInputText('Get USDT TRC-20 Deposit Address')}
            className="px-2.5 py-1 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-semibold"
          >
            Get USDT Address
          </button>
          <button
            onClick={() => setInputText('I want to submit a Withdrawal request')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold"
          >
            Withdraw Funds
          </button>
          <button
            onClick={() => setInputText('How to verify my recharge payment?')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold"
          >
            Verify Recharge
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="p-2.5 bg-white border-t border-slate-200 flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message to supervisor..."
            className="flex-1 text-xs px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0bb1b3]"
          />
          <button
            type="submit"
            className="p-2 rounded-xl bg-[#0bb1b3] hover:bg-[#07999b] text-white transition-colors flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
