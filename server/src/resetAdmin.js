import dotenv from 'dotenv';
dotenv.config();

import connectDB from './config/db.js';
import Admin from './models/Admin.js';

const resetAdmin = async () => {
  try {
    await connectDB();

    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || '';

    if (!email || !password || password.length < 8) {
      console.error('❌ ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) must be set in server/.env');
      process.exit(1);
    }

    let admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      admin = await Admin.create({
        name: 'Admin',
        email,
        password,
        role: 'owner',
        isActive: true,
      });
      console.log(`✅ Created admin account: ${email}`);
    } else {
      admin.password = password;
      admin.isActive = true;
      await admin.save();
      console.log(`✅ Password reset successfully for: ${email}`);
    }

    process.exit(0);
  } catch (err) {
    console.error('❌ Reset failed:', err.message);
    process.exit(1);
  }
};

resetAdmin();
