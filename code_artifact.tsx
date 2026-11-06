import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, 
  Home, 
  LandPlot, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  Edit3, 
  Tag, 
  MapPin, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  X, 
  Layers, 
  SlidersHorizontal,
  Briefcase,
  Sparkles,
  Info
} from 'lucide-react';

// Sample initial data for first-time users
const INITIAL_PROPERTIES = [
  {
    id: 'prop-1',
    title: 'برج الأمل السكني',
    type: 'building', // building | apartment | land
    status: 'available', // available | reserved | sold
    price: 15000000,
    location: 'القاهرة - التجمع الخامس',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    description: 'مبنى سكني تجاري حديث مكون من 11 دور بموقع حيوي.',
    createdAt: new Date().toISOString(),
    customAttributes: [
      { key: 'عدد الأدوار', value: '11 دور' },
      { key: 'عدد المحلات', value: '4 محلات' },
      { key: 'عرض الشارع', value: '30 متر' },
      { key: 'ترخيص البناء', value: 'ساري - سكني تجاري' }
    ]
  },
  {
    id: 'prop-2',
    title: 'شقة فاخرة إطلالة على الحديقة',
    type: 'apartment',
    status: 'available',
    price: 2800000,
    location: 'الإسكندرية - سموحة',
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    description: 'شقة تشطيب سوبر لوكس بالدور الخامس مرخصة كاملة العدادات.',
    createdAt: new Date().toISOString(),
    customAttributes: [
      { key: 'المساحة', value: '195 متر' },
      { key: 'عدد الغرف', value: '3 غرف + ريسبشن 3 قطع' },
      { key: 'عدد الحمامات', value: '2 حمام' },
      { key: 'نوع التشطيب', value: 'سوبر لوكس' },
      { key: 'المصعد', value: 'متوفر (2 مصعد)' }
    ]
  },
  {
    id: 'prop-3',
    title: 'أرض استثمارية مميزة',
    type: 'land',
    status: 'reserved',
    price: 8500000,
    location: 'الشيخ زايد - الحزام الأخضر',
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
    description: 'قطعة أرض زراعية/سكينة ممتازة تقع على طريق رئيسي مباشر.',
    createdAt: new Date().toISOString(),
    customAttributes: [
      { key: 'المساحة الإجمالية', value: '2500 متر مربع' },
      { key: 'الواجهة', value: '40 متر على الطريق الرئيسي' },
      { key: 'المهلة البنائية', value: 'مفتوحة' },
      { key: 'نوع الملكية', value: 'مسجلة شهر عقاري' }
    ]
  }
];

