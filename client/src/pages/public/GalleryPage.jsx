import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { Sparkles, X, Eye } from 'lucide-react';

export const GalleryPage = () => {
  const { language, t } = useLanguage();
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    api
      .get('/gallery')
      .then((res) => {
        if (res.data?.success && res.data?.data?.length > 0) {
          setGalleryItems(res.data.data);
        } else {
          // Mock initial gallery showcase
          setGalleryItems([
            {
              _id: 'g1',
              title: '3D Gold Acrylic Letters for Corporate Office',
              titleHi: 'कॉर्पोरेट कार्यालय के लिए 3D गोल्ड एक्रिलिक लेटर्स',
              image: { url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80' },
              description: 'CNC cut brass gold titanium finish letters mounted with backlit warm-white LED halo effect.',
            },
            {
              _id: 'g2',
              title: 'Custom Pink & Cyan Neon Light Art',
              titleHi: 'कस्टम पिंक एवं सियान नियॉन लाइट आर्ट',
              image: { url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80' },
              description: 'High-flex silicone neon artwork designed for modern cafe interior.',
            },
            {
              _id: 'g3',
              title: 'Laser Cut SS Geometric Facade Panel',
              titleHi: 'लेजर कट एसएस ज्योमेट्रिक फसाड पैनल',
              image: { url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80' },
              description: 'CNC fiber laser cut 3mm stainless steel jali for luxury home entrance.',
            },
            {
              _id: 'g4',
              title: 'Waterproof Outdoor LED Signboard',
              titleHi: 'वाटरप्रूफ आउटडोर एलईडी साइनबोर्ड',
              image: { url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80' },
              description: 'Commercial 15ft storefront board installed with high brightness modules.',
            },
          ]);
        }
      })
      .catch((err) => console.warn(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Completed Works</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            {t('ourRecentWork')}
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Real photos of signage, nameplates, neon displays, and laser cut architectural pieces manufactured in our factory.
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-sm text-slate-400">Loading gallery...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryItems.map((item) => (
              <div
                key={item._id}
                onClick={() => setSelectedImage(item)}
                className="group relative bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer shadow-lg hover:border-amber-500/50 transition-all duration-300"
              >
                <img
                  src={item.image?.url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"></div>

                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
                    {language === 'hi' && item.titleHi ? item.titleHi : item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-slate-300 mt-1 line-clamp-1">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/80 backdrop-blur-md flex items-center justify-center text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Eye className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden relative shadow-2xl"
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-950/80 text-white flex items-center justify-center hover:bg-amber-500 hover:text-slate-950 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={selectedImage.image?.url}
              alt={selectedImage.title}
              className="w-full max-h-[70vh] object-contain bg-slate-950"
            />

            <div className="p-6">
              <h3 className="text-lg font-bold text-white">
                {language === 'hi' && selectedImage.titleHi ? selectedImage.titleHi : selectedImage.title}
              </h3>
              {selectedImage.description && (
                <p className="text-xs text-slate-400 mt-1">
                  {selectedImage.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
