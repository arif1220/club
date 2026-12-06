import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GrabOrderModal } from '../components/GrabOrderModal';
import { Tilt3D } from '../components/Tilt3D';

export const TaskView: React.FC = () => {
  const { currentUser, orders } = useApp();
  const [isGrabModalOpen, setIsGrabModalOpen] = useState(false);

  const balance = currentUser ? currentUser.balance.toFixed(2) : '0.00';
  const todayCommission = currentUser ? currentUser.todayEarnings.toFixed(2) : '0.00';
  const totalCommission = currentUser ? currentUser.totalEarnings.toFixed(2) : '0.00';
  const completedCount = currentUser ? currentUser.todayCompletedOrders : 0;
  const pendingCount = currentUser
    ? orders.filter((o) => o.userId === currentUser.id && o.status === 'pending').length
    : 0;

  return (
    <div className="pb-24 bg-white min-h-screen text-slate-800 flex flex-col justify-between perspective-1000">
      <div className="p-4 space-y-5">
        {/* Top 3D Holographic Teal Stats Card */}
        <Tilt3D maxTilt={10} scale={1.015}>
          <div className="bg-gradient-to-br from-[#16c6c8] via-[#0bb1b3] to-[#067e80] rounded-3xl p-5 text-white card-3d shine-3d-sweep">
            {/* Top row: 3 columns */}
            <div className="grid grid-cols-3 gap-2 pb-4">
              <div>
                <span className="text-[10px] text-teal-100 font-medium block">My Balance</span>
                <span className="text-base font-extrabold tracking-tight mt-1 block drop-shadow-xs">
                  {balance}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-teal-100 font-medium block">Today's commission</span>
                <span className="text-base font-extrabold tracking-tight mt-1 block drop-shadow-xs">
                  {todayCommission}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-teal-100 font-medium block">commission</span>
                <span className="text-base font-extrabold tracking-tight mt-1 block drop-shadow-xs">
                  {totalCommission}
                </span>
              </div>
            </div>

            {/* Bottom row: completed & pending */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-teal-300/30">
              <div>
                <span className="text-[10px] text-teal-100 font-medium block">completed</span>
                <span className="text-sm font-extrabold mt-0.5 block">{completedCount}</span>
              </div>
              <div></div>
              <div>
                <span className="text-[10px] text-teal-100 font-medium block">pending</span>
                <span className="text-sm font-extrabold mt-0.5 block">{pendingCount}</span>
              </div>
            </div>
          </div>
        </Tilt3D>

        {/* 3D Beveled "start grabbing orders" Button */}
        <div>
          <button
            onClick={() => setIsGrabModalOpen(true)}
            className="w-full py-3.5 rounded-full btn-3d-teal text-white font-extrabold text-sm tracking-wide uppercase"
          >
            start grabbing orders
          </button>
        </div>

        {/* Interactive 3D Floating Coupon & Rotating Gold % Coins Stage */}
        <div className="relative py-4 flex flex-col items-center justify-center overflow-hidden min-h-[340px] perspective-1000">
          <Tilt3D maxTilt={14} scale={1.03} glare={false}>
            <div className="relative w-72 h-68 flex items-center justify-center preserve-3d">
              {/* Soft 3D Ambient Glow Halo */}
              <div className="absolute w-52 h-52 rounded-full bg-gradient-to-tr from-teal-300/30 via-pink-300/25 to-amber-300/30 blur-2xl pointer-events-none" />

              {/* Spinning 3D Gold % Coin (Top Right) */}
              <div
                className="absolute top-3 right-5 w-12 h-12 rounded-full bg-gradient-to-br from-[#fbf5b7] via-[#d4af37] to-[#9c6e0a] text-white font-black text-xl shadow-[0_8px_18px_rgba(170,124,17,0.45)] border-2 border-[#fff8d6] flex items-center justify-center animate-coin-3d"
                style={{ transform: 'translateZ(35px)' }}
              >
                %
              </div>

              {/* Floating 3D Pink Voucher Chip (Top Left) */}
              <div
                className="absolute top-12 left-2 bg-gradient-to-br from-pink-200 to-rose-300 text-rose-600 rounded-xl px-4 py-2 font-black text-xl shadow-[0_10px_20px_-6px_rgba(244,63,94,0.45)] border-2 border-dashed border-white animate-float-3d"
                style={{ transform: 'translateZ(28px) rotate(-12deg)' }}
              >
                %
              </div>

              {/* Floating 3D Teal Gem Chip (Bottom Right) */}
              <div
                className="absolute bottom-14 right-3 bg-gradient-to-br from-[#23d7d9] to-[#0bb1b3] text-white rounded-xl px-3 py-1.5 font-extrabold text-xs shadow-[0_8px_18px_-4px_rgba(11,177,179,0.5)] border border-white/70 animate-gentle-3d"
                style={{ transform: 'translateZ(32px) rotate(10deg)' }}
              >
                VIP BONUS
              </div>

              {/* Main 3D Floating Discount Coupon Card */}
              <div className="relative z-10 w-56 h-34 bg-gradient-to-tr from-pink-400 via-rose-300 to-amber-200 rounded-2xl shadow-[0_22px_36px_-10px_rgba(244,63,94,0.45)] p-4 flex items-center justify-center border-4 border-white animate-float-3d shine-3d-sweep">
                <div className="flex items-center gap-2.5">
                  <span className="text-4xl font-black text-white drop-shadow-[0_3px_6px_rgba(0,0,0,0.2)]">%</span>
                  <div className="text-white text-xs font-black uppercase tracking-wider drop-shadow-xs">
                    Discount <br /> Coupon
                  </div>
                </div>
              </div>

              {/* 3D Base Pedestal & Shadow */}
              <div className="absolute -bottom-1 w-34 h-24 bg-gradient-to-t from-rose-500 via-rose-400 to-rose-300 rounded-t-full shadow-[0_-6px_20px_rgba(244,63,94,0.35)] border-t-4 border-white" />
              <div className="absolute -bottom-3 w-44 h-4 rounded-full bg-slate-900/15 blur-sm" />
            </div>
          </Tilt3D>
        </div>
      </div>

      {/* Grab Order Interactive Modal */}
      <GrabOrderModal
        isOpen={isGrabModalOpen}
        onClose={() => setIsGrabModalOpen(false)}
      />
    </div>
  );
};
