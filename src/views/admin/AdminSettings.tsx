import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { TickerItem } from '../../types';
import {
  Save,
  Plus,
  Trash2,
  Image,
  List,
  Shield,
  Lock,
  Unlock,
  KeyRound,
  UploadCloud,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { readAndCompressImage } from '../../utils/imageUpload';

export const AdminSettings: React.FC = () => {
  const {
    systemConfig,
    adminUpdateConfig,
    adminVerifyOwner,
    adminChangePassword,
    showNotification,
  } = useApp();

  const [formData, setFormData] = useState({
    siteName: systemConfig.siteName,
    bannerImageUrl: systemConfig.bannerImageUrl,
    announcement: systemConfig.announcement,
    usdtTrc20Address: systemConfig.usdtTrc20Address,
    bankName: systemConfig.bankName,
    bankAccount: systemConfig.bankAccount,
    bankTitle: systemConfig.bankTitle,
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

  // Banner image file upload state
  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  // New ticker item state
  const [newTickerPhone, setNewTickerPhone] = useState('883***2910');
  const [newTickerAmount, setNewTickerAmount] = useState('+285400');
  const [newTickerDate, setNewTickerDate] = useState('12-06-2026');

  // New promo invite code state
  const [newInviteCode, setNewInviteCode] = useState('');

  // Restricted Admin Password Change Gate (Locked by default)
  const [ownerProofToken, setOwnerProofToken] = useState<string | null>(null);
  const [verifyCurrentPassword, setVerifyCurrentPassword] = useState('');
  const [verifyMasterKey, setVerifyMasterKey] = useState('');
  const [verifyingOwner, setVerifyingOwner] = useState(false);

  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [newMasterKey, setNewMasterKey] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleChange = (field: string, val: any) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingBanner(true);
    try {
      const compressed = await readAndCompressImage(file, 1280, 0.85);
      handleChange('bannerImageUrl', compressed);
      showNotification('Banner image uploaded! Click Save All System Parameters to publish.');
    } catch (err: any) {
      showNotification(err?.message || 'Unable to read banner image');
    } finally {
      setUploadingBanner(false);
    }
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

  const handleUnlockSecurityGate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyCurrentPassword || !verifyMasterKey.trim()) {
      showNotification('Both Current Admin Password and Owner Master Key are required.');
      return;
    }
    setVerifyingOwner(true);
    const res = await adminVerifyOwner(verifyCurrentPassword, verifyMasterKey);
    setVerifyingOwner(false);
    if (res.success && res.ownerProofToken) {
      setOwnerProofToken(res.ownerProofToken);
      setVerifyCurrentPassword('');
      setVerifyMasterKey('');
      showNotification('Owner Security Gate unlocked for 5 minutes.');
    } else {
      showNotification(res.message || 'Verification failed');
    }
  };

  const handleSaveAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerProofToken) {
      showNotification('Security gate locked. Please verify Owner Master Key first.');
      return;
    }
    if (!newAdminPassword || newAdminPassword.length < 6) {
      showNotification('New admin password must be at least 6 characters.');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      showNotification('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    const res = await adminChangePassword({
      ownerProofToken,
      newUsername: newAdminUsername.trim() || undefined,
      newPassword: newAdminPassword,
      confirmPassword: confirmAdminPassword,
      newMasterKey: newMasterKey.trim() || undefined,
    });
    setSavingPassword(false);

    if (res.success) {
      setOwnerProofToken(null);
      setNewAdminUsername('');
      setNewAdminPassword('');
      setConfirmAdminPassword('');
      setNewMasterKey('');
    } else {
      showNotification(res.message);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl text-xs">
      <div>
        <h2 className="text-lg font-bold text-white">Full Platform Settings & Customization</h2>
        <p className="text-slate-400">
          Edit banner graphics, home page live withdrawal ticker, valid referral codes, payment gateways, and owner security.
        </p>
      </div>

      {/* Main Platform Configuration Form */}
      <form onSubmit={handleSaveAll} className="space-y-6">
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
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="text-slate-300 font-semibold">
                Banner Image URL or Upload Image
              </label>
              <div>
                <input
                  ref={bannerInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleBannerUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => bannerInputRef.current?.click()}
                  disabled={uploadingBanner}
                  className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] flex items-center gap-1.5 transition-colors"
                >
                  {uploadingBanner ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UploadCloud className="w-3.5 h-3.5" />
                  )}
                  <span>{uploadingBanner ? 'Uploading...' : 'Upload Banner Image'}</span>
                </button>
              </div>
            </div>
            <input
              type="text"
              value={formData.bannerImageUrl}
              onChange={(e) => handleChange('bannerImageUrl', e.target.value)}
              placeholder="Paste image URL or click Upload Banner Image above"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-amber-500"
            />
          </div>
          {formData.bannerImageUrl && (
            <div className="aspect-[16/6] max-w-md rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
              <img src={formData.bannerImageUrl} alt="Banner Preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* 2. Withdrawal Information Live Ticker Editor */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-teal-400 uppercase tracking-wider flex items-center gap-2">
              <List className="w-4 h-4" />
              Home "WITHDRAWAL INFORMATION" Live Feed Items
            </h3>
            <span className="text-xs text-slate-400">{tickerList.length} Items</span>
          </div>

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
                placeholder="e.g. 12-06-2026"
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
              <label className="text-slate-400 block mb-1">Default Credit Score</label>
              <input
                type="number"
                value={formData.defaultCreditScore}
                onChange={(e) => handleChange('defaultCreditScore', parseInt(e.target.value, 10) || 100)}
                className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono"
              />
            </div>
          </div>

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

      {/* 6. Restricted Admin Security Gate (Owner Master Key Required to Change Admin Password) */}
      <div className="bg-slate-900 border border-rose-500/30 rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-sm text-rose-400 uppercase tracking-wider flex items-center gap-2">
            {ownerProofToken ? <Unlock className="w-4 h-4 text-emerald-400" /> : <Lock className="w-4 h-4" />}
            Restricted Admin Security (Password Change)
          </h3>
          {ownerProofToken ? (
            <button
              type="button"
              onClick={() => setOwnerProofToken(null)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px]"
            >
              Lock Panel
            </button>
          ) : (
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-bold text-[10px] uppercase tracking-wider">
              Locked
            </span>
          )}
        </div>

        {!ownerProofToken ? (
          <form onSubmit={handleUnlockSecurityGate} className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-white font-bold block">Owner Master Security Key Required</span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Admin password changes are locked for unauthorized staff. Enter both the current Admin Password and the private Owner Master Security Key to unlock.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Current Admin Password
                </label>
                <input
                  type="password"
                  value={verifyCurrentPassword}
                  onChange={(e) => setVerifyCurrentPassword(e.target.value)}
                  placeholder="Enter current admin password"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                  required
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Owner Master Security Key
                </label>
                <input
                  type="password"
                  value={verifyMasterKey}
                  onChange={(e) => setVerifyMasterKey(e.target.value)}
                  placeholder="Enter Owner Master Key"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={verifyingOwner}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white font-bold text-xs flex items-center gap-2 transition-colors"
            >
              <KeyRound className="w-4 h-4" />
              <span>{verifyingOwner ? 'Verifying Owner Security...' : 'Unlock Admin Password Change'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleSaveAdminPassword} className="space-y-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
              Owner Security Verified. You can update the Admin credentials below (auto-locks after saving).
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  New Admin Username (Optional)
                </label>
                <input
                  type="text"
                  value={newAdminUsername}
                  onChange={(e) => setNewAdminUsername(e.target.value)}
                  placeholder="Leave blank to keep current username"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  New Owner Master Key (Optional)
                </label>
                <input
                  type="password"
                  value={newMasterKey}
                  onChange={(e) => setNewMasterKey(e.target.value)}
                  placeholder="Leave blank to keep current master key"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  New Admin Password <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Confirm New Admin Password <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  value={confirmAdminPassword}
                  onChange={(e) => setConfirmAdminPassword(e.target.value)}
                  placeholder="Re-enter new admin password"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs flex items-center gap-2 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{savingPassword ? 'Saving Credentials...' : 'Save New Admin Password'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
