import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { buildTelLink, buildWhatsAppLink, buildGoogleMapsDirectionsUrl } from '../../utils/formatters';
import { GoogleMapWidget } from '../../components/public/GoogleMapWidget';
import {
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  MessageCircle,
  ExternalLink,
  Navigation,
} from 'lucide-react';

export const AboutContactPage = () => {
  const { language, t } = useLanguage();
  const { settings } = useSettings();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Intro */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'हमारे बारे में' : 'About Shree Creation'}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white">
            {language === 'hi' ? 'गुणवत्तापूर्ण साइनेज निर्माण में अग्रणी' : 'Pioneers in Signage & Precision Fabrication'}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {language === 'hi'
              ? settings.aboutUsHi ||
                'श्री क्रिएशन कस्टम साइनेज समाधानों का एक अग्रणी प्रदाता है। हम एलईडी बोर्ड, नियॉन लाइट्स, नेम प्लेट्स, लेजर कटिंग, एक्रिलिक लेटर्स और ग्लो साइन बोर्ड में विशेषज्ञ हैं।'
              : settings.aboutUs ||
                'Shree Creation is a premier signage and laser cutting workshop delivering precision crafted LED signboards, neon displays, acrylic channel letters, and architectural metal cutwork.'}
          </p>
        </div>

        {/* Capability Highlights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
            <div className="text-lg sm:text-xl font-black text-amber-400">CO2 & Fiber Laser</div>
            <div className="text-xs font-semibold text-slate-300">Precision Cutting & Engraving</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
            <div className="text-lg sm:text-xl font-black text-amber-400">LED & Neon</div>
            <div className="text-xs font-semibold text-slate-300">Custom Illuminated Signage</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
            <div className="text-lg sm:text-xl font-black text-amber-400">SS & Acrylic</div>
            <div className="text-xs font-semibold text-slate-300">3D Letters & Name Plates</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center space-y-2">
            <div className="text-lg sm:text-xl font-black text-amber-400">Jaipur Workshop</div>
            <div className="text-xs font-semibold text-slate-300">In-House Fabrication</div>
          </div>
        </div>

        {/* Contact and Business Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Contact Details Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Contact & Workshop Info</h2>
              <p className="text-xs text-slate-400 mt-1">
                Reach out directly via phone or WhatsApp for instant consultations and quotes.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <a
                href={buildGoogleMapsDirectionsUrl(settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 transition-colors group"
              >
                <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div>
                  <span className="font-bold text-white block mb-0.5">Workshop Address (Click for Directions)</span>
                  <span className="text-slate-300 leading-relaxed block group-hover:text-amber-400 transition-colors">
                    {language === 'hi' ? settings.address?.fullAddressHi : settings.address?.fullAddress}
                  </span>
                </div>
              </a>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <Phone className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block mb-0.5">Phone Call</span>
                  <a href={buildTelLink(settings.phone)} className="text-amber-400 font-bold hover:underline">
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <Mail className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block mb-0.5">Official Email</span>
                  <a href={`mailto:${settings.email}`} className="text-slate-300 hover:text-white">
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block mb-0.5">GST Registration</span>
                  <span className="text-slate-300">GSTIN: {settings.gst?.gstin || '08AAAAA0000A1Z5'}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber || settings.phone,
                  'Hello Shree Creation, I want to discuss a signage project.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-center flex items-center justify-center gap-2 text-xs shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>

              <a
                href={buildTelLink(settings.phone)}
                className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 rounded-xl text-center flex items-center justify-center gap-2 text-xs transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call Directly</span>
              </a>
            </div>
          </div>

          {/* Operating Hours Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">{t('workingHours')}</h2>
                <p className="text-xs text-slate-400 mt-1">Our fabrication workshop operates 7 days a week.</p>
              </div>
              <Clock className="w-8 h-8 text-amber-400/80" />
            </div>

            <div className="divide-y divide-slate-800 text-xs">
              {settings.businessHours?.map((bh, idx) => (
                <div key={idx} className="py-2.5 flex justify-between items-center">
                  <span className="font-semibold text-slate-300">
                    {language === 'hi' && bh.dayHi ? bh.dayHi : bh.day}
                  </span>
                  <span className={bh.isClosed ? 'text-rose-400 font-bold' : 'text-amber-400 font-medium'}>
                    {bh.isClosed ? 'Closed' : `${bh.open} – ${bh.close}`}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800">
              <a
                href={buildGoogleMapsDirectionsUrl(settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl text-center flex items-center justify-center gap-2 text-xs border border-slate-700 transition-colors"
              >
                <Navigation className="w-4 h-4 text-amber-400" />
                <span>Get Directions on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              </a>
            </div>
          </div>
        </div>

        {/* Dedicated Google Maps Section */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Find Us on Google Maps</h2>
          <GoogleMapWidget />
        </div>
      </div>
    </div>
  );
};
