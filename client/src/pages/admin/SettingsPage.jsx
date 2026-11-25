import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { AdminLocationPicker } from '../../components/admin/AdminLocationPicker';
import { Save, CheckCircle2, AlertCircle, Clock, Upload } from 'lucide-react';

export const SettingsPage = () => {
  const { settings, fetchSettings } = useSettings();

  const [formData, setFormData] = useState({ ...settings });
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (settings) {
      setFormData({
        ...settings,
        address: { ...(settings.address || {}) },
        location: { ...(settings.location || {}) },
        gst: { ...(settings.gst || {}) },
        heroBanner: { ...(settings.heroBanner || {}) },
        socialMedia: { ...(settings.socialMedia || {}) },
        businessHours: settings.businessHours || [],
      });
    }
  }, [settings]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    const data = new FormData();
    data.append('image', file);
    try {
      const res = await api.post('/upload/single', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success && res.data?.data) {
        setFormData((prev) => ({
          ...prev,
          logo: { url: res.data.data.url, publicId: res.data.data.publicId },
        }));
      }
    } catch {
      setErrorMsg('Logo upload failed. Check Cloudinary credentials or paste a logo URL.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleHoursChange = (index, field, value) => {
    const updated = [...(formData.businessHours || [])];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, businessHours: updated }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await api.put('/settings', formData);
      if (res.data?.success) {
        setSuccessMsg('Business settings successfully saved to MongoDB!');
        await fetchSettings();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-white">Business Settings, Location & Branding</h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure business details, phone numbers, Google Maps location, GSTIN, opening hours, and bilingual copy.
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8 text-xs">
        {/* Brand Identity */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Brand Identity & Descriptions
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Business Name (English)</label>
              <input
                type="text"
                value={formData.businessName || ''}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Business Name (Hindi)</label>
              <input
                type="text"
                value={formData.businessNameHi || ''}
                onChange={(e) => setFormData({ ...formData, businessNameHi: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Website Logo</label>
            <div className="flex gap-2 items-center">
              <input
                type="url"
                value={formData.logo?.url || ''}
                onChange={(e) => setFormData({ ...formData, logo: { ...(formData.logo || {}), url: e.target.value } })}
                placeholder="https://..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
              <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 px-3 py-2.5 rounded-lg border border-slate-700 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-amber-400" />
                <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Website Description (English)</label>
              <textarea
                rows="2"
                value={formData.websiteDescription || ''}
                onChange={(e) => setFormData({ ...formData, websiteDescription: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Website Description (Hindi)</label>
              <textarea
                rows="2"
                value={formData.websiteDescriptionHi || ''}
                onChange={(e) => setFormData({ ...formData, websiteDescriptionHi: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Direct Contact & Social Media
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Business Phone *</label>
              <input
                type="text"
                required
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">WhatsApp Number *</label>
              <input
                type="text"
                required
                value={formData.whatsappNumber || ''}
                onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Official Email</label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Instagram URL</label>
              <input
                type="url"
                value={formData.socialMedia?.instagram || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    socialMedia: { ...(formData.socialMedia || {}), instagram: e.target.value },
                  })
                }
                placeholder="https://instagram.com/..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Facebook URL</label>
              <input
                type="url"
                value={formData.socialMedia?.facebook || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    socialMedia: { ...(formData.socialMedia || {}), facebook: e.target.value },
                  })
                }
                placeholder="https://facebook.com/..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Workshop & Office Address
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Full Address (English) *</label>
              <textarea
                rows="2"
                required
                value={formData.address?.fullAddress || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    address: { ...formData.address, fullAddress: e.target.value },
                  })
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              ></textarea>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Full Address (Hindi)</label>
              <textarea
                rows="2"
                value={formData.address?.fullAddressHi || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    address: { ...formData.address, fullAddressHi: e.target.value },
                  })
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              ></textarea>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">City</label>
                <input
                  type="text"
                  value={formData.address?.city || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      address: { ...formData.address, city: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">State</label>
                <input
                  type="text"
                  value={formData.address?.state || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      address: { ...formData.address, state: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">PIN Code</label>
                <input
                  type="text"
                  value={formData.address?.pinCode || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      address: { ...formData.address, pinCode: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Location Management & Google Maps Picker */}
        <AdminLocationPicker
          formData={formData}
          setFormData={setFormData}
          savedSettings={settings}
        />

        {/* Opening Hours */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Opening Hours</span>
          </h2>
          <div className="space-y-2">
            {(formData.businessHours || []).map((bh, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="font-semibold text-white">{bh.day}</span>
                <input
                  type="text"
                  value={bh.open}
                  disabled={bh.isClosed}
                  onChange={(e) => handleHoursChange(idx, 'open', e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white disabled:opacity-40"
                />
                <input
                  type="text"
                  value={bh.close}
                  disabled={bh.isClosed}
                  onChange={(e) => handleHoursChange(idx, 'close', e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white disabled:opacity-40"
                />
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={!!bh.isClosed}
                    onChange={(e) => handleHoursChange(idx, 'isClosed', e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-amber-500"
                  />
                  <span>Closed</span>
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* GST Details */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            GST & Taxation Settings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">GSTIN Number</label>
              <input
                type="text"
                value={formData.gst?.gstin || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    gst: { ...formData.gst, gstin: e.target.value },
                  })
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Business Legal Name</label>
              <input
                type="text"
                value={formData.gst?.businessLegalName || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    gst: { ...formData.gst, businessLegalName: e.target.value },
                  })
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Default GST Rate (%)</label>
              <input
                type="number"
                value={formData.gst?.defaultTaxRate || 18}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    gst: { ...formData.gst, defaultTaxRate: Number(e.target.value) },
                  })
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-8 py-3 rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
