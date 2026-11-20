import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const defaultSettings = {
  businessName: 'Shree Creation',
  businessNameHi: 'श्री क्रिएशन',
  phone: '+91 98765 43210',
  whatsappNumber: '+91 98765 43210',
  email: 'info@shreecreation.com',
  address: {
    street: 'Plot No. 12, Industrial Area, Phase 2',
    area: 'Signage Market',
    city: 'Jaipur',
    state: 'Rajasthan',
    pinCode: '302013',
    country: 'India',
    fullAddress: 'Plot No. 12, Industrial Area, Phase 2, Signage Market, Jaipur, Rajasthan 302013',
    fullAddressHi: 'प्लॉट नं. 12, इंडस्ट्रियल एरिया, फेज 2, साइनेज मार्केट, जयपुर, राजस्थान 302013',
  },
  googleMapsLink: 'https://maps.google.com',
  businessHours: [
    { day: 'Monday', dayHi: 'सोमवार', open: '09:00', close: '21:00', isClosed: false },
    { day: 'Tuesday', dayHi: 'मंगलवार', open: '09:00', close: '21:00', isClosed: false },
    { day: 'Wednesday', dayHi: 'बुधवार', open: '09:00', close: '21:00', isClosed: false },
    { day: 'Thursday', dayHi: 'गुरुवार', open: '09:00', close: '21:00', isClosed: false },
    { day: 'Friday', dayHi: 'शुक्रवार', open: '09:00', close: '21:00', isClosed: false },
    { day: 'Saturday', dayHi: 'शनिवार', open: '09:00', close: '21:00', isClosed: false },
    { day: 'Sunday', dayHi: 'रविवार', open: '10:00', close: '19:00', isClosed: false },
  ],
  gst: {
    isRegistered: true,
    gstin: '08AAAAA0000A1Z5',
    businessLegalName: 'Shree Creation Signage & Fabricators',
    defaultTaxRate: 18,
    taxType: 'exclusive',
  },
  websiteDescription: 'Premium custom signage, LED boards, neon signs, and CNC laser cutting services.',
  websiteDescriptionHi: 'प्रीमियम कस्टम साइनेज, एलईडी बोर्ड, नियॉन साइन और सीएनसी लेजर कटिंग सेवाएं।',
  heroBanner: {
    title: 'Shree Creation Signage',
    titleHi: 'श्री क्रिएशन साइनेज',
    subtitle: 'Brighten your brand with precision laser cut letters & vivid neon signs',
    subtitleHi: 'प्रिसिजन लेजर कट लेटर्स और नियॉन साइन से अपने ब्रांड को दें नई चमक',
    ctaText: 'Get Free Estimate',
    ctaTextHi: 'मुफ्त कोटेशन पाएं',
  },
};

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data?.success && res.data?.data) {
        setSettings((prev) => ({
          ...prev,
          ...res.data.data,
          address: { ...prev.address, ...(res.data.data.address || {}) },
          gst: { ...prev.gst, ...(res.data.data.gst || {}) },
          heroBanner: { ...prev.heroBanner, ...(res.data.data.heroBanner || {}) },
        }));
      }
    } catch (err) {
      console.warn('Using default business settings:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, setSettings, fetchSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
