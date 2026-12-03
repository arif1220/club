import React from 'react';
import { useApp } from '../context/AppContext';
import { Award, Crown, Gem, Sparkles, Check, ArrowRight } from 'lucide-react';

interface VIPViewProps {
  onOpenRecharge: () => void;
}

export const VIPView: React.FC<VIPViewProps> = ({ onOpenRecharge }) => {
  const { currentUser, vipTiers, upgradeVIP } = useApp();

  const getTierIcon = (iconName: string) => {
    switch (iconName) {
      case 'Award':
        return <Award className="w-6 h-6" />;
      case 'Crown':
        return <Crown className="w-6 h-6" />;
      case 'Gem':
        return <Gem className="w-6 h-6" />;
      case 'Sparkles':
        return <Sparkles className="w-6 h-6" />;
      default:
        return <Crown className="w-6 h-6" />;
    }
  };

  return (
    <div className="pb-28 bg-[#f4f7f7] min-h-screen">
      {/* Banner */}
      <div className="p-5 bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 text-white shadow-md">
        <div className="flex items-center gap-2 mb-1">
          <Crown className="w-6 h-6 text-yellow-400" />
          <h2 className="text-xl font-extrabold tracking-wide">VIP Privilege Hall</h2>
        </div>
        <p className="text-xs text-teal-200 font-light">
          Higher VIP levels unlock more daily orders, higher commission percentage, and priority fast payouts.
        </p>

        {currentUser && (
          <div className="mt-4 p-3 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-between border border-white/15">
            <div>
              <span className="text-[11px] text-teal-200">Your Current Status</span>
              <div className="text-sm font-bold text-yellow-300">
                VIP {currentUser.vipLevel} Privilege Member
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-teal-200">Available Wallet</span>
              <div className="text-sm font-bold text-white">${currentUser.balance.toFixed(2)}</div>
            </div>
          </div>
        )}
      </div>

      {/* VIP Tiers List */}
      <div className="p-4 space-y-4">
        {vipTiers.map((tier) => {
          const isCurrent = currentUser?.vipLevel === tier.level;
          const isUnlocked = (currentUser?.vipLevel ?? 0) >= tier.level;
          const canAfford = (currentUser?.balance ?? 0) >= tier.minBalance;

          return (
            <div
              key={tier.level}
              className={`rounded-2xl p-5 border transition-all ${
                isCurrent
                  ? 'bg-gradient-to-br from-teal-900 to-slate-900 text-white border-teal-500 shadow-lg'
                  : 'bg-white text-slate-800 border-slate-200/80 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between pb-3 border-b border-slate-200/40">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${
                      isCurrent
                        ? 'bg-teal-600 text-white'
                        : 'bg-gradient-to-tr from-teal-50 to-teal-100 text-[#33a4a5]'
                    }`}
                  >
                    {getTierIcon(tier.icon)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base leading-tight">{tier.name}</h3>
                    <span
                      className={`text-xs font-semibold ${
                        isCurrent ? 'text-teal-300' : 'text-teal-600'
                      }`}
                    >
                      Commission: {(tier.commissionRate * 100).toFixed(1)}% Per Task
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-[10px] block ${isCurrent ? 'text-teal-200' : 'text-slate-400'}`}>
                    Required Balance
                  </span>
                  <span
                    className={`text-base font-black ${
                      isCurrent ? 'text-yellow-400' : 'text-slate-900'
                    }`}
                  >
                    ${tier.minBalance}
                  </span>
                </div>
              </div>

              {/* Benefits list */}
              <div className="py-3 grid grid-cols-2 gap-2 text-xs">
                {tier.benefits.map((b, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <Check
                      className={`w-3.5 h-3.5 flex-shrink-0 ${
                        isCurrent ? 'text-teal-400' : 'text-[#33a4a5]'
                      }`}
                    />
                    <span className={isCurrent ? 'text-slate-200' : 'text-slate-600'}>{b}</span>
                  </div>
                ))}
              </div>

              {/* Action Button */}
              <div className="pt-2">
                {isCurrent ? (
                  <div className="w-full py-2.5 rounded-xl bg-teal-600/60 text-teal-200 font-bold text-xs text-center border border-teal-500/40">
                    ✓ Currently Active Tier
                  </div>
                ) : isUnlocked ? (
                  <div className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-500 font-semibold text-xs text-center">
                    Unlocked
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      if (canAfford) {
                        upgradeVIP(tier.level);
                      } else {
                        onOpenRecharge();
                      }
                    }}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                      canAfford
                        ? 'bg-[#33a4a5] hover:bg-[#258586] text-white shadow-md shadow-teal-500/20'
                        : 'bg-slate-800 hover:bg-slate-900 text-white'
                    }`}
                  >
                    <span>{canAfford ? 'Upgrade to ' + tier.name : 'Recharge to Unlock'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
