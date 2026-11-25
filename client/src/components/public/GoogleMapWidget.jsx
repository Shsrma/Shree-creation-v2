import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { useLanguage } from '../../context/LanguageContext';
import { buildGoogleMapsDirectionsUrl } from '../../utils/formatters';
import { MapPin, Navigation, ExternalLink } from 'lucide-react';

export const GoogleMapWidget = ({ compact = false }) => {
  const { settings } = useSettings();
  const { language } = useLanguage();

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const lat = settings?.location?.latitude || 26.9565;
  const lng = settings?.location?.longitude || 75.7448;
  const addressText =
    language === 'hi' && settings?.address?.fullAddressHi
      ? settings.address.fullAddressHi
      : settings?.address?.fullAddress ||
        '215-A, 200 Feet Bypass Road, Brij Mandal Colony, Jhotwara, Jaipur, Rajasthan, India – 302012';

  const directionsUrl = buildGoogleMapsDirectionsUrl(settings);
  const viewUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  // Google Maps Embed URL when API key is configured; otherwise standard public Google Maps query embed
  const embedSrc = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(addressText)}&center=${lat},${lng}&zoom=16`
    : `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div className={compact ? 'h-56 w-full bg-slate-950 relative' : 'h-72 sm:h-80 w-full bg-slate-950 relative'}>
        <iframe
          title="Shree Creation Jaipur Workshop Location"
          src={embedSrc}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/95 border-t border-slate-800">
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-start gap-2.5 text-xs text-slate-300 hover:text-amber-400 transition-colors group"
        >
          <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
          <span className="leading-relaxed">{addressText}</span>
        </a>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'दिशा-निर्देश' : 'Get Directions'}</span>
          </a>
          <a
            href={viewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3.5 py-2 rounded-xl text-xs border border-slate-700 inline-flex items-center gap-1.5 transition-colors"
          >
            <span>{language === 'hi' ? 'गूगल मैप्स' : 'View on Google Maps'}</span>
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
          </a>
        </div>
      </div>
    </div>
  );
};
