import React, { useState } from 'react';
import { ArrowLeft, Share2, Heart, MapPin, ShieldAlert, ShieldCheck, Sparkles, Smile } from 'lucide-react';
import { Pet } from '../types';

interface PetDetailsViewProps {
  pet: Pet;
  onBack: () => void;
  onToggleFavorite: () => void;
  onAdopt: () => void;
}

export default function PetDetailsView({ pet, onBack, onToggleFavorite, onAdopt }: PetDetailsViewProps) {
  const [copiedShare, setCopiedShare] = useState(false);

  const handleShare = () => {
    // Custom share link behavior with fallback alert/toast
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const displayGenderAbbr = pet.gender === '雄性' ? '公' : '母';

  return (
    <div className="flex-1 bg-white min-h-screen pb-28 relative">
      {/* Top Fixed Actions overlay */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-30">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white/85 backdrop-blur-sm shadow-md flex items-center justify-center text-on-surface hover:bg-white active:scale-95 transition-all focus:outline-none"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          {copiedShare && (
            <span className="bg-primary text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm animate-fade-in">
              链接已复制
            </span>
          )}
          <button 
            onClick={handleShare}
            className="w-10 h-10 rounded-full bg-white/85 backdrop-blur-sm shadow-md flex items-center justify-center text-on-surface hover:bg-white active:scale-95 transition-all focus:outline-none"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Large Pet Image */}
      <div className="relative aspect-[4/3.2] w-full bg-surface-container overflow-hidden shadow-sm">
        <img 
          src={pet.imageUrl} 
          alt={pet.name} 
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        {/* Trait badges overlay bottom left */}
        <div className="absolute left-6 bottom-6 flex gap-2 flex-wrap">
          {pet.tags.map((tag, idx) => (
            <span 
              key={idx} 
              className="bg-white/95 backdrop-blur-sm text-secondary font-bold text-xs px-4 py-1.5 rounded-full shadow-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Pet Header Details */}
      <div className="px-6 pt-6 space-y-4">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-on-surface font-sans">
              {pet.name.split(' ')[0]} {/* Grab first name or full name */}
            </h1>
            
            <div className="flex items-center gap-1.5 text-secondary/70 text-xs font-semibold mt-1.5">
              <MapPin className="w-4 h-4 text-primary" />
              <span>{pet.shelter}，距离 {pet.distance}</span>
            </div>
          </div>

          {/* Adoptable Tag */}
          <span className="bg-primary text-white font-extrabold text-xs px-3.5 py-2.5 rounded-full shadow-md animate-pulse">
            可领养
          </span>
        </div>

        {/* Dynamic Stats Row (3 boxes) */}
        <div className="grid grid-cols-3 gap-3.5 pt-2">
          {/* Age Stat */}
          <div className="bg-surface-container/40 border border-surface-container/25 rounded-2xl p-3.5 text-center shadow-sm">
            <span className="block text-secondary/50 text-[10px] font-bold uppercase tracking-wider mb-1">
              年龄
            </span>
            <span className="text-primary font-black text-lg tracking-tight">
              {pet.age}
            </span>
          </div>

          {/* Gender Stat */}
          <div className="bg-surface-container/40 border border-surface-container/25 rounded-2xl p-3.5 text-center shadow-sm">
            <span className="block text-secondary/50 text-[10px] font-bold uppercase tracking-wider mb-1">
              性别
            </span>
            <span className="text-primary font-black text-lg tracking-tight">
              {displayGenderAbbr}
            </span>
          </div>

          {/* Weight Stat */}
          <div className="bg-surface-container/40 border border-surface-container/25 rounded-2xl p-3.5 text-center shadow-sm">
            <span className="block text-secondary/50 text-[10px] font-bold uppercase tracking-wider mb-1">
              体重
            </span>
            <span className="text-primary font-black text-lg tracking-tight">
              {pet.weight}
            </span>
          </div>
        </div>

        {/* Section: About Pet */}
        <div className="pt-4 space-y-2.5">
          <h2 className="text-md font-extrabold text-on-surface font-sans">
            关于{pet.name.split(' ')[0]}
          </h2>
          
          <div className="bg-primary-container/10 border-l-4 border-primary p-4 rounded-r-2xl shadow-sm text-secondary text-[13px] leading-relaxed font-sans whitespace-pre-line">
            {pet.description}
          </div>
        </div>

        {/* Section: Health Status (疫苗, 绝育, 芯片) */}
        <div className="pt-4 space-y-3">
          <h2 className="text-md font-extrabold text-on-surface font-sans">
            健康状况
          </h2>

          <div className="space-y-2.5">
            {/* Vaccination */}
            <div className="flex justify-between items-center bg-surface-container/30 p-3.5 rounded-xl border border-surface-container/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                </div>
                <span className="text-xs font-bold text-secondary">疫苗接种</span>
              </div>
              <span className="text-xs font-black text-primary">已更新</span>
            </div>

            {/* Neutered */}
            <div className="flex justify-between items-center bg-surface-container/30 p-3.5 rounded-xl border border-surface-container/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Smile className="w-4 h-4 text-primary" />
                </div>
                <span className="text-xs font-bold text-secondary">已绝育</span>
              </div>
              <span className="text-xs font-black text-primary">
                {pet.neutered}
              </span>
            </div>

            {/* Microchipped */}
            <div className="flex justify-between items-center bg-surface-container/30 p-3.5 rounded-xl border border-surface-container/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <span className="text-xs font-bold text-secondary">已植入芯片</span>
              </div>
              <span className="text-xs font-black text-primary">
                {pet.microchipped}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Adoption Callout Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-surface-container/80 px-6 py-4 pb-safe flex items-center gap-4 shadow-[0_-4px_20px_rgba(0,0,0,0.04)] z-40 max-w-md mx-auto">
        {/* Heart button */}
        <button 
          onClick={onToggleFavorite}
          className="w-12 h-12 rounded-full border border-surface-container/80 flex items-center justify-center shadow-sm text-secondary/80 hover:bg-surface-container/10 active:scale-95 transition-all focus:outline-none"
        >
          <Heart className={`w-6 h-6 ${pet.isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
        </button>

        {/* Main Adopt Button */}
        <button 
          onClick={onAdopt}
          className="flex-1 h-12 bg-primary hover:bg-primary-container text-white font-black rounded-full flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all focus:outline-none"
        >
          <span className="text-sm font-bold tracking-wide">领养 {pet.name.split(' ')[0]}</span>
        </button>
      </div>
    </div>
  );
}
