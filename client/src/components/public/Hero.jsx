import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppLink } from '../../utils/formatters';
import {
  Sparkles,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  Zap,
} from 'lucide-react';

export const Hero = ({ onOpenEnquiry }) => {
  const { language, t } = useLanguage();
  const { settings } = useSettings();

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 pt-10 pb-20 lg:pt-16 lg:pb-28">
      {/* Background Decorative Laser Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-amber-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute top-1/3 right-10 w-[400px] h-[300px] bg-rose-500/10 blur-[130px] rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 text-amber-400 text-xs font-bold shadow-lg">
              <Zap className="w-3.5 h-3.5 fill-amber-400" />
              <span>
                {language === 'hi'
                  ? 'अग्रणी साइनेज एवं लेजर कटिंग निर्माण'
                  : 'Premier Signage & CNC Laser Cutting'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
              {language === 'hi' ? (
                <>
                  प्रीमियम <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500">एलईडी बोर्ड</span>, नियॉन एवं <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-400">लेजर कटिंग</span>
                </>
              ) : (
                <>
                  Illuminating Brands With <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500">Custom LED</span> & <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-400">Laser Signage</span>
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              {language === 'hi'
                ? settings.websiteDescriptionHi || t('heroSubtitle')
                : settings.websiteDescription || t('heroSubtitle')}
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button
                onClick={onOpenEnquiry}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold px-7 py-3.5 rounded-xl text-base shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                <span>{t('getQuote')}</span>
              </button>

              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber || settings.phone,
                  'Hello Shree Creation, I would like to inquire about your custom signage, LED boards, and laser cutting services.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600/90 hover:bg-emerald-600 text-white font-bold px-7 py-3.5 rounded-xl text-base shadow-md shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle className="w-5 h-5 fill-white/20" />
                <span>{t('whatsappChat')}</span>
              </a>

              <Link
                to="/products"
                className="bg-slate-800/80 hover:bg-slate-700 text-white font-semibold px-6 py-3.5 rounded-xl text-base border border-slate-700 flex items-center justify-center gap-2 transition-colors"
              >
                <span>{t('exploreCatalog')}</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </Link>
            </div>

            {/* Quick credibility bullet points */}
            <div className="pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs text-slate-400">
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>100% Customized Sizes</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Direct Factory Pricing</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start col-span-2 sm:col-span-1">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Pan-India Safe Delivery</span>
              </div>
            </div>
          </div>

          {/* Right Visual Banner / Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md rounded-3xl overflow-hidden border border-slate-700/80 bg-slate-900/60 p-3 shadow-2xl">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80"
                  alt="Neon and Signage Craftsmanship"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                
                <div className="absolute bottom-4 left-4 right-4 bg-slate-950/80 backdrop-blur-md p-4 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-amber-400 font-bold uppercase tracking-wider">
                      CNC & Laser Accuracy
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded">
                      In-House Factory
                    </span>
                  </div>
                  <h4 className="text-white font-bold text-sm mt-1">
                    Precision Acrylic, SS, Brass & Wood Cutting
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
