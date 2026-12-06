import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, Headphones, ShieldCheck, ImagePlus, Loader2 } from 'lucide-react';
import { readAndCompressImage } from '../utils/imageUpload';

interface CustomerSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: 'deposit' | 'withdraw' | 'general';
}

function getOrCreateGuestThreadId(): string {
  try {
    const key = 'clubelite21_guest_support_id';
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const generated = `guest_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;
    localStorage.setItem(key, generated);
    return generated;
  } catch {
    return 'guest_session';
  }
}

export const CustomerSupportModal: React.FC<CustomerSupportModalProps> = ({
  isOpen,
  onClose,
  initialTopic = 'general',
}) => {
  const { currentUser, supportThreads, sendSupportMessage, markSupportRead, showNotification } = useApp();

  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [readingImage, setReadingImage] = useState(false);
  const [sending, setSending] = useState(false);
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const threadId = useMemo(() => {
    return currentUser ? `user_${currentUser.id}` : getOrCreateGuestThreadId();
  }, [currentUser]);

  const activeThread = useMemo(() => {
    return supportThreads.find((t) => t.id === threadId) || null;
  }, [supportThreads, threadId]);

  const messages = activeThread?.messages || [];

  useEffect(() => {
    if (isOpen && activeThread?.unreadByUser) {
      markSupportRead(threadId, 'user');
    }
  }, [isOpen, activeThread?.unreadByUser, threadId, markSupportRead]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length]);

  if (!isOpen) return null;

  const getOfficialGreeting = () => {
    const memberName = currentUser?.firstName || currentUser?.username || 'Member';
    if (initialTopic === 'deposit') {
      return `Hello ${memberName}! You have opened the Deposit / Recharge Desk. Send your desired USDT TRC-20 recharge amount and upload your payment screenshot below, and an official administrator will verify and respond directly in this chat.`;
    }
    if (initialTopic === 'withdraw') {
      return `Hello ${memberName}! You have opened the Withdrawal Assistance Desk. Send your withdrawal amount and USDT TRC-20 wallet inquiry below, and an official administrator will verify and respond directly in this chat.`;
    }
    return `Hello ${memberName}! Welcome to Club Elite 21 Official Support. All messages and uploaded receipts sent here go directly to our live administrator desk.`;
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setReadingImage(true);
    try {
      const compressed = await readAndCompressImage(file);
      setSelectedImage(compressed);
    } catch (err: any) {
      showNotification(err?.message || 'Unable to load image');
    } finally {
      setReadingImage(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = inputText.trim();
    if ((!cleanText && !selectedImage) || sending) return;

    setSending(true);
    const res = await sendSupportMessage({
      threadId,
      userId: currentUser?.id || null,
      userName: currentUser?.username || currentUser?.firstName || 'Visitor',
      userMobile: currentUser?.mobile || 'Guest Session',
      topic: initialTopic,
      text: cleanText,
      imageUrl: selectedImage || undefined,
    });
    setSending(false);

    if (res.success) {
      setInputText('');
      setSelectedImage(null);
    } else {
      showNotification(res.message || 'Unable to send message right now');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn perspective-1000">
      <div className="bg-white rounded-3xl max-w-md w-full h-[560px] flex flex-col overflow-hidden shadow-[0_24px_55px_-12px_rgba(11,177,179,0.45)] border border-teal-100 card-3d">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#099c9e] via-[#0bb1b3] to-[#13c5c7] text-white p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shadow-inner">
              <Headphones className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight">Club Elite 21 Live Support Desk</h3>
              <p className="text-[11px] text-teal-100 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse inline-block"></span>
                Handled Live by Official Admin
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-teal-800/40 hover:bg-teal-800/70 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Topic Context Alert Banner with Image Upload CTA on ALL topics */}
        <div
          className={`px-3 py-1.5 text-[11px] border-b flex items-center justify-between gap-2 ${
            initialTopic === 'withdraw'
              ? 'bg-rose-50 text-rose-900 border-rose-100'
              : 'bg-teal-50 text-teal-900 border-teal-100'
          }`}
        >
          <span className="font-semibold">
            {initialTopic === 'deposit'
              ? 'Recharge / Deposit Proof Channel'
              : initialTopic === 'withdraw'
              ? 'Withdrawal Assistance Channel'
              : '24/7 Live Support Channel'}
          </span>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-[10px] bg-[#0bb1b3] hover:bg-[#07999b] text-white px-2.5 py-0.5 rounded-md font-bold flex items-center gap-1 transition-colors shadow-xs"
          >
            <ImagePlus className="w-3 h-3" />
            <span>Upload Image</span>
          </button>
        </div>

        {/* Chat message box */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#f8fafc]">
          {/* Official Static Desk Intro */}
          <div className="flex flex-col items-start">
            <span className="text-[10px] font-bold text-teal-700 mb-1 px-1 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              <span>Official Admin Desk</span>
            </span>
            <div className="max-w-[88%] px-3.5 py-2.5 rounded-2xl rounded-bl-none text-xs leading-relaxed bg-white text-slate-800 border border-teal-100 shadow-xs">
              {getOfficialGreeting()}
            </div>
          </div>

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              {m.sender === 'admin' && (
                <span className="text-[10px] font-bold text-teal-700 mb-1 px-1 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Official Admin</span>
                </span>
              )}
              <div
                className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs whitespace-pre-line space-y-2 ${
                  m.sender === 'user'
                    ? 'bg-[#0bb1b3] text-white rounded-br-none'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                }`}
              >
                {m.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setZoomImageUrl(m.imageUrl || null)}
                    className="block rounded-xl overflow-hidden border border-black/10 bg-black/5"
                  >
                    <img
                      src={m.imageUrl}
                      alt="Uploaded payment proof"
                      className="max-h-48 w-auto object-contain rounded-xl"
                    />
                  </button>
                )}
                {m.text && <div>{m.text}</div>}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1">{m.time}</span>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Action Chips */}
        <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px] whitespace-nowrap">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold flex items-center gap-1"
          >
            <ImagePlus className="w-3 h-3" />
            <span>Upload Screenshot</span>
          </button>
          <button
            type="button"
            onClick={() => setInputText('Please provide the official USDT TRC-20 Deposit Address for recharge.')}
            className="px-2.5 py-1 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-semibold"
          >
            Request USDT Address
          </button>
          <button
            type="button"
            onClick={() => setInputText('I want to submit a Withdrawal request via USDT TRC-20.')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold"
          >
            Withdraw Funds
          </button>
        </div>

        {/* Selected Image Attachment Preview */}
        {selectedImage && (
          <div className="px-3 py-2 bg-teal-50/70 border-t border-teal-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={selectedImage}
                alt="Attachment preview"
                className="w-11 h-11 rounded-lg object-cover border border-teal-200 bg-white flex-shrink-0"
              />
              <div className="text-[11px] text-teal-900 truncate">
                <span className="font-bold block">Payment Screenshot Ready</span>
                <span className="text-[10px] text-teal-700">Click Send to deliver to Admin</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="p-1.5 rounded-lg bg-white text-slate-500 hover:text-rose-600 border border-slate-200"
              title="Remove image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Hidden Image File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImagePick}
          className="hidden"
        />

        {/* Input Form */}
        <form onSubmit={handleSend} className="p-2.5 bg-white border-t border-slate-200 flex gap-2 items-center">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={readingImage}
            className="p-2 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-600 hover:text-[#0bb1b3] border border-slate-200 transition-colors flex items-center justify-center flex-shrink-0"
            title="Upload Payment Receipt Image"
          >
            {readingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={selectedImage ? 'Add deposit amount or note (optional)...' : 'Write your message to Admin...'}
            className="flex-1 text-xs px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0bb1b3]"
          />
          <button
            type="submit"
            disabled={sending || (!inputText.trim() && !selectedImage)}
            className="p-2 rounded-xl bg-[#0bb1b3] hover:bg-[#07999b] disabled:opacity-50 text-white transition-colors flex items-center justify-center flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Full-size image lightbox */}
      {zoomImageUrl && (
        <div
          onClick={() => setZoomImageUrl(null)}
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setZoomImageUrl(null)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={zoomImageUrl}
            alt="Zoomed receipt"
            className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
