import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { Hero } from '../../components/public/Hero';
import { ProductCard } from '../../components/public/ProductCard';
import { EnquiryModal } from '../../components/public/EnquiryModal';
import { buildWhatsAppLink, buildTelLink } from '../../utils/formatters';
import {
  Sparkles,
  ArrowRight,
  Zap,
  ShieldCheck,
  Truck,
  Palette,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  ExternalLink,
} from 'lucide-react';

const mockCategories = [
  { id: '1', name: 'LED Boards', nameHi: 'एलईडी बोर्ड', slug: 'led-boards', icon: '💡', desc: 'Ultra-bright weather-proof backlit signage' },
  { id: '2', name: 'Neon Lights', nameHi: 'नियॉन लाइट्स', slug: 'neon-lights', icon: '✨', desc: 'Custom flex neon art for cafes, events, and rooms' },
  { id: '3', name: 'Laser Cutting', nameHi: 'लेजर कटिंग', slug: 'laser-cutting', icon: '⚡', desc: 'Sub-millimeter CNC cutting for SS, MDF & Acrylic' },
  { id: '4', name: 'SS Name Plates', nameHi: 'एसएस नेम प्लेट्स', slug: 'ss-name-plates', icon: '🏛️', desc: 'Rust-proof brushed stainless steel plates' },
  { id: '5', name: 'Acrylic Letters', nameHi: 'एक्रिलिक लेटर्स', slug: 'acrylic-letters', icon: '🔤', desc: 'Laser cut 3D acrylic letters with LED profile' },
  { id: '6', name: 'Glow Sign Boards', nameHi: 'ग्लो साइन बोर्ड्स', slug: 'glow-sign-boards', icon: '🌟', desc: 'Commercial storefront lighted flex boards' },
];

