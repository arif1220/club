import React from 'react';
import { Headphones, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface HeaderProps {
  onOpenSupport?: () => void;
  onOpenSignUp?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSupport, onOpenSignUp }) => {
  const { currentUser } = useApp();

  return (
    <header className="bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.12)] select-none">
      <div className="max-w-[500px] mx-auto px-4 h-13 flex items-center justify-between">
        {/* Logo: 3D Floating Golden Shopping Bag + Golden Text "Club Elite 21" */}
        <div className="flex items-center gap-2 perspective-1000">
          {/* 3D Golden Shopping Bag Icon */}
          <div className="w-8 h-8 flex items-center justify-center animate-gentle-3d">
            <svg
              viewBox="0 0 64 64"
              fill="none"
              className="w-full h-full drop-shadow-[0_4px_6px_rgba(170,124,17,0.35)]"
            >
              <path
                d="M14 20H50L55 56H9L14 20Z"
                fill="url(#goldGradientBag)"
                stroke="#b38728"
                strokeWidth="1.5"
              />
              <path
                d="M23 23V15C23 10.0294 27.0294 6 32 6C36.9706 6 41 10.0294 41 15V23"
                stroke="url(#goldGradientHandle)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="goldGradientBag" x1="9" y1="20" x2="55" y2="56" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#fbf5b7" />
                  <stop offset="0.3" stopColor="#d4af37" />
                  <stop offset="0.7" stopColor="#aa7c11" />
                  <stop offset="1" stopColor="#e5c158" />
                </linearGradient>
                <linearGradient id="goldGradientHandle" x1="23" y1="6" x2="41" y2="23" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#fbf5b7" />
                  <stop offset="0.5" stopColor="#c59b27" />
                  <stop offset="1" stopColor="#8c6200" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Golden Text: Club Elite 21 */}
          <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-[#b38728] via-[#e9c861] to-[#aa7c11] bg-clip-text text-transparent drop-shadow-[0_2px_2px_rgba(0,0,0,0.14)] font-serif">
            Club Elite 21
          </h1>
        </div>

        {/* Right Icons: Active Sign Up (when logged out), Headphone Support & EN Language Box */}
        <div className="flex items-center gap-2">
          {!currentUser && onOpenSignUp && (
            <button
              type="button"
              onClick={onOpenSignUp}
              className="px-2.5 py-1 rounded-xl btn-3d-teal text-white text-[11px] font-extrabold uppercase tracking-wide flex items-center gap-1"
              title="Create Member Account"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up</span>
            </button>
          )}

          <button
            onClick={onOpenSupport}
            className="w-8 h-8 rounded-xl bg-teal-50/70 border border-teal-200/70 text-[#0bb1b3] hover:bg-[#0bb1b3] hover:text-white transition-all flex items-center justify-center shadow-[0_3px_0_#99f6e4] active:translate-y-0.5 active:shadow-none"
            title="Customer Support"
          >
            <Headphones className="w-4 h-4 stroke-[2.3px]" />
          </button>

          <span
            className="border-[1.5px] border-slate-800 bg-slate-50 rounded-lg px-2 py-0.5 text-[11px] font-bold text-slate-800 uppercase tracking-wider shadow-[0_2px_0_#cbd5e1]"
            title="Language: English"
          >
            EN
          </span>
        </div>
      </div>
    </header>
  );
};
