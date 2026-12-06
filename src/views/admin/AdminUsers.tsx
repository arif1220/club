import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User } from '../../types';
import {
  Search,
  Filter,
  DollarSign,
  Award,
  Lock,
  Unlock,
  Plus,
  Minus,
  X,
  Edit,
  Trash2,
  Check,
  Shield,
  KeyRound,
  UserCheck,
} from 'lucide-react';

export const AdminUsers: React.FC = () => {
  const {
    users,
    vipTiers,
    adminAdjustBalance,
    adminChangeUserVIP,
    adminToggleUserStatus,
    adminUpdateUserFull,
    adminDeleteUser,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Quick adjust modal
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustAmount, setAdjustAmount] = useState('100');
  const [adjustIsAddition, setAdjustIsAddition] = useState(true);

  // Master Full Edit User Modal
  const [isFullEditModalOpen, setIsFullEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    mobile: '',
    password: '',
    balance: 0,
    frozenBalance: 0,
    vipLevel: 1,
    creditScore: 100,
    inviteCode: '',
    status: 'active' as 'active' | 'frozen',
  });

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.mobile.includes(searchQuery) ||
      u.inviteCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.firstName && u.firstName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (u.lastName && u.lastName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    const val = parseFloat(adjustAmount);
    if (isNaN(val) || val <= 0) return;

    adminAdjustBalance(selectedUser.id, val, adjustIsAddition);
    setIsAdjustModalOpen(false);
  };

  const openFullEdit = (u: User) => {
    setSelectedUser(u);
    setEditForm({
      firstName: u.firstName || u.username.split(' ')[0] || '',
      lastName: u.lastName || u.username.split(' ')[1] || '',
      mobile: u.mobile,
      password: u.password || 'password123',
      balance: u.balance,
      frozenBalance: u.frozenBalance,
      vipLevel: u.vipLevel,
      creditScore: u.creditScore || 100,
      inviteCode: u.inviteCode,
      status: u.status,
    });
    setIsFullEditModalOpen(true);
  };

  const handleFullEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    adminUpdateUserFull(selectedUser.id, {
      firstName: editForm.firstName,
      lastName: editForm.lastName,
      username: `${editForm.firstName} ${editForm.lastName}`.trim(),
      mobile: editForm.mobile,
      password: editForm.password,
      balance: parseFloat(editForm.balance.toString()) || 0,
      frozenBalance: parseFloat(editForm.frozenBalance.toString()) || 0,
      vipLevel: parseInt(editForm.vipLevel.toString()) || 0,
      creditScore: parseInt(editForm.creditScore.toString()) || 100,
      inviteCode: editForm.inviteCode.toUpperCase(),
      status: editForm.status,
    });

    setIsFullEditModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Full User Master Control</h2>
          <p className="text-xs text-slate-400">
            Edit everything: Name, Mobile, Password, Balance, Frozen funds, VIP level, Credit score, and Status.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Name, Mobile, Code..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-3">User & Contact</th>
                <th className="p-3">Password</th>
                <th className="p-3">Balance ($)</th>
                <th className="p-3">VIP Level</th>
                <th className="p-3">Credit Score</th>
                <th className="p-3">Invite Code</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#0bb1b3] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {(u.firstName || u.username)[0]}
                      </div>
                      <div>
                        <div className="font-bold text-white">
                          {u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.username}
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{u.mobile}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-3 font-mono text-[11px] text-amber-300">
                    {u.password || 'password123'}
                  </td>

                  <td className="p-3">
                    <span className="font-bold text-emerald-400 text-sm">
                      ${u.balance.toFixed(2)}
                    </span>
                    {u.frozenBalance > 0 && (
                      <span className="text-[10px] text-slate-500 block font-mono">
                        Frozen: ${u.frozenBalance.toFixed(2)}
                      </span>
                    )}
                  </td>

                  <td className="p-3">
                    <span className="font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      VIP {u.vipLevel}
                    </span>
                  </td>

                  <td className="p-3">
                    <span className="font-bold text-sky-400 font-mono">
                      {u.creditScore || 100} / 100
                    </span>
                  </td>

                  <td className="p-3">
                    <span className="font-mono text-slate-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {u.inviteCode}
                    </span>
                  </td>

                  <td className="p-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {u.status === 'active' ? 'Active' : 'Suspended'}
                    </span>
                  </td>

                  <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                    {/* Full Edit Button */}
                    <button
                      onClick={() => openFullEdit(u)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all inline-flex items-center gap-1"
                      title="Edit Everything"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Edit All</span>
                    </button>

                    {/* Quick Adjust Balance Button */}
                    <button
                      onClick={() => {
                        setSelectedUser(u);
                        setIsAdjustModalOpen(true);
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold transition-all border border-slate-700"
                      title="Quick Adjust Balance"
                    >
                      ±$
                    </button>

                    {/* Freeze/Unfreeze Button */}
                    <button
                      onClick={() => adminToggleUserStatus(u.id)}
                      className={`p-1 rounded-lg border transition-colors ${
                        u.status === 'active'
                          ? 'border-rose-500/30 text-rose-400 hover:bg-rose-500/10'
                          : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                      }`}
                      title={u.status === 'active' ? 'Freeze Account' : 'Activate Account'}
                    >
                      {u.status === 'active' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>

                    {/* Delete User */}
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete user ${u.mobile}?`)) {
                          adminDeleteUser(u.id);
                        }
                      }}
                      className="p-1 rounded-lg border border-slate-800 text-slate-500 hover:text-rose-400 transition-colors"
                      title="Delete User"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MASTER FULL EDIT USER MODAL (Edit Everything!) */}
      {isFullEditModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl my-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-amber-400" />
                  Edit User Master Record
                </h3>
                <p className="text-[11px] text-slate-400">
                  Update personal details, login credentials, and balances for {selectedUser.mobile}
                </p>
              </div>
              <button
                onClick={() => setIsFullEditModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFullEditSubmit} className="space-y-3.5 mt-4 text-xs">
              {/* First Name & Last Name */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">First Name</label>
                  <input
                    type="text"
                    value={editForm.firstName}
                    onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Last Name</label>
                  <input
                    type="text"
                    value={editForm.lastName}
                    onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              {/* Mobile Number & Password */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Mobile Number</label>
                  <input
                    type="text"
                    value={editForm.mobile}
                    onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Login Password</label>
                  <input
                    type="text"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              {/* Balance & Frozen Balance */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Wallet Balance ($)</label>
                  <input
                    type="number"
                    step="any"
                    value={editForm.balance}
                    onChange={(e) => setEditForm({ ...editForm, balance: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 font-bold font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Frozen Amount ($)</label>
                  <input
                    type="number"
                    step="any"
                    value={editForm.frozenBalance}
                    onChange={(e) => setEditForm({ ...editForm, frozenBalance: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* VIP Level & Credit Score */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">VIP Privilege Level</label>
                  <select
                    value={editForm.vipLevel}
                    onChange={(e) => setEditForm({ ...editForm, vipLevel: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-amber-300 font-bold focus:outline-none"
                  >
                    {vipTiers.map((vt) => (
                      <option key={vt.level} value={vt.level}>
                        VIP {vt.level} ({vt.name})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Credit Score (Max 100)</label>
                  <input
                    type="number"
                    value={editForm.creditScore}
                    onChange={(e) => setEditForm({ ...editForm, creditScore: parseInt(e.target.value) || 100 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sky-400 font-bold font-mono focus:outline-none focus:border-amber-500"
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              {/* Invite Code & Account Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Referral / Invite Code</label>
                  <input
                    type="text"
                    value={editForm.inviteCode}
                    onChange={(e) => setEditForm({ ...editForm, inviteCode: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono uppercase focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Account Access Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  >
                    <option value="active">Active (Full Access)</option>
                    <option value="frozen">Frozen (Suspended)</option>
                  </select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsFullEditModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black tracking-wide transition-colors"
                >
                  Save All Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK ADJUST BALANCE MODAL */}
      {isAdjustModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-sm text-white">Quick Adjust Balance</h3>
              <button
                onClick={() => setIsAdjustModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-3 p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs">
              <div className="text-slate-400">User: <strong className="text-white">{selectedUser.mobile}</strong></div>
              <div className="text-slate-400 mt-1">Current Balance: <strong className="text-emerald-400">${selectedUser.balance.toFixed(2)}</strong></div>
            </div>

            <form onSubmit={handleAdjustSubmit} className="space-y-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustIsAddition(true)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-1 ${
                    adjustIsAddition
                      ? 'bg-emerald-600 border-emerald-500 text-white'
                      : 'border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add (+)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustIsAddition(false)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-1 ${
                    !adjustIsAddition
                      ? 'bg-rose-600 border-rose-500 text-white'
                      : 'border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <Minus className="w-3.5 h-3.5" />
                  <span>Deduct (-)</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  Amount ($ USD)
                </label>
                <input
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-amber-500"
                  min="0.01"
                  step="any"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors"
                >
                  Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
