import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Image as ImageIcon,
  X,
} from 'lucide-react';

export const AdminDeposits: React.FC = () => {
  const { deposits, adminApproveDeposit, adminRejectDeposit } = useApp();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  const filteredDeposits = deposits.filter((d) => (filter === 'all' ? true : d.status === filter));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Deposit / Recharge Processing</h2>
          <p className="text-xs text-slate-400">
            Review uploaded payment screenshots and multi-network deposits. Approving credits user wallet in real time.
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

      {/* Deposits Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Amount ($)</th>
                <th className="p-3">Channel</th>
                <th className="p-3">Proof Image</th>
                <th className="p-3">Tx Hash / Ref</th>
                <th className="p-3">Submitted At</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredDeposits.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    No deposits found under current filter.
                  </td>
                </tr>
              ) : (
                filteredDeposits.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-white">{d.userName}</div>
                      <span className="text-[10px] text-slate-400 font-mono">{d.userMobile}</span>
                    </td>

                    <td className="p-3">
                      <span className="font-extrabold text-emerald-400 text-sm">
                        +${d.amount.toFixed(2)}
                      </span>
                    </td>

                    <td className="p-3">
                      <span className="font-semibold text-slate-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {d.channel}
                      </span>
                    </td>

                    <td className="p-3">
                      {d.screenshotUrl ? (
                        <button
                          type="button"
                          onClick={() => setPreviewImageUrl(d.screenshotUrl || null)}
                          className="inline-flex items-center gap-1.5 p-1 rounded-lg bg-slate-950 border border-slate-700 hover:border-amber-400 transition-colors"
                          title="Click to inspect full screenshot"
                        >
                          <img
                            src={d.screenshotUrl}
                            alt="Deposit receipt"
                            className="w-8 h-8 rounded object-cover"
                          />
                          <span className="text-[10px] text-amber-300 font-bold pr-1">View</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                          <ImageIcon className="w-3 h-3" />
                          <span>None</span>
                        </span>
                      )}
                    </td>

                    <td className="p-3 font-mono text-[11px] text-slate-400">
                      {d.txHash}
                    </td>

                    <td className="p-3 text-[11px] text-slate-400">{d.createdAt}</td>

                    <td className="p-3">
                      {d.status === 'approved' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" />
                          Approved
                        </span>
                      )}
                      {d.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 animate-pulse">
                          <Clock className="w-3 h-3" />
                          Pending Review
                        </span>
                      )}
                      {d.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                          <XCircle className="w-3 h-3" />
                          Rejected
                        </span>
                      )}
                    </td>

                    <td className="p-3 text-right">
                      {d.status === 'pending' ? (
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => adminApproveDeposit(d.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => adminRejectDeposit(d.id)}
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

      {/* Screenshot Full-Size Lightbox */}
      {previewImageUrl && (
        <div
          onClick={() => setPreviewImageUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setPreviewImageUrl(null)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImageUrl}
            alt="Deposit proof full view"
            className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
