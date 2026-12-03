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
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 shadow-[0_-2px_10px_rgba(0,0,0,0.04)] select-none">
      <div className="max-w-[500px] mx-auto flex items-end justify-around h-16 pb-1 px-2 relative">
        {/* 1. Home page */}
        <button
          onClick={() => setActiveTab('home')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-colors ${
            activeTab === 'home' ? 'text-[#0bb1b3]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Home className="w-5 h-5 stroke-[1.8px]" />
          <span className="text-[10px] font-medium mt-1">Home page</span>
        </button>

        {/* 2. Recharge */}
        <button
          onClick={() => {
            if (onOpenRecharge) onOpenRecharge();
            else setActiveTab('vip'); // or recharge view
          }}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-colors ${
            activeTab === 'vip' ? 'text-[#0bb1b3]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="w-5 h-5 flex items-center justify-center border-[1.5px] border-current rounded-xs font-bold text-[11px] leading-none">
            $
          </div>
          <span className="text-[10px] font-medium mt-1">Recharge</span>
        </button>

        {/* 3. Start (Raised Glowing Rocket Button in Center!) */}
        <div className="flex-1 flex flex-col items-center justify-center relative -top-3">
          <button
            onClick={() => setActiveTab('task')}
            className="w-14 h-14 rounded-full bg-gradient-to-b from-[#13b5b7] to-[#048b8c] text-white flex flex-col items-center justify-center shadow-[0_4px_14px_rgba(11,177,179,0.4)] active:scale-95 transition-transform border-[3px] border-white"
          >
            <Rocket className="w-6 h-6 stroke-[2.2px] transform -rotate-45" />
            <span className="text-[9px] font-bold mt-0.5 tracking-tight leading-none">Start</span>
          </button>
        </div>

        {/* 4. Order */}
        <button
          onClick={() => {
            if (onOpenRecords) onOpenRecords();
            else setActiveTab('team');
          }}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-colors ${
            activeTab === 'team' ? 'text-[#0bb1b3]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Clock className="w-5 h-5 stroke-[1.8px]" />
          <span className="text-[10px] font-medium mt-1">Order</span>
        </button>

        {/* 5. My */}
        <button
          onClick={() => setActiveTab('mine')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-colors ${
            activeTab === 'mine' ? 'text-[#0bb1b3]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Fingerprint className="w-5 h-5 stroke-[1.8px]" />
          <span className="text-[10px] font-medium mt-1">My</span>
        </button>
      </div>
    </div>
  );
};
