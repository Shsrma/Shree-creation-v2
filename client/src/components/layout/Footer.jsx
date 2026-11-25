import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { buildTelLink, buildWhatsAppLink, buildGoogleMapsDirectionsUrl } from '../../utils/formatters';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  Navigation,
} from 'lucide-react';

export const Footer = () => {
  const { language, t } = useLanguage();
  const { settings } = useSettings();

  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 p-0.5">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <span className="font-extrabold text-lg text-amber-400 font-serif">SC</span>
                </div>
              </div>
              <div>
                <span className="text-xl font-bold text-white">
                  {language === 'hi' ? settings.businessNameHi : settings.businessName}
                </span>
                <p className="text-[10px] text-amber-400 tracking-wider uppercase font-semibold">
                  {t('tagline')}
                </p>
              </div>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              {language === 'hi'
                ? settings.websiteDescriptionHi || 'व्यवसायों और घरों के लिए प्रीमियम कस्टम साइनेज और लेजर कटिंग समाधान।'
                : settings.websiteDescription || 'Premium custom signage and precision laser cutting solutions for commercial and residential requirements.'}
            </p>

            <div className="pt-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>GSTIN: {settings.gst?.gstin || '08AAAAA0000A1Z5'}</span>
              </div>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{t('popularCategories')}</span>
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/products?category=led-boards" className="hover:text-amber-400 transition-colors">
                  LED Acrylic Sign Boards
                </Link>
              </li>
              <li>
                <Link to="/products?category=neon-lights" className="hover:text-amber-400 transition-colors">
                  Custom Neon Lights & Flex
                </Link>
              </li>
              <li>
                <Link to="/products?category=laser-cutting" className="hover:text-amber-400 transition-colors">
                  Precision Laser Cutting & CNC
                </Link>
              </li>
              <li>
                <Link to="/products?category=ss-name-plates" className="hover:text-amber-400 transition-colors">
                  Stainless Steel & Brass Nameplates
                </Link>
              </li>
              <li>
                <Link to="/products?category=3d-letters" className="hover:text-amber-400 transition-colors">
                  3D Acrylic & Metal Channel Letters
                </Link>
              </li>
              <li>
                <Link to="/products?category=glow-sign-boards" className="hover:text-amber-400 transition-colors">
                  Glow Sign & Backlit Boards
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4">
              {t('workshopAddress')}
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <a
                  href={buildGoogleMapsDirectionsUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 transition-colors"
                >
                  {language === 'hi' ? settings.address?.fullAddressHi : settings.address?.fullAddress}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <a href={buildTelLink(settings.phone)} className="hover:text-amber-400 transition-colors">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-amber-400 transition-colors">
                  {settings.email}
                </a>
              </li>
              <li>
                <a
                  href={buildGoogleMapsDirectionsUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-amber-400 hover:underline font-bold text-[11px]"
                >
                  <Navigation className="w-3 h-3" />
                  <span>Get Directions on Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Business Hours & Admin */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>{t('workingHours')}</span>
            </h4>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span>Mon – Sat:</span>
                <span className="text-white font-medium">9:00 AM – 9:00 PM</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span>Sunday:</span>
                <span className="text-amber-400 font-medium">10:00 AM – 7:00 PM</span>
              </div>
              <p className="text-[11px] text-slate-500 pt-2">
                Factory orders processed 6 days a week with pan-India courier dispatch.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-900">
              <Link
                to="/admin/login"
                className="text-xs text-slate-500 hover:text-amber-400 transition-colors inline-flex items-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Login</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4 text-slate-400">
            <Link to="/track-order" className="hover:text-amber-400 transition-colors">Track Order</Link>
            <Link to="/enquiry" className="hover:text-amber-400 transition-colors">Custom Enquiry</Link>
            <Link to="/privacy-policy" className="hover:text-amber-400 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-amber-400 transition-colors">Terms & Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
