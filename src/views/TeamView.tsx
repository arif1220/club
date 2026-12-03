import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Users, Copy, Check, Share2, Award, ChevronRight, UserPlus, Gift } from 'lucide-react';

export const TeamView: React.FC = () => {
  const { currentUser, systemConfig, getUserTeam, showNotification } = useApp();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3>(1);

  if (!currentUser) return null;

  const teamMembers = getUserTeam(currentUser.id);
  const filteredMembers = teamMembers.filter((m) => m.level === selectedLevel);

  const totalTeamCommission = teamMembers.reduce((sum, m) => sum + m.commissionEarnedForUpline, 0);
  const totalTeamDeposits = teamMembers.reduce((sum, m) => sum + m.totalDeposit, 0);

  const inviteLink = `${window.location.origin}/?ref=${currentUser.inviteCode}`;

  const copyCode = () => {
    navigator.clipboard.writeText(currentUser.inviteCode);
    setCopiedCode(true);
    showNotification('Invitation code copied!');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopiedLink(true);
    showNotification('Referral link copied!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="pb-28 bg-[#f4f7f7] min-h-screen">
      {/* Top Banner */}
      <div className="p-5 bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 text-white shadow-md">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[11px] text-teal-200 uppercase tracking-wider block">
              Agent Commission Hub
            </span>
            <h2 className="text-xl font-extrabold tracking-wide">Team & Referrals</h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-teal-300" />
          </div>
        </div>

        {/* Total team stats */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/15 text-center">
          <div>
            <span className="text-[11px] text-teal-200 block">Total Team</span>
            <span className="text-base font-black text-white">{teamMembers.length} Members</span>
          </div>
          <div>
            <span className="text-[11px] text-teal-200 block">Team Turnover</span>
            <span className="text-base font-black text-white">${totalTeamDeposits.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-[11px] text-teal-200 block">Total Rebate</span>
            <span className="text-base font-black text-emerald-300">
              +${totalTeamCommission.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Invite Code & Share Card */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-[#33a4a5]" />
              Your Invitation Code
            </span>
            <span className="text-xs font-mono font-black text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
              {currentUser.inviteCode}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={copyCode}
              className="flex-1 py-2.5 rounded-xl border border-teal-200 bg-teal-50 text-[#33a4a5] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-teal-100 transition-colors"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>Copy Code</span>
            </button>
            <button
              onClick={copyLink}
              className="flex-[1.5] py-2.5 rounded-xl bg-[#33a4a5] hover:bg-[#258586] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs shadow-teal-500/20 active:scale-98 transition-all"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>Copy Referral Link</span>
            </button>
          </div>
        </div>

        {/* 3 Tier Rebates Hierarchy Card */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            3-Tier Commission Structure
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { level: 1, rate: systemConfig.level1Commission, title: 'Direct Invite' },
              { level: 2, rate: systemConfig.level2Commission, title: 'Sub Team' },
              { level: 3, rate: systemConfig.level3Commission, title: 'Level 3' },
            ].map((t) => (
              <button
                key={t.level}
                onClick={() => setSelectedLevel(t.level as any)}
                className={`p-3 rounded-xl border text-center transition-all ${
                  selectedLevel === t.level
                    ? 'border-[#33a4a5] bg-teal-50/60 shadow-xs'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <span className="text-[10px] text-slate-400 block font-medium">Level {t.level}</span>
                <span className="text-base font-extrabold text-[#33a4a5] block">{t.rate}%</span>
                <span className="text-[10px] text-slate-600 block">{t.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Members List */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Level {selectedLevel} Members ({filteredMembers.length})
            </h4>
            <span className="text-[11px] text-teal-600 font-semibold">
              Rebate: {selectedLevel === 1 ? systemConfig.level1Commission : selectedLevel === 2 ? systemConfig.level2Commission : systemConfig.level3Commission}%
            </span>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              <UserPlus className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <span>No members in Level {selectedLevel} yet. Share your invite link to build your team!</span>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredMembers.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-800">{m.username}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                        VIP {m.vipLevel}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {m.mobile.substring(0, 4)}****{m.mobile.slice(-3)} • Joined {m.joinedAt}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Commission Given</span>
                    <span className="font-bold text-emerald-600">+${m.commissionEarnedForUpline.toFixed(2)}</span>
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
