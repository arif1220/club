import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { Plus, Trash2, Edit2, X, UploadCloud, Loader2 } from 'lucide-react';
import { readAndCompressImage } from '../../utils/imageUpload';

export const AdminTasks: React.FC = () => {
  const { products, adminAddProduct, adminDeleteProduct, adminUpdateProduct, showNotification } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // New product form
  const [title, setTitle] = useState('');
  const [image, setImage] = useState('https://ae-pic-a1.aliexpress-media.com/kf/Sebc055b740474a6398b6ca242a8dbf0bQ.jpg');
  const [price, setPrice] = useState('120');
  const [commissionRate, setCommissionRate] = useState('0.008');
  const [category, setCategory] = useState('Electronics');
  const [platform, setPlatform] = useState<string>('AliExpress');
  const [merchant, setMerchant] = useState('Global Tech Store');

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImage(true);
    try {
      const compressed = await readAndCompressImage(file, 800, 0.82);
      setImage(compressed);
      showNotification('Product image uploaded!');
    } catch (err: any) {
      showNotification(err?.message || 'Unable to process image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingProduct) {
      adminUpdateProduct({
        ...editingProduct,
        title,
        image,
        price: parseFloat(price) || 50,
        commissionRate: parseFloat(commissionRate) || 0.005,
        category,
        platform,
        merchant,
      });
      setEditingProduct(null);
    } else {
      adminAddProduct({
        title,
        image,
        price: parseFloat(price) || 50,
        commissionRate: parseFloat(commissionRate) || 0.005,
        category,
        platform,
        merchant,
        rating: 4.8,
      });
    }

    setIsAddModalOpen(false);
    resetForm();
  };

  const startEdit = (p: Product) => {
    setEditingProduct(p);
    setTitle(p.title);
    setImage(p.image);
    setPrice(p.price.toString());
    setCommissionRate(p.commissionRate.toString());
    setCategory(p.category);
    setPlatform(p.platform);
    setMerchant(p.merchant);
    setIsAddModalOpen(true);
  };

  const resetForm = () => {
    setTitle('');
    setImage('https://ae-pic-a1.aliexpress-media.com/kf/Sebc055b740474a6398b6ca242a8dbf0bQ.jpg');
    setPrice('120');
    setCommissionRate('0.008');
    setCategory('Electronics');
    setPlatform('AliExpress');
    setMerchant('Global Tech Store');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Product & Task Pool Directory</h2>
          <p className="text-xs text-slate-400">
            Control the catalog of AliExpress, Alibaba & Amazon items matched during automatic order grabbing.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingProduct(null);
            resetForm();
            setIsAddModalOpen(true);
          }}
          className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product Task</span>
        </button>
      </div>

      {/* Grid of Products */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {products.map((p) => (
          <div
            key={p.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between group hover:border-slate-700 transition-all"
          >
            <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
              <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950/80 text-white">
                {p.platform}
              </span>
              <span className="absolute bottom-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500 text-slate-950">
                {(p.commissionRate * 100).toFixed(1)}% Yield
              </span>
            </div>

            <div className="p-3.5 flex-1 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-semibold text-white line-clamp-2 leading-relaxed">
                  {p.title}
                </h4>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Merchant: {p.merchant}
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Item Price</span>
                  <span className="text-sm font-black text-white">${p.price.toFixed(2)}</span>
                </div>

                <div className="flex gap-1">
                  <button
                    onClick={() => startEdit(p)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => adminDeleteProduct(p.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-sm text-white">
                {editingProduct ? 'Edit Product Task' : 'Add New Task Product'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Product Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Apple Watch Ultra 2 Titanium"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Price ($ USD)</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    min="1"
                    step="any"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">
                    Commission Rate (e.g. 0.01 = 1%)
                  </label>
                  <input
                    type="number"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    step="0.001"
                    min="0.001"
                    max="0.5"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-slate-400 font-bold">Product Image URL or Upload</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProductImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition-colors"
                  >
                    {uploadingImage ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <UploadCloud className="w-3 h-3" />
                    )}
                    <span>{uploadingImage ? 'Loading...' : 'Upload Product Image'}</span>
                  </button>
                </div>
                <div className="flex items-center gap-2.5">
                  {image && (
                    <img
                      src={image}
                      alt="Product preview"
                      className="w-11 h-11 rounded-lg object-cover border border-slate-700 bg-slate-950 flex-shrink-0"
                    />
                  )}
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="Paste URL or click Upload Product Image"
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Platform</label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                  >
                    <option value="AliExpress">AliExpress</option>
                    <option value="Alibaba">Alibaba</option>
                    <option value="Amazon">Amazon</option>
                    <option value="Shopee">Shopee</option>
                    <option value="Lazada">Lazada</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Merchant Store</label>
                  <input
                    type="text"
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors"
                >
                  {editingProduct ? 'Update Product' : 'Add to Pool'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
