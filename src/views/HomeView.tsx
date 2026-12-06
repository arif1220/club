import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingUp,
  Banknote,
  Mail,
  Info,
  Sparkles,
  Volume2,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { CustomerSupportModal } from '../components/CustomerSupportModal';
import { Tilt3D } from '../components/Tilt3D';

interface HomeViewProps {
  onOpenRecharge: () => void;
  onOpenWithdraw: () => void;
  onOpenRecords: () => void;
  onOpenAuth?: (tab?: 'login' | 'register') => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onOpenRecords,
  onOpenAuth,
}) => {
  const { currentUser, systemConfig, products, setActiveTab, showNotification } = useApp();
  const [showSupport, setShowSupport] = useState(false);
  const [supportTopic, setSupportTopic] = useState<'deposit' | 'withdraw' | 'general'>('general');
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showPopularModal, setShowPopularModal] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const heroSlides = [
    {
      id: 's1',
      image:
        systemConfig.bannerImageUrl ||
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80',
      badge: 'OFFICIAL LUXURY HUB',
      caption: 'Exclusive Luxury Collection • Club Elite 21',
    },
    {
      id: 's2',
      image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&auto=format&fit=crop&q=80',
      badge: 'VIP TASK REWARDS',
      caption: 'Luxury Watches & High-Yield Merchant Orders • Up to 2.5%',
    },
    {
      id: 's3',
      image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80',
      badge: 'GLOBAL MERCHANTS',
      caption: 'Designer Boutique Matching • Instant Commission Settlement',
    },
    {
      id: 's4',
      image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80',
      badge: '24/7 USDT PAYOUT',
      caption: 'Fine Jewelry Partner Network • Fast USDT TRC-20 Clearance',
    },
  ];

  // Auto-advance hero banner slides smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  // Live scrolling withdrawal feed matching screenshot 1 from systemConfig
  const tickerItems =
    systemConfig.withdrawalTickerList && systemConfig.withdrawalTickerList.length > 0
      ? systemConfig.withdrawalTickerList
      : [
          { id: '1', phone: '642***8372', amount: '+178149', date: '06-10-2026' },
          { id: '2', phone: '488***5213', amount: '+320602', date: '06-10-2026' },
          { id: '3', phone: '605***6675', amount: '+426830', date: '06-10-2026' },
          { id: '4', phone: '760***3460', amount: '+180561', date: '06-10-2026' },
        ];

  const handleWithdrawClick = () => {
    setSupportTopic('withdraw');
    setShowSupport(true);
  };

  const handleRechargeClick = () => {
    setSupportTopic('deposit');
    setShowSupport(true);
  };

  const handlePartnerClick = (partnerName: string) => {
    showNotification(`${partnerName} verified merchant tasks are active! Opening Start center.`);
    setActiveTab('task');
  };

  const partnerRowOne = [
    {
      id: 'carousell',
      name: 'Carousell',
      content: (
        <div className="h-12 w-32 bg-white rounded-xl border border-slate-100 shadow-2xs flex items-center justify-center p-2 hover:border-[#0bb1b3] transition-colors">
          <span className="font-black text-[#d32f2f] text-xs tracking-tight flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d32f2f] inline-block"></span>
            carousell
          </span>
        </div>
      ),
    },
    {
      id: 'redmart',
      name: 'RedMart',
      content: (
        <div className="h-12 w-32 bg-[#e53935] rounded-xl shadow-2xs flex items-center justify-center p-2 hover:opacity-90 transition-opacity">
          <span className="font-extrabold text-white text-xs tracking-wider uppercase font-sans">
            redmart
          </span>
        </div>
      ),
    },
    {
      id: 'otto',
      name: 'OTTO',
      content: (
        <div className="h-12 w-32 bg-white rounded-xl border border-slate-100 shadow-2xs flex items-center justify-center p-2 hover:border-[#0bb1b3] transition-colors">
          <span className="font-black text-[#d32f2f] text-base tracking-widest uppercase font-serif">
            OTTO
          </span>
        </div>
      ),
    },
    {
      id: 'reebonz',
      name: 'REEBONZ',
      content: (
        <div className="h-12 w-32 bg-black rounded-xl shadow-2xs flex items-center justify-center p-1.5 text-center hover:opacity-90 transition-opacity">
          <div className="text-white font-serif leading-none">
            <span className="text-[10px] tracking-widest font-bold uppercase block">REEBONZ</span>
            <span className="text-[6px] tracking-wider text-slate-400 block mt-0.5">REEBONZ.COM</span>
          </div>
        </div>
      ),
    },
    {
      id: 'auctigon',
      name: 'AUCTIGON',
      content: (
        <div className="h-12 w-32 bg-slate-900 rounded-xl shadow-2xs flex items-center justify-center p-1.5 text-center border border-amber-500/20 hover:border-amber-400 transition-colors">
          <span className="text-[9px] font-serif font-black tracking-widest text-[#d4af37] uppercase">
            AUCTIGON
          </span>
        </div>
      ),
    },
  ];

  const partnerRowTwo = [
    {
      id: 'shopee',
      name: 'Shopee',
      content: (
        <div className="h-12 w-32 bg-white rounded-xl border border-slate-100 shadow-2xs flex items-center justify-center p-2 hover:border-[#0bb1b3] transition-colors">
          <span className="font-black text-[#ee4d2d] text-xs flex items-center gap-1">
            <span className="w-3 h-3 rounded-xs border-2 border-[#ee4d2d] flex items-center justify-center text-[8px] font-bold">
              S
            </span>
            Shopee
          </span>
        </div>
      ),
    },
    {
      id: 'stylenanda',
      name: 'STYLENANDA',
      content: (
        <div className="h-12 w-32 bg-white rounded-xl border border-slate-100 shadow-2xs flex items-center justify-center p-1.5 hover:border-[#0bb1b3] transition-colors">
          <span className="font-black text-black text-[10px] tracking-tighter uppercase font-mono">
            STYLENANDA
          </span>
        </div>
      ),
    },
    {
      id: 'gmarket',
      name: 'Gmarket',
      content: (
        <div className="h-12 w-32 bg-white rounded-xl border border-slate-100 shadow-2xs flex items-center justify-center p-2 hover:border-[#0bb1b3] transition-colors">
          <span className="font-extrabold text-xs">
            <span className="text-[#43a047] font-black text-sm">G</span>
            <span className="text-[#1976d2] text-xs">market</span>
          </span>
        </div>
      ),
    },
    {
      id: 'hipvan',
      name: 'HipVan',
      content: (
        <div className="h-12 w-32 bg-white rounded-xl border border-slate-100 shadow-2xs flex items-center justify-center p-2 hover:border-[#0bb1b3] transition-colors">
          <span className="font-bold text-[#00acc1] text-xs flex items-center gap-1">
            <span className="text-xs">🛋️</span>
            HipVan
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="pb-24 bg-white min-h-screen text-slate-800 perspective-1000">
      {/* Continuous Horizontal Announcement Ticker */}
      <div className="bg-teal-50/90 border-b border-teal-100 px-3 py-1.5 flex items-center gap-2 overflow-hidden">
        <div className="flex-shrink-0 w-5 h-5 rounded-full bg-[#0bb1b3] text-white flex items-center justify-center shadow-xs">
          <Volume2 className="w-3 h-3" />
        </div>
        <div className="flex-1 overflow-hidden relative">
          <div className="animate-marquee slide-track whitespace-nowrap text-[11px] font-semibold text-[#006064]">
            <span className="pr-12">{systemConfig.announcement}</span>
            <span className="pr-12">{systemConfig.announcement}</span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* 3D Tilt Auto-Sliding Luxury Hero Carousel */}
        <Tilt3D maxTilt={7} scale={1.01}>
          <div className="relative rounded-2xl overflow-hidden aspect-[16/9] shadow-[0_18px_36px_-12px_rgba(15,23,42,0.45)] bg-black border border-slate-200/70 group card-3d shine-3d-sweep">
            <div
              className="flex h-full transition-transform duration-700 ease-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {heroSlides.map((slide) => (
                <div
                  key={slide.id}
                  onClick={() => setActiveTab('task')}
                  className="w-full h-full flex-shrink-0 relative cursor-pointer"
                >
                  <img
                    src={slide.image}
                    alt={slide.caption}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20 pointer-events-none"></div>
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#0bb1b3]/95 text-white text-[9px] font-extrabold tracking-widest uppercase shadow-md backdrop-blur-xs">
                    {slide.badge}
                  </span>
                  <div className="absolute bottom-7 left-4 right-4 text-white text-xs font-serif italic tracking-wider drop-shadow-md">
                    {slide.caption}
                  </div>
                </div>
              ))}
            </div>

            {/* Left / Right Manual Slide Arrows */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors backdrop-blur-xs"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors backdrop-blur-xs"
              aria-label="Next slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Indicator Dots */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSlide(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    currentSlide === idx ? 'w-5 bg-[#0bb1b3]' : 'w-1.5 bg-white/60'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </Tilt3D>

        {/* 4 3D Beveled Tactile Action Icons (Withdraw, Recharge, About us, Popular) */}
        <div className="grid grid-cols-4 gap-2 text-center py-1">
          {/* 1. Withdraw -> Opens Customer Support */}
          <button
            onClick={handleWithdrawClick}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-2xl border-[1.5px] border-[#0bb1b3] text-[#0bb1b3] flex items-center justify-center p-2.5 bg-gradient-to-b from-white to-teal-50/80 shadow-[0_5px_0_#99f6e4,0_10px_15px_-5px_rgba(11,177,179,0.3)] group-hover:-translate-y-1 group-hover:bg-[#0bb1b3] group-hover:from-[#16c6c8] group-hover:to-[#078d8f] group-hover:text-white transition-all">
              <TrendingUp className="w-6 h-6 stroke-[2.2px]" />
            </div>
            <span className="text-[11px] font-semibold text-[#0bb1b3] mt-2.5">Withdraw</span>
          </button>

          {/* 2. Recharge -> Opens Customer Support */}
          <button
            onClick={handleRechargeClick}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-2xl border-[1.5px] border-[#0bb1b3] text-[#0bb1b3] flex items-center justify-center p-2.5 bg-gradient-to-b from-white to-teal-50/80 shadow-[0_5px_0_#99f6e4,0_10px_15px_-5px_rgba(11,177,179,0.3)] group-hover:-translate-y-1 group-hover:bg-[#0bb1b3] group-hover:from-[#16c6c8] group-hover:to-[#078d8f] group-hover:text-white transition-all">
              <Banknote className="w-6 h-6 stroke-[2.2px]" />
            </div>
            <span className="text-[11px] font-semibold text-[#0bb1b3] mt-2.5">Recharge</span>
          </button>

          {/* 3. About us */}
          <button
            onClick={() => setShowAboutModal(true)}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-2xl border-[1.5px] border-[#0bb1b3] text-[#0bb1b3] flex items-center justify-center p-2.5 bg-gradient-to-b from-white to-teal-50/80 shadow-[0_5px_0_#99f6e4,0_10px_15px_-5px_rgba(11,177,179,0.3)] group-hover:-translate-y-1 group-hover:bg-[#0bb1b3] group-hover:from-[#16c6c8] group-hover:to-[#078d8f] group-hover:text-white transition-all">
              <div className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center">
                <span className="text-xs font-bold leading-none">☝</span>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#0bb1b3] mt-2.5">About us</span>
          </button>

          {/* 4. Popular */}
          <button
            onClick={() => setShowPopularModal(true)}
            className="flex flex-col items-center group active:scale-95 transition-transform"
          >
            <div className="w-13 h-13 rounded-2xl border-[1.5px] border-[#0bb1b3] text-[#0bb1b3] flex items-center justify-center p-2.5 bg-gradient-to-b from-white to-teal-50/80 shadow-[0_5px_0_#99f6e4,0_10px_15px_-5px_rgba(11,177,179,0.3)] group-hover:-translate-y-1 group-hover:bg-[#0bb1b3] group-hover:from-[#16c6c8] group-hover:to-[#078d8f] group-hover:text-white transition-all">
              <Mail className="w-6 h-6 stroke-[2.2px]" />
            </div>
            <span className="text-[11px] font-semibold text-[#0bb1b3] mt-2.5">Popular</span>
          </button>
        </div>

        {/* Active Sign Up / Sign In CTA Card for Visitors */}
        {!currentUser && onOpenAuth && (
          <div className="bg-gradient-to-r from-[#067e80] via-[#0bb1b3] to-[#16c6c8] rounded-2xl p-3.5 text-white shadow-[0_12px_26px_-8px_rgba(11,177,179,0.45)] border border-teal-200/40 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-black tracking-wide uppercase">Join Club Elite 21</h3>
              <p className="text-[10px] text-teal-50 mt-0.5">
                Create your member account or sign in to start earning daily commissions.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="px-3 py-2 rounded-xl bg-white text-[#067e80] font-extrabold text-[11px] uppercase tracking-wide shadow-sm hover:bg-teal-50 active:scale-95 transition-all flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-2.5 py-2 rounded-xl bg-slate-900/80 text-white font-bold text-[11px] uppercase tracking-wide hover:bg-slate-900 active:scale-95 transition-all flex items-center gap-1"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            </div>
          </div>
        )}

        {/* Live Sliding Merchant Orders Showcase */}
        {products.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-extrabold text-[#006064] tracking-wider uppercase flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block"></span>
                ACTIVE MERCHANT TASKS
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('task')}
                className="text-[11px] font-bold text-[#0bb1b3] flex items-center gap-0.5 hover:underline"
              >
                <span>Start Grabbing</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl py-1">
              <div className="animate-slide-left slide-track flex gap-2.5">
                {[...products, ...products].map((prod, idx) => (
                  <button
                    key={`${prod.id}-${idx}`}
                    type="button"
                    onClick={() => setActiveTab('task')}
                    className="w-40 flex-shrink-0 bg-white rounded-2xl border border-slate-200/90 p-2 text-left card-3d hover:border-[#0bb1b3]"
                  >
                    <div className="relative h-22 rounded-xl overflow-hidden bg-slate-100 mb-2">
                      <img
                        src={prod.image}
                        alt={prod.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/75 text-white">
                        {prod.platform}
                      </span>
                    </div>
                    <p className="text-[10px] font-semibold text-slate-700 line-clamp-1">
                      {prod.title}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs font-black text-slate-900 font-mono">
                        ${prod.price.toFixed(2)}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600">
                        +{(prod.commissionRate * 100).toFixed(1)}%
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* WITHDRAWAL INFORMATION (3D Vault Container + Continuous Vertical Slide Loop) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-extrabold text-[#006064] tracking-wider uppercase flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#0bb1b3] animate-ping inline-block"></span>
              WITHDRAWAL INFORMATION
            </h2>
            <button
              type="button"
              onClick={onOpenRecords}
              className="text-[10px] font-bold text-slate-400 hover:text-[#0bb1b3]"
            >
              View Records
            </button>
          </div>

          <Tilt3D maxTilt={5} scale={1.008}>
            <div className="bg-gradient-to-br from-[#14c7c9] via-[#0bb1b3] to-[#067e80] rounded-3xl p-3 shadow-lg card-3d shine-3d-sweep overflow-hidden">
              <div className="h-[176px] overflow-hidden relative rounded-2xl">
                <div className="animate-vertical-slide slide-track space-y-2">
                  {[...tickerItems, ...tickerItems].map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="bg-white/95 backdrop-blur-xs rounded-2xl py-2 px-3 flex items-center justify-between text-xs text-slate-700 shadow-[0_4px_10px_-4px_rgba(15,23,42,0.2)] border border-white/60"
                    >
                      <div className="flex items-center gap-1.5 font-medium">
                        <span className="text-slate-400">@</span>
                        <span className="font-mono text-slate-800">{item.phone}</span>
                      </div>
                      <div className="h-4 w-px bg-slate-200"></div>
                      <div className="font-bold text-emerald-600 font-mono">{item.amount}</div>
                      <div className="h-4 w-px bg-slate-200"></div>
                      <div className="text-[10px] text-slate-400 font-mono">{item.date}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Tilt3D>
        </div>

        {/* Partner Section (Active Dual-Row 3D Floating Horizontal Slides) */}
        <div className="pt-1 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800 tracking-wide">Partner</h3>
            <span className="text-[10px] font-semibold text-[#0bb1b3]">Verified Merchants</span>
          </div>

          {/* Row 1 sliding left */}
          <div className="overflow-hidden py-0.5">
            <div className="animate-slide-left slide-track flex gap-2.5">
              {[...partnerRowOne, ...partnerRowOne].map((partner, idx) => (
                <button
                  key={`${partner.id}-${idx}`}
                  type="button"
                  onClick={() => handlePartnerClick(partner.name)}
                  className="flex-shrink-0 hover:-translate-y-0.5 active:scale-95 transition-transform drop-shadow-xs"
                >
                  {partner.content}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2 sliding right */}
          <div className="overflow-hidden py-0.5">
            <div className="animate-slide-right slide-track flex gap-2.5">
              {[...partnerRowTwo, ...partnerRowTwo].map((partner, idx) => (
                <button
                  key={`${partner.id}-${idx}`}
                  type="button"
                  onClick={() => handlePartnerClick(partner.name)}
                  className="flex-shrink-0 hover:-translate-y-0.5 active:scale-95 transition-transform drop-shadow-xs"
                >
                  {partner.content}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Support Modal for Recharge & Withdrawal Assistance */}
      <CustomerSupportModal
        isOpen={showSupport}
        onClose={() => setShowSupport(false)}
        initialTopic={supportTopic}
      />

      {/* About Us Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-teal-100">
            <h3 className="text-base font-extrabold text-slate-800 mb-2 flex items-center gap-2">
              <Info className="w-5 h-5 text-[#0bb1b3]" />
              About Club Elite 21
            </h3>
            <div className="text-xs text-slate-600 space-y-2.5 leading-relaxed">
              <p>
                <strong>Club Elite 21</strong> is a premier global merchant optimization and order matching platform connecting reputable digital retailers (Carousell, Shopee, RedMart, OTTO, Gmarket) with qualified reviewers worldwide.
              </p>
              <p>
                Users complete routine merchant rating tasks to generate authentic transaction volume, earning direct commission splits upon every verified order submission.
              </p>
            </div>
            <button
              onClick={() => setShowAboutModal(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-[#0bb1b3] text-white font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Popular Modal */}
      {showPopularModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-teal-100">
            <h3 className="text-base font-extrabold text-slate-800 mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Popular Merchant Deals
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Daily high-ticket jewelry, fashion, and luxury electronics orders are released between 09:00 and 22:00. Upgrading your account to higher tiers grants immediate priority matching on maximum-yield merchant orders.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setShowPopularModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowPopularModal(false);
                  setActiveTab('task');
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#0bb1b3] text-white font-bold text-xs"
              >
                Start Grabbing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
