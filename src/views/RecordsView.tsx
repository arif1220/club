import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Tilt3D } from '../components/Tilt3D';

export const RecordsView: React.FC = () => {
  const { currentUser, orders } = useApp();
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED' | 'FREEZING'>('ALL');

  const balance = currentUser ? currentUser.balance.toFixed(2) : '0.00';

  const userOrders = currentUser
    ? orders.filter((o) => o.userId === currentUser.id)
    : [];

  const displayOrders = userOrders.map((o) => ({
    id: o.orderNumber,
    date: o.submittedAt || o.createdAt,
    status: o.status,
    title: o.productTitle,
    price: o.productPrice,
    qty: 1,
    totalOrder: Number((o.productPrice * 2).toFixed(2)),
    commission: o.commissionAmount,
    image: o.productImage,
  }));

  const filteredOrders = displayOrders.filter((o) => {
    if (filter === 'ALL') return true;
    if (filter === 'COMPLETED') return o.status === 'completed';
    if (filter === 'PENDING') return o.status === 'pending';
    if (filter === 'FREEZING') return o.status === 'frozen';
    return true;
  });

  return (
    <div className="pb-24 bg-white min-h-screen text-slate-800 perspective-1000">
      <div className="p-4 space-y-3.5">
        {/* Top 3D Teal My Balance Bar */}
        <Tilt3D maxTilt={8} scale={1.01}>
          <div className="bg-gradient-to-br from-[#14c7c9] via-[#0bb1b3] to-[#067e80] rounded-2xl py-3.5 px-4 text-center text-white card-3d shine-3d-sweep">
            <span className="text-[11px] font-medium text-teal-100 block">My Balance</span>
            <span className="text-xl font-extrabold tracking-tight mt-0.5 block drop-shadow-xs">{balance}</span>
          </div>
        </Tilt3D>

        {/* Filter Pills: ALL, PENDING, COMPLETED, FREEZING */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 text-xs font-bold select-none">
          {(['ALL', 'PENDING', 'COMPLETED', 'FREEZING'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-full border transition-all ${
                filter === tab
                  ? 'border-slate-800 text-slate-900 bg-white font-extrabold shadow-xs'
                  : 'border-transparent text-teal-600 hover:text-teal-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Order Cards List */}
        <div className="space-y-3">
          {filteredOrders.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl p-8 border border-slate-200/80 text-center text-xs text-slate-500 animate-slide-in-3d">
              {currentUser
                ? 'No order records yet. Open Start to grab and complete merchant tasks.'
                : 'Sign in to view your order and commission records.'}
            </div>
          ) : (
            filteredOrders.map((ord, idx) => (
              <div
                key={ord.id}
                style={{ animationDelay: `${Math.min(idx * 45, 300)}ms` }}
                className="bg-white rounded-2xl p-3.5 border border-slate-200/90 card-3d animate-slide-in-3d space-y-2.5"
              >
                {/* Row 1: Order ID, Timestamp & Status pill */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-mono text-xs font-bold text-slate-700 tracking-tight">
                      {ord.id}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{ord.date}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f39c12] text-white">
                    {ord.status}
                  </span>
                </div>

                {/* Row 2: Product image, title, price, quantity */}
                <div className="flex items-center gap-3 pt-1">
                  <img
                    src={ord.image}
                    alt=""
                    className="w-13 h-13 rounded-xl object-cover border border-slate-100 flex-shrink-0 bg-slate-50"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-slate-600 line-clamp-1 leading-snug">
                      {ord.title}
                    </p>
                    <div className="flex items-center justify-between text-[11px] mt-1 text-slate-500">
                      <span className="font-mono">${ord.price.toFixed(2)}</span>
                      <span className="font-mono text-slate-400">X{ord.qty}</span>
                    </div>
                  </div>
                </div>

                {/* Row 3: Total order & commission */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[11px] text-slate-500">Total order:</span>{' '}
                    <span className="font-extrabold text-slate-800 font-mono">
                      ${ord.totalOrder.toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500">commission</span>{' '}
                    <span className="font-extrabold text-[#e74c3c] font-mono">
                      {ord.commission.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
