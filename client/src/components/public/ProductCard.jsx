import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency, buildWhatsAppLink } from '../../utils/formatters';
import { MessageCircle, Sparkles, ArrowRight } from 'lucide-react';

export const ProductCard = ({ product, onSelect }) => {
  const { language, t } = useLanguage();
  const { settings } = useSettings();

  const title = language === 'hi' && product.nameHi ? product.nameHi : product.name;
  const description = language === 'hi' && product.descriptionHi ? product.descriptionHi : product.description;
  const detailPath = `/products/${product.slug || product._id}`;

  const imageUrl =
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80';

  const priceText = () => {
    if (product.priceDisplay === 'starting') {
      return `${t('startingFrom')} ${formatCurrency(product.startingPrice)}`;
    }
    if (product.priceDisplay === 'fixed') {
      return formatCurrency(product.fixedPrice);
    }
    return t('contactForPrice');
  };

  const whatsappMessage = `Hello Shree Creation, I am interested in ordering/inquiring about *${product.name}*. Please share pricing and details.`;

  return (
    <div className="group bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/10 flex flex-col">
      {/* Product Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-950">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>

        {product.isFeatured && (
          <div className="absolute top-3 left-3 bg-amber-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-md">
            <Sparkles className="w-3 h-3 fill-slate-950" />
            <span>Featured</span>
          </div>
        )}

        {product.category?.name && (
          <div className="absolute bottom-3 left-3 text-[11px] font-semibold text-slate-300 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-slate-700">
            {language === 'hi' && product.category?.nameHi ? product.category.nameHi : product.category.name}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3
            onClick={() => onSelect(product)}
            className="text-base font-bold text-white group-hover:text-amber-400 transition-colors cursor-pointer line-clamp-1"
          >
            {title}
          </h3>

          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {description}
          </p>

          {/* Quick specs pill */}
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
            {product.material && (
              <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                {product.material}
              </span>
            )}
            {product.colors?.length > 0 && (
              <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                {product.colors.length} Colors
              </span>
            )}
          </div>
        </div>

        {/* Price & Action CTA */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-amber-400">
              {priceText()}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={buildWhatsAppLink(settings.whatsappNumber || settings.phone, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-emerald-600/90 hover:bg-emerald-500 text-white rounded-lg transition-colors"
              title="Quick WhatsApp Enquiry"
            >
              <MessageCircle className="w-4 h-4 fill-white/10" />
            </a>

            <Link
              to={detailPath}
              className="p-2 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 rounded-lg transition-all"
              title="View Product Details"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
