import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GrabOrderModal } from '../components/GrabOrderModal';
import { Sparkles } from 'lucide-react';

export const TaskView: React.FC = () => {
  const { currentUser, orders } = useApp();
  const [isGrabModalOpen, setIsGrabModalOpen] = useState(false);

  // Default values matching Screenshot 3 if empty
  const balance = currentUser ? currentUser.balance.toFixed(2) : '0.66';
  const todayCommission = currentUser ? currentUser.todayEarnings.toFixed(2) : '530.66';
  const totalCommission = currentUser ? currentUser.totalEarnings.toFixed(2) : '530.66';
  const completedCount = currentUser ? currentUser.todayCompletedOrders : 11;
  const pendingCount = currentUser
    ? orders.filter((o) => o.userId === currentUser.id && o.status === 'pending').length
    : 0;

  return (
    <div className="pb-24 bg-white min-h-screen text-slate-800 flex flex-col justify-between">
      <div className="p-4 space-y-4">
        {/* Top Teal Stats Card (Screenshot 3) */}
        <div className="bg-[#0bb1b3] rounded-3xl p-5 text-white shadow-md">
          {/* Top row: 3 columns */}
          <div className="grid grid-cols-3 gap-2 pb-4">
            <div>
              <span className="text-[10px] text-teal-100 font-medium block">My Balance</span>
              <span className="text-base font-extrabold tracking-tight mt-1 block">
                {balance}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-teal-100 font-medium block">Today's commission</span>
              <span className="text-base font-extrabold tracking-tight mt-1 block">
                {todayCommission}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-teal-100 font-medium block">commission</span>
              <span className="text-base font-extrabold tracking-tight mt-1 block">
                {totalCommission}
              </span>
            </div>
          </div>

          {/* Bottom row: completed & pending */}
          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-teal-400/30">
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

        {/* "start grabbing orders" Teal Pill Button (Screenshot 3) */}
        <div>
          <button
            onClick={() => setIsGrabModalOpen(true)}
            className="w-full py-3.5 rounded-full bg-[#0bb1b3] hover:bg-[#07999b] text-white font-extrabold text-sm tracking-wide shadow-md shadow-teal-500/20 active:scale-[0.98] transition-all"
          >
            start grabbing orders
          </button>
        </div>

        {/* 3D Hands holding Pink Discount Voucher Artwork (Screenshot 3) */}
        <div className="relative py-4 flex flex-col items-center justify-center overflow-hidden min-h-[340px]">
          {/* Floating % discount tickets artwork */}
          <div className="relative w-full max-w-xs flex items-center justify-center">
            {/* SVG / Rendered 3D style coupon artwork matching Screenshot 3 */}
            <div className="relative w-64 h-64 flex items-center justify-center">
              {/* Floating Pink % coupons */}
              <div className="absolute top-2 right-6 transform rotate-12 bg-pink-200 text-pink-500 rounded-xl px-4 py-2 font-black text-xl shadow-md border-2 border-dashed border-pink-300 animate-[bounce_4s_infinite]">
                %
              </div>
              <div className="absolute top-16 left-2 transform -rotate-12 bg-pink-200 text-pink-500 rounded-xl px-4 py-2 font-black text-xl shadow-md border-2 border-dashed border-pink-300 animate-[pulse_3s_infinite]">
                %
              </div>

              {/* Main Card with Big % and hand graphics */}
              <div className="relative z-10 w-52 h-32 bg-gradient-to-tr from-pink-300 to-rose-200 rounded-2xl shadow-xl p-4 flex items-center justify-center border-4 border-white transform -rotate-6">
                <div className="flex items-center gap-2">
                  <span className="text-4xl font-black text-white drop-shadow-md">%</span>
                  <div className="text-white text-xs font-bold uppercase tracking-wider">
                    Discount <br /> Coupon
                  </div>
                </div>
              </div>

              {/* 3D Style Cartoon Hand sleeves */}
              <div className="absolute -bottom-2 w-32 h-28 bg-gradient-to-t from-rose-400 to-rose-300 rounded-t-full shadow-lg border-t-4 border-white"></div>
            </div>
          </div>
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
