import React from 'react';
import { useSettings } from '../../context/SettingsContext';

export const PrivacyPolicyPage = () => {
  const { settings } = useSettings();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-14 px-4">
      <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6 text-sm text-slate-300 leading-relaxed">
        <h1 className="text-3xl font-black text-white">Privacy Policy</h1>
        <p className="text-xs text-slate-400">
          Last updated: {new Date().getFullYear()} • {settings.businessName}
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-amber-400">1. Information We Collect</h2>
          <p>
            When you submit a signage or laser-cutting enquiry, we collect your name, mobile number, optional email address, project specifications, and any reference photographs you choose to upload.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-amber-400">2. How We Use Your Information</h2>
          <p>
            Your contact details and project specifications are used solely to prepare quotations, coordinate design approvals, fabricate custom orders, and provide order tracking and GST invoicing.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-amber-400">3. Data Security & Contact</h2>
          <p>
            We do not sell or share your personal information with third-party marketers. For privacy questions, contact {settings.businessName} at {settings.phone} or visit {settings.address?.fullAddress}.
          </p>
        </section>
      </div>
    </div>
  );
};
