import React, { useState } from 'react';
import { Check, Home, LoaderCircle, Mail, MapPin, Phone, UserPlus, X } from 'lucide-react';
import { RegisteredUser } from '../types';

interface RegistrationFormProps {
  onClose: () => void;
  onSubmit: (user: Omit<RegisteredUser, 'id' | 'createdAt'>) => Promise<void>;
}

const petOptions: Array<{
  value: RegisteredUser['preferredPetType'];
  label: string;
}> = [
  { value: 'all', label: '不限' },
  { value: 'dog', label: '狗狗' },
  { value: 'cat', label: '猫咪' },
  { value: 'other', label: '其他' },
];

export default function RegistrationForm({ onClose, onSubmit }: RegistrationFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [preferredPetType, setPreferredPetType] = useState<RegisteredUser['preferredPetType']>('all');
  const [homeType, setHomeType] = useState<RegisteredUser['homeType']>('apartment');
  const [hasYard, setHasYard] = useState(false);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError('请填写姓名、邮箱和电话。');
      return;
    }

    if (!email.includes('@')) {
      setError('请输入有效的邮箱地址。');
      return;
    }

    setIsSaving(true);
    try {
      await onSubmit({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        city: city.trim(),
        preferredPetType,
        homeType,
        hasYard,
        notes: notes.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册保存失败，请稍后重试。');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-app-bg w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        <header className="flex justify-between items-center px-6 py-4 bg-white border-b border-surface-container/60">
          <div className="flex items-center gap-2 text-primary font-black font-sans text-sm">
            <UserPlus className="w-4 h-4" />
            <span>领养人注册</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container/60 hover:bg-surface-container flex items-center justify-center text-secondary/80 focus:outline-none"
            aria-label="关闭注册表单"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="bg-white rounded-2xl p-5 border border-surface-container/60 shadow-sm space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-secondary">姓名</label>
              <div className="relative">
                <UserPlus className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary/45" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full h-11 pl-10 pr-3 bg-surface border border-surface-container/70 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-secondary">邮箱</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary/45" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-11 pl-10 pr-3 bg-surface border border-surface-container/70 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-secondary">电话</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary/45" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full h-11 pl-10 pr-3 bg-surface border border-surface-container/70 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-secondary">城市</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary/45" />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 bg-surface border border-surface-container/70 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-surface-container/60 shadow-sm space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-secondary">偏好宠物</label>
              <div className="grid grid-cols-4 gap-2">
                {petOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPreferredPetType(option.value)}
                    className={`h-10 rounded-xl border text-xs font-extrabold transition-all ${
                      preferredPetType === option.value
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'bg-surface border-surface-container/70 text-secondary'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-secondary">住房类型</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setHomeType('apartment')}
                  className={`h-12 rounded-xl border flex items-center justify-center gap-2 text-xs font-extrabold transition-all ${
                    homeType === 'apartment'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-surface border-surface-container/70 text-secondary'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  公寓
                </button>
                <button
                  type="button"
                  onClick={() => setHomeType('house')}
                  className={`h-12 rounded-xl border flex items-center justify-center gap-2 text-xs font-extrabold transition-all ${
                    homeType === 'house'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-surface border-surface-container/70 text-secondary'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  独立房屋
                </button>
              </div>
            </div>

            <label className="flex items-center gap-3 bg-surface border border-surface-container/75 p-3.5 rounded-xl cursor-pointer hover:bg-surface-container/20 transition-colors">
              <input
                type="checkbox"
                checked={hasYard}
                onChange={(e) => setHasYard(e.target.checked)}
                className="w-4.5 h-4.5 rounded border-surface-container text-primary focus:ring-primary/20"
              />
              <span className="text-xs font-bold text-on-surface">有安全围栏的院子</span>
            </label>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-secondary">备注</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full p-3.5 bg-surface border border-surface-container/75 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface resize-none leading-relaxed"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div className="flex gap-3 pb-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 py-3 bg-white border border-surface-container text-secondary font-bold rounded-xl text-xs hover:bg-surface-container/20 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-3 bg-primary text-white font-bold rounded-xl text-xs shadow-md hover:bg-primary-hover transition-all flex items-center justify-center gap-1.5 disabled:opacity-70"
            >
              {isSaving ? (
                <LoaderCircle className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{isSaving ? '保存中' : '创建档案'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
