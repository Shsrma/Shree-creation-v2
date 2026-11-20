import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { useLanguage } from '../../context/LanguageContext';
import { Settings, Save, CheckCircle2, AlertCircle } from 'lucide-react';

export const SettingsPage = () => {
  const { settings, fetchSettings } = useSettings();
  const { language } = useLanguage();

  const [formData, setFormData] = useState({ ...settings });
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (settings) {
      setFormData({
        ...settings,
        address: { ...(settings.address || {}) },
        gst: { ...(settings.gst || {}) },
        heroBanner: { ...(settings.heroBanner || {}) },
        businessHours: settings.businessHours || [],
      });
    }
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await api.put('/settings', formData);
      if (res.data?.success) {
        setSuccessMsg('Business settings successfully updated!');
        fetchSettings();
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
        <h1 className="text-2xl font-black text-white">Business Settings & Branding</h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure business contact numbers, workshop address, GSTIN, business hours, and bilingual website copy.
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
        {/* Contact Information */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Direct Contact & Communication
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Business Phone (Incoming Calls) *
              </label>
              <input
                type="text"
                required
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Displayed in header, footer, and direct-call buttons.
              </span>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                WhatsApp Business Number *
              </label>
              <input
                type="text"
                required
                value={formData.whatsappNumber || ''}
                onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                All website WhatsApp buttons redirect to this number.
              </span>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Official Email
              </label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Google Maps Embed / Location Link
              </label>
              <input
                type="url"
                value={formData.googleMapsLink || ''}
                onChange={(e) => setFormData({ ...formData, googleMapsLink: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Workshop & Office Location
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Full Address (English) *
              </label>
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
              <label className="block text-slate-300 font-semibold mb-1">
                Full Address (Hindi)
              </label>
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

        {/* GST Details */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            GST & Taxation Settings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                GSTIN Number
              </label>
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
              <label className="block text-slate-300 font-semibold mb-1">
                Business Legal Name
              </label>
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
              <label className="block text-slate-300 font-semibold mb-1">
                Default GST Rate (%)
              </label>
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
