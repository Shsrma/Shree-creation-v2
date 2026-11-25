import Admin from '../models/Admin.js';
import BusinessSettings from '../models/BusinessSettings.js';
import Category from '../models/Category.js';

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

/**
 * Ensures a default admin, business settings, and categories exist on startup
 * when the database is empty.
 */
export const ensureDefaultSeed = async () => {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const adminEmail = process.env.ADMIN_EMAIL || '22tec2cs083@vgu.ac.in';
      const adminPassword = process.env.ADMIN_PASSWORD || 'A12345678S';

      await Admin.create({
        name: 'Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'owner',
        isActive: true,
      });
      console.log(`✅ Default admin initialized: ${adminEmail}`);
    }

    await BusinessSettings.getSettings();

    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      await Category.insertMany(defaultCategories);
      console.log(`✅ ${defaultCategories.length} default categories initialized`);
    }
  } catch (err) {
    console.warn('⚠️ Auto-seed skipped:', err.message);
  }
};
