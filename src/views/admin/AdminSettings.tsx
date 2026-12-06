import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TickerItem } from '../../types';
import { Save, Plus, Trash2, Edit2, Image, List, Shield, Bell } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const { systemConfig, adminUpdateConfig, showNotification } = useApp();

  const [formData, setFormData] = useState({
    siteName: systemConfig.siteName,
    bannerImageUrl: systemConfig.bannerImageUrl,
    announcement: systemConfig.announcement,
    usdtTrc20Address: systemConfig.usdtTrc20Address,
    bankName: systemConfig.bankName,
    bankAccount: systemConfig.bankAccount,
    bankTitle: systemConfig.bankTitle,
    telegramSupport: systemConfig.telegramSupport,
    whatsappSupport: systemConfig.whatsappSupport,
    minWithdrawal: systemConfig.minWithdrawal,
    minRecharge: systemConfig.minRecharge || 50,
    withdrawalFeePercent: systemConfig.withdrawalFeePercent,
    level1Commission: systemConfig.level1Commission,
    level2Commission: systemConfig.level2Commission,
    level3Commission: systemConfig.level3Commission,
    usdtRatePkr: systemConfig.usdtRatePkr,
    defaultCreditScore: systemConfig.defaultCreditScore || 100,
    systemInviteCodes: systemConfig.systemInviteCodes || ['EHNMKF', 'VIP777', 'ELITE21'],
  });

  const [tickerList, setTickerList] = useState<TickerItem[]>(
    systemConfig.withdrawalTickerList || []
  );

  // New ticker item state
  const [newTickerPhone, setNewTickerPhone] = useState('883***2910');
  const [newTickerAmount, setNewTickerAmount] = useState('+285400');
  const [newTickerDate, setNewTickerDate] = useState('06-10-2026');

  // New promo invite code state
  const [newInviteCode, setNewInviteCode] = useState('');

  const handleChange = (field: string, val: any) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handleAddTicker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTickerPhone || !newTickerAmount) return;

    const newItem: TickerItem = {
      id: `t-${Date.now()}`,
      phone: newTickerPhone,
      amount: newTickerAmount,
      date: newTickerDate,
    };
    setTickerList((prev) => [newItem, ...prev]);
    setNewTickerPhone('');
    setNewTickerAmount('');
  };

  const handleDeleteTicker = (id: string) => {
    setTickerList((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddInviteCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInviteCode.trim()) return;
    const clean = newInviteCode.trim().toUpperCase();
    if (formData.systemInviteCodes.includes(clean)) return;

    setFormData((prev) => ({
      ...prev,
      systemInviteCodes: [...prev.systemInviteCodes, clean],
    }));
    setNewInviteCode('');
  };

  const handleRemoveInviteCode = (code: string) => {
    setFormData((prev) => ({
      ...prev,
      systemInviteCodes: prev.systemInviteCodes.filter((c) => c !== code),
    }));
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    adminUpdateConfig({
      ...formData,
      withdrawalTickerList: tickerList,
    });
    showNotification('All platform parameters successfully updated!');
  };

  return (
    <form onSubmit={handleSaveAll} className="space-y-6 max-w-4xl text-xs">
      <div>
        <h2 className="text-lg font-bold text-white">Full Platform Settings & Customization</h2>
        <p className="text-slate-400">
          Edit banner graphics, home page live withdrawal ticker, valid referral codes, payment gateways, and commission rates.
        </p>
      </div>

      {/* 1. Home Luxury Banner Graphic */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
        <h3 className="font-bold text-sm text-amber-400 uppercase tracking-wider flex items-center gap-2">
          <Image className="w-4 h-4" />
          Home Luxury Carousel Banner Image
        </h3>
        <div>
          <label className="text-slate-300 font-semibold block mb-1">
            Live Sliding Announcement Ticker Text
          </label>
          <input
            type="text"
            value={formData.announcement}
            onChange={(e) => handleChange('announcement', e.target.value)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-500"
          />
        </div>
        <div>
          <label className="text-slate-300 font-semibold block mb-1">
            Banner Image URL (Diamond Ring / Luxury Collection)
          </label>
          <input
            type="url"
            value={formData.bannerImageUrl}
            onChange={(e) => handleChange('bannerImageUrl', e.target.value)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-amber-500"
          />
        </div>
        {formData.bannerImageUrl && (
          <div className="aspect-[16/6] max-w-md rounded-xl overflow-hidden border border-slate-800">
            <img src={formData.bannerImageUrl} alt="Banner Preview" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      {/* 2. Withdrawal Information Live Ticker Editor (Screenshot 1) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-teal-400 uppercase tracking-wider flex items-center gap-2">
            <List className="w-4 h-4" />
            Home "WITHDRAWAL INFORMATION" Live Feed Items
          </h3>
          <span className="text-xs text-slate-400">{tickerList.length} Items</span>
        </div>

        {/* Existing Ticker Items List */}
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {tickerList.map((item) => (
            <div
              key={item.id}
              className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-3 font-mono">
                <span className="text-teal-400">@{item.phone}</span>
                <span className="text-emerald-400 font-bold">{item.amount}</span>
                <span className="text-slate-500 text-[10px]">{item.date}</span>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteTicker(item.id)}
                className="p-1 rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Add New Ticker Entry */}
        <div className="pt-2 border-t border-slate-800">
          <span className="text-slate-300 font-semibold block mb-2">Add New Ticker Row</span>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="text"
              placeholder="e.g. 642***8372"
              value={newTickerPhone}
              onChange={(e) => setNewTickerPhone(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono text-xs"
            />
            <input
              type="text"
              placeholder="e.g. +178149"
              value={newTickerAmount}
              onChange={(e) => setNewTickerAmount(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono text-xs"
            />
            <input
              type="text"
              placeholder="e.g. 06-10-2026"
              value={newTickerDate}
              onChange={(e) => setNewTickerDate(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono text-xs"
            />
            <button
              type="button"
              onClick={handleAddTicker}
              className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Valid System Referral / Invite Codes */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
        <h3 className="font-bold text-sm text-amber-400 uppercase tracking-wider flex items-center gap-2">
          <Shield className="w-4 h-4" />
          System Master Referral / Invite Codes
        </h3>
        <p className="text-[11px] text-slate-400">
          Anyone registering with these system codes will successfully pass the mandatory referral verification.
        </p>

        <div className="flex flex-wrap gap-2">
          {formData.systemInviteCodes.map((code) => (
            <div
              key={code}
              className="px-3 py-1 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-300 font-mono font-bold text-xs flex items-center gap-2"
            >
              <span>{code}</span>
              <button
                type="button"
                onClick={() => handleRemoveInviteCode(code)}
                className="text-slate-500 hover:text-rose-400"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2 max-w-sm">
          <input
            type="text"
            placeholder="New Invite Code (e.g. VIP999)"
            value={newInviteCode}
            onChange={(e) => setNewInviteCode(e.target.value)}
            className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono uppercase text-xs"
          />
          <button
            type="button"
            onClick={handleAddInviteCode}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs"
          >
            Add Code
          </button>
        </div>
      </div>

      {/* 4. Payment Gateway (USDT TRC-20 Settlement) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
        <h3 className="font-bold text-sm text-teal-400 uppercase tracking-wider">
          Deposit & Withdrawal Official Gateway
        </h3>

        <div>
          <label className="text-slate-300 font-semibold block mb-1">
            Official USDT TRC-20 Deposit Address
          </label>
          <input
            type="text"
            value={formData.usdtTrc20Address}
            onChange={(e) => handleChange('usdtTrc20Address', e.target.value)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              Telegram Official Support Handle
            </label>
            <input
              type="text"
              value={formData.telegramSupport}
              onChange={(e) => handleChange('telegramSupport', e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              WhatsApp Official Support Number
            </label>
            <input
              type="text"
              value={formData.whatsappSupport}
              onChange={(e) => handleChange('whatsappSupport', e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>
      </div>

      {/* 5. Financial Settlement & Limits */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
        <h3 className="font-bold text-sm text-teal-400 uppercase tracking-wider">
          Financial Settlement Limits & Commission Rebates
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-slate-400 block mb-1">Min Deposit ($)</label>
            <input
              type="number"
              value={formData.minRecharge}
              onChange={(e) => handleChange('minRecharge', parseFloat(e.target.value) || 50)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Min Withdrawal ($)</label>
            <input
              type="number"
              value={formData.minWithdrawal}
              onChange={(e) => handleChange('minWithdrawal', parseFloat(e.target.value) || 10)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Fee (%)</label>
            <input
              type="number"
              value={formData.withdrawalFeePercent}
              onChange={(e) => handleChange('withdrawalFeePercent', parseFloat(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono"
              step="0.1"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">USD/PKR Rate</label>
            <input
              type="number"
              value={formData.usdtRatePkr}
              onChange={(e) => handleChange('usdtRatePkr', parseFloat(e.target.value) || 280)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono"
            />
          </div>
        </div>

        {/* Referral Commissions */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div>
            <label className="text-slate-400 block mb-1">Level 1 Rebate (%)</label>
            <input
              type="number"
              value={formData.level1Commission}
              onChange={(e) => handleChange('level1Commission', parseFloat(e.target.value) || 10)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-bold"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Level 2 Rebate (%)</label>
            <input
              type="number"
              value={formData.level2Commission}
              onChange={(e) => handleChange('level2Commission', parseFloat(e.target.value) || 5)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-bold"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Level 3 Rebate (%)</label>
            <input
              type="number"
              value={formData.level3Commission}
              onChange={(e) => handleChange('level3Commission', parseFloat(e.target.value) || 2)}
              className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-bold"
            />
          </div>
        </div>
      </div>

      {/* Save All Button */}
      <button
        type="submit"
        className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm tracking-wide shadow-xl shadow-amber-500/10 flex items-center justify-center gap-2 active:scale-98 transition-all"
      >
        <Save className="w-5 h-5" />
        <span>Save All System Parameters</span>
      </button>
    </form>
  );
};
