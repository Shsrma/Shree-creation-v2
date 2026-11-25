import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Edit2, Trash2, Upload, X, AlertCircle, Image as ImageIcon } from 'lucide-react';

export const GalleryManagerPage = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    titleHi: '',
    description: '',
    descriptionHi: '',
    category: '',
    displayOrder: 0,
    isActive: true,
    image: { url: '', publicId: '' },
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [galRes, catRes] = await Promise.all([
        api.get('/gallery?active=all'),
        api.get('/categories'),
      ]);
      if (galRes.data?.success) setItems(galRes.data.data || []);
      if (catRes.data?.success) setCategories(catRes.data.data || []);
    } catch (err) {
      console.warn('Gallery fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      titleHi: '',
      description: '',
      descriptionHi: '',
      category: categories[0]?._id || '',
      displayOrder: items.length + 1,
      isActive: true,
      image: { url: '', publicId: '' },
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      titleHi: item.titleHi || '',
      description: item.description || '',
      descriptionHi: item.descriptionHi || '',
      category: item.category?._id || item.category || '',
      displayOrder: item.displayOrder || 0,
      isActive: item.isActive !== false,
      image: item.image || { url: '', publicId: '' },
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg('');
    const data = new FormData();
    data.append('image', file);

    try {
      const res = await api.post('/upload/single', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success && res.data?.data) {
        setFormData((prev) => ({
          ...prev,
          image: { url: res.data.data.url, publicId: res.data.data.publicId },
        }));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Cloudinary upload failed. You can paste an image URL instead.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.title.trim() || !formData.image?.url) {
      setErrorMsg('Project title and photograph URL are required.');
      return;
    }

    const payload = {
      ...formData,
      category: formData.category || null,
    };

    try {
      if (editingItem) {
        await api.put(`/gallery/${editingItem._id}`, payload);
      } else {
        await api.post('/gallery', payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save gallery project.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project photograph from Gallery and Cloudinary?')) return;
    try {
      await api.delete(`/gallery/${id}`);
      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch {
      alert('Failed to delete gallery item');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Project Gallery Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Upload completed signage installations and laser cutting project photographs.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project Photo</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-400 text-xs">Loading gallery...</div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 text-xs">
          No gallery projects yet. Add completed project photographs to showcase on your website.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item._id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-slate-950 relative">
                <img
                  src={item.image?.url}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <span
                  className={`absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-bold ${
                    item.isActive !== false
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-900/90 text-slate-400'
                  }`}
                >
                  {item.isActive !== false ? 'Published' : 'Hidden'}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-amber-400">
                    {item.category?.name || 'General'}
                  </span>
                  <h3 className="font-bold text-white text-sm mt-0.5">{item.title}</h3>
                  {item.description && (
                    <p className="text-slate-400 mt-1 line-clamp-2">{item.description}</p>
                  )}
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 relative shadow-2xl my-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold text-white mb-4">
              {editingItem ? 'Edit Gallery Project' : 'Add Gallery Project'}
            </h2>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Project Title (English) *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Project Title (Hindi)</label>
                <input
                  type="text"
                  value={formData.titleHi}
                  onChange={(e) => setFormData({ ...formData, titleHi: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  >
                    <option value="">General</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Project Photograph *</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    required
                    value={formData.image?.url || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, image: { ...formData.image, url: e.target.value } })
                    }
                    placeholder="https://..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                  <label className="cursor-pointer bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-2.5 rounded-lg flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                ></textarea>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-800 text-amber-500"
                />
                <span className="font-semibold text-white">Published on Website</span>
              </label>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-xl"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
