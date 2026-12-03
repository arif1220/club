import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Shield,
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const {
    users,
    deposits,
    withdrawals,
    orders,
    adminApproveDeposit,
    adminRejectDeposit,
    adminApproveWithdrawal,
    adminRejectWithdrawal,
  } = useApp();

  const totalUsers = users.length;
  const totalUserBalance = users.reduce((acc, u) => acc + u.balance, 0);

  const approvedDeposits = deposits.filter((d) => d.status === 'approved');
  const totalDepositsVolume = approvedDeposits.reduce((acc, d) => acc + d.amount, 0);

  const approvedWithdrawals = withdrawals.filter((w) => w.status === 'approved');
  const totalWithdrawalsVolume = approvedWithdrawals.reduce((acc, w) => acc + w.amount, 0);

  const totalCommissionDistributed = orders
    .filter((o) => o.status === 'completed')
    .reduce((acc, o) => acc + o.commissionAmount, 0);

  const pendingDeposits = deposits.filter((d) => d.status === 'pending');
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Top Banner Notice */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">System Status: Fully Operational</h2>
            <p className="text-xs text-slate-400">
              Orders algorithm, instant task matching, and multi-network payment settlement gateways active.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Users</span>
            <Users className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-white">{totalUsers}</div>
          <span className="text-[11px] text-slate-500 mt-1 block">Active Accounts</span>
        </div>

        {/* Total Deposits */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Deposits</span>
            <ArrowDownCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">
            ${totalDepositsVolume.toFixed(2)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {approvedDeposits.length} Confirmed Transactions
          </span>
        </div>

        {/* Total Withdrawals */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Withdrawals</span>
            <ArrowUpCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400">
            ${totalWithdrawalsVolume.toFixed(2)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {approvedWithdrawals.length} Paid Out
          </span>
        </div>

        {/* Commission Distributed */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Commissions Paid</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">
            ${totalCommissionDistributed.toFixed(2)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Task Bonuses</span>
        </div>
      </div>

      {/* Pending Settlement Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Deposits Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ArrowDownCircle className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-sm text-white">Pending Deposits</h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {pendingDeposits.length}
              </span>
            </div>
            <button
              onClick={() => onNavigate('deposits')}
              className="text-xs text-amber-400 hover:underline flex items-center gap-1 font-semibold"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingDeposits.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              No pending deposits waiting for review.
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingDeposits.slice(0, 3).map((dep) => (
                <div
                  key={dep.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{dep.userName}</div>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      {dep.channel} • {dep.txHash.substring(0, 14)}...
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-emerald-400">
                      +${dep.amount.toFixed(2)}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => adminApproveDeposit(dep.id)}
                        className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => adminRejectDeposit(dep.id)}
                        className="px-2 py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-white font-bold text-[10px] transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Withdrawals Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ArrowUpCircle className="w-4 h-4 text-rose-400" />
              <h3 className="font-bold text-sm text-white">Pending Withdrawals</h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                {pendingWithdrawals.length}
              </span>
            </div>
            <button
              onClick={() => onNavigate('withdrawals')}
              className="text-xs text-amber-400 hover:underline flex items-center gap-1 font-semibold"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingWithdrawals.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              No pending withdrawals waiting for payout.
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingWithdrawals.slice(0, 3).map((w) => (
                <div
                  key={w.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{w.userName}</div>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      {w.channel} • {w.accountDetails}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-rose-400">
                      -${w.amount.toFixed(2)}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => adminApproveWithdrawal(w.id)}
                        className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => adminRejectWithdrawal(w.id)}
                        className="px-2 py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-white font-bold text-[10px] transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
