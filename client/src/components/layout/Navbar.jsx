import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { buildTelLink, buildWhatsAppLink, buildGoogleMapsDirectionsUrl } from '../../utils/formatters';
import {
  Phone,
  MessageCircle,
  Menu,
  X,
  Languages,
  ShieldCheck,
  Sparkles,
  MapPin,
} from 'lucide-react';

export const Navbar = ({ onOpenEnquiry }) => {
  const { language, toggleLanguage, t } = useLanguage();
  const { settings } = useSettings();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: t('home'), path: '/' },
    { name: t('products'), path: '/products' },
    { name: t('gallery'), path: '/gallery' },
    { name: language === 'hi' ? 'ऑर्डर ट्रैक करें' : 'Track Order', path: '/track-order' },
    { name: t('aboutUs'), path: '/about' },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path.split('?')[0]);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
      {/* Top Banner with phone & quick info */}
      <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700 text-slate-950 px-4 py-1 text-xs font-semibold flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            {language === 'hi' ? 'कस्टम एलईडी एवं लेजर कटिंग निर्माण' : 'Custom LED & Laser Cutting Fabrication'}
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline">
            GST: {settings.gst?.gstin || '08AAAAA0000A1Z5'}
          </span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href={buildGoogleMapsDirectionsUrl(settings)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:underline"
            title="View Workshop Location on Google Maps"
          >
            <MapPin className="w-3 h-3" />
            <span className="hidden sm:inline">{language === 'hi' ? 'जयपुर लोकेशन' : 'Jaipur Map'}</span>
          </a>
          <a
            href={buildTelLink(settings.phone)}
            className="flex items-center gap-1 hover:underline"
          >
            <Phone className="w-3 h-3" />
            {settings.phone || '+91 95490 04444'}
          </a>
          <button
            onClick={toggleLanguage}
            className="bg-slate-950 text-amber-400 hover:bg-slate-900 px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 transition-colors"
            title="Switch Language"
          >
            <Languages className="w-3 h-3" />
            {language === 'en' ? 'हिन्दी' : 'English'}
          </button>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 p-0.5 shadow-lg shadow-amber-500/20 group-hover:shadow-amber-500/40 transition-all">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <span className="font-extrabold text-xl text-amber-400 font-serif">SC</span>
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-amber-400 transition-colors">
                {language === 'hi' ? settings.businessNameHi || 'श्री क्रिएशन' : settings.businessName || 'Shree Creation'}
              </span>
              <p className="text-[11px] font-medium tracking-wider text-amber-500/90 uppercase">
                {t('tagline')}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                  isActive(link.path)
                    ? 'text-amber-400 bg-amber-500/10 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber || settings.phone,
                'Hello Shree Creation, I would like to inquire about custom signage and laser cutting.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600/90 hover:bg-emerald-600 text-white px-3.5 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-900/30 transition-all"
            >
              <MessageCircle className="w-4 h-4 fill-white/20" />
              <span>{t('whatsappChat')}</span>
            </a>

            <button
              onClick={onOpenEnquiry}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm shadow-md shadow-amber-500/20 hover:shadow-amber-500/40 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t('getQuote')}</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={onOpenEnquiry}
              className="bg-amber-500 text-slate-950 text-xs font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('getQuote')}</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900/95 border-b border-slate-800 px-4 pt-3 pb-6 space-y-3">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-base font-semibold ${
                  isActive(link.path)
                    ? 'text-amber-400 bg-amber-500/10'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2.5">
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber || settings.phone,
                'Hello Shree Creation, I would like to inquire about custom signage and laser cutting.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t('whatsappChat')}</span>
            </a>

            <a
              href={buildTelLink(settings.phone)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 text-sm border border-slate-700"
            >
              <Phone className="w-4 h-4 text-amber-400" />
              <span>{settings.phone || '+91 98765 43210'}</span>
            </a>

            <Link
              to="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center text-xs text-slate-500 hover:text-amber-400 pt-2 flex items-center justify-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('adminLogin')}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