export default function App() {
  // LocalStorage state management
  const [properties, setProperties] = useState(() => {
    const saved = localStorage.getItem('mahmoud_salama_realestate_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse local properties", e);
      }
    }
    return INITIAL_PROPERTIES;
  });

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all'); // all | building | apartment | land
  const [selectedStatus, setSelectedStatus] = useState('all'); // all | available | reserved | sold

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);

  // New Property Form State
  const [formData, setFormData] = useState({
    title: '',
    type: 'building',
    status: 'available',
    price: '',
    location: '',
    imageUrl: '',
    description: '',
    customAttributes: [{ key: '', value: '' }]
  });

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('mahmoud_salama_realestate_data', JSON.stringify(properties));
  }, [properties]);

  // Statistics calculation
  const stats = useMemo(() => {
    return {
      total: properties.length,
      buildings: properties.filter(p => p.type === 'building').length,
      apartments: properties.filter(p => p.type === 'apartment').length,
      lands: properties.filter(p => p.type === 'land').length,
      totalValue: properties.reduce((acc, curr) => acc + (Number(curr.price) || 0), 0)
    };
  }, [properties]);

  // Filtered Properties
  const filteredProperties = useMemo(() => {
    return properties.filter(prop => {
      // Type filter
      if (selectedType !== 'all' && prop.type !== selectedType) return false;
      
      // Status filter
      if (selectedStatus !== 'all' && prop.status !== selectedStatus) return false;

      // Search query (Title, Location, Description, or Custom Attributes)
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const inTitle = prop.title.toLowerCase().includes(query);
        const inLocation = prop.location.toLowerCase().includes(query);
        const inDesc = prop.description?.toLowerCase().includes(query);
        const inAttr = prop.customAttributes?.some(
          attr => attr.key.toLowerCase().includes(query) || attr.value.toLowerCase().includes(query)
        );
        return inTitle || inLocation || inDesc || inAttr;
      }

      return true;
    });
  }, [properties, selectedType, selectedStatus, searchQuery]);

  // Handle Dynamic Custom Attribute changes in Form
  const handleAttributeChange = (index, field, value) => {
    const updatedAttrs = [...formData.customAttributes];
    updatedAttrs[index][field] = value;
    setFormData({ ...formData, customAttributes: updatedAttrs });
  };

  const addAttributeRow = () => {
    setFormData({
      ...formData,
      customAttributes: [...formData.customAttributes, { key: '', value: '' }]
    });
  };

  const removeAttributeRow = (index) => {
    if (formData.customAttributes.length === 1) return;
    const updatedAttrs = formData.customAttributes.filter((_, i) => i !== index);
    setFormData({ ...formData, customAttributes: updatedAttrs });
  };

  // Submit New Property
  const handleSaveProperty = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price || !formData.location) {
      alert('الرجاء إدخال اسم العقار، السعر، والموقع على الأقل.');
      return;
    }

    // Filter out empty custom attributes
    const cleanAttributes = formData.customAttributes.filter(
      attr => attr.key.trim() !== '' || attr.value.trim() !== ''
    );

    const newProperty = {
      id: `prop-${Date.now()}`,
      ...formData,
      price: Number(formData.price),
      customAttributes: cleanAttributes,
      createdAt: new Date().toISOString(),
      imageUrl: formData.imageUrl.trim() !== '' 
        ? formData.imageUrl 
        : getPlaceholderImage(formData.type)
    };

    setProperties([newProperty, ...properties]);
    setIsAddModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      type: 'building',
      status: 'available',
      price: '',
      location: '',
      imageUrl: '',
      description: '',
      customAttributes: [{ key: '', value: '' }]
    });
  };

  // Delete Property
  const handleDeleteProperty = (id, title) => {
    if (window.confirm(`هل أنت تأكد من حذف "${title}"؟`)) {
      setProperties(properties.filter(p => p.id !== id));
      if (selectedProperty?.id === id) {
        setIsDetailModalOpen(false);
      }
    }
  };

  // Default Image Fallbacks
  const getPlaceholderImage = (type) => {
    switch (type) {
      case 'building':
        return 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';
      case 'apartment':
        return 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80';
      case 'land':
        return 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80';
      default:
        return 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80';
    }
  };

  // Format Currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 }).format(val);
  };

  // Helper for Status Badge
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'available':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" /> متاح
          </span>
        );
      case 'reserved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            <Clock className="w-3.5 h-3.5" /> محجوز
          </span>
        );
      case 'sold':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
            <XCircle className="w-3.5 h-3.5" /> تم البيع
          </span>
        );
      default:
        return null;
    }
  };

  // Helper for Property Type Label
  const renderTypeLabel = (type) => {
    switch (type) {
      case 'building':
        return { label: 'مبنى', icon: Building2, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400' };
      case 'apartment':
        return { label: 'شقة', icon: Home, color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/50 dark:text-violet-400' };
      case 'land':
        return { label: 'أرض', icon: LandPlot, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400' };
      default:
        return { label: 'عقار', icon: Building2, color: 'text-gray-600 bg-gray-50' };
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900 font-sans dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 dark:from-white dark:via-slate-200 dark:to-indigo-300 bg-clip-text text-transparent">
                  منظومة إدارة العقارات
                </h1>
                <span className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-medium px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800">
                  الاحترافية
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                <Sparkles className="w-3 h-3 text-amber-500" />
                تصميم وإعداد: <span className="font-semibold text-indigo-600 dark:text-indigo-400">المهندس محمود سلامة</span>
              </p>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-medium px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 transition-all hover:shadow-indigo-500/30 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span>إضافة عقار جديد</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* STATS OVERVIEW CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Total Properties */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">إجمالي العقارات</p>
              <h3 className="text-2xl font-bold mt-1 text-slate-900 dark:text-white">{stats.total}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                القيمة: {formatCurrency(stats.totalValue)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
          </div>

          {/* Card 2: Buildings */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">المباني والعمائر</p>
              <h3 className="text-2xl font-bold mt-1 text-blue-600 dark:text-blue-400">{stats.buildings}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">مبنى مسجل</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
          </div>

          {/* Card 3: Apartments */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">الشقق السكينة</p>
              <h3 className="text-2xl font-bold mt-1 text-violet-600 dark:text-violet-400">{stats.apartments}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">شقة مسجلة</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Home className="w-6 h-6" />
            </div>
          </div>

          {/* Card 4: Lands */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">الأراضي والمساحات</p>
              <h3 className="text-2xl font-bold mt-1 text-amber-600 dark:text-amber-400">{stats.lands}</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">قطعة أرض مسجلة</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <LandPlot className="w-6 h-6" />
            </div>
          </div>

        </section>

        {/* SEARCH & FILTERS SECTION */}
        <section className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="w-5 h-5 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث بالاسم، المكان، أو الخصائص المخصصة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-11 pl-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              
              {/* Filter Type */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-medium border border-slate-200/60 dark:border-slate-700">
                <button
                  onClick={() => setSelectedType('all')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${selectedType === 'all' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  الكل ({properties.length})
                </button>
                <button
                  onClick={() => setSelectedType('building')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${selectedType === 'building' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs font-semibold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  مباني
                </button>
                <button
                  onClick={() => setSelectedType('apartment')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${selectedType === 'apartment' ? 'bg-white dark:bg-slate-900 text-violet-600 dark:text-violet-400 shadow-xs font-semibold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  شقق
                </button>
                <button
                  onClick={() => setSelectedType('land')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${selectedType === 'land' ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs font-semibold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  أراضي
                </button>
              </div>

              {/* Filter Status Select */}
              <div className="flex items-center gap-2">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="all">جميع الحالات</option>
                  <option value="available">متاح فقط</option>
                  <option value="reserved">محجوز</option>
                  <option value="sold">مباع</option>
                </select>
              </div>

            </div>
          </div>
        </section>

        {/* PROPERTY LIST GRID */}
        {filteredProperties.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">لا توجد نتائج مطابقة</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              جرّب تغيير كلمات البحث أو إعادة ضبط الفلاتر لعرض العقارات المتاحة.
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedType('all'); setSelectedStatus('all'); }}
              className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition"
            >
              إعادة ضبط البحث
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property) => {
              const typeInfo = renderTypeLabel(property.type);
              const TypeIcon = typeInfo.icon;

              return (
                <div
                  key={property.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col group"
                >
                  {/* Card Header / Image */}
                  <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={property.imageUrl}
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = getPlaceholderImage(property.type);
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                    
                    {/* Top Badges */}
                    <div className="absolute top-3 right-3 left-3 flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold backdrop-blur-md ${typeInfo.color}`}>
                        <TypeIcon className="w-3.5 h-3.5" />
                        {typeInfo.label}
                      </span>
                      {renderStatusBadge(property.status)}
                    </div>

                    {/* Price Tag over Image */}
                    <div className="absolute bottom-3 right-3 left-3 flex justify-between items-end">
                      <span className="text-white font-extrabold text-lg drop-shadow-md">
                        {formatCurrency(property.price)}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {property.title}
                      </h3>
                      
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="line-clamp-1">{property.location}</span>
                      </p>

                      {property.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-2 leading-relaxed">
                          {property.description}
                        </p>
                      )}
                    </div>

                    {/* Preview of Custom Attributes (Top 3) */}
                    {property.customAttributes && property.customAttributes.length > 0 && (
                      <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 space-y-1.5">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
                          <SlidersHorizontal className="w-3 h-3" /> الخصائص المخصصة:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {property.customAttributes.slice(0, 3).map((attr, idx) => (
                            <span 
                              key={idx}
                              className="inline-flex items-center text-[11px] bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md border border-slate-200/70 dark:border-slate-700"
                            >
                              <span className="font-semibold text-indigo-600 dark:text-indigo-400 ml-1">{attr.key}:</span>
                              <span>{attr.value}</span>
                            </span>
                          ))}
                          {property.customAttributes.length > 3 && (
                            <span className="text-[10px] text-slate-400 self-center">
                              +{property.customAttributes.length - 3} المزيد
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Card Actions */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setSelectedProperty(property);
                          setIsDetailModalOpen(true);
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold transition"
                      >
                        <Eye className="w-4 h-4 text-indigo-500" />
                        <span>عرض التفاصيل</span>
                      </button>

                      <button
                        onClick={() => handleDeleteProperty(property.id, property.title)}
                        className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition"
                        title="حذف العقار"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* FOOTER CREDIT */}
      <footer className="mt-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            جميع الحقوق محفوظة &copy; {new Date().getFullYear()} - منظومة إدارة العقارات
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>تصميم وإعداد:</span>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">المهندس محمود سلامة</span>
          </div>
        </div>
      </footer>

      {/* ======================================================== */}
      {/* MODAL 1: ADD NEW PROPERTY WITH DYNAMIC CUSTOM ATTRIBUTES */}
      {/* ======================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl overflow-hidden my-8 transform transition-all">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">إضافة عقار جديد المنظومة</h2>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveProperty} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              
              {/* Title & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">اسم/عنوان العقار *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: برج السلام / شقة كورنيش / أرض التجمع"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">نوع العقار *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="building">مبنى / عممارة</option>
                    <option value="apartment">شقة سكينة</option>
                    <option value="land">أرض / مساحة</option>
                  </select>
                </div>
              </div>

              {/* Price, Status & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">السعر المطلوبة (جنيه) *</label>
                  <input
                    type="number"
                    required
                    placeholder="مثال: 3500000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">حالة العقار *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="available">متاح للبيع/الإيجار</option>
                    <option value="reserved">محجوز حالياً</option>
                    <option value="sold">تم البيع</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">الموقع / العنوان *</label>
                  <input
                    type="text"
                    required
                    placeholder="المدينة - المنطقة - الشارع"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Image URL & Description */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">رابط صورة العقار (اختياري)</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">الوصف العام</label>
                  <textarea
                    rows={2}
                    placeholder="أدخل أي ملاحظات أو تفاصيل عامة إضافية عن العقار..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* DYNAMIC CUSTOM ATTRIBUTES SECTION */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      <SlidersHorizontal className="w-4 h-4" />
                      الخصائص والصفات المخصصة
                    </h4>
                    <p className="text-[11px] text-slate-400">يمكنك إضافة أي مواصفات خاصة (مثل: عدد الأدوار، التشطيب، عرض الشارع، الترخيص...)</p>
                  </div>
                  <button
                    type="button"
                    onClick={addAttributeRow}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 px-3 py-1.5 rounded-lg transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> إضافة خاصية
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {formData.customAttributes.map((attr, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="اسم الصفة (مثال: عدد الغرف)"
                        value={attr.key}
                        onChange={(e) => handleAttributeChange(index, 'key', e.target.value)}
                        className="w-1/2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <input
                        type="text"
                        placeholder="القيمة (مثال: 3 غرف نوم)"
                        value={attr.value}
                        onChange={(e) => handleAttributeChange(index, 'value', e.target.value)}
                        className="w-1/2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {formData.customAttributes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAttributeRow(index)}
                          className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition shrink-0"
                          title="حذف الصفة"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20 transition"
                >
                  حفظ العقار
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: PROPERTY DETAILS VIEW */}
      {/* ======================================================== */}
      {isDetailModalOpen && selectedProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl overflow-hidden my-8 transform transition-all">
            
            {/* Image Banner */}
            <div className="relative h-64 w-full bg-slate-100 dark:bg-slate-800">
              <img
                src={selectedProperty.imageUrl}
                alt={selectedProperty.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = getPlaceholderImage(selectedProperty.type);
                }}
              />
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="absolute top-4 left-4 w-9 h-9 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white flex items-center justify-center backdrop-blur-md transition"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="absolute bottom-4 right-4 left-4 flex justify-between items-end">
                <div>
                  <div className="mb-1">
                    {renderStatusBadge(selectedProperty.status)}
                  </div>
                  <h2 className="text-xl font-extrabold text-white drop-shadow-md">
                    {selectedProperty.title}
                  </h2>
                </div>
                <div className="bg-slate-900/80 backdrop-blur-md text-emerald-400 font-extrabold px-3 py-1.5 rounded-xl text-base border border-slate-700">
                  {formatCurrency(selectedProperty.price)}
                </div>
              </div>
            </div>

            {/* Content Detail */}
            <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
              
              {/* Basic Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block">نوع العقار</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {renderTypeLabel(selectedProperty.type).label}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block">الموقع</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-rose-500" />
                    {selectedProperty.location}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block">تاريخ الإضافة</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {new Date(selectedProperty.createdAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>
              </div>

              {/* General Description */}
              {selectedProperty.description && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Info className="w-4 h-4 text-indigo-500" /> الوصف التفصيلي:
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    {selectedProperty.description}
                  </p>
                </div>
              )}

              {/* Dynamic Custom Attributes List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-4 h-4" />
                  الصفات والخصائص المخصصة ({selectedProperty.customAttributes?.length || 0}):
                </h4>

                {selectedProperty.customAttributes && selectedProperty.customAttributes.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedProperty.customAttributes.map((attr, i) => (
                      <div 
                        key={i}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/60"
                      >
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{attr.key}:</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{attr.value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">لا توجد خصائص مخصصة مضافة لهذا العقار.</p>
                )}
              </div>

              {/* Designer Credit Note inside Modal */}
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200/60 dark:border-amber-900/40 text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  تصميم النظام بواسطة: <strong>المهندس محمود سلامة</strong>
                </span>
                <span className="text-[10px] bg-amber-200 dark:bg-amber-900 px-2 py-0.5 rounded text-amber-900 dark:text-amber-100 font-semibold">
                  نسخة موثقة
                </span>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
              <button
                onClick={() => handleDeleteProperty(selectedProperty.id, selectedProperty.title)}
                className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
              >
                <Trash2 className="w-4 h-4" />
                <span>حذف العقار</span>
              </button>

              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 rounded-xl text-xs font-bold transition"
              >
                إغلاق
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}