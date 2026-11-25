import React from 'react';
import { useSettings } from '../../context/SettingsContext';

export const TermsPage = () => {
  const { settings } = useSettings();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-14 px-4">
      <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6 text-sm text-slate-300 leading-relaxed">
        <h1 className="text-3xl font-black text-white">Terms & Conditions</h1>
        <p className="text-xs text-slate-400">
          {settings.businessName} • {settings.address?.fullAddress}
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-amber-400">1. Custom Quotations & Pricing</h2>
          <p>
            Displayed prices are indicative or starting prices unless marked fixed. Final pricing—including custom dimensions, materials, installation, and delivery charges—is confirmed directly by {settings.businessName} prior to order confirmation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-amber-400">2. Payment Terms (No Cash on Delivery)</h2>
          <p>
            Because all signage and laser-cutting items are custom-fabricated to order, Cash on Delivery (COD) is not available. Production begins after advance payment confirmation via UPI, bank transfer, or approved cashless methods.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-amber-400">3. Design Approval & Delivery</h2>
          <p>
            Customers are responsible for reviewing final text, spelling, and dimensions before production begins. Delivery timelines depend on fabrication complexity and shipping location.
          </p>
        </section>
      </div>
    </div>
  );
};
