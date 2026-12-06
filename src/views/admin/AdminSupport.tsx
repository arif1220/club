import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Headphones,
  Search,
  Send,
  CheckCircle2,
  RotateCcw,
  Trash2,
  User as UserIcon,
  MessageSquare,
  Wallet,
  Crown,
  ImagePlus,
  X,
  Loader2,
} from 'lucide-react';
import { readAndCompressImage } from '../../utils/imageUpload';

export const AdminSupport: React.FC = () => {
  const {
    supportThreads,
    users,
    systemConfig,
    adminReplySupport,
    markSupportRead,
    adminUpdateSupportStatus,
    adminDeleteSupportThread,
    showNotification,
  } = useApp();

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unread' | 'open' | 'resolved'>('all');
  const [replyText, setReplyText] = useState('');
  const [replyImage, setReplyImage] = useState<string | null>(null);
  const [readingImage, setReadingImage] = useState(false);
  const [sending, setSending] = useState(false);
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredThreads = supportThreads.filter((thread) => {
    const matchesFilter =
      filterMode === 'all' ||
      (filterMode === 'unread' && thread.unreadByAdmin) ||
      (filterMode === 'open' && thread.status === 'open') ||
      (filterMode === 'resolved' && thread.status === 'resolved');

    if (!matchesFilter) return false;

    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;

    const lastMsg = thread.messages[thread.messages.length - 1]?.text || '';
    return (
      thread.userName.toLowerCase().includes(q) ||
      thread.userMobile.toLowerCase().includes(q) ||
      thread.topic.toLowerCase().includes(q) ||
      lastMsg.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (!selectedThreadId && filteredThreads.length > 0) {
      setSelectedThreadId(filteredThreads[0].id);
    } else if (selectedThreadId && !supportThreads.some((t) => t.id === selectedThreadId)) {
      setSelectedThreadId(filteredThreads[0]?.id || null);
    }
  }, [selectedThreadId, filteredThreads, supportThreads]);

  const selectedThread = supportThreads.find((t) => t.id === selectedThreadId) || null;
  const matchedUser = selectedThread?.userId
    ? users.find((u) => u.id === selectedThread.userId) || null
    : null;

  useEffect(() => {
    if (selectedThread && selectedThread.unreadByAdmin) {
      markSupportRead(selectedThread.id, 'admin');
    }
  }, [selectedThread?.id, selectedThread?.unreadByAdmin, markSupportRead]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedThread?.messages.length, selectedThread?.id]);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setReadingImage(true);
    try {
      const compressed = await readAndCompressImage(file);
      setReplyImage(compressed);
    } catch (err: any) {
      showNotification(err?.message || 'Unable to load image');
    } finally {
      setReadingImage(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || (!replyText.trim() && !replyImage) || sending) return;
    setSending(true);
    const res = await adminReplySupport(selectedThread.id, replyText.trim(), replyImage || undefined);
    setSending(false);
    if (res.success) {
      setReplyText('');
      setReplyImage(null);
    }
  };

  const insertMacro = (text: string) => {
    setReplyText(text);
  };

  const getTopicBadge = (topic: string) => {
    if (topic === 'deposit') {
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    }
    if (topic === 'withdraw') {
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    }
    return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Headphones className="w-5 h-5 text-amber-400" />
            <span>Live Customer Support Inbox</span>
          </h2>
          <p className="text-xs text-slate-400">
            All member inquiries, uploaded payment screenshots, and withdrawal chats are handled live by Admin here.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-semibold">
            Total Threads: <strong className="text-white">{supportThreads.length}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 font-semibold">
            Unread: <strong>{supportThreads.filter((t) => t.unreadByAdmin).length}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[640px]">
        {/* Left Pane: Thread List */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
          <div className="p-3 border-b border-slate-800 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search member, mobile, or message..."
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex gap-1.5 text-[11px]">
              {(['all', 'unread', 'open', 'resolved'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterMode(tab)}
                  className={`flex-1 py-1.5 rounded-lg font-bold capitalize transition-colors ${
                    filterMode === tab
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/70">
            {filteredThreads.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                <MessageSquare className="w-8 h-8 mx-auto text-slate-600" />
                <p>No support conversations yet.</p>
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const lastMsg = thread.messages[thread.messages.length - 1];
                const isSelected = thread.id === selectedThreadId;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setSelectedThreadId(thread.id)}
                    className={`w-full text-left p-3.5 transition-colors hover:bg-slate-800/50 ${
                      isSelected ? 'bg-slate-800/80 border-l-2 border-l-amber-400' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {thread.unreadByAdmin && (
                            <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0 animate-pulse" />
                          )}
                          <span className="font-bold text-xs text-white truncate">{thread.userName}</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 block truncate">
                          {thread.userMobile}
                        </span>
                      </div>

                      <span
                        className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border flex-shrink-0 ${getTopicBadge(
                          thread.topic
                        )}`}
                      >
                        {thread.topic}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-1">
                      {lastMsg
                        ? `${lastMsg.sender === 'admin' ? 'You: ' : ''}${lastMsg.imageUrl ? '[Image] ' : ''}${lastMsg.text}`
                        : 'No messages yet'}
                    </p>

                    <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500">
                      <span>{thread.updatedAt}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-semibold uppercase ${
                          thread.status === 'resolved'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-amber-500/10 text-amber-400'
                        }`}
                      >
                        {thread.status}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Conversation Panel */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
          {!selectedThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-amber-400">
                <Headphones className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">No Conversation Selected</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  When a member opens Customer Support or uploads a deposit receipt screenshot, their live chat appears here.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Conversation Header */}
              <div className="p-3.5 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-white">{selectedThread.userName}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${getTopicBadge(
                          selectedThread.topic
                        )}`}
                      >
                        {selectedThread.topic}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      <span className="font-mono">{selectedThread.userMobile}</span>
                      {matchedUser && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                            <Wallet className="w-3 h-3" />${matchedUser.balance.toFixed(2)}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                            <Crown className="w-3 h-3" />
                            VIP {matchedUser.vipLevel}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      adminUpdateSupportStatus(
                        selectedThread.id,
                        selectedThread.status === 'resolved' ? 'open' : 'resolved'
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                      selectedThread.status === 'resolved'
                        ? 'bg-slate-800 hover:bg-slate-700 text-amber-300'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {selectedThread.status === 'resolved' ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reopen</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Resolved</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => adminDeleteSupportThread(selectedThread.id)}
                    className="p-2 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/30 transition-colors"
                    title="Delete Thread"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Message History */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/40">
                {selectedThread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === 'admin' ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 mb-1 px-1">
                      {m.sender === 'admin' ? 'Official Admin (You)' : selectedThread.userName}
                    </span>
                    <div
                      className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line space-y-2 ${
                        m.sender === 'admin'
                          ? 'bg-amber-500 text-slate-950 font-semibold rounded-br-none'
                          : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-bl-none'
                      }`}
                    >
                      {m.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setZoomImageUrl(m.imageUrl || null)}
                          className="block rounded-xl overflow-hidden border border-black/20 bg-black/20"
                        >
                          <img
                            src={m.imageUrl}
                            alt="Uploaded customer screenshot"
                            className="max-h-56 w-auto object-contain rounded-xl"
                          />
                        </button>
                      )}
                      {m.text && <div>{m.text}</div>}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 px-1">{m.time}</span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Admin Macros */}
              <div className="px-3 py-2 bg-slate-900 border-t border-slate-800 flex items-center gap-1.5 overflow-x-auto text-[11px] whitespace-nowrap">
                <span className="text-slate-500 font-bold mr-1">Quick Reply:</span>
                <button
                  type="button"
                  onClick={() =>
                    insertMacro(
                      `Official USDT TRC-20 Deposit Address:\n${systemConfig.usdtTrc20Address}\n\nMinimum recharge is $${systemConfig.minRecharge || 50}. Please upload your payment screenshot here once completed.`
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold"
                >
                  Send USDT Address
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertMacro(
                      'Your deposit has been verified and credited to your Club Elite 21 account balance. You can now resume task matching!'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold"
                >
                  Deposit Credited
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertMacro(
                      'Your withdrawal request has been verified and dispatched via USDT TRC-20. Average arrival time is 5 to 30 minutes.'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold"
                >
                  Withdrawal Sent
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertMacro(
                      `Official Invite Code: ${systemConfig.systemInviteCodes?.[0] || 'EHNMKF'}. Enter this code on the Sign Up screen to join.`
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold"
                >
                  Share Invite Code
                </button>
              </div>

              {/* Admin Reply Image Preview */}
              {replyImage && (
                <div className="px-3 py-2 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={replyImage}
                      alt="Reply attachment preview"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-700"
                    />
                    <span className="text-xs text-amber-300 font-semibold truncate">
                      Image attached to reply
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyImage(null)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className="hidden"
              />

              {/* Admin Reply Input */}
              <form onSubmit={handleSendReply} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2 items-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={readingImage}
                  className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
                  title="Attach image"
                >
                  {readingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                </button>
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write an official admin reply to this member..."
                  className="flex-1 text-xs px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  disabled={sending || (!replyText.trim() && !replyImage)}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sending ? 'Sending...' : 'Send Reply'}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Full-size image lightbox */}
      {zoomImageUrl && (
        <div
          onClick={() => setZoomImageUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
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
            alt="Support attachment"
            className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
