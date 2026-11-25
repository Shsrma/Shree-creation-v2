import mongoose from 'mongoose';

const businessHoursSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    dayHi: { type: String, default: '' },
    open: { type: String, default: '09:00' },
    close: { type: String, default: '21:00' },
    isClosed: { type: Boolean, default: false },
  },
  { _id: false }
);

const serviceableAreaSchema = new mongoose.Schema(
  {
    city: { type: String, required: true },
    state: { type: String, required: true },
    pinCodes: [{ type: String }],
  },
  { _id: false }
);

const businessSettingsSchema = new mongoose.Schema(
  {
    businessName: {
      type: String,
      default: 'Shree Creation',
    },
    businessNameHi: {
      type: String,
      default: 'श्री क्रिएशन',
    },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    phone: {
      type: String,
      default: '+91 95490 04444',
    },
    whatsappNumber: {
      type: String,
      default: '+91 95490 04444',
    },
    email: {
      type: String,
      default: 'info@shreecreation.com',
    },
    address: {
      street: { type: String, default: '215-A, 200 Feet Bypass Road' },
      area: { type: String, default: 'Brij Mandal Colony, Jhotwara' },
      city: { type: String, default: 'Jaipur' },
      state: { type: String, default: 'Rajasthan' },
      pinCode: { type: String, default: '302012' },
      country: { type: String, default: 'India' },
      fullAddress: {
        type: String,
        default: '215-A, 200 Feet Bypass Road, Brij Mandal Colony, Jhotwara, Jaipur, Rajasthan, India – 302012',
      },
      fullAddressHi: {
        type: String,
        default: '215-A, 200 फीट बाईपास रोड, बृज मंडल कॉलोनी, झोटवाड़ा, जयपुर, राजस्थान, भारत – 302012',
      },
    },
    googleMapsLink: {
      type: String,
      default: 'https://www.google.com/maps/dir/?api=1&destination=215-A%2C+200+Feet+Bypass+Road%2C+Brij+Mandal+Colony%2C+Jhotwara%2C+Jaipur%2C+Rajasthan+302012%2C+India',
    },
    location: {
      latitude: { type: Number, default: 26.9565 },
      longitude: { type: Number, default: 75.7448 },
      googleMapsUrl: {
        type: String,
        default: 'https://www.google.com/maps/dir/?api=1&destination=215-A%2C+200+Feet+Bypass+Road%2C+Brij+Mandal+Colony%2C+Jhotwara%2C+Jaipur%2C+Rajasthan+302012%2C+India',
      },
      placeId: { type: String, default: '' },
    },
    businessHours: {
      type: [businessHoursSchema],
      default: [
        { day: 'Monday', dayHi: 'सोमवार', open: '09:00', close: '21:00', isClosed: false },
        { day: 'Tuesday', dayHi: 'मंगलवार', open: '09:00', close: '21:00', isClosed: false },
        { day: 'Wednesday', dayHi: 'बुधवार', open: '09:00', close: '21:00', isClosed: false },
        { day: 'Thursday', dayHi: 'गुरुवार', open: '09:00', close: '21:00', isClosed: false },
        { day: 'Friday', dayHi: 'शुक्रवार', open: '09:00', close: '21:00', isClosed: false },
        { day: 'Saturday', dayHi: 'शनिवार', open: '09:00', close: '21:00', isClosed: false },
        { day: 'Sunday', dayHi: 'रविवार', open: '10:00', close: '20:00', isClosed: false },
      ],
    },
    socialMedia: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      twitter: { type: String, default: '' },
    },
    websiteDescription: {
      type: String,
      default: 'Premium custom signage solutions for businesses and homes',
    },
    websiteDescriptionHi: {
      type: String,
      default: 'व्यवसायों और घरों के लिए प्रीमियम कस्टम साइनेज समाधान',
    },
    aboutUs: {
      type: String,
      default: '',
    },
    aboutUsHi: {
      type: String,
      default: '',
    },
    heroBanner: {
      title: { type: String, default: 'Welcome to Shree Creation' },
      titleHi: { type: String, default: 'श्री क्रिएशन में आपका स्वागत है' },
      subtitle: { type: String, default: 'Your trusted partner for custom signage solutions' },
      subtitleHi: { type: String, default: 'कस्टम साइनेज समाधान के लिए आपका विश्वसनीय भागीदार' },
      image: {
        url: { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
      ctaText: { type: String, default: 'Get a Quote' },
      ctaTextHi: { type: String, default: 'कोटेशन प्राप्त करें' },
    },
    googleRating: {
      rating: { type: Number, default: 0, min: 0, max: 5 },
      totalReviews: { type: Number, default: 0 },
    },
    gst: {
      isRegistered: { type: Boolean, default: false },
      gstin: { type: String, default: '' },
      businessLegalName: { type: String, default: '' },
      stateCode: { type: String, default: '' },
      hsnSacCode: { type: String, default: '' },
      defaultTaxRate: { type: Number, default: 18 },
      taxType: { type: String, enum: ['inclusive', 'exclusive'], default: 'exclusive' },
    },
    serviceableAreas: {
      type: [serviceableAreaSchema],
      default: [],
    },
    termsAndConditions: { type: String, default: '' },
    termsAndConditionsHi: { type: String, default: '' },
    privacyPolicy: { type: String, default: '' },
    privacyPolicyHi: { type: String, default: '' },
    footerText: { type: String, default: '© Shree Creation. All rights reserved.' },
    footerTextHi: { type: String, default: '© श्री क्रिएशन। सर्वाधिकार सुरक्षित।' },
    invoicePrefix: { type: String, default: 'SC' },
    invoiceTerms: { type: String, default: '' },
    invoiceTermsHi: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

// Static method to get the singleton settings document
businessSettingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
    console.log('📋 Default business settings created');
  }
  return settings;
};

const BusinessSettings = mongoose.model('BusinessSettings', businessSettingsSchema);

export default BusinessSettings;
