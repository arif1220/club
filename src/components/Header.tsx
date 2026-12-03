import React from 'react';
import { useApp } from '../context/AppContext';
import { Headphones } from 'lucide-react';

interface HeaderProps {
  onOpenSupport?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSupport }) => {
  const { language, setLanguage } = useApp();

  return (
    <header className="bg-white sticky top-0 z-40 border-b border-slate-100 shadow-xs select-none">
      <div className="max-w-[500px] mx-auto px-4 h-13 flex items-center justify-between">
        {/* Logo: Golden Shopping Bag + Golden Text "Club Elite 21" */}
        <div className="flex items-center gap-2">
          {/* Golden Shopping Bag Icon */}
          <div className="w-7 h-7 flex items-center justify-center">
            <svg viewBox="0 0 64 64" fill="none" className="w-full h-full drop-shadow-xs">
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
          <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-[#b38728] via-[#fbf5b7] to-[#aa7c11] bg-clip-text text-transparent drop-shadow-[0_1px_1px_rgba(0,0,0,0.15)] font-serif">
            Club Elite 21
          </h1>
        </div>

        {/* Right Icons: Headphone (Customer Support) & EN Language Box */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSupport}
            className="text-slate-800 hover:text-teal-600 transition-colors p-1"
            title="Customer Support"
          >
            <Headphones className="w-5 h-5 stroke-[2.2px]" />
          </button>

          <button
            onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
            className="border-[1.5px] border-slate-800 rounded px-1.5 py-0.5 text-[11px] font-bold text-slate-800 uppercase tracking-wider hover:bg-slate-100 transition-colors"
            title="Change Language"
          >
            {language.toUpperCase()}
          </button>
        </div>
      </div>
    </header>
  );
};
