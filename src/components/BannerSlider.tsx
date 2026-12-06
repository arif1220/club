import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Award, Zap, ShieldCheck } from 'lucide-react';

export const BannerSlider: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      tag: 'OFFICIAL PLATFORM',
      title: 'Global Merchant Order Matching',
      subtitle: 'Complete daily tasks & earn up to 2.5% instant profit',
      bg: 'bg-gradient-to-r from-teal-800 via-teal-700 to-cyan-900',
      highlight: 'VIP Bonus +15%',
      icon: <Award className="w-8 h-8 text-yellow-300" />,
    },
    {
      id: 2,
      tag: 'FAST WITHDRAWALS',
      title: 'USDT TRC-20 Instant Payouts',
      subtitle: '24/7 automated settlement & dedicated supervisor clearance',
      bg: 'bg-gradient-to-r from-slate-900 via-teal-900 to-slate-800',
      highlight: '0% Processing Fee on VIP3+',
      icon: <Zap className="w-8 h-8 text-teal-300" />,
    },
    {
      id: 3,
      tag: 'SECURE & CERTIFIED',
      title: 'AliExpress & Alibaba Verified Merchant Hub',
      subtitle: 'Over 200,000+ active commission earners worldwide',
      bg: 'bg-gradient-to-r from-cyan-950 via-teal-900 to-emerald-950',
      highlight: 'Safe Escrow Protection',
      icon: <ShieldCheck className="w-8 h-8 text-emerald-300" />,
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="relative w-full h-44 sm:h-52 overflow-hidden bg-slate-900 select-none">
      <div
        className="flex transition-transform duration-500 ease-out h-full"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {slides.map((slide) => (
          <div
            key={slide.id}
            className={`w-full flex-shrink-0 h-full ${slide.bg} p-6 flex flex-col justify-between text-white relative`}
          >
            {/* Background decorative watermark */}
            <div className="absolute right-4 bottom-2 opacity-15 pointer-events-none transform scale-150">
              {slide.icon}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] tracking-wider uppercase bg-white/20 backdrop-blur-md px-2 py-0.5 rounded font-bold text-teal-200">
                  {slide.tag}
                </span>
                <span className="text-[10px] bg-yellow-400 text-slate-900 font-extrabold px-1.5 py-0.5 rounded">
                  {slide.highlight}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold leading-tight tracking-wide drop-shadow-sm max-w-[85%]">
                {slide.title}
              </h2>
              <p className="text-xs text-slate-200 mt-1 max-w-[80%] font-light">
                {slide.subtitle}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-1.5 text-xs text-teal-200 font-medium">
                <span>Verified Partner</span>
                <span>•</span>
                <span>24/7 Liquidity</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-1.5 rounded-full transition-all ${
              currentSlide === index ? 'w-5 bg-white' : 'w-1.5 bg-white/40'
            }`}
          />
        ))}
      </div>

      {/* Arrows */}
      <button
        onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/25 text-white flex items-center justify-center hover:bg-black/40 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/25 text-white flex items-center justify-center hover:bg-black/40 transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};
