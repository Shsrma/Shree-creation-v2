import React, { useEffect, useRef, useState } from 'react';
import { MapPin, RotateCcw, Navigation, Search, ExternalLink } from 'lucide-react';

export const AdminLocationPicker = ({ formData, setFormData, savedSettings }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const mapContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);

  const lat = Number(formData.location?.latitude ?? 26.9565);
  const lng = Number(formData.location?.longitude ?? 75.7448);

  const updateCoordinates = (newLat, newLng, newAddress = null) => {
    setFormData((prev) => {
      const nextAddress = newAddress || prev.address?.fullAddress || '';
      const dest = nextAddress
        ? encodeURIComponent(nextAddress)
        : `${newLat},${newLng}`;
      const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
      return {
        ...prev,
        googleMapsLink: dirUrl,
        address: newAddress
          ? { ...(prev.address || {}), fullAddress: newAddress }
          : prev.address,
        location: {
          ...(prev.location || {}),
          latitude: Number(newLat.toFixed(6)),
          longitude: Number(newLng.toFixed(6)),
          googleMapsUrl: dirUrl,
        },
      };
    });
  };

  useEffect(() => {
    if (!apiKey || !mapContainerRef.current) return;

    const initMap = () => {
      if (!window.google?.maps) return;
      const center = { lat, lng };
      const map = new window.google.maps.Map(mapContainerRef.current, {
        center,
        zoom: 16,
      });
      const marker = new window.google.maps.Marker({
        position: center,
        map,
        draggable: true,
      });

      marker.addListener('dragend', (e) => {
        updateCoordinates(e.latLng.lat(), e.latLng.lng());
      });

      map.addListener('click', (e) => {
        marker.setPosition(e.latLng);
        updateCoordinates(e.latLng.lat(), e.latLng.lng());
      });

      if (searchInputRef.current && window.google.maps.places) {
        const autocomplete = new window.google.maps.places.Autocomplete(searchInputRef.current);
        autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace();
          if (place.geometry?.location) {
            const pLat = place.geometry.location.lat();
            const pLng = place.geometry.location.lng();
            map.setCenter({ lat: pLat, lng: pLng });
            marker.setPosition({ lat: pLat, lng: pLng });
            updateCoordinates(pLat, pLng, place.formatted_address || null);
          }
        });
      }

      mapInstanceRef.current = map;
      markerRef.current = marker;
      setMapsLoaded(true);
    };

    if (window.google?.maps) {
      initMap();
      return;
    }

    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      existingScript.addEventListener('load', initMap);
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.onload = initMap;
    document.head.appendChild(script);
  }, [apiKey]);

  const handleResetToSaved = () => {
    if (!savedSettings) return;
    setFormData((prev) => ({
      ...prev,
      address: { ...(savedSettings.address || {}) },
      googleMapsLink: savedSettings.googleMapsLink || '',
      location: { ...(savedSettings.location || {}) },
    }));
    if (mapInstanceRef.current && markerRef.current && savedSettings.location) {
      const pos = {
        lat: Number(savedSettings.location.latitude || 26.9565),
        lng: Number(savedSettings.location.longitude || 75.7448),
      };
      mapInstanceRef.current.setCenter(pos);
      markerRef.current.setPosition(pos);
    }
  };

  const previewUrl =
    formData.location?.googleMapsUrl ||
    formData.googleMapsLink ||
    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-400" />
            <span>Location Management & Google Maps</span>
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Set workshop coordinates and Google Maps directions link shown across the public site.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetToSaved}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Saved</span>
          </button>
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Preview Directions</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Coordinates & Maps URL */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Latitude</label>
          <input
            type="number"
            step="any"
            value={lat}
            onChange={(e) => updateCoordinates(Number(e.target.value), lng)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Longitude</label>
          <input
            type="number"
            step="any"
            value={lng}
            onChange={(e) => updateCoordinates(lat, Number(e.target.value))}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Google Maps Directions URL</label>
          <input
            type="url"
            value={formData.location?.googleMapsUrl || formData.googleMapsLink || ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                googleMapsLink: e.target.value,
                location: { ...(formData.location || {}), googleMapsUrl: e.target.value },
              })
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white text-xs"
          />
        </div>
      </div>

      {/* Interactive Map Picker or Fallback Embed Preview */}
      {apiKey ? (
        <div className="space-y-2">
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search address with Google Places Autocomplete..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-white text-xs"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>
          <div
            ref={mapContainerRef}
            className="w-full h-64 rounded-xl border border-slate-800 bg-slate-950"
          />
          {!mapsLoaded && (
            <p className="text-[11px] text-slate-500">Loading interactive Google Map picker...</p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="w-full h-56 rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
            <iframe
              title="Location Preview"
              src={`https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Interactive draggable Google Maps pin & Places Autocomplete activate automatically when <code className="text-amber-400">VITE_GOOGLE_MAPS_API_KEY</code> is set in <code className="text-amber-400">client/.env</code>. Directions links and map preview remain fully functional without an API key.
          </p>
        </div>
      )}
    </div>
  );
};
