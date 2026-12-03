import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const RecordsView: React.FC = () => {
  const { currentUser, orders } = useApp();
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED' | 'FREEZING'>('ALL');

  const balance = currentUser ? currentUser.balance.toFixed(2) : '0.66';

  // Sample orders matching Screenshot 4
  const sampleOrders = [
    {
      id: 'LB76050717059646789',
      date: '2026-05-23 11:00:57',
      status: 'completed',
      title: 'Polo Ralph Lauren 3-pack crew socks in multi',
      price: 51.54,
      qty: 1,
      totalOrder: 1070.0,
      commission: 238.72,
      image: 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'LB7605071767355056',
      date: '2026-05-23 12:52:16',
      status: 'completed',
      title: 'Adidas Swim adilette Aqua in grey',
      price: 51.76,
      qty: 1,
      totalOrder: 1114.0,
      commission: 258.74,
      image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'LB76050717070296787',
      date: '2026-05-23 12:51:50',
      status: 'completed',
      title: 'Tommy Hilfiger signature cotton waistband 3 pack trunks in navy/light blue',
      price: 41.6,
      qty: 1,
      totalOrder: 416.0,
      commission: 79.64,
      image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'LB76050717060491461',
      date: '2026-05-23 12:51:44',
      status: 'completed',
      title: 'Tommy Jeans unisex badge sweatshirt in washed green',
      price: 120.25,
      qty: 1,
      totalOrder: 433.0,
      commission: 79.37,
      image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'LB76050717042038421',
      date: '2026-05-23 12:51:38',
      status: 'completed',
      title: 'The North Face Explore Camp chunky sandals in black',
      price: 154.5,
      qty: 1,
      totalOrder: 473.0,
      commission: 76.69,
      image: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'LB76050717060399406',
      date: '2026-05-23 12:51:28',
      status: 'completed',
      title: 'ASOS DESIGN formal slouchy regular shirt in black',
      price: 51.0,
      qty: 1,
      totalOrder: 458.0,
      commission: 73.4,
      image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'LB76050717316586769',
      date: '2026-05-23 12:51:08',
      status: 'completed',
      title: 'ASOS DESIGN slim tuxedo suit jacket in black texture',
      price: 175.0,
      qty: 1,
      totalOrder: 356.0,
      commission: 77.4,
      image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'LB76050717313730217',
      date: '2026-05-23 12:51:02',
      status: 'completed',
      title: 'ASOS DESIGN textured high neck satin maxi dress in chocolate',
      price: 71.5,
      qty: 1,
      totalOrder: 355.0,
      commission: 77.71,
      image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=200&auto=format&fit=crop&q=80',
    },
  ];

  // Combine with any freshly grabbed user orders
  const displayOrders = [
    ...orders
      .filter((o) => o.status === 'completed')
      .map((o) => ({
        id: o.orderNumber,
        date: o.submittedAt || o.createdAt,
        status: 'completed',
        title: o.productTitle,
        price: o.productPrice,
        qty: 1,
        totalOrder: Number((o.productPrice * 2).toFixed(2)),
        commission: o.commissionAmount,
        image: o.productImage,
      })),
    ...sampleOrders,
  ];

  const filteredOrders = displayOrders.filter((o) => {
    if (filter === 'ALL') return true;
    if (filter === 'COMPLETED') return o.status === 'completed';
    if (filter === 'PENDING') return o.status === 'pending';
    if (filter === 'FREEZING') return o.status === 'freezing';
    return true;
  });

  return (
    <div className="pb-24 bg-white min-h-screen text-slate-800">
      <div className="p-4 space-y-3.5">
        {/* Top Teal My Balance Bar (Screenshot 4) */}
        <div className="bg-[#0bb1b3] rounded-2xl py-3 px-4 text-center text-white shadow-xs">
          <span className="text-[11px] font-medium text-teal-100 block">My Balance</span>
          <span className="text-xl font-extrabold tracking-tight mt-0.5 block">{balance}</span>
        </div>

        {/* Filter Pills: ALL, PENDING, COMPLETED, FREEZING (Screenshot 4) */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 text-xs font-bold select-none">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1 rounded-full border transition-all ${
              filter === 'ALL'
                ? 'border-slate-800 text-slate-900 bg-white font-extrabold'
                : 'border-transparent text-teal-600 hover:text-teal-800'
            }`}
          >
            ALL
          </button>
          <button
            onClick={() => setFilter('PENDING')}
            className={`px-3 py-1 rounded-full border transition-all ${
              filter === 'PENDING'
                ? 'border-slate-800 text-slate-900 bg-white font-extrabold'
                : 'border-transparent text-teal-600 hover:text-teal-800'
            }`}
          >
            PENDING
          </button>
          <button
            onClick={() => setFilter('COMPLETED')}
            className={`px-3 py-1 rounded-full border transition-all ${
              filter === 'COMPLETED'
                ? 'border-slate-800 text-slate-900 bg-white font-extrabold'
                : 'border-transparent text-teal-600 hover:text-teal-800'
            }`}
          >
            COMPLETED
          </button>
          <button
            onClick={() => setFilter('FREEZING')}
            className={`px-3 py-1 rounded-full border transition-all ${
              filter === 'FREEZING'
                ? 'border-slate-800 text-slate-900 bg-white font-extrabold'
                : 'border-transparent text-teal-600 hover:text-teal-800'
            }`}
          >
            FREEZING
          </button>
        </div>

        {/* Order Cards List (Screenshot 4) */}
        <div className="space-y-3">
          {filteredOrders.map((ord, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-2.5"
            >
              {/* Row 1: Order ID, Timestamp & Completed pill */}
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
          ))}
        </div>
      </div>
    </div>
  );
};
