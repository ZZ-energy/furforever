import React, { useState, useEffect } from 'react';
import { X, Check, Save, ArrowRight, ArrowLeft } from 'lucide-react';
import { Pet, AdoptionApplication } from '../types';

interface ApplicationFormProps {
  pet: Pet;
  onClose: () => void;
  onSubmit: (application: Omit<AdoptionApplication, 'id' | 'date'>) => void;
}

export default function ApplicationForm({ pet, onClose, onSubmit }: ApplicationFormProps) {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('张三');
  const [email, setEmail] = useState('zhangsan@example.com');
  const [phone, setPhone] = useState('138-1234-5678');
  const [houseType, setHouseType] = useState<'apartment' | 'house'>('house');
  const [hasYard, setHasYard] = useState(true);
  const [experience, setExperience] = useState('我从小家里就有养狗的习惯，上一只陪伴我10年的金毛在去年自然老去。我有充足的时间陪伴新宠物，并且懂得如何提供科学健康的饲养环境。');
  const [saveToast, setSaveToast] = useState(false);

  // Load draft if available
  useEffect(() => {
    const draft = localStorage.getItem(`draft_adopt_${pet.id}`);
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        setFullName(parsed.fullName || '张三');
        setEmail(parsed.email || 'zhangsan@example.com');
        setPhone(parsed.phone || '138-1234-5678');
        setHouseType(parsed.houseType || 'house');
        setHasYard(parsed.hasYard ?? true);
        setExperience(parsed.experience || '');
      } catch (e) {
        console.error("Failed to parse draft", e);
      }
    }
  }, [pet.id]);

  const saveDraft = () => {
    const draftData = { fullName, email, phone, houseType, hasYard, experience };
    localStorage.setItem(`draft_adopt_${pet.id}`, JSON.stringify(draftData));
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!fullName.trim() || !email.trim() || !phone.trim()) {
        alert('请填写所有必填的个人信息');
        return;
      }
    }
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    setStep(step - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      handleNextStep();
      return;
    }

    onSubmit({
      petId: pet.id,
      petName: `${pet.name.split(' ')[0]} 的申请`,
      petImage: pet.imageUrl,
      status: 'applied',
      statusText: '状态：已提交申请，等待初审',
      formDetails: {
        fullName,
        email,
        phone,
        houseType,
        hasYard,
        experience,
      },
    });

    // Clear draft
    localStorage.removeItem(`draft_adopt_${pet.id}`);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-app-bg w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <header className="flex justify-between items-center px-6 py-4 bg-white border-b border-surface-container/60">
          <div className="flex items-center gap-1.5 text-primary font-black font-sans text-sm">
            <span>🐾</span>
            <span>pets FurForever</span>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container/60 hover:bg-surface-container flex items-center justify-center text-secondary/80 focus:outline-none"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="text-xl font-extrabold text-on-surface font-sans">领养申请</h2>
            <p className="text-secondary/60 text-xs leading-relaxed max-w-xs mx-auto">
              请向我们介绍一下您自己，开始迎接新毛茸茸的朋友回家的旅程。
            </p>
          </div>

          {/* Stepper progress */}
          <div className="flex items-center justify-between px-6 py-2 relative">
            {/* Progress line indicator */}
            <div className="absolute left-12 right-12 top-1/2 -translate-y-1/2 h-0.5 bg-surface-container-highest z-0">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${((step - 1) / 2) * 100}%` }}
              />
            </div>

            {/* Step 1 */}
            <button 
              onClick={() => step > 1 && setStep(1)}
              className="flex flex-col items-center gap-1.5 z-10 focus:outline-none"
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                step >= 1 ? 'bg-primary text-white shadow-sm' : 'bg-surface-container-highest text-secondary'
              }`}>
                {step > 1 ? <Check className="w-4 h-4" /> : '1'}
              </div>
              <span className={`text-[10px] font-bold ${step >= 1 ? 'text-primary' : 'text-secondary/60'}`}>
                个人信息
              </span>
            </button>

            {/* Step 2 */}
            <button 
              onClick={() => step > 2 && setStep(2)}
              className="flex flex-col items-center gap-1.5 z-10 focus:outline-none"
              disabled={step < 2}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                step >= 2 ? 'bg-primary text-white shadow-sm' : 'bg-surface-container-highest text-secondary'
              }`}>
                {step > 2 ? <Check className="w-4 h-4" /> : '2'}
              </div>
              <span className={`text-[10px] font-bold ${step >= 2 ? 'text-primary' : 'text-secondary/60'}`}>
                居住情况
              </span>
            </button>

            {/* Step 3 */}
            <div className="flex flex-col items-center gap-1.5 z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                step >= 3 ? 'bg-primary text-white shadow-sm' : 'bg-surface-container-highest text-secondary'
              }`}>
                3
              </div>
              <span className={`text-[10px] font-bold ${step >= 3 ? 'text-primary' : 'text-secondary/60'}`}>
                养宠经验
              </span>
            </div>
          </div>

          {/* Form Content Wrapper */}
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 border border-surface-container/60 shadow-sm space-y-5">
            {step === 1 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-sm font-extrabold text-on-surface border-b border-surface-container pb-2 mb-1">
                  个人信息
                </h3>
                
                {/* Full name input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-secondary">全名</label>
                  <input 
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 bg-surface border border-surface-container/70 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface"
                  />
                </div>

                {/* Email input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-secondary">电子邮件地址</label>
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 bg-surface border border-surface-container/70 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface"
                  />
                </div>

                {/* Phone input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-secondary">电话号码</label>
                  <input 
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 bg-surface border border-surface-container/70 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-sm font-extrabold text-on-surface border-b border-surface-container pb-2 mb-1">
                  居住环境
                </h3>

                {/* House Type selector buttons */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-secondary">房屋类型</label>
                  <div className="flex gap-3">
                    {/* Apartment */}
                    <button
                      type="button"
                      onClick={() => setHouseType('apartment')}
                      className={`flex-1 py-3.5 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-extrabold transition-all ${
                        houseType === 'apartment'
                          ? 'bg-primary/10 border-primary text-primary shadow-sm'
                          : 'bg-surface border-surface-container/70 text-secondary hover:bg-surface-container/30'
                      }`}
                    >
                      <span>🏢</span> 公寓
                    </button>
                    {/* House */}
                    <button
                      type="button"
                      onClick={() => setHouseType('house')}
                      className={`flex-1 py-3.5 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-extrabold transition-all ${
                        houseType === 'house'
                          ? 'bg-primary/10 border-primary text-primary shadow-sm'
                          : 'bg-surface border-surface-container/70 text-secondary hover:bg-surface-container/30'
                      }`}
                    >
                      <span>🏠</span> 独立房屋
                    </button>
                  </div>
                </div>

                {/* Yard Checkbox */}
                <div className="pt-2">
                  <label className="flex items-center gap-3 bg-surface border border-surface-container/75 p-3.5 rounded-xl cursor-pointer hover:bg-surface-container/20 transition-colors">
                    <input 
                      type="checkbox"
                      checked={hasYard}
                      onChange={(e) => setHasYard(e.target.checked)}
                      className="w-4.5 h-4.5 rounded border-surface-container text-primary focus:ring-primary/20"
                    />
                    <span className="text-xs font-bold text-on-surface">
                      我有一个安全有围栏的院子。
                    </span>
                  </label>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-sm font-extrabold text-on-surface border-b border-surface-container pb-2 mb-1">
                  养宠经验 & 描述
                </h3>

                {/* Experience text area */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-secondary">
                    请问您过去是否有过养宠经验？请简单描述：
                  </label>
                  <textarea 
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    required
                    rows={5}
                    placeholder="例如：您过去是否养过狗或猫？您的空闲时间如何安排？家里是否有其他宠物等。"
                    className="w-full p-3.5 bg-surface border border-surface-container/75 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface resize-none leading-relaxed"
                  />
                </div>
              </div>
            )}

            {/* Form footer actions */}
            <div className="flex gap-3 pt-3 border-t border-surface-container/60 mt-2">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="px-4 py-3 bg-surface-container text-secondary font-bold rounded-xl text-xs hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>上一步</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={saveDraft}
                  className="flex-1 py-3 bg-white border border-surface-container text-secondary font-bold rounded-xl text-xs hover:bg-surface-container/20 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Save className="w-4 h-4 text-primary" />
                  <span>保存草稿</span>
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="flex-1 py-3 bg-primary text-white font-bold rounded-xl text-xs shadow-md hover:bg-primary-hover transition-all flex items-center justify-center gap-1"
                >
                  <span>下一步</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="flex-1 py-3 bg-primary text-white font-bold rounded-xl text-xs shadow-md hover:bg-primary-hover transition-all flex items-center justify-center gap-1"
                >
                  <span>提交申请</span>
                  <Check className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Saved Toast Alert Overlay */}
        {saveToast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-on-surface/95 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg z-50 flex items-center gap-1.5 animate-fade-in">
            <Check className="w-4 h-4 text-green-400" />
            <span>草稿已成功保存到本地！</span>
          </div>
        )}
      </div>
    </div>
  );
}
