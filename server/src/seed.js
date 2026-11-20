import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Admin from './models/Admin.js';
import BusinessSettings from './models/BusinessSettings.js';
import Category from './models/Category.js';

const defaultCategories = [
  { name: 'LED Boards', nameHi: 'एलईडी बोर्ड', slug: 'led-boards', displayOrder: 1 },
  { name: 'Neon Lights', nameHi: 'नियॉन लाइट्स', slug: 'neon-lights', displayOrder: 2 },
  { name: 'LED Name Plates', nameHi: 'एलईडी नेम प्लेट्स', slug: 'led-name-plates', displayOrder: 3 },
  { name: 'SS Name Plates', nameHi: 'एसएस नेम प्लेट्स', slug: 'ss-name-plates', displayOrder: 4 },
  { name: 'Laser Cutting', nameHi: 'लेजर कटिंग', slug: 'laser-cutting', displayOrder: 5 },
  { name: 'Acrylic Letters', nameHi: 'एक्रिलिक लेटर्स', slug: 'acrylic-letters', displayOrder: 6 },
  { name: '3D Letters', nameHi: '3D लेटर्स', slug: '3d-letters', displayOrder: 7 },
  { name: 'Glow Sign Boards', nameHi: 'ग्लो साइन बोर्ड्स', slug: 'glow-sign-boards', displayOrder: 8 },
  { name: 'Custom Work', nameHi: 'कस्टम वर्क', slug: 'custom-work', displayOrder: 9 },
];

const seed = async () => {
  try {
    await connectDB();

    console.log('🌱 Starting seed process...\n');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne();
    if (existingAdmin) {
      console.log('⚠️ Admin already exists. Skipping seed to prevent duplicates.');
      console.log(`   Existing admin: ${existingAdmin.email}`);
      process.exit(0);
    }

    // 1. Create default admin
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@shreecreation.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

    const admin = await Admin.create({
      name: 'Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'owner',
      isActive: true,
    });
    console.log(`✅ Default admin created: ${admin.email}`);

    // 2. Create default business settings
    const settings = await BusinessSettings.getSettings();
    settings.businessName = 'Shree Creation';
    settings.businessNameHi = 'श्री क्रिएशन';
    settings.websiteDescription = 'Premium custom signage solutions – LED boards, neon lights, name plates, laser cutting, and more.';
    settings.websiteDescriptionHi = 'प्रीमियम कस्टम साइनेज समाधान – एलईडी बोर्ड, नियॉन लाइट्स, नेम प्लेट्स, लेजर कटिंग, और बहुत कुछ।';
    settings.aboutUs = 'Shree Creation is a leading provider of custom signage solutions. We specialize in LED boards, neon lights, name plates, laser cutting, acrylic letters, and glow sign boards. Our team of skilled craftsmen delivers high-quality products tailored to your needs.';
    settings.aboutUsHi = 'श्री क्रिएशन कस्टम साइनेज समाधानों का एक अग्रणी प्रदाता है। हम एलईडी बोर्ड, नियॉन लाइट्स, नेम प्लेट्स, लेजर कटिंग, एक्रिलिक लेटर्स और ग्लो साइन बोर्ड में विशेषज्ञ हैं। हमारी कुशल शिल्पकारों की टीम आपकी जरूरतों के अनुसार उच्च-गुणवत्ता वाले उत्पाद प्रदान करती है।';
    settings.heroBanner = {
      title: 'Shree Creation',
      titleHi: 'श्री क्रिएशन',
      subtitle: 'Your trusted partner for custom signage solutions',
      subtitleHi: 'कस्टम साइनेज समाधान के लिए आपका विश्वसनीय भागीदार',
      image: { url: '', publicId: '' },
      ctaText: 'Get a Free Quote',
      ctaTextHi: 'मुफ्त कोटेशन प्राप्त करें',
    };
    await settings.save();
    console.log('✅ Default business settings created');

    // 3. Create default categories
    for (const cat of defaultCategories) {
      await Category.create(cat);
    }
    console.log(`✅ ${defaultCategories.length} default categories created`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('────────────────────────────────');
    console.log(`Admin Email:    ${adminEmail}`);
    console.log(`Admin Password: ${adminPassword}`);
    console.log('────────────────────────────────');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
