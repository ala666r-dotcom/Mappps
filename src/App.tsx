/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Info, Search, Loader2, ExternalLink, Compass, Building2, HeartPulse, Fuel, Landmark, Download, CheckCircle2, X, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getJazanInfo, GeminiResponse } from './services/geminiService';

const CATEGORIES = [
  { id: 'all', label: 'الكل', icon: Compass, query: 'خريطة شاملة لمدينة جازان تشمل المعالم والطرق والخدمات' },
  { id: 'tourism', label: 'المعالم السياحية', icon: Landmark, query: 'أبرز المعالم السياحية في جازان: قلعة الدوسرية، سوق السمك، شاطئ المرجان' },
  { id: 'roads', label: 'الطرق الرئيسية', icon: Navigation, query: 'الطرق الرئيسية في جازان: طريق الملك عبد العزيز، طريق الأمير سلطان' },
  { id: 'health', label: 'المستشفيات والخدمات', icon: HeartPulse, query: 'المستشفيات والمراكز الصحية ومحطات الوقود في جازان: مستشفى جازان العام' },
  { id: 'gov', label: 'المباني الحكومية', icon: Building2, query: 'المباني الحكومية الهامة في مدينة جازان' },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<GeminiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState('all');
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showRecent, setShowRecent] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('jazan_recent_searches');
    if (saved) setRecentSearches(JSON.parse(saved));
  }, []);

  const saveSearch = (query: string) => {
    if (!query.trim()) return;
    const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('jazan_recent_searches', JSON.stringify(updated));
  };

  const fetchData = async (query: string) => {
    setLoading(true);
    setError(null);
    setShowRecent(false);
    try {
      const result = await getJazanInfo(query);
      setData(result);
      saveSearch(query);
    } catch (err) {
      setError("فشل جلب المعلومات. يرجى المحاولة مرة أخرى.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(CATEGORIES[0].query);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveCategory('');
      fetchData(searchQuery);
    }
  };

  const handleCategoryClick = (cat: typeof CATEGORIES[0]) => {
    setActiveCategory(cat.id);
    setSearchQuery("");
    fetchData(cat.query);
  };

  const downloadOfflineData = () => {
    if (!data) return;
    setDownloading(true);
    const offlineContent = {
      appName: "Jazan Explorer Offline Data",
      timestamp: new Date().toISOString(),
      description: data.text,
      locations: data.groundingChunks.map(chunk => ({
        name: chunk.maps?.title,
        url: chunk.maps?.uri
      })).filter(loc => loc.name && loc.url)
    };
    const blob = new Blob([JSON.stringify(offlineContent, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jazan_map_data_${activeCategory || 'search'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloading(false);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-serif selection:bg-[#5A5A40] selection:text-white">
      {/* Header */}
      <header className="border-b border-[#1A1A1A]/10 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-12 h-12 bg-[#5A5A40] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#5A5A40]/20">
              <Compass size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">مستكشف جازان</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-60 font-sans font-bold">Jazan Explorer</p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-1 max-w-2xl relative">
            <form onSubmit={handleSearch} className="relative flex-1 group">
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowRecent(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن معالم، طرق، أو خدمات في جازان..."
                className="w-full pl-12 pr-12 py-3 bg-[#F0F0F0] border-2 border-transparent rounded-2xl focus:bg-white focus:border-[#5A5A40]/20 focus:ring-4 focus:ring-[#5A5A40]/5 transition-all font-sans text-sm shadow-inner outline-none"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1A1A]/40 group-focus-within:text-[#5A5A40] transition-colors" size={20} />
              
              {searchQuery && (
                <button 
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A1A1A]/20 hover:text-[#1A1A1A]/60 transition-colors"
                >
                  <X size={18} />
                </button>
              )}

              {/* Recent Searches Dropdown */}
              <AnimatePresence>
                {showRecent && recentSearches.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-[#1A1A1A]/5 overflow-hidden z-[60]"
                  >
                    <div className="p-3 border-b border-[#1A1A1A]/5 flex items-center justify-between bg-[#F5F5F0]/50">
                      <span className="text-[10px] uppercase tracking-widest font-sans font-bold opacity-40">عمليات البحث الأخيرة</span>
                      <button onClick={() => setShowRecent(false)} className="text-[10px] font-sans font-bold text-[#5A5A40]">إغلاق</button>
                    </div>
                    {recentSearches.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setSearchQuery(s);
                          fetchData(s);
                        }}
                        className="w-full text-right px-4 py-3 hover:bg-[#F5F5F0] flex items-center gap-3 transition-colors group"
                      >
                        <History size={14} className="opacity-20 group-hover:opacity-100 transition-opacity" />
                        <span className="font-sans text-sm">{s}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
            
            <button
              onClick={downloadOfflineData}
              disabled={!data || loading}
              className={`p-3 rounded-2xl transition-all flex items-center gap-2 font-sans text-xs font-bold shrink-0 ${
                downloadSuccess 
                ? 'bg-green-100 text-green-700' 
                : 'bg-white text-[#5A5A40] border border-[#5A5A40]/10 hover:bg-[#5A5A40]/5 shadow-sm'
              }`}
            >
              {downloadSuccess ? <CheckCircle2 size={20} /> : <Download size={20} />}
              <span className="hidden lg:inline">{downloadSuccess ? 'تم التحميل' : 'تحميل أوفلاين'}</span>
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="max-w-6xl mx-auto px-6 pb-4 overflow-x-auto no-scrollbar">
          <div className="flex gap-3 py-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-sans text-xs font-semibold whitespace-nowrap transition-all ${
                  activeCategory === cat.id
                    ? 'bg-[#5A5A40] text-white shadow-md'
                    : 'bg-white text-[#5A5A40] border border-[#5A5A40]/10 hover:bg-[#5A5A40]/5'
                }`}
              >
                <cat.icon size={16} />
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Overlay for search focus */}
      {showRecent && (
        <div 
          className="fixed inset-0 bg-black/5 z-[55] backdrop-blur-[2px]" 
          onClick={() => setShowRecent(false)}
        />
      )}

      <main className="max-w-6xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32 gap-6 text-[#5A5A40]"
            >
              <div className="relative">
                <Loader2 className="animate-spin" size={64} />
                <Compass className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20" size={32} />
              </div>
              <div className="text-center">
                <p className="text-xl font-bold mb-1">جاري استكشاف جازان...</p>
                <p className="font-sans text-sm opacity-60 italic">نبحث في المعالم والطرق والخدمات</p>
              </div>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-50 border border-red-100 p-12 rounded-[40px] text-center max-w-2xl mx-auto"
            >
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Info size={32} />
              </div>
              <p className="text-red-800 text-lg font-bold mb-4">{error}</p>
              <button 
                onClick={() => fetchData(searchQuery || CATEGORIES[0].query)}
                className="px-8 py-3 bg-red-600 text-white rounded-2xl font-sans font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
              >
                إعادة المحاولة
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-12"
            >
              {/* Detailed Info */}
              <div className="lg:col-span-8 space-y-12">
                <section className="bg-white p-10 md:p-14 rounded-[48px] shadow-sm border border-[#1A1A1A]/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#F5F5F0] rounded-bl-[100px] -mr-10 -mt-10 opacity-50" />
                  
                  <div className="flex items-center gap-3 mb-8 text-[#5A5A40] relative z-10">
                    <Info size={24} />
                    <h2 className="text-2xl font-bold">حول البحث</h2>
                  </div>
                  
                  <div className="prose prose-stone max-w-none text-xl leading-relaxed text-[#1A1A1A]/90 relative z-10">
                    {data?.text.split('\n').map((para, i) => (
                      para.trim() && <p key={i} className="mb-6">{para}</p>
                    ))}
                  </div>
                </section>

                {/* Locations Grid */}
                {data?.groundingChunks && data.groundingChunks.length > 0 && (
                  <section className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-[#5A5A40]">
                        <MapPin size={24} />
                        <h2 className="text-2xl font-bold">المواقع المكتشفة</h2>
                      </div>
                      <span className="font-sans text-xs font-bold opacity-40 uppercase tracking-widest">
                        {data.groundingChunks.length} موقع
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {data.groundingChunks.map((chunk, i) => (
                        chunk.maps && chunk.maps.uri && chunk.maps.title && (
                          <motion.a
                            key={i}
                            href={chunk.maps.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            whileHover={{ y: -5, shadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)" }}
                            className="flex flex-col p-8 bg-white rounded-[32px] border border-[#1A1A1A]/5 hover:border-[#5A5A40]/40 transition-all group relative overflow-hidden"
                          >
                            <div className="flex items-center justify-between mb-4">
                              <div className="w-12 h-12 bg-[#F5F5F0] rounded-2xl flex items-center justify-center text-[#5A5A40] group-hover:bg-[#5A5A40] group-hover:text-white transition-all duration-500">
                                {chunk.maps.title?.includes('مستشفى') ? <HeartPulse size={22} /> : 
                                 chunk.maps.title?.includes('طريق') ? <Navigation size={22} /> :
                                 chunk.maps.title?.includes('قلعة') ? <Landmark size={22} /> : <MapPin size={22} />}
                              </div>
                              <ExternalLink size={18} className="opacity-10 group-hover:opacity-100 transition-opacity text-[#5A5A40]" />
                            </div>
                            <h3 className="font-bold text-xl mb-2 group-hover:text-[#5A5A40] transition-colors">{chunk.maps.title}</h3>
                            <p className="text-xs font-sans opacity-40 font-bold uppercase tracking-wider">عرض في خرائط جوجل</p>
                            
                            <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-[#5A5A40]/5 rounded-full group-hover:scale-[3] transition-transform duration-700" />
                          </motion.a>
                        )
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-4 space-y-10">
                <div className="bg-[#5A5A40] text-white p-10 rounded-[48px] shadow-2xl relative overflow-hidden group">
                  <div className="relative z-10">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md">
                      <Landmark size={24} />
                    </div>
                    <h3 className="text-3xl font-bold mb-6 italic leading-tight">استكشاف ذكي</h3>
                    <p className="text-white/80 leading-relaxed font-sans text-sm mb-8">
                      استخدم شريط البحث للعثور على أي موقع في جازان. نحن نوفر لك روابط مباشرة للملاحة عبر خرائط جوجل.
                    </p>
                    <div className="h-1 w-12 bg-white/30 rounded-full" />
                  </div>
                  <Compass size={200} className="absolute -bottom-16 -right-16 opacity-10 group-hover:rotate-45 transition-transform duration-1000" />
                </div>

                <div className="bg-white p-10 rounded-[48px] border border-[#1A1A1A]/5 shadow-sm">
                  <h3 className="font-bold text-xl mb-8 flex items-center gap-3">
                    <Fuel size={22} className="text-[#5A5A40]" />
                    عمليات بحث شائعة
                  </h3>
                  <div className="space-y-4">
                    {[
                      { label: "مستشفى جازان العام", query: "موقع مستشفى جازان العام والمراكز الصحية القريبة" },
                      { label: "محطات الوقود", query: "أقرب محطات الوقود في وسط مدينة جازان" },
                      { label: "المراكز التجارية", query: "أكبر المراكز التجارية والمولات في جازان" },
                      { label: "سوق السمك المركزي", query: "موقع سوق السمك المركزي في جازان" }
                    ].map((item, idx) => (
                      <button 
                        key={idx}
                        onClick={() => fetchData(item.query)}
                        className="w-full text-right p-4 rounded-2xl hover:bg-[#F5F5F0] transition-all flex items-center justify-between group border border-transparent hover:border-[#5A5A40]/10"
                      >
                        <span className="font-sans text-sm font-semibold group-hover:text-[#5A5A40]">{item.label}</span>
                        <Navigation size={14} className="opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0 text-[#5A5A40]" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-8 border-2 border-dashed border-[#5A5A40]/20 rounded-[40px] text-center">
                  <p className="text-xs font-sans font-bold opacity-40 uppercase tracking-widest mb-2">تلميح ذكي</p>
                  <p className="text-sm italic opacity-60">يمكنك البحث عن اتجاهات الطرق مثل "طريق الملك عبدالعزيز" للحصول على روابط الملاحة المباشرة.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-6xl mx-auto px-6 py-16 border-t border-[#1A1A1A]/5 text-center">
        <div className="flex flex-col items-center gap-4 opacity-30">
          <Compass size={32} />
          <p className="font-sans text-[10px] uppercase tracking-[0.3em] font-bold">
            © 2026 Jazan Explorer • Southern Pearl Navigation System
          </p>
        </div>
      </footer>
    </div>
  );
}
