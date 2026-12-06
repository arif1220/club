import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  Layers,
  Settings,
  Store,
  Bell,
  ShieldCheck,
  Lock,
  ArrowLeft,
  KeyRound,
  Headphones,
} from 'lucide-react';
import { AdminDashboard } from './AdminDashboard';
import { AdminUsers } from './AdminUsers';
import { AdminDeposits } from './AdminDeposits';
import { AdminWithdrawals } from './AdminWithdrawals';
import { AdminTasks } from './AdminTasks';
import { AdminSettings } from './AdminSettings';
import { AdminSupport } from './AdminSupport';

export const AdminLayout: React.FC = () => {
  const {
    setIsAdminMode,
    deposits,
    withdrawals,
    unreadSupportCount,
    showNotification,
    adminLogin,
    adminLogoutSession,
  } = useApp();

  // Admin session authentication state (must hold signed backend token)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return (
      sessionStorage.getItem('ce21_admin_auth') === 'true' &&
      Boolean(sessionStorage.getItem('ce21_admin_token'))
    );
  });

  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoggingIn, setAdminLoggingIn] = useState(false);

  const [currentAdminTab, setCurrentAdminTab] = useState<
    'dashboard' | 'users' | 'deposits' | 'withdrawals' | 'tasks' | 'support' | 'settings'
  >('dashboard');

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminLoggingIn) return;
    setAdminLoggingIn(true);
    const res = await adminLogin(adminUsername, adminPassword);
    setAdminLoggingIn(false);

    if (res.success) {
      setIsAdminAuthenticated(true);
      setAdminPassword('');
    } else {
      showNotification(res.message);
    }
  };

  const handleExitAdmin = () => {
    setIsAdminMode(false);
    if (window.history.pushState) {
      window.history.pushState(null, '', '/');
    }
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    adminLogoutSession();
    if (window.history.pushState) {
      window.history.pushState(null, '', '/');
    }
  };

  // If not authenticated as Admin, show the private Admin Security Gate
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 font-sans select-none">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center shadow-lg shadow-amber-500/10">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-black tracking-wider text-white uppercase">
              Club Elite 21
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20 uppercase tracking-widest inline-block">
              Master Admin Gateway
            </span>
            <p className="text-xs text-slate-400">
              Restricted management portal. Authorized credentials required.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 font-bold mb-1">
                Admin Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="Enter admin username"
                  autoComplete="username"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">
                Admin Security Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 font-mono"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={adminLoggingIn}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-md shadow-amber-500/20 active:scale-98"
            >
              {adminLoggingIn ? 'Verifying Credentials...' : 'Sign In to Control Center'}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px] flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Owner Protected Access</span>
            </span>
            <button
              type="button"
              onClick={handleExitAdmin}
              className="text-slate-400 hover:text-white flex items-center gap-1 font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Store</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingDepositsCount = deposits.filter((d) => d.status === 'pending').length;
  const pendingWithdrawalsCount = withdrawals.filter((w) => w.status === 'pending').length;
  const totalPending = pendingDepositsCount + pendingWithdrawalsCount + unreadSupportCount;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Admin Header Bar */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center font-black text-slate-950 shadow-md shadow-amber-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base tracking-wider text-white">
                  CLUBELITE21 <span className="text-amber-400 font-mono text-xs uppercase px-1.5 py-0.2 rounded bg-amber-400/10 border border-amber-400/20">Control Panel</span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Master Administration & Financial Settlement Terminal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {totalPending > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold animate-pulse">
                <Bell className="w-3.5 h-3.5" />
                <span>{totalPending} Active Alerts</span>
              </div>
            )}

            <button
              onClick={handleAdminLogout}
              className="px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold transition-all"
            >
              Log Out
            </button>

            <button
              onClick={handleExitAdmin}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Back to Store View</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Body */}
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <aside className="w-full md:w-64 bg-slate-900/60 border-b md:border-b-0 md:border-r border-slate-800 p-3 space-y-1 select-none flex-shrink-0">
          <button
            onClick={() => setCurrentAdminTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              currentAdminTab === 'dashboard'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard Overview</span>
          </button>

          <button
            onClick={() => setCurrentAdminTab('users')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              currentAdminTab === 'users'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>User Management (Full Edit)</span>
          </button>

          <button
            onClick={() => setCurrentAdminTab('deposits')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              currentAdminTab === 'deposits'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <ArrowDownCircle className="w-4 h-4" />
              <span>Deposits / Recharge</span>
            </div>
            {pendingDepositsCount > 0 && (
              <span
                className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                  currentAdminTab === 'deposits' ? 'bg-slate-900 text-amber-300' : 'bg-amber-500 text-slate-950'
                }`}
              >
                {pendingDepositsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentAdminTab('withdrawals')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              currentAdminTab === 'withdrawals'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <ArrowUpCircle className="w-4 h-4" />
              <span>Withdrawals</span>
            </div>
            {pendingWithdrawalsCount > 0 && (
              <span
                className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                  currentAdminTab === 'withdrawals' ? 'bg-slate-900 text-amber-300' : 'bg-amber-500 text-slate-950'
                }`}
              >
                {pendingWithdrawalsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentAdminTab('tasks')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              currentAdminTab === 'tasks'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Product & Tasks Pool</span>
          </button>

          <button
            onClick={() => setCurrentAdminTab('support')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              currentAdminTab === 'support'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Headphones className="w-4 h-4" />
              <span>Customer Support Chat</span>
            </div>
            {unreadSupportCount > 0 && (
              <span
                className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                  currentAdminTab === 'support' ? 'bg-slate-900 text-amber-300' : 'bg-amber-500 text-slate-950'
                }`}
              >
                {unreadSupportCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentAdminTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              currentAdminTab === 'settings'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Platform Settings (Live Ticker)</span>
          </button>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          {currentAdminTab === 'dashboard' && (
            <AdminDashboard onNavigate={(t) => setCurrentAdminTab(t as any)} />
          )}
          {currentAdminTab === 'users' && <AdminUsers />}
          {currentAdminTab === 'deposits' && <AdminDeposits />}
          {currentAdminTab === 'withdrawals' && <AdminWithdrawals />}
          {currentAdminTab === 'tasks' && <AdminTasks />}
          {currentAdminTab === 'support' && <AdminSupport />}
          {currentAdminTab === 'settings' && <AdminSettings />}
        </main>
      </div>
    </div>
  );
};
