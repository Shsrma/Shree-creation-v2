import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { EnquiryModal } from '../../components/public/EnquiryModal';
import { formatCurrency, buildWhatsAppLink, buildTelLink } from '../../utils/formatters';
import {
  ArrowLeft,
  MessageCircle,
  Phone,
  Sparkles,
  CheckCircle2,
  Layers,
  Palette,
  Ruler,
  ShieldCheck,
} from 'lucide-react';

export const ProductDetailsPage = () => {
  const { idOrSlug } = useParams();
  const { language, t } = useLanguage();
  const { settings } = useSettings();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/products/${idOrSlug}`)
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          setProduct(res.data.data);
          setActiveImageIdx(0);
          document.title = `${res.data.data.seoTitle || res.data.data.name} | Shree Creation Jaipur`;
        } else {
          setError('Product not found');
        }
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Product not found');
      })
      .finally(() => setLoading(false));
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 py-20 px-4 text-center space-y-4">
        <h1 className="text-2xl font-bold text-white">{error || 'Product not found'}</h1>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-amber-400 hover:underline text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products</span>
        </Link>
      </div>
    );
  }

  const title = language === 'hi' && product.nameHi ? product.nameHi : product.name;
  const description = language === 'hi' && product.descriptionHi ? product.descriptionHi : product.description;
  const material = language === 'hi' && product.materialHi ? product.materialHi : product.material;
  const images = product.images?.length > 0 ? product.images : [];
  const activeImage = images[activeImageIdx]?.url || '';

  const priceText = () => {
    if (product.priceDisplay === 'starting') return `${t('startingFrom')} ${formatCurrency(product.startingPrice)}`;
    if (product.priceDisplay === 'fixed') return formatCurrency(product.fixedPrice);
    return t('contactForPrice');
  };

  const whatsappMsg = `Hello Shree Creation, I am interested in *${product.name}*. Please share pricing and customization details.`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'hi' ? 'सभी उत्पादों पर वापस जाएं' : 'Back to All Products'}</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Multi-image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={images[activeImageIdx]?.alt || title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-slate-600 text-xs">No product image uploaded</div>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-2.5">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                      activeImageIdx === idx
                        ? 'border-amber-500 scale-105'
                        : 'border-slate-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt={img.alt || `${title} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Specs & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              {product.category && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold mb-3">
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {language === 'hi' && product.category.nameHi
                      ? product.category.nameHi
                      : product.category.name}
                  </span>
                </span>
              )}
              <h1 className="text-2xl sm:text-4xl font-black text-white">{title}</h1>
              {language === 'en' && product.nameHi && (
                <p className="text-sm text-amber-400/90 mt-1">{product.nameHi}</p>
              )}
              <div className="mt-4 text-2xl font-black text-amber-400">{priceText()}</div>
              <p className="text-[11px] text-slate-500 mt-1">
                Final pricing, customisation, and delivery charges are confirmed by Shree Creation. No Cash on Delivery.
              </p>
            </div>

            {description && (
              <div className="text-sm text-slate-300 leading-relaxed border-t border-slate-800 pt-4">
                {description}
              </div>
            )}

            {/* Specifications */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
              {material && (
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block">{t('material')}</span>
                    <span className="text-white font-semibold">{material}</span>
                  </div>
                </div>
              )}

              {product.colors?.length > 0 && (
                <div className="flex items-start gap-3">
                  <Palette className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block mb-1.5">{t('colorOptions')}</span>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((c, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-200"
                        >
                          {c.hexCode && (
                            <span
                              className="w-3 h-3 rounded-full border border-slate-600"
                              style={{ backgroundColor: c.hexCode }}
                            ></span>
                          )}
                          <span>{language === 'hi' && c.nameHi ? c.nameHi : c.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {product.sizes?.length > 0 && (
                <div className="flex items-start gap-3">
                  <Ruler className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block mb-1.5">{t('sizes')}</span>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((s, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-200"
                        >
                          {s.label} {s.dimensions ? `(${s.dimensions})` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {product.customizationOptions?.length > 0 && (
                <div className="pt-2 border-t border-slate-800 space-y-1.5">
                  <span className="text-slate-400 block">Customisation Options</span>
                  {product.customizationOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={buildWhatsAppLink(settings.whatsappNumber || settings.phone, whatsappMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 px-5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('orderViaWhatsApp')}</span>
              </a>

              <button
                onClick={() => setEnquiryOpen(true)}
                className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-3.5 px-5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t('getQuote')}</span>
              </button>

              <a
                href={buildTelLink(settings.phone)}
                className="bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3.5 px-5 rounded-xl text-sm flex items-center justify-center gap-2 border border-slate-700"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                <span>{t('callNow')}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        initialData={{
          productName: product.name,
          category: product.category?._id || '',
          material: product.material || '',
        }}
      />
    </div>
  );
};
