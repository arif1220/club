import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  CreditCard,
  Copy,
  Check,
  Headphones,
  ImagePlus,
  X,
  UploadCloud,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { CustomerSupportModal } from '../components/CustomerSupportModal';
import { Tilt3D } from '../components/Tilt3D';
import { readAndCompressImage } from '../utils/imageUpload';

interface RechargeViewProps {
  onBack?: () => void;
}

export const RechargeView: React.FC<RechargeViewProps> = () => {
  const { currentUser, systemConfig, createDeposit, showNotification } = useApp();
  const [amount, setAmount] = useState<string>('100.00');
  const [txHash, setTxHash] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [readingImage, setReadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const presetAmounts = [
    '100.00',
    '200.00',
    '500.00',
    '1000.00',
    '2000.00',
    '3000.00',
    '5000.00',
    '8000.00',
  ];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    showNotification('USDT TRC-20 Address copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setReadingImage(true);
    try {
      const compressed = await readAndCompressImage(file);
      setScreenshotUrl(compressed);
      showNotification('Payment screenshot attached!');
    } catch (err: any) {
      showNotification(err?.message || 'Failed to load image');
    } finally {
      setReadingImage(false);
    }
  };

  const handleSubmitDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      showNotification('Please sign in first or upload your receipt via Live Support.');
      setShowSupport(true);
      return;
    }

    const numericAmount = parseFloat(amount) || 0;
    if (numericAmount < (systemConfig.minRecharge || 50)) {
      showNotification(`Minimum recharge amount is $${systemConfig.minRecharge || 50}`);
      return;
    }

    if (!screenshotUrl && !txHash.trim()) {
      showNotification('Please upload a payment screenshot image or enter your TxHash.');
      return;
    }

    setSubmitting(true);
    const res = await createDeposit(
      numericAmount,
      'USDT-TRC20',
      txHash.trim() || 'Receipt Screenshot Uploaded',
      screenshotUrl || undefined
    );
    setSubmitting(false);

    if (res.success) {
      setTxHash('');
      setScreenshotUrl(null);
      setShowSupport(true);
    } else {
      showNotification(res.message || 'Unable to submit deposit');
    }
  };

  return (
    <div className="pb-24 bg-white min-h-screen text-slate-800 perspective-1000">
      <div className="p-4 space-y-4">
        {/* Title: recharge amount */}
        <div className="text-center pt-2">
          <label className="text-xs font-medium text-slate-600">recharge amount</label>
          <div className="mt-1.5 max-w-xs mx-auto relative">
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="00|00"
              className="w-full text-center py-2.5 px-6 rounded-full border border-slate-300 text-sm font-semibold tracking-wider text-slate-800 focus:outline-none focus:border-[#0bb1b3] shadow-sm"
            />
          </div>
        </div>

        {/* 2x4 3D Bevel Quick Preset Amounts Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {presetAmounts.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setAmount(val)}
              className={`py-3 rounded-xl border text-xs font-semibold tracking-wide transition-all ${
                amount === val
                  ? 'border-[#0bb1b3] bg-teal-50/70 text-[#0bb1b3] shadow-[0_4px_0_#99f6e4] -translate-y-0.5'
                  : 'border-slate-200 text-slate-700 hover:border-slate-300 bg-white shadow-[0_3px_0_#e2e8f0] active:translate-y-0.5 active:shadow-none'
              }`}
            >
              {val}
            </button>
          ))}
        </div>

        {/* PLEASE SELECT PAYMENT METHOD */}
        <div className="pt-2">
          <h3 className="text-xs font-bold text-slate-800 tracking-wide mb-3">
            PLEASE SELECT PAYMENT METHOD
          </h3>

          <Tilt3D maxTilt={9} scale={1.015}>
            <div
              onClick={() => setShowSupport(true)}
              className="w-full bg-gradient-to-br from-[#14c7c9] via-[#0bb1b3] to-[#067e80] rounded-2xl p-4 text-white card-3d shine-3d-sweep cursor-pointer"
            >
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-white/80 bg-white/15 text-white font-bold text-xs uppercase tracking-wider mb-3 shadow-xs">
                <CreditCard className="w-3.5 h-3.5" />
                <span>RECHARGE</span>
              </div>

              <div className="font-extrabold text-sm tracking-wide">USDT (TRC-20)</div>
              <div className="text-xs text-teal-100 font-mono mt-0.5">$50 ~ $1000000</div>
            </div>
          </Tilt3D>
        </div>

        {/* Deposit Proof & Image Upload Form */}
        <form
          onSubmit={handleSubmitDeposit}
          className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3 card-3d"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-800">Official USDT TRC-20 Address</span>
            <button
              type="button"
              onClick={() => handleCopy(systemConfig.usdtTrc20Address)}
              className="text-[11px] font-bold text-[#0bb1b3] flex items-center gap-1 hover:underline"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Address'}</span>
            </button>
          </div>

          <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] font-mono text-slate-700 break-all">
            {systemConfig.usdtTrc20Address}
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Upload Payment Screenshot Image
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {!screenshotUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={readingImage}
                className="w-full py-5 px-4 rounded-2xl border-2 border-dashed border-teal-300 bg-white hover:bg-teal-50/40 text-slate-600 flex flex-col items-center justify-center gap-1.5 transition-colors"
              >
                {readingImage ? (
                  <Loader2 className="w-6 h-6 text-[#0bb1b3] animate-spin" />
                ) : (
                  <UploadCloud className="w-6 h-6 text-[#0bb1b3]" />
                )}
                <span className="text-xs font-bold text-slate-800">
                  {readingImage ? 'Processing Image...' : 'Tap to Upload Payment Image'}
                </span>
                <span className="text-[10px] text-slate-400">PNG, JPG, WEBP receipt supported</span>
              </button>
            ) : (
              <div className="relative rounded-2xl overflow-hidden border border-teal-200 bg-white p-2">
                <img
                  src={screenshotUrl}
                  alt="Deposit screenshot preview"
                  className="w-full max-h-48 object-contain rounded-xl bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setScreenshotUrl(null)}
                  className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-rose-600 transition-colors"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-600 px-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Receipt image attached</span>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Transaction Hash / Reference (Optional if image uploaded)
            </label>
            <input
              type="text"
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              placeholder="Paste TxHash or transfer ID"
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-[#0bb1b3]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full btn-3d-teal disabled:opacity-60 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <ImagePlus className="w-4 h-4" />
            <span>{submitting ? 'Submitting Deposit...' : `Submit Deposit (${amount} USDT)`}</span>
          </button>
        </form>

        {/* Quick Direct Customer Support Button */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowSupport(true)}
            className="w-full py-3 rounded-xl bg-teal-50 border border-teal-200 text-[#0bb1b3] font-bold text-xs flex items-center justify-center gap-2 hover:bg-teal-100 transition-colors shadow-2xs"
          >
            <Headphones className="w-4 h-4" />
            <span>Contact Customer Support for Deposit (${amount})</span>
          </button>
        </div>

        {/* Notice Box */}
        <div className="mt-2 p-4 rounded-2xl border border-slate-200/90 bg-slate-50/40 text-[11px] text-slate-500 space-y-2 leading-relaxed">
          <p>
            *1. The payment amount must be the same as the order amount, otherwise it will not arrive automatically.
          </p>
          <p>
            *2. Upload your transfer screenshot above or send it directly inside Live Customer Support for instant verification.
          </p>
        </div>
      </div>

      {/* Customer Support Modal for Deposit Assistance */}
      <CustomerSupportModal
        isOpen={showSupport}
        onClose={() => setShowSupport(false)}
        initialTopic="deposit"
      />
    </div>
  );
};
