import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { buildTelLink, buildWhatsAppLink } from '../../utils/formatters';
import { Phone, MessageCircle } from 'lucide-react';

export const FloatingActions = ({ onOpenEnquiry }) => {
  const { settings } = useSettings();

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 pointer-events-auto">
      {/* Quick Direct Call Button */}
      <a
        href={buildTelLink(settings.phone)}
        className="w-12 h-12 rounded-full bg-slate-900 border border-slate-700 text-amber-400 flex items-center justify-center shadow-lg hover:scale-110 hover:bg-slate-800 transition-all group"
        title="Direct Call"
        aria-label="Direct Call"
      >
        <Phone className="w-5 h-5 group-hover:rotate-12 transition-transform" />
      </a>

      {/* Quick WhatsApp Button */}
      <a
        href={buildWhatsAppLink(
          settings.whatsappNumber || settings.phone,
          'Hello Shree Creation, I want to inquire about custom signage/laser cutting services.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-xl shadow-emerald-950/40 hover:scale-110 transition-all relative group"
        title="Chat on WhatsApp"
        aria-label="Chat on WhatsApp"
      >
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-300"></span>
        </span>
        <MessageCircle className="w-7 h-7 fill-white/20" />
      </a>
    </div>
  );
};
