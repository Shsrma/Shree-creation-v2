import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppLink } from '../../utils/formatters';
import {
  X,
  Sparkles,
  Upload,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export const EnquiryModal = ({ isOpen, onClose, initialData = {} }) => {
  const { language, t } = useLanguage();
  const { settings } = useSettings();

  const [formData, setFormData] = useState({
    customerName: '',
    mobileNumber: '',
    email: '',
    category: initialData.category || '',
    dimensions: initialData.dimensions || '',
    material: initialData.material || '',
    color: '',
    quantity: 1,
    description: initialData.productName ? `Inquiring about ${initialData.productName}` : '',
  });

  const [categories, setCategories] = useState([]);
  const [referenceImages, setReferenceImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    api
      .get('/categories?active=true')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data)) {
          setCategories(res.data.data);
          setFormData((prev) => ({
            ...prev,
            category: prev.category || initialData.category || res.data.data[0]?._id || '',
          }));
        }
      })
      .catch(() => {});
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setErrorMsg('');

    const data = new FormData();
    for (let i = 0; i < files.length; i++) {
      data.append('images', files[i]);
    }

    try {
      const res = await api.post('/upload/reference', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success && res.data?.data) {
        setReferenceImages((prev) => [...prev, ...res.data.data]);
      }
    } catch (err) {
      console.warn('Image upload error:', err);
      setErrorMsg('Could not upload image directly. You can still submit and send photos on WhatsApp.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.customerName.trim() || !formData.mobileNumber.trim()) {
      setErrorMsg('Please enter your name and mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        referenceImages,
      };

      const res = await api.post('/enquiries', payload);
      if (res.data?.success) {
        setSubmitted(true);
      } else {
        setErrorMsg(res.data?.message || 'Failed to submit enquiry.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'An error occurred while submitting.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppRedirect = () => {
    const msg = [
      `*New Enquiry for Shree Creation*`,
      `Name: ${formData.customerName || 'Customer'}`,
      `Mobile: ${formData.mobileNumber || 'Not provided'}`,
      formData.category ? `Category: ${formData.category}` : '',
      formData.dimensions ? `Size: ${formData.dimensions}` : '',
      formData.material ? `Material: ${formData.material}` : '',
      formData.quantity > 1 ? `Qty: ${formData.quantity}` : '',
      formData.description ? `Notes: ${formData.description}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const link = buildWhatsAppLink(settings.whatsappNumber || settings.phone, msg);
    window.open(link, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 sm:p-8 relative shadow-2xl my-8">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white">
              {language === 'hi' ? 'पूछताछ दर्ज हो गई है!' : 'Enquiry Received!'}
            </h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              {t('enquirySuccess')}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleWhatsAppRedirect}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat Now on WhatsApp</span>
              </button>
              <button
                onClick={onClose}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-5 py-2.5 rounded-xl text-sm font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'निःशुल्क कोटेशन' : 'Fast & Free Quote'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                {t('enquiryFormTitle')}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {t('enquiryFormSubtitle')}
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    {t('yourName')} *
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    required
                    value={formData.customerName}
                    onChange={handleChange}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    {t('mobileNumber')} *
                  </label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    required
                    value={formData.mobileNumber}
                    onChange={handleChange}
                    placeholder="e.g. 9876543210"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  {t('selectCategory')} *
                </label>
                <select
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="">-- Select Category --</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {language === 'hi' && cat.nameHi ? cat.nameHi : cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    {t('sizeDimensionPrompt')}
                  </label>
                  <input
                    type="text"
                    name="dimensions"
                    value={formData.dimensions}
                    onChange={handleChange}
                    placeholder="e.g. 3 x 2 feet"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    {t('materialPrompt')}
                  </label>
                  <input
                    type="text"
                    name="material"
                    value={formData.material}
                    onChange={handleChange}
                    placeholder="e.g. Acrylic / Neon / SS / Brass"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  {t('descriptionNotes')}
                </label>
                <textarea
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell us what text you want, colors, installation type, etc."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                ></textarea>
              </div>

              {/* Reference Image Upload */}
              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  {t('uploadReference')} (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg transition-colors">
                    <Upload className="w-4 h-4 text-amber-400" />
                    <span>{uploading ? 'Uploading...' : 'Choose File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  {referenceImages.length > 0 && (
                    <span className="text-emerald-400 font-medium">
                      ✓ {referenceImages.length} image(s) uploaded
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-2.5 rounded-xl text-sm transition-all shadow-md shadow-amber-500/20 disabled:opacity-50"
                >
                  {submitting ? t('submitting') : t('submitEnquiry')}
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppRedirect}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send via WhatsApp</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
