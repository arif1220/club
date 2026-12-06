import React from 'react';
import { useApp } from '../context/AppContext';
import { Home, Rocket, Clock, Fingerprint } from 'lucide-react';

interface BottomNavProps {
  onOpenRecharge?: () => void;
  onOpenRecords?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ onOpenRecharge, onOpenRecords }) => {
  const { activeTab, setActiveTab } = useApp();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-100 shadow-[0_-6px_24px_-6px_rgba(15,23,42,0.1)] select-none">
      <div className="max-w-[500px] mx-auto flex items-end justify-around h-16 pb-1 px-2 relative">
        {/* 1. Home page */}
        <button
          onClick={() => setActiveTab('home')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'home'
              ? 'text-[#0bb1b3] -translate-y-0.5 font-bold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Home className="w-5 h-5 stroke-[1.9px]" />
          <span className="text-[10px] font-medium mt-1">Home page</span>
        </button>

        {/* 2. Recharge */}
        <button
          onClick={() => {
            if (onOpenRecharge) onOpenRecharge();
            else setActiveTab('vip');
          }}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'vip'
              ? 'text-[#0bb1b3] -translate-y-0.5 font-bold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="w-5 h-5 flex items-center justify-center border-[1.5px] border-current rounded-xs font-bold text-[11px] leading-none">
            $
          </div>
          <span className="text-[10px] font-medium mt-1">Recharge</span>
        </button>

        {/* 3. Start (3D Levitating Glowing Rocket Orb in Center!) */}
        <div className="flex-1 flex flex-col items-center justify-center relative -top-3.5 perspective-1000">
          <div className="absolute -bottom-1.5 w-11 h-2.5 rounded-full bg-teal-500/35 blur-xs pointer-events-none" />
          <button
            onClick={() => setActiveTab('task')}
            className="w-15 h-15 rounded-full bg-gradient-to-b from-[#23d7d9] via-[#0bb1b3] to-[#047c7d] text-white flex flex-col items-center justify-center shadow-[0_8px_0_#035b5c,0_14px_24px_rgba(11,177,179,0.5),inset_0_2px_3px_rgba(255,255,255,0.55)] active:translate-y-1 active:shadow-[0_3px_0_#035b5c] transition-all border-[3px] border-white animate-gentle-3d"
          >
            <Rocket className="w-6 h-6 stroke-[2.3px] transform -rotate-45 drop-shadow-xs" />
            <span className="text-[9px] font-black mt-0.5 tracking-tight leading-none uppercase">Start</span>
          </button>
        </div>

        {/* 4. Order */}
        <button
          onClick={() => {
            if (onOpenRecords) onOpenRecords();
            else setActiveTab('team');
          }}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'team'
              ? 'text-[#0bb1b3] -translate-y-0.5 font-bold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Clock className="w-5 h-5 stroke-[1.9px]" />
          <span className="text-[10px] font-medium mt-1">Order</span>
        </button>

        {/* 5. My */}
        <button
          onClick={() => setActiveTab('mine')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === 'mine'
              ? 'text-[#0bb1b3] -translate-y-0.5 font-bold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Fingerprint className="w-5 h-5 stroke-[1.9px]" />
          <span className="text-[10px] font-medium mt-1">My</span>
        </button>
      </div>
    </div>
  );
};
