import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Heart, MapPin, Bone, Info, Check, Eye } from 'lucide-react';
import { Pet } from '../types';

interface HomeViewProps {
  pets: Pet[];
  onSelectPet: (pet: Pet) => void;
  onToggleFavorite: (petId: string) => void;
  activeCategory: 'dog' | 'cat' | 'other' | 'all';
  setActiveCategory: (category: 'dog' | 'cat' | 'other' | 'all') => void;
  onNavigateToTab: (tab: 'home' | 'search' | 'messages' | 'profile') => void;
}

export default function HomeView({
  pets,
  onSelectPet,
  onToggleFavorite,
  activeCategory,
  setActiveCategory,
  onNavigateToTab
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [genderFilter, setGenderFilter] = useState<'all' | '雄性' | '雌性'>('all');
  const [ageFilter, setAgeFilter] = useState<'all' | '幼犬' | '青年犬' | '成年'>('all');

  const activeAdvancedFiltersCount = [genderFilter, ageFilter].filter((value) => value !== 'all').length;
  const categoryCounts = useMemo(() => ({
    dog: pets.filter((pet) => pet.type === 'dog').length,
    cat: pets.filter((pet) => pet.type === 'cat').length,
    other: pets.filter((pet) => pet.type === 'other').length,
  }), [pets]);

  // Filtered pets listing based on search query, category, and advanced filters
  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      const matchesSearch = 
        pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pet.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (pet.englishName && pet.englishName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        pet.shelter.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = activeCategory === 'all' ? true : pet.type === activeCategory;
      const matchesGender = genderFilter === 'all' ? true : pet.gender === genderFilter;
      const matchesAge = ageFilter === 'all' ? true : pet.label === ageFilter;

      return matchesSearch && matchesCategory && matchesGender && matchesAge;
    });
  }, [pets, searchQuery, activeCategory, genderFilter, ageFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setGenderFilter('all');
    setAgeFilter('all');
    setActiveCategory('all');
  };

  const selectCategory = (category: 'dog' | 'cat' | 'other') => {
    setGenderFilter('all');
    setAgeFilter('all');
    setActiveCategory(activeCategory === category ? 'all' : category);
  };

  return (
    <div className="flex-1 bg-app-bg min-h-screen pb-24">
      {/* Header */}
      <header className="flex justify-between items-center px-6 pt-5 pb-3 bg-transparent">
        <div className="flex items-center gap-2">
          {/* Logo with Paw Icon */}
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
            <Bone className="w-5 h-5 text-white rotate-45" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-primary font-sans flex items-center gap-1">
            FurForever
          </span>
        </div>
        
        {/* Profile Avatar Clickable */}
        <button 
          onClick={() => onNavigateToTab('profile')}
          className="w-9 h-9 rounded-full border border-primary/20 overflow-hidden shadow-sm hover:scale-105 active:scale-95 transition-all focus:outline-none"
        >
          <img 
            src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200" 
            alt="User profile" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </button>
      </header>

      {/* Hero Welcome Banner */}
      <section className="px-6 py-4">
        <h1 className="text-[28px] font-extrabold text-on-surface tracking-tight leading-9 font-sans">
          寻找你的新朋友
        </h1>
        <p className="text-secondary/70 text-sm mt-1.5 font-medium">
          超过 1,200 只动物正在等待一个家
        </p>
      </section>

      {/* Interactive Search Bar & Filters */}
      <section className="px-6 py-2 flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary/40 w-5 h-5" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索品种、位置..."
            className="w-full h-12 pl-11 pr-4 bg-white border border-surface-container/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface placeholder-secondary/40"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-secondary/50 hover:text-primary font-medium"
            >
              清除
            </button>
          )}
        </div>
        
        {/* Filter Button */}
        <button
          onClick={() => setShowFilterModal(true)}
          className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all focus:outline-none ${
            activeAdvancedFiltersCount > 0
              ? 'bg-primary border-primary text-white shadow-md'
              : 'bg-white border-surface-container/60 text-secondary hover:bg-surface-container/35'
          } relative`}
        >
          <SlidersHorizontal className="w-5 h-5" />
          {activeAdvancedFiltersCount > 0 && (
            <span className="absolute -right-1 -top-1 w-5 h-5 rounded-full bg-orange-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-app-bg">
              {activeAdvancedFiltersCount}
            </span>
          )}
        </button>
      </section>

      {/* Category Icons Tabs */}
      <section className="px-6 py-5">
        <div className="flex gap-4">
          {/* Dogs Category */}
          <button
            onClick={() => selectCategory('dog')}
            className={`flex-1 flex flex-col items-center p-4 rounded-2xl border transition-all duration-300 focus:outline-none ${
              activeCategory === 'dog'
                ? 'bg-primary border-primary text-white shadow-lg scale-[1.02]'
                : 'bg-white border-surface-container/60 text-on-surface hover:bg-surface-container/20'
            }`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2.5 transition-colors ${
              activeCategory === 'dog' ? 'bg-white' : 'bg-surface-container'
            }`}>
              <span className="text-xl">🐶</span>
            </div>
            <span className={`text-sm font-bold tracking-wide ${activeCategory === 'dog' ? 'text-white' : 'text-secondary'}`}>
              狗狗
            </span>
            <span className={`text-[10px] font-bold mt-1 ${activeCategory === 'dog' ? 'text-white/80' : 'text-secondary/45'}`}>
              {categoryCounts.dog} 只
            </span>
          </button>

          {/* Cats Category */}
          <button
            onClick={() => selectCategory('cat')}
            className={`flex-1 flex flex-col items-center p-4 rounded-2xl border transition-all duration-300 focus:outline-none ${
              activeCategory === 'cat'
                ? 'bg-primary border-primary text-white shadow-lg scale-[1.02]'
                : 'bg-white border-surface-container/60 text-on-surface hover:bg-surface-container/20'
            }`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2.5 transition-colors ${
              activeCategory === 'cat' ? 'bg-white' : 'bg-surface-container'
            }`}>
              <span className="text-xl">🐱</span>
            </div>
            <span className={`text-sm font-bold tracking-wide ${activeCategory === 'cat' ? 'text-white' : 'text-secondary'}`}>
              猫咪
            </span>
            <span className={`text-[10px] font-bold mt-1 ${activeCategory === 'cat' ? 'text-white/80' : 'text-secondary/45'}`}>
              {categoryCounts.cat} 只
            </span>
          </button>

          {/* Others Category */}
          <button
            onClick={() => selectCategory('other')}
            className={`flex-1 flex flex-col items-center p-4 rounded-2xl border transition-all duration-300 focus:outline-none ${
              activeCategory === 'other'
                ? 'bg-primary border-primary text-white shadow-lg scale-[1.02]'
                : 'bg-white border-surface-container/60 text-on-surface hover:bg-surface-container/20'
            }`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2.5 transition-colors ${
              activeCategory === 'other' ? 'bg-white' : 'bg-surface-container'
            }`}>
              <span className="text-xl">🐹</span>
            </div>
            <span className={`text-sm font-bold tracking-wide ${activeCategory === 'other' ? 'text-white' : 'text-secondary'}`}>
              其他
            </span>
            <span className={`text-[10px] font-bold mt-1 ${activeCategory === 'other' ? 'text-white/80' : 'text-secondary/45'}`}>
              {categoryCounts.other} 只
            </span>
          </button>
        </div>
      </section>

      {/* Featured Header */}
      <section className="px-6 pt-2 pb-3 flex justify-between items-center">
        <h2 className="text-lg font-extrabold text-on-surface font-sans">
          精选宠物
        </h2>
        {(activeCategory !== 'all' || searchQuery || genderFilter !== 'all' || ageFilter !== 'all') ? (
          <button 
            onClick={resetFilters}
            className="text-primary text-sm font-bold hover:underline"
          >
            清除过滤
          </button>
        ) : (
          <button 
            onClick={() => setActiveCategory('all')}
            className="text-primary text-sm font-bold hover:underline"
          >
            查看全部
          </button>
        )}
      </section>

      {/* Pet Listing */}
      <section className="px-6 space-y-5">
        {filteredPets.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-surface-container">
            <span className="text-4xl">🐾</span>
            <p className="text-secondary/70 mt-3 text-sm font-medium">没有找到符合条件的宠物</p>
            {activeAdvancedFiltersCount > 0 && (
              <p className="text-secondary/45 mt-1 text-xs font-semibold">
                已启用 {activeAdvancedFiltersCount} 个高级筛选
              </p>
            )}
            <button 
              onClick={resetFilters}
              className="mt-4 px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl"
            >
              重置筛选
            </button>
          </div>
        ) : (
          filteredPets.map((pet) => (
            <div 
              key={pet.id}
              className="bg-white rounded-3xl overflow-hidden border border-surface-container/50 shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer"
              onClick={() => onSelectPet(pet)}
            >
              {/* Pet Image Container */}
              <div className="relative aspect-[4/3] w-full bg-surface-container overflow-hidden">
                <img 
                  src={pet.imageUrl} 
                  alt={pet.name} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                
                {/* Age Tag overlay */}
                <div className="absolute left-4 bottom-4 flex gap-1.5 z-10">
                  <span className="bg-primary-container/90 backdrop-blur-sm text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                    {pet.label}
                  </span>
                  {pet.tags.slice(0, 1).map((tag, idx) => (
                    <span key={idx} className="bg-black/40 backdrop-blur-sm text-white text-[11px] font-medium px-3 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Heart Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(pet.id);
                  }}
                  className="absolute right-4 top-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-secondary shadow-md hover:scale-110 active:scale-95 transition-all focus:outline-none z-10"
                >
                  <Heart 
                    className={`w-5 h-5 transition-colors ${
                      pet.isFavorite ? 'fill-red-500 text-red-500' : 'text-secondary/80'
                    }`} 
                  />
                </button>
              </div>

              {/* Pet Info */}
              <div className="p-5">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-on-surface tracking-tight group-hover:text-primary transition-colors">
                    {pet.name}
                  </h3>
                  <span className="text-tertiary font-bold text-xs tracking-wide px-2 py-0.5 bg-tertiary-fixed/40 rounded-md">
                    {pet.gender}
                  </span>
                </div>
                
                <p className="text-secondary/70 text-xs font-semibold mt-1">
                  {pet.breed}
                </p>

                <div className="flex items-center gap-1 text-secondary/50 text-xs mt-3.5 pt-3.5 border-t border-surface-container/60">
                  <MapPin className="w-3.5 h-3.5 text-primary-container" />
                  <span>距离 {pet.distance}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Advanced Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end justify-center z-50 animate-fade-in" onClick={() => setShowFilterModal(false)}>
          <div 
            className="bg-white w-full max-w-md rounded-t-3xl p-6 shadow-xl space-y-6 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-surface-container pb-4">
              <h3 className="text-lg font-extrabold text-on-surface">筛选条件</h3>
              <button 
                onClick={() => setShowFilterModal(false)}
                className="text-secondary/70 font-bold hover:text-primary"
              >
                关闭
              </button>
            </div>

            {/* Gender Selection */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-extrabold text-on-surface">性别</h4>
              <div className="flex gap-2">
                {(['all', '雄性', '雌性'] as const).map((gender) => (
                  <button
                    key={gender}
                    onClick={() => setGenderFilter(gender)}
                    className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      genderFilter === gender
                        ? 'bg-primary border-primary text-white shadow-sm'
                        : 'bg-surface border-surface-container text-secondary hover:bg-surface-container/40'
                    }`}
                  >
                    {gender === 'all' ? '全部' : gender}
                  </button>
                ))}
              </div>
            </div>

            {/* Age Selection */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-extrabold text-on-surface">年龄阶段</h4>
              <div className="flex gap-2 flex-wrap">
                {(['all', '幼犬', '青年犬', '成年'] as const).map((age) => (
                  <button
                    key={age}
                    onClick={() => setAgeFilter(age)}
                    className={`py-2 px-4 rounded-xl border text-xs font-bold transition-all ${
                      ageFilter === age
                        ? 'bg-primary border-primary text-white shadow-sm'
                        : 'bg-surface border-surface-container text-secondary hover:bg-surface-container/40'
                    }`}
                  >
                    {age === 'all' ? '全部阶段' : age}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setGenderFilter('all');
                  setAgeFilter('all');
                }}
                className="flex-1 py-3 bg-surface-container text-secondary font-bold rounded-xl text-xs hover:bg-surface-container-high transition-colors"
              >
                重置
              </button>
              <button
                onClick={() => setShowFilterModal(false)}
                className="flex-1 py-3 bg-primary text-white font-bold rounded-xl text-xs shadow-md hover:bg-primary-hover transition-colors"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
