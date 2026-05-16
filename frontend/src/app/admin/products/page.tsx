'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Search, X, Loader, Upload } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { productsApi, uploadApi } from '@/lib/api';
import { formatPrice, categoryLabels } from '@/lib/utils';

const CATEGORIES = ['mehndi', 'barat', 'party-wear', 'formal', 'casual', 'lehenga-choli', 'other'];
const ALL_SIZES = ['1-2Y','2-3Y','3-4Y','4-5Y','5-6Y','6-7Y','7-8Y','8-9Y','9-10Y','10-11Y','11-12Y'];

const EMPTY_FORM = {
  name: '', description: '', price: '', originalPrice: '', category: 'mehndi',
  sizes: [] as string[], colors: [] as {name:string;hex:string}[],
  images: [] as {url:string;publicId?:string}[], featured: false, inStock: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#FF6B8A');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productsApi.getAll({ limit: 50 });
      setProducts(res.data.data);
    } catch (e) { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  const openAdd = () => {
    setEditProduct(null);
    setForm({ ...EMPTY_FORM });
    setShowModal(true);
  };

  const openEdit = (product: any) => {
    setEditProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      originalPrice: String(product.originalPrice || ''),
      category: product.category,
      sizes: product.sizes || [],
      colors: product.colors || [],
      images: product.images || [],
      featured: product.featured,
      inStock: product.inStock,
    });
    setShowModal(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('images', f));
      const res = await uploadApi.images(fd);
      const uploaded = res.data.data.map((d: any) => ({ url: d.url, publicId: d.publicId }));
      setForm((f) => ({ ...f, images: [...f.images, ...uploaded] }));
      toast.success(`${files.length} image(s) uploaded`);
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.name || !form.price || !form.category) { toast.error('Name, price, and category are required'); return; }
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined };
      if (editProduct) {
        await productsApi.update(editProduct.id, payload);
        toast.success('Product updated!');
      } else {
        await productsApi.create(payload);
        toast.success('Product created!');
      }
      setShowModal(false);
      fetchProducts();
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await productsApi.delete(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch { toast.error('Delete failed'); }
  };

  const toggleSize = (size: string) => {
    setForm((f) => ({
      ...f,
      sizes: f.sizes.includes(size) ? f.sizes.filter((s) => s !== size) : [...f.sizes, size],
    }));
  };

  const addColor = () => {
    if (!newColorName) return;
    setForm((f) => ({ ...f, colors: [...f.colors, { name: newColorName, hex: newColorHex }] }));
    setNewColorName('');
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="font-body font-bold text-gray-900 text-xl">Products ({products.length})</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-body w-48 focus:outline-none focus:ring-2 focus:ring-brand-300"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button onClick={openAdd} className="btn-primary py-2.5 px-5 text-sm">
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Products table */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Product', 'Category', 'Price', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-body text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({length:6}).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {[1,2,3,4,5].map(j => <td key={j} className="px-5 py-4"><div className="skeleton h-4 rounded" /></td>)}
                  </tr>
                ))
              ) : filtered.map((product) => (
                <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                        {product.images?.[0]?.url && (
                          <Image src={product.images[0].url} alt={product.name} fill className="object-cover" sizes="48px" />
                        )}
                      </div>
                      <div>
                        <p className="font-body font-medium text-gray-900 text-sm line-clamp-1">{product.name}</p>
                        {product.featured && <span className="text-xs text-plum-600 font-body">⭐ Featured</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="badge">{categoryLabels[product.category] || product.category}</span>
                  </td>
                  <td className="px-5 py-4 font-body font-semibold text-gray-900 text-sm">{formatPrice(product.price)}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${product.inStock ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {product.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(product)} className="p-2 rounded-lg hover:bg-brand-50 text-gray-400 hover:text-brand-500 transition-colors">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(product.id, product.name)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-12 text-center font-body text-gray-400">No products found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <h3 className="font-body font-bold text-gray-900 text-lg">{editProduct ? 'Edit Product' : 'Add Product'}</h3>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400"><X size={18} /></button>
              </div>

              <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
                {/* Name */}
                <div>
                  <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Product Name *</label>
                  <input className="input-field" placeholder="e.g. Bridal Lehenga Choli" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                </div>

                {/* Description */}
                <div>
                  <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Description *</label>
                  <textarea className="input-field h-24 resize-none" placeholder="Describe the product..." value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
                </div>

                {/* Price + Category */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Price (PKR) *</label>
                    <input className="input-field" type="number" placeholder="5000" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Original Price</label>
                    <input className="input-field" type="number" placeholder="7000" value={form.originalPrice} onChange={(e) => setForm((f) => ({ ...f, originalPrice: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Category *</label>
                    <select className="input-field" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                      {CATEGORIES.map((c) => <option key={c} value={c}>{categoryLabels[c] || c}</option>)}
                    </select>
                  </div>
                </div>

                {/* Sizes */}
                <div>
                  <label className="block font-body text-sm font-medium text-gray-700 mb-2">Sizes</label>
                  <div className="flex flex-wrap gap-2">
                    {ALL_SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-body font-medium border transition-all ${form.sizes.includes(size) ? 'bg-brand-500 text-white border-brand-500' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-brand-300'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Colors */}
                <div>
                  <label className="block font-body text-sm font-medium text-gray-700 mb-2">Colors</label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {form.colors.map((c, i) => (
                      <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-lg">
                        <span className="w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: c.hex }} />
                        <span className="text-xs font-body text-gray-700">{c.name}</span>
                        <button onClick={() => setForm((f) => ({ ...f, colors: f.colors.filter((_, j) => j !== i) }))} className="text-gray-400 hover:text-red-400 ml-1"><X size={12} /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input type="color" value={newColorHex} onChange={(e) => setNewColorHex(e.target.value)} className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer" />
                    <input className="input-field flex-1" placeholder="Color name (e.g. Rose Gold)" value={newColorName} onChange={(e) => setNewColorName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addColor()} />
                    <button type="button" onClick={addColor} className="btn-outline py-2 px-4 text-sm">Add</button>
                  </div>
                </div>

                {/* Images */}
                <div>
                  <label className="block font-body text-sm font-medium text-gray-700 mb-2">Images</label>
                  <div className="flex flex-wrap gap-3 mb-3">
                    {form.images.map((img, i) => (
                      <div key={i} className="relative w-20 h-24 rounded-xl overflow-hidden group">
                        <Image src={img.url} alt="" fill className="object-cover" sizes="80px" />
                        <button
                          onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                        >
                          <Trash2 size={16} className="text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer w-fit">
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
                    <div className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-sm font-body text-gray-500 hover:border-brand-400 hover:text-brand-500 transition-all">
                      {uploading ? <Loader size={16} className="animate-spin" /> : <Upload size={16} />}
                      {uploading ? 'Uploading...' : 'Upload Images'}
                    </div>
                  </label>
                </div>

                {/* Flags */}
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} className="w-4 h-4 accent-brand-500" />
                    <span className="font-body text-sm text-gray-700">Featured</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.inStock} onChange={(e) => setForm((f) => ({ ...f, inStock: e.target.checked }))} className="w-4 h-4 accent-brand-500" />
                    <span className="font-body text-sm text-gray-700">In Stock</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 p-6 border-t border-gray-100">
                <button onClick={() => setShowModal(false)} className="btn-outline flex-1 py-3">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 py-3 justify-center">
                  {saving ? <><Loader size={16} className="animate-spin" /> Saving...</> : editProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