export const HomePage = () => {
  const { language, t } = useLanguage();
  const { settings } = useSettings();

  const [categories, setCategories] = useState(mockCategories);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    // Fetch categories
    api
      .get('/categories?active=true')
      .then((res) => {
        if (res.data?.success && res.data?.data?.length > 0) {
          setCategories(res.data.data);
        }
      })
      .catch((err) => console.warn('Could not load categories:', err.message));

    // Fetch featured products
    api
      .get('/products?featured=true&limit=6')
      .then((res) => {
        if (res.data?.success && res.data?.data?.length > 0) {
          setFeaturedProducts(res.data.data);
        } else {
          // Fallback initial products if database empty
          setFeaturedProducts([
            {
              _id: 'p1',
              name: 'Custom LED Acrylic Glow Sign Board',
              nameHi: 'कस्टम एलईडी एक्रिलिक ग्लो साइन बोर्ड',
              description: 'Commercial outdoor storefront board with IP67 Samsung LED modules and weatherproof transformer.',
              priceDisplay: 'starting',
              startingPrice: 4500,
              material: 'Cast Acrylic & MS Frame',
              isFeatured: true,
              images: [{ url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80' }],
            },
            {
              _id: 'p2',
              name: 'Personalized Flex Neon Name Sign',
              nameHi: 'कस्टम फ्लेक्स नियॉन नेम साइन',
              description: 'Vibrant neon light sign mounted on transparent 5mm acrylic sheet with 12V adapter.',
              priceDisplay: 'starting',
              startingPrice: 2200,
              material: 'Silicone Neon Flex & Clear Acrylic',
              isFeatured: true,
              images: [{ url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80' }],
            },
            {
              _id: 'p3',
              name: 'SS 304 Titanium Gold Mirror Nameplate',
              nameHi: 'एसएस 304 टाइटेनियम गोल्ड नेमप्लेट',
              description: 'Premium laser cut stainless steel residential plate with embossed lettering and studs.',
              priceDisplay: 'fixed',
              fixedPrice: 3200,
              material: 'Grade 304 Stainless Steel',
              isFeatured: true,
              images: [{ url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80' }],
            },
          ]);
        }
      })
      .catch((err) => {
        console.warn('Could not load products:', err.message);
      })
      .finally(() => setLoadingProducts(false));
  }, []);

  const handleOpenProductEnquiry = (prod) => {
    setSelectedProduct(prod);
    setEnquiryModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero Section */}
      <Hero onOpenEnquiry={() => { setSelectedProduct(null); setEnquiryModalOpen(true); }} />

      {/* Featured Categories Grid */}
      <section className="py-16 bg-slate-900/50 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Our Specialties</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                {t('popularCategories')}
              </h2>
            </div>
            <Link
              to="/products"
              className="text-amber-400 hover:text-amber-300 text-sm font-semibold inline-flex items-center gap-1 group"
            >
              <span>{t('viewAllProducts')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat._id || cat.id || cat.slug}
                to={`/products?category=${cat.slug || cat.name}`}
                className="group bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 text-center flex flex-col items-center justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10"
              >
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  {cat.icon || '✨'}
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
                  {language === 'hi' && cat.nameHi ? cat.nameHi : cat.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Showcase */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                <Zap className="w-3.5 h-3.5 fill-amber-400" />
                <span>Precision Craftsmanship</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-white">
                {language === 'hi' ? 'विशेष प्रदर्शित उत्पाद' : 'Featured Signage & Laser Work'}
              </h2>
            </div>
            <Link
              to="/products"
              className="bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>{t('viewAllProducts')}</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((prod) => (
              <ProductCard
                key={prod._id}
                product={prod}
                onSelect={(p) => handleOpenProductEnquiry(p)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-slate-900/60 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              {t('whyChooseUs')}
            </h2>
            <p className="text-sm text-slate-400 mt-3">
              Direct factory manufacturing with advanced CO2 laser cutters, fiber metal lasers, and high-intensity IP67 LEDs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">{t('laserPrecision')}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{t('laserPrecisionDesc')}</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">{t('weatherProof')}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{t('weatherProofDesc')}</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">{t('fastDelivery')}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{t('fastDeliveryDesc')}</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                <Palette className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">{t('customDesign')}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{t('customDesignDesc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Workshop Location & Direct Contact */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Visit Our Workshop
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">
                    {language === 'hi' ? 'सीधे कारखाने में संपर्क करें' : 'Talk Directly With Our Fabricators'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                    Have architectural drawings or custom signage dimensions? Call our master fabricator or drop in to see physical material samples.
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span className="text-slate-300">
                      {language === 'hi' ? settings.address?.fullAddressHi : settings.address?.fullAddress}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                    <a href={buildTelLink(settings.phone)} className="text-white font-bold hover:underline">
                      {settings.phone}
                    </a>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-slate-300">Mon - Sat: 9:00 AM - 9:00 PM</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-4">
                  <a
                    href={buildWhatsAppLink(
                      settings.whatsappNumber || settings.phone,
                      'Hello Shree Creation, I want to discuss a custom sign board project.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl text-sm flex items-center gap-2 shadow-lg"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Enquiry</span>
                  </a>

                  <a
                    href={buildTelLink(settings.phone)}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-6 py-3 rounded-xl text-sm flex items-center gap-2 border border-slate-700"
                  >
                    <Phone className="w-4 h-4 text-amber-400" />
                    <span>Call Now</span>
                  </a>
                </div>
              </div>

              {/* Map or Visual */}
              <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 aspect-[16/10] flex items-center justify-center p-4 text-center">
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center mx-auto">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <h4 className="text-white font-bold text-sm">
                    {settings.businessName}
                  </h4>
                  <p className="text-xs text-slate-400 max-w-xs">
                    {settings.address?.city}, {settings.address?.state} {settings.address?.pinCode}
                  </p>
                  {settings.googleMapsLink && (
                    <a
                      href={settings.googleMapsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:underline font-bold"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        initialData={
          selectedProduct
            ? {
                productName: selectedProduct.name,
                material: selectedProduct.material,
              }
            : {}
        }
      />
    </div>
  );
};
