import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowUpCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
} from 'lucide-react';

export const AdminWithdrawals: React.FC = () => {
  const { withdrawals, adminApproveWithdrawal, adminRejectWithdrawal } = useApp();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const filteredWithdrawals = withdrawals.filter((w) => (filter === 'all' ? true : w.status === filter));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Withdrawal Cashout Processing</h2>
          <p className="text-xs text-slate-400">
            Audit user payout orders. Rejecting a withdrawal automatically refunds the reserved balance to the user.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg font-semibold uppercase tracking-wider transition-all ${
                filter === f ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Withdrawals Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Requested</th>
                <th className="p-3">Fee / Net Payout</th>
                <th className="p-3">Channel & Destination</th>
                <th className="p-3">Requested At</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredWithdrawals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    No withdrawals found under current filter.
                  </td>
                </tr>
              ) : (
                filteredWithdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-white">{w.userName}</div>
                      <span className="text-[10px] text-slate-400 font-mono">{w.userMobile}</span>
                    </td>

                    <td className="p-3">
                      <span className="font-extrabold text-rose-400 text-sm">
                        ${w.amount.toFixed(2)}
                      </span>
                    </td>

                    <td className="p-3">
                      <span className="text-slate-400 block text-[11px]">Fee: ${w.fee.toFixed(2)}</span>
                      <span className="font-bold text-emerald-400">Net: ${w.netAmount.toFixed(2)}</span>
                    </td>

                    <td className="p-3">
                      <span className="font-semibold text-slate-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 block w-max">
                        {w.channel}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400 mt-1 block max-w-xs break-all">
                        {w.accountDetails}
                      </span>
                    </td>

                    <td className="p-3 text-[11px] text-slate-400">{w.createdAt}</td>

                    <td className="p-3">
                      {w.status === 'approved' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" />
                          Approved & Sent
                        </span>
                      )}
                      {w.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 animate-pulse">
                          <Clock className="w-3 h-3" />
                          Pending Payout
                        </span>
                      )}
                      {w.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                          <XCircle className="w-3 h-3" />
                          Rejected & Refunded
                        </span>
                      )}
                    </td>

                    <td className="p-3 text-right">
                      {w.status === 'pending' ? (
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => adminApproveWithdrawal(w.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => adminRejectWithdrawal(w.id)}
                            className="px-2.5 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white font-bold text-xs transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-500">Processed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
