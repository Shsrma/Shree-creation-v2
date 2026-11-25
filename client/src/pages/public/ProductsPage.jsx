import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { ProductCard } from '../../components/public/ProductCard';
import { EnquiryModal } from '../../components/public/EnquiryModal';
import { formatCurrency, buildWhatsAppLink } from '../../utils/formatters';
import {
  Search,
  Filter,
  Sparkles,
  MessageCircle,
  X,
  Check,
  Zap,
} from 'lucide-react';

export const ProductsPage = () => {
  const { language, t } = useLanguage();
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [detailProduct, setDetailProduct] = useState(null);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  useEffect(() => {
    api
      .get('/categories?active=true')
      .then((res) => {
        if (res.data?.success) setCategories(res.data.data);
      })
      .catch((err) => console.warn(err));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sortBy, page]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `/products?active=true&limit=12&page=${page}&sort=${sortBy}`;
      if (selectedCategory && selectedCategory !== 'all') {
        url += `&category=${encodeURIComponent(selectedCategory)}`;
      }
      if (searchQuery) {
        url += `&search=${encodeURIComponent(searchQuery)}`;
      }
      const res = await api.get(url);
      if (res.data?.success) {
        setProducts(res.data.data || []);
        setTotalPages(res.data.pages || 1);
      }
    } catch (err) {
      console.warn('Could not load products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const handleCategorySelect = (slug) => {
    setSelectedCategory(slug);
    setPage(1);
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Product Catalogue</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            {language === 'hi' ? 'साइनेज एवं लेजर कटिंग कैटलॉग' : 'Custom Signage & Fabrication Catalogue'}
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Browse our manufactured designs or request full custom fabrication according to your architectural drawings.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="mb-10 space-y-4">
          {/* Search & Sort Row */}
          <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
            <form onSubmit={handleSearchSubmit} className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-11 pr-24 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 shadow-lg"
                />
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                <button
                  type="submit"
                  className="absolute right-2 top-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-1.5 rounded-lg transition-colors"
                >
                  Search
                </button>
              </div>
            </form>

            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
              className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs font-semibold text-white focus:outline-none focus:border-amber-500"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 justify-start sm:justify-center scrollbar-none text-xs">
            <button
              onClick={() => handleCategorySelect('all')}
              className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {t('allCategories')}
            </button>

            {categories.map((cat) => (
              <button
                key={cat._id || cat.slug}
                onClick={() => handleCategorySelect(cat.slug || cat._id)}
                className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat.slug || selectedCategory === cat._id
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {language === 'hi' && cat.nameHi ? cat.nameHi : cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-sm text-slate-400">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center bg-slate-900/40 rounded-2xl border border-slate-800">
            <p className="text-base text-slate-400">{t('noProductsFound')}</p>
            <button
              onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}
              className="mt-4 text-xs text-amber-400 hover:underline font-bold"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((prod) => (
              <ProductCard
                key={prod._id}
                product={prod}
                onSelect={(p) => setDetailProduct(p)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3 text-xs">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-slate-400 font-semibold">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl my-8">
            <button
              onClick={() => setDetailProduct(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
              {/* Image Preview */}
              <div className="aspect-square rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                <img
                  src={
                    detailProduct.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80'
                  }
                  alt={detailProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Details */}
              <div className="space-y-4 text-xs">
                <div>
                  {detailProduct.category?.name && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      {detailProduct.category.name}
                    </span>
                  )}
                  <h3 className="text-xl font-bold text-white mt-1">
                    {language === 'hi' && detailProduct.nameHi ? detailProduct.nameHi : detailProduct.name}
                  </h3>
                  <div className="mt-2 text-base font-extrabold text-amber-400">
                    {detailProduct.priceDisplay === 'starting'
                      ? `${t('startingFrom')} ${formatCurrency(detailProduct.startingPrice)}`
                      : detailProduct.priceDisplay === 'fixed'
                      ? formatCurrency(detailProduct.fixedPrice)
                      : t('contactForPrice')}
                  </div>
                </div>

                <p className="text-slate-300 leading-relaxed text-xs">
                  {language === 'hi' && detailProduct.descriptionHi
                    ? detailProduct.descriptionHi
                    : detailProduct.description}
                </p>

                {/* Specs list */}
                <div className="space-y-1.5 pt-2 border-t border-slate-800 text-slate-400">
                  {detailProduct.material && (
                    <div className="flex justify-between">
                      <span>{t('material')}:</span>
                      <span className="text-white font-medium">{detailProduct.material}</span>
                    </div>
                  )}
                  {detailProduct.sizes?.length > 0 && (
                    <div className="flex justify-between">
                      <span>{t('sizes')}:</span>
                      <span className="text-white font-medium">
                        {detailProduct.sizes.map((s) => s.label).join(', ')}
                      </span>
                    </div>
                  )}
                  {detailProduct.colors?.length > 0 && (
                    <div className="flex justify-between">
                      <span>{t('colorOptions')}:</span>
                      <span className="text-white font-medium">
                        {detailProduct.colors.map((c) => c.name).join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                {/* CTAs */}
                <div className="pt-4 flex flex-col gap-2">
                  <a
                    href={buildWhatsAppLink(
                      settings.whatsappNumber || settings.phone,
                      `Hello Shree Creation, I am interested in inquiring about *${detailProduct.name}*.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-center flex items-center justify-center gap-2 shadow-md"
                  >
                    <MessageCircle className="w-4 h-4 fill-white/20" />
                    <span>Inquire via WhatsApp</span>
                  </a>

                  <button
                    onClick={() => {
                      setDetailProduct(null);
                      setEnquiryModalOpen(true);
                    }}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-center flex items-center justify-center gap-2 transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Request Custom Quote</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        initialData={
          detailProduct
            ? {
                productName: detailProduct.name,
                material: detailProduct.material,
              }
            : {}
        }
      />
    </div>
  );
};
