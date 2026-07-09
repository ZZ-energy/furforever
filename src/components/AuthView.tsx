import React, { useState } from 'react';
import { Bone, Check, Home, LoaderCircle, Lock, Mail, MapPin, PawPrint, Phone, UserPlus } from 'lucide-react';
import { AuthLoginPayload, AuthRegisterPayload, RegisteredUser } from '../types';

interface AuthViewProps {
  isSupabaseConfigured: boolean;
  onLogin: (payload: AuthLoginPayload) => Promise<void>;
  onRegister: (payload: AuthRegisterPayload) => Promise<string | void>;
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

export default function AuthView({ isSupabaseConfigured, onLogin, onRegister }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredPetType, setPreferredPetType] = useState<RegisteredUser['preferredPetType']>('all');
  const [homeType, setHomeType] = useState<RegisteredUser['homeType']>('apartment');
  const [hasYard, setHasYard] = useState(false);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegistering = mode === 'register';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('');

    if (!isSupabaseConfigured) {
      setError('Supabase 未配置，无法登录或注册账号。');
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError('请输入邮箱和密码。');
      return;
    }

    if (isRegistering) {
      if (!fullName.trim() || !phone.trim()) {
        setError('请填写姓名和电话。');
        return;
      }

      if (password.length < 6) {
        setError('密码至少需要 6 位。');
        return;
      }

      if (password !== confirmPassword) {
        setError('两次输入的密码不一致。');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (isRegistering) {
        const message = await onRegister({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          city: city.trim(),
          preferredPetType,
          homeType,
          hasYard,
          notes: notes.trim(),
          password,
        });
        setStatus(message || '注册成功。');
      } else {
        await onLogin({
          email: email.trim().toLowerCase(),
          password,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败，请稍后重试。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-full bg-app-bg flex flex-col px-6 py-8 overflow-y-auto">
      <header className="flex items-center gap-2 mb-8">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shadow-sm">
          <Bone className="w-5 h-5 text-white rotate-45" />
        </div>
        <span className="text-2xl font-extrabold text-primary font-sans">
          FurForever
        </span>
      </header>

      <section className="space-y-2 mb-6">
        <h1 className="text-2xl font-black text-on-surface tracking-tight">
          {isRegistering ? '注册账号' : '登录账号'}
        </h1>
        <p className="text-xs font-semibold text-secondary/65">
          {isRegistering ? '创建领养人资料并保存到数据库' : '使用邮箱和密码继续'}
        </p>
      </section>

      <div className="grid grid-cols-2 gap-2 bg-surface-container/70 rounded-2xl p-1 mb-5">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
            setStatus('');
          }}
          className={`h-10 rounded-xl text-xs font-extrabold transition-all ${
            mode === 'login'
              ? 'bg-white text-primary shadow-sm'
              : 'text-secondary/70'
          }`}
        >
          登录
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
            setStatus('');
          }}
          className={`h-10 rounded-xl text-xs font-extrabold transition-all ${
            mode === 'register'
              ? 'bg-white text-primary shadow-sm'
              : 'text-secondary/70'
          }`}
        >
          注册
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegistering && (
          <>
            <AuthInput
              icon={<UserPlus className="w-4 h-4" />}
              label="姓名"
              type="text"
              value={fullName}
              onChange={setFullName}
              required
            />
            <AuthInput
              icon={<Phone className="w-4 h-4" />}
              label="电话"
              type="tel"
              value={phone}
              onChange={setPhone}
              required
            />
            <AuthInput
              icon={<MapPin className="w-4 h-4" />}
              label="城市"
              type="text"
              value={city}
              onChange={setCity}
            />
          </>
        )}

        <AuthInput
          icon={<Mail className="w-4 h-4" />}
          label="邮箱"
          type="email"
          value={email}
          onChange={setEmail}
          required
        />
        <AuthInput
          icon={<Lock className="w-4 h-4" />}
          label="密码"
          type="password"
          value={password}
          onChange={setPassword}
          required
        />

        {isRegistering && (
          <>
            <AuthInput
              icon={<Lock className="w-4 h-4" />}
              label="确认密码"
              type="password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              required
            />

            <div className="bg-white rounded-2xl p-4 border border-surface-container/70 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-secondary">
                  <PawPrint className="w-4 h-4 text-primary" />
                  偏好宠物
                </div>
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
                <div className="flex items-center gap-1.5 text-xs font-bold text-secondary">
                  <Home className="w-4 h-4 text-primary" />
                  住房类型
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setHomeType('apartment')}
                    className={`h-11 rounded-xl border text-xs font-extrabold transition-all ${
                      homeType === 'apartment'
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'bg-surface border-surface-container/70 text-secondary'
                    }`}
                  >
                    公寓
                  </button>
                  <button
                    type="button"
                    onClick={() => setHomeType('house')}
                    className={`h-11 rounded-xl border text-xs font-extrabold transition-all ${
                      homeType === 'house'
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'bg-surface border-surface-container/70 text-secondary'
                    }`}
                  >
                    独立房屋
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-3 bg-surface border border-surface-container/75 p-3.5 rounded-xl cursor-pointer">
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
          </>
        )}

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        {status && (
          <div className="bg-green-50 border border-green-100 text-green-700 text-xs font-bold rounded-xl px-4 py-3">
            {status}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !isSupabaseConfigured}
          className="w-full h-12 bg-primary text-white rounded-2xl text-sm font-black shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isSubmitting ? (
            <LoaderCircle className="w-4 h-4 animate-spin" />
          ) : (
            <Check className="w-4 h-4" />
          )}
          <span>{isSubmitting ? '处理中' : isRegistering ? '注册并进入' : '登录'}</span>
        </button>
      </form>
    </div>
  );
}

interface AuthInputProps {
  icon: React.ReactNode;
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}

function AuthInput({ icon, label, type, value, onChange, required }: AuthInputProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-secondary">{label}</label>
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary/45">
          {icon}
        </div>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className="w-full h-11 pl-10 pr-3 bg-white border border-surface-container/70 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface"
        />
      </div>
    </div>
  );
}
