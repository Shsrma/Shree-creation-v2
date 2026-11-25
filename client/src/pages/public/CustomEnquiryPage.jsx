import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppLink } from '../../utils/formatters';
import { Sparkles, Upload, MessageCircle, CheckCircle2, AlertCircle } from 'lucide-react';

export const CustomEnquiryPage = () => {
  const { language, t } = useLanguage();
  const { settings } = useSettings();

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    customerName: '',
    mobileNumber: '',
    email: '',
    category: '',
    dimensions: '',
    material: '',
    quantity: 1,
    description: '',
  });
  const [referenceImages, setReferenceImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api
      .get('/categories?active=true')
      .then((res) => {
        if (res.data?.success && res.data.data?.length > 0) {
          setCategories(res.data.data);
          setFormData((prev) => ({ ...prev, category: prev.category || res.data.data[0]._id }));
        }
      })
      .catch(() => {});
  }, []);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    if (files.length === 0) return;

    setUploading(true);
    setErrorMsg('');
    const data = new FormData();
    files.forEach((f) => data.append('images', f));

    try {
      const res = await api.post('/upload/reference', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success && res.data?.data) {
        setReferenceImages((prev) => [...prev, ...res.data.data].slice(0, 5));
      }
    } catch {
      setErrorMsg('Image upload failed. You can still submit your enquiry and share photos on WhatsApp.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await api.post('/enquiries', { ...formData, referenceImages });
      if (res.data?.success) {
        setSubmittedEnquiry(res.data.data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-14 px-4">
      <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'कस्टम साइनेज पूछताछ' : 'Custom Signage Enquiry'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{t('enquiryFormTitle')}</h1>
          <p className="text-xs text-slate-400 mt-2">{t('enquiryFormSubtitle')}</p>
        </div>

        {submittedEnquiry ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white">
              Enquiry Submitted ({submittedEnquiry.enquiryNumber})
            </h2>
            <p className="text-xs text-slate-400">{t('enquirySuccess')}</p>
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber || settings.phone,
                `Hello Shree Creation, I submitted Enquiry ${submittedEnquiry.enquiryNumber} (${formData.customerName}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Follow Up on WhatsApp</span>
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{t('yourName')} *</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{t('mobileNumber')} *</label>
                <input
                  type="tel"
                  required
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{t('selectCategory')} *</label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                >
                  <option value="">-- Select Category --</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {language === 'hi' && c.nameHi ? c.nameHi : c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{t('sizeDimensionPrompt')}</label>
                <input
                  type="text"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  placeholder="e.g. 4ft x 2ft"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{t('materialPrompt')}</label>
                <input
                  type="text"
                  value={formData.material}
                  onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                  placeholder="Acrylic / SS / Neon"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{t('quantity')}</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">{t('descriptionNotes')}</label>
              <textarea
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
              ></textarea>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {t('uploadReference')} (Max 5 images)
              </label>
              <label className="cursor-pointer inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2.5 rounded-xl">
                <Upload className="w-4 h-4 text-amber-400" />
                <span>{uploading ? 'Uploading...' : 'Select Photos'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              {referenceImages.length > 0 && (
                <span className="ml-3 text-emerald-400 font-semibold">
                  {referenceImages.length}/5 uploaded
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3.5 rounded-xl text-sm shadow-lg"
            >
              {submitting ? t('submitting') : t('submitEnquiry')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
