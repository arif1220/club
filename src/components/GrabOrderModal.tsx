import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { TaskOrder } from '../types';
import { CheckCircle2, AlertCircle, ShoppingBag, ArrowRight, Loader2, Sparkles, X } from 'lucide-react';
import { Tilt3D } from './Tilt3D';

interface GrabOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessOrder?: () => void;
}

export const GrabOrderModal: React.FC<GrabOrderModalProps> = ({ isOpen, onClose, onSuccessOrder }) => {
  const { currentUser, grabNewTask, submitTaskOrder, showNotification } = useApp();
  const [step, setStep] = useState<'scanning' | 'matched' | 'submitting' | 'success' | 'error'>('scanning');
  const [matchedOrder, setMatchedOrder] = useState<TaskOrder | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [earnedCommission, setEarnedCommission] = useState<number>(0);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setStep('scanning');
    setMatchedOrder(null);
    setErrorMessage('');

    const scanTimer = setTimeout(async () => {
      const result = await grabNewTask();
      if (cancelled) return;
      if (result.success && result.task) {
        setMatchedOrder(result.task);
        setStep('matched');
      } else {
        setErrorMessage(result.message || 'Unable to match order at this moment');
        setStep('error');
      }
    }, 1800);

    return () => {
      cancelled = true;
      clearTimeout(scanTimer);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!matchedOrder) return;
    setStep('submitting');

    const res = await submitTaskOrder(matchedOrder.id);
    if (res.success) {
      setEarnedCommission(res.commission);
      setStep('success');
      if (onSuccessOrder) onSuccessOrder();
    } else {
      setErrorMessage(res.message);
      setStep('error');
    }
  };

  const handleNext = () => {
    setStep('scanning');
    setMatchedOrder(null);
    setTimeout(async () => {
      const result = await grabNewTask();
      if (result.success && result.task) {
        setMatchedOrder(result.task);
        setStep('matched');
      } else {
        setErrorMessage(result.message || 'Order match limit reached');
        setStep('error');
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn perspective-1000">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-[0_24px_60px_-12px_rgba(11,177,179,0.5)] relative border border-teal-100 card-3d">
        {/* Close Button */}
        {step !== 'submitting' && (
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* STEP 1: 3D GYROSCOPIC SCANNING ANIMATION */}
        {step === 'scanning' && (
          <div className="p-8 text-center flex flex-col items-center justify-center perspective-1000">
            <div className="relative w-40 h-40 flex items-center justify-center my-4 preserve-3d">
              {/* 3D Orbital Rings */}
              <div className="absolute inset-0 rounded-full border-2 border-teal-400 opacity-30 animate-ping"></div>
              <div className="absolute inset-1 rounded-full border-[3px] border-teal-500/60 border-t-transparent animate-orbit-3d"></div>
              <div className="absolute inset-3 rounded-full border-[3px] border-cyan-400/70 border-b-transparent animate-orbit-3d-reverse"></div>
              {/* Center 3D Levitating Orb */}
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#23d7d9] via-[#0bb1b3] to-[#056e70] flex items-center justify-center text-white shadow-[0_12px_28px_rgba(11,177,179,0.55),inset_0_2px_4px_rgba(255,255,255,0.6)] animate-float-3d">
                <ShoppingBag className="w-9 h-9 drop-shadow-xs" />
              </div>
            </div>

            <h3 className="text-lg font-bold text-slate-800 mt-2">Connecting to Merchant Network...</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[240px]">
              Matching verified task from AliExpress & Alibaba for VIP {currentUser?.vipLevel ?? 0}
            </p>

            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-6">
              <div className="bg-gradient-to-r from-teal-500 to-cyan-400 h-full w-2/3 animate-[pulse_1s_infinite]"></div>
            </div>
          </div>
        )}

        {/* STEP 2: ORDER MATCHED */}
        {step === 'matched' && matchedOrder && (
          <div className="p-5 flex flex-col animate-slide-in-3d">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-semibold text-teal-600 bg-teal-50 px-2 py-0.5 rounded">
                  Order Matched Successfully
                </span>
                <p className="text-xs text-slate-400 mt-0.5">Order ID: {matchedOrder.orderNumber}</p>
              </div>
              <span className="text-xs font-bold text-slate-700">AliExpress / Alibaba</span>
            </div>

            {/* 3D Tilt Product card preview */}
            <Tilt3D maxTilt={8} scale={1.02} className="my-4">
              <div className="flex gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 shadow-sm">
                <img
                  src={matchedOrder.productImage}
                  alt={matchedOrder.productTitle}
                  className="w-20 h-20 rounded-xl object-cover bg-white border border-slate-200 flex-shrink-0 shadow-xs"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <h4 className="text-xs font-medium text-slate-800 line-clamp-2 leading-relaxed">
                    {matchedOrder.productTitle}
                  </h4>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-slate-400">Merchant Price</span>
                    <span className="text-sm font-bold text-slate-900">${matchedOrder.productPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </Tilt3D>

            {/* Profit & Commission breakdown */}
            <div className="space-y-2 bg-gradient-to-r from-teal-50/80 to-emerald-50/80 p-3.5 rounded-xl border border-teal-100 mb-5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">VIP Commission Rate</span>
                <span className="font-semibold text-slate-800">
                  {(matchedOrder.commissionRate * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">Calculated Task Profit</span>
                <span className="font-extrabold text-emerald-600 text-sm">
                  +${matchedOrder.commissionAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs pt-1 border-t border-teal-100/60 font-medium">
                <span className="text-slate-700">Your Current Balance</span>
                <span className="text-slate-900 font-bold">${currentUser?.balance.toFixed(2)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-medium text-xs hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="flex-[2] py-3 px-4 rounded-xl btn-3d-teal text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <span>Submit Order</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SUBMITTING */}
        {step === 'submitting' && (
          <div className="p-8 text-center flex flex-col items-center justify-center">
            <Loader2 className="w-12 h-12 text-[#33a4a5] animate-spin mb-4" />
            <h3 className="text-base font-bold text-slate-800">Submitting Order to Merchant...</h3>
            <p className="text-xs text-slate-500 mt-1">Verifying task completion & crediting commission</p>
          </div>
        )}

        {/* STEP 4: SUCCESS */}
        {step === 'success' && (
          <div className="p-6 text-center flex flex-col items-center animate-slide-in-3d">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center mb-3 shadow-[0_10px_22px_rgba(16,185,129,0.45)] animate-gentle-3d">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-800">Order Completed!</h3>
            <p className="text-xs text-slate-500 mt-1">Commission credited to your balance instantly</p>

            <div className="my-5 p-4 bg-emerald-50 rounded-xl border border-emerald-100 w-full text-center shine-3d-sweep">
              <span className="text-xs text-emerald-800 font-medium uppercase tracking-wider block mb-1">
                Commission Earned
              </span>
              <span className="text-2xl font-black text-emerald-600">+${earnedCommission.toFixed(2)}</span>
            </div>

            <div className="flex gap-2 w-full">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Finish
              </button>
              <button
                onClick={handleNext}
                className="flex-1 py-3 px-3 rounded-xl btn-3d-teal text-white text-xs font-bold flex items-center justify-center gap-1"
              >
                <span>Next Order</span>
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: ERROR */}
        {step === 'error' && (
          <div className="p-6 text-center flex flex-col items-center">
            <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mb-3">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Notice</h3>
            <p className="text-xs text-slate-600 mt-2 px-2 leading-relaxed">{errorMessage}</p>

            <button
              onClick={onClose}
              className="mt-6 w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs transition-colors"
            >
              OK, Got It
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
