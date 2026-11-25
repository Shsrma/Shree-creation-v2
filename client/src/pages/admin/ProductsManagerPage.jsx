import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Upload,
  X,
  AlertCircle,
  Eye,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Star,
} from 'lucide-react';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export const ProductsManagerPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Modal & Preview
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    nameHi: '',
    category: '',
    description: '',
    descriptionHi: '',
    material: '',
    materialHi: '',
    priceDisplay: 'starting',
    startingPrice: 0,
    fixedPrice: 0,
    isFeatured: false,
    isActive: true,
    images: [],
    colorsText: '',
    sizesText: '',
    customizationText: '',
    seoTitle: '',
    seoDescription: '',
    manualImageUrl: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products?active=all&limit=100'),
        api.get('/categories'),
      ]);
      if (prodRes.data?.success) setProducts(prodRes.data.data || []);
      if (catRes.data?.success) setCategories(catRes.data.data || []);
    } catch (err) {
      console.warn('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      nameHi: '',
      category: categories[0]?._id || '',
      description: '',
      descriptionHi: '',
      material: '',
      materialHi: '',
      priceDisplay: 'starting',
      startingPrice: 0,
      fixedPrice: 0,
      isFeatured: false,
      isActive: true,
      images: [],
      colorsText: '',
      sizesText: '',
      customizationText: '',
      seoTitle: '',
      seoDescription: '',
      manualImageUrl: '',
    });
    setErrorMsg('');
    setUploadProgress(0);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name || '',
      nameHi: prod.nameHi || '',
      category: prod.category?._id || prod.category || '',
      description: prod.description || '',
      descriptionHi: prod.descriptionHi || '',
      material: prod.material || '',
      materialHi: prod.materialHi || '',
      priceDisplay: prod.priceDisplay || 'starting',
      startingPrice: prod.startingPrice || 0,
      fixedPrice: prod.fixedPrice || 0,
      isFeatured: !!prod.isFeatured,
      isActive: prod.isActive !== false,
      images: prod.images || [],
      colorsText: (prod.colors || []).map((c) => c.name).join(', '),
      sizesText: (prod.sizes || []).map((s) => (s.dimensions ? `${s.label}:${s.dimensions}` : s.label)).join(', '),
      customizationText: (prod.customizationOptions || []).join(', '),
      seoTitle: prod.seoTitle || '',
      seoDescription: prod.seoDescription || '',
      manualImageUrl: '',
    });
    setErrorMsg('');
    setUploadProgress(0);
    setIsModalOpen(true);
  };

  const validateFiles = (files) => {
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        return `Invalid file format (${file.name}). Allowed: JPG, JPEG, PNG, WEBP.`;
      }
      if (file.size > MAX_SIZE_BYTES) {
        return `File ${file.name} exceeds 10 MB limit.`;
      }
    }
    return null;
  };

  const handleMultipleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validationErr = validateFiles(files);
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }

    setUploadingImage(true);
    setUploadProgress(0);
    setErrorMsg('');

    const data = new FormData();
    files.forEach((file) => data.append('images', file));

    try {
      const res = await api.post('/upload/multiple', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
          }
        },
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        const uploaded = res.data.data.map((img, i) => ({
          url: img.url,
          publicId: img.publicId,
          alt: formData.name || 'Shree Creation Product',
          displayOrder: formData.images.length + i,
        }));
        setFormData((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Cloudinary upload failed. Check Cloudinary credentials in server/.env or add an image URL.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleReplaceImage = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationErr = validateFiles([file]);
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }

    setUploadingImage(true);
    setErrorMsg('');
    const data = new FormData();
    data.append('image', file);

    try {
      const res = await api.post('/upload/single', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success && res.data?.data?.url) {
        const oldImg = formData.images[index];
        if (oldImg?.publicId) {
          api.delete('/upload', { data: { publicId: oldImg.publicId } }).catch(() => {});
        }
        const updated = [...formData.images];
        updated[index] = {
          url: res.data.data.url,
          publicId: res.data.data.publicId,
          alt: formData.name || 'Shree Creation Product',
          displayOrder: index,
        };
        setFormData((prev) => ({ ...prev, images: updated }));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to replace image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = async (index) => {
    const target = formData.images[index];
    if (target?.publicId) {
      api.delete('/upload', { data: { publicId: target.publicId } }).catch(() => {});
    }
    const updated = formData.images
      .filter((_, i) => i !== index)
      .map((img, i) => ({ ...img, displayOrder: i }));
    setFormData((prev) => ({ ...prev, images: updated }));
  };

  const handleMoveImage = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= formData.images.length) return;
    const updated = [...formData.images];
    const [moved] = updated.splice(index, 1);
    updated.splice(newIndex, 0, moved);
    setFormData((prev) => ({
      ...prev,
      images: updated.map((img, i) => ({ ...img, displayOrder: i })),
    }));
  };

  const handleAddManualUrl = () => {
    if (!formData.manualImageUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        {
          url: prev.manualImageUrl.trim(),
          publicId: '',
          alt: prev.name || 'Product Image',
          displayOrder: prev.images.length,
        },
      ],
      manualImageUrl: '',
    }));
  };

  const buildPayload = () => {
    const colors = formData.colorsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name }));

    const sizes = formData.sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((entry) => {
        const [label, dimensions = ''] = entry.split(':').map((p) => p.trim());
        return { label, dimensions };
      });

    const customizationOptions = formData.customizationText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      name: formData.name,
      nameHi: formData.nameHi,
      category: formData.category,
      description: formData.description,
      descriptionHi: formData.descriptionHi,
      material: formData.material,
      materialHi: formData.materialHi,
      priceDisplay: formData.priceDisplay,
      startingPrice: Number(formData.startingPrice) || 0,
      fixedPrice: Number(formData.fixedPrice) || 0,
      isFeatured: formData.isFeatured,
      isActive: formData.isActive,
      images: formData.images.map((img, i) => ({ ...img, displayOrder: i })),
      colors,
      sizes,
      customizationOptions,
      seoTitle: formData.seoTitle,
      seoDescription: formData.seoDescription,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.name.trim() || !formData.category) {
      setErrorMsg('Product name and category are required.');
      return;
    }

    const payload = buildPayload();

    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save product.');
    }
  };

  const handleToggleField = async (prod, field) => {
    try {
      await api.put(`/products/${prod._id}`, { [field]: !prod[field] });
      fetchData();
    } catch (err) {
      alert('Failed to update product status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product and its Cloudinary images permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = (p.name + (p.nameHi || '') + (p.material || ''))
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCategory = !categoryFilter || (p.category?._id || p.category) === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Product Catalog Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage signage models, multiple Cloudinary photographs, specifications, pricing, and SEO.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name or material..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="text-xs text-slate-400">
          Total Products: <span className="font-bold text-white">{filteredProducts.length}</span>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Images</th>
                <th className="py-3.5 px-4">Product Name</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price Mode</th>
                <th className="py-3.5 px-4">Featured</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-slate-400">
                    Loading products from MongoDB...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-slate-500">
                    No products found. Click "Add New Product" to create one.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <img
                          src={p.images?.[0]?.url || 'https://placehold.co/80x80/0f172a/amber?text=Sign'}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-950 border border-slate-800"
                        />
                        {p.images?.length > 1 && (
                          <span className="text-[10px] font-bold bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                            +{p.images.length - 1}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-white block">{p.name}</span>
                      {p.nameHi && <span className="text-[11px] text-amber-400/80 block">{p.nameHi}</span>}
                    </td>
                    <td className="py-3 px-4 text-slate-300 font-medium">
                      {p.category?.name || 'General'}
                    </td>
                    <td className="py-3 px-4 font-bold text-amber-400">
                      {p.priceDisplay === 'starting'
                        ? `From ${formatCurrency(p.startingPrice)}`
                        : p.priceDisplay === 'fixed'
                        ? formatCurrency(p.fixedPrice)
                        : 'On Contact'}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleField(p, 'isFeatured')}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                          p.isFeatured
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-slate-800 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                        <span>{p.isFeatured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleField(p, 'isActive')}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.isActive !== false
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {p.isActive !== false ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                        title="Edit Product"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-6">
              {editingProduct ? 'Edit Signage Product' : 'Add New Signage Product'}
            </h2>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Product Name (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. 3D Acrylic Glow Board"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Product Name (Hindi)
                  </label>
                  <input
                    type="text"
                    value={formData.nameHi}
                    onChange={(e) => setFormData({ ...formData, nameHi: e.target.value })}
                    placeholder="e.g. 3D एक्रिलिक ग्लो बोर्ड"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} {c.nameHi ? `(${c.nameHi})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Pricing Mode
                  </label>
                  <select
                    value={formData.priceDisplay}
                    onChange={(e) => setFormData({ ...formData, priceDisplay: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="starting">Starting From Price</option>
                    <option value="fixed">Fixed Price</option>
                    <option value="contact">Contact For Price</option>
                  </select>
                </div>

                {formData.priceDisplay !== 'contact' && (
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {formData.priceDisplay === 'starting' ? 'Starting Price (₹)' : 'Fixed Price (₹)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.priceDisplay === 'starting' ? formData.startingPrice : formData.fixedPrice}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          [formData.priceDisplay === 'starting' ? 'startingPrice' : 'fixedPrice']: Number(e.target.value),
                        })
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              {/* Multiple Cloudinary Image Upload Section */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-white block">Product Photographs (Cloudinary)</span>
                    <span className="text-[11px] text-slate-400">
                      JPG, JPEG, PNG, WEBP up to 10 MB. Upload multiple images, reorder, replace, or remove.
                    </span>
                  </div>

                  <label className="cursor-pointer bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? `Uploading ${uploadProgress}%` : 'Upload Images'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      multiple
                      onChange={handleMultipleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadingImage && (
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-amber-500 h-full transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                )}

                {formData.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-2 space-y-2">
                        <div className="aspect-square rounded-lg overflow-hidden bg-slate-950">
                          <img src={img.url} alt={img.alt || 'Preview'} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMoveImage(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded bg-slate-800 text-slate-300 disabled:opacity-30"
                              title="Move Left"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveImage(idx, 1)}
                              disabled={idx === formData.images.length - 1}
                              className="p-1 rounded bg-slate-800 text-slate-300 disabled:opacity-30"
                              title="Move Right"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <label
                              className="p-1 rounded bg-slate-800 text-amber-400 cursor-pointer hover:bg-slate-700"
                              title="Replace Image"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <input
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                onChange={(e) => handleReplaceImage(idx, e)}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="p-1 rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                              title="Remove Image"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Optional manual URL fallback */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="url"
                    value={formData.manualImageUrl}
                    onChange={(e) => setFormData({ ...formData, manualImageUrl: e.target.value })}
                    placeholder="Or paste an external HTTPS image URL..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualUrl}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-semibold"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              {/* Materials, Colors, Sizes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Material (English)</label>
                  <input
                    type="text"
                    value={formData.material}
                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                    placeholder="e.g. Cast Acrylic, 304 Stainless Steel"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Material (Hindi)</label>
                  <input
                    type="text"
                    value={formData.materialHi}
                    onChange={(e) => setFormData({ ...formData, materialHi: e.target.value })}
                    placeholder="e.g. एक्रिलिक एवं स्टेनलेस स्टील"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Available Colors (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.colorsText}
                    onChange={(e) => setFormData({ ...formData, colorsText: e.target.value })}
                    placeholder="Warm White, Cool White, Gold, Rose Gold"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Available Sizes (comma-separated, Label:Dimensions)
                  </label>
                  <input
                    type="text"
                    value={formData.sizesText}
                    onChange={(e) => setFormData({ ...formData, sizesText: e.target.value })}
                    placeholder="Small:12x6 in, Medium:24x12 in, Custom:As required"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Customisation Options (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.customizationText}
                  onChange={(e) => setFormData({ ...formData, customizationText: e.target.value })}
                  placeholder="Custom Font, Waterproof IP67 LED, Dimmer Controller"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Description (English)</label>
                  <textarea
                    rows="3"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  ></textarea>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Description (Hindi)</label>
                  <textarea
                    rows="3"
                    value={formData.descriptionHi}
                    onChange={(e) => setFormData({ ...formData, descriptionHi: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  ></textarea>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">SEO Title (max 70 chars)</label>
                  <input
                    type="text"
                    maxLength="70"
                    value={formData.seoTitle}
                    onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                    placeholder="LED Sign Board Manufacturer in Jaipur"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">SEO Description (max 160 chars)</label>
                  <input
                    type="text"
                    maxLength="160"
                    value={formData.seoDescription}
                    onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="rounded bg-slate-950 border-slate-800 text-amber-500"
                  />
                  <span className="font-semibold text-white">Feature on Homepage</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded bg-slate-950 border-slate-800 text-amber-500"
                  />
                  <span className="font-semibold text-white">Active in Catalogue</span>
                </label>
              </div>

              <div className="pt-4 flex flex-wrap justify-between gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="bg-slate-800 hover:bg-slate-700 text-amber-400 px-4 py-2.5 rounded-xl font-semibold flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview Product</span>
                </button>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploadingImage}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl shadow-md transition-colors disabled:opacity-50"
                  >
                    Save Product
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Product Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 relative space-y-4">
            <button
              onClick={() => setIsPreviewOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              Customer Card Preview
            </span>
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
              {formData.images[0]?.url ? (
                <img src={formData.images[0].url} alt={formData.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">
                  No image uploaded
                </div>
              )}
            </div>
            <h3 className="text-lg font-bold text-white">{formData.name || 'Untitled Product'}</h3>
            {formData.nameHi && <p className="text-xs text-amber-400">{formData.nameHi}</p>}
            <p className="text-xs text-slate-400">{formData.description || 'No description yet.'}</p>
            <div className="text-sm font-bold text-amber-400">
              {formData.priceDisplay === 'starting'
                ? `Starting from ${formatCurrency(formData.startingPrice)}`
                : formData.priceDisplay === 'fixed'
                ? formatCurrency(formData.fixedPrice)
                : 'Contact for Price'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
