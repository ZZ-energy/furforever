import React, { useEffect, useState } from 'react';
import { Bell, Bone, Check, ChevronRight, Edit2, Heart, HelpCircle, Home, LogOut, Mail, MapPin, PawPrint, Phone, Settings, UserPlus } from 'lucide-react';
import { Pet, AdoptionApplication, RegisteredUser } from '../types';
import RegistrationForm from './RegistrationForm';

interface ProfileViewProps {
  applications: AdoptionApplication[];
  favoritePets: Pet[];
  registeredUser: RegisteredUser | null;
  onToggleFavorite: (petId: string) => void;
  onSelectPet: (pet: Pet) => void;
  onRegisterUser: (user: Omit<RegisteredUser, 'id' | 'createdAt'>) => Promise<void>;
  onLogout: () => void;
  onResetData: () => void;
}

export default function ProfileView({
  applications,
  favoritePets,
  registeredUser,
  onToggleFavorite,
  onSelectPet,
  onRegisterUser,
  onLogout,
  onResetData
}: ProfileViewProps) {
  const [userName, setUserName] = useState('Alex Mercer');
  const [userBio, setUserBio] = useState('在华盛顿州西雅图寻找毛茸茸的朋友');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [tempName, setTempName] = useState('');
  const [tempBio, setTempBio] = useState('');

  useEffect(() => {
    if (registeredUser) {
      setUserName(registeredUser.fullName);
      setUserBio(`${registeredUser.city || '城市待补充'} · ${formatPetPreference(registeredUser.preferredPetType)} · ${formatHomeType(registeredUser.homeType)}`);
    }
  }, [registeredUser]);

  const handleEditProfile = () => {
    setTempName(userName);
    setTempBio(userBio);
    setIsEditingProfile(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      setUserName(tempName.trim());
      setUserBio(tempBio.trim());
    }
    setIsEditingProfile(false);
  };

  const handleRegisterUser = async (user: Omit<RegisteredUser, 'id' | 'createdAt'>) => {
    await onRegisterUser(user);
    setIsRegistering(false);
  };

  return (
    <div className="flex-1 bg-app-bg min-h-screen pb-24">
      {/* Header */}
      <header className="flex justify-between items-center px-6 pt-5 pb-3 bg-transparent">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
            <Bone className="w-5 h-5 text-white rotate-45" />
          </div>
          <span className="text-xl font-extrabold text-primary font-sans">
            FurForever
          </span>
        </div>
        
        <div className="w-9 h-9 rounded-full overflow-hidden border border-primary/20 shadow-sm">
          <img 
            src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200" 
            alt="User profile" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </header>

      {/* Hero Profile Banner Section */}
      <section className="flex flex-col items-center py-6 text-center">
        <div className="relative">
          {/* Main profile avatar */}
          <div className="w-24 h-24 rounded-full p-1 bg-white border-2 border-primary/20 shadow-md">
            <div className="w-full h-full rounded-full overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200" 
                alt={userName} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          {/* Pencil Edit overlay */}
          <button
            onClick={handleEditProfile}
            className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-md border-2 border-white hover:scale-110 active:scale-95 transition-all focus:outline-none"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <h2 className="text-xl font-black text-on-surface mt-3.5 tracking-tight font-sans">
          {userName}
        </h2>
        <p className="text-secondary/60 text-xs font-semibold mt-1 max-w-xs px-4">
          {userBio}
        </p>
      </section>

      {/* Profile Edit Dialog Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form 
            onSubmit={handleSaveProfile}
            className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl space-y-4"
          >
            <h3 className="text-md font-extrabold text-on-surface">编辑个人资料</h3>
            
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-secondary">昵称/姓名</label>
              <input 
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                required
                className="w-full h-11 px-3 bg-surface border border-surface-container rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-secondary">简介/位置</label>
              <input 
                type="text"
                value={tempBio}
                onChange={(e) => setTempBio(e.target.value)}
                className="w-full h-11 px-3 bg-surface border border-surface-container rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="flex-1 py-2.5 bg-surface-container text-secondary font-bold rounded-xl text-xs"
              >
                取消
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-primary text-white font-bold rounded-xl text-xs shadow-sm"
              >
                保存
              </button>
            </div>
          </form>
        </div>
      )}

      {isRegistering && (
        <RegistrationForm
          onClose={() => setIsRegistering(false)}
          onSubmit={handleRegisterUser}
        />
      )}

      {/* Section: Registered User */}
      <section className="px-6 py-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-md font-black text-on-surface font-sans">
            领养人账户
          </h3>
          {registeredUser && (
            <span className="text-[10px] font-extrabold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
              已注册
            </span>
          )}
        </div>

        {registeredUser ? (
          <div className="bg-white rounded-2xl p-5 border border-surface-container/60 shadow-sm space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-extrabold text-on-surface truncate">
                  {registeredUser.fullName}
                </h4>
                <p className="text-[11px] font-semibold text-secondary/60 mt-0.5">
                  {new Date(registeredUser.createdAt).toLocaleDateString('zh-CN')} 创建
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-secondary/75">
                <Mail className="w-4 h-4 text-primary" />
                <span className="truncate">{registeredUser.email}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-secondary/75">
                <Phone className="w-4 h-4 text-primary" />
                <span>{registeredUser.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-secondary/75">
                <MapPin className="w-4 h-4 text-primary" />
                <span>{registeredUser.city || '城市待补充'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface rounded-xl p-3 border border-surface-container/70">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-secondary/60">
                  <PawPrint className="w-3.5 h-3.5" />
                  偏好
                </div>
                <p className="text-xs font-black text-on-surface mt-1">
                  {formatPetPreference(registeredUser.preferredPetType)}
                </p>
              </div>
              <div className="bg-surface rounded-xl p-3 border border-surface-container/70">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-secondary/60">
                  <Home className="w-3.5 h-3.5" />
                  住房
                </div>
                <p className="text-xs font-black text-on-surface mt-1">
                  {formatHomeType(registeredUser.homeType)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsRegistering(true)}
            className="w-full bg-white rounded-2xl p-5 border border-primary/15 shadow-sm flex items-center justify-between text-left hover:border-primary/40 active:scale-[0.99] transition-all focus:outline-none"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-on-surface">
                  创建领养人档案
                </h4>
                <p className="text-[11px] font-semibold text-secondary/60 mt-0.5">
                  保存联系信息与领养偏好
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-secondary/40" />
          </button>
        )}
      </section>

      {/* Section: My Applications (我的申请) */}
      <section className="px-6 py-4 space-y-3">
        <h3 className="text-md font-black text-on-surface font-sans">
          我的申请
        </h3>

        {applications.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-surface-container/60 text-secondary/60 text-xs font-medium">
            您还没有提交任何领养申请。快去挑选喜欢的宠物吧！
          </div>
        ) : (
          applications.map((app) => (
            <div 
              key={app.id}
              className="bg-white rounded-2xl p-5 border border-surface-container/60 shadow-sm space-y-5"
            >
              {/* Pet Info row */}
              <div className="flex gap-4 items-center">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-surface-container flex-shrink-0">
                  <img 
                    src={app.petImage} 
                    alt={app.petName} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-on-surface leading-tight">
                    {app.petName}
                  </h4>
                  <p className="text-[11px] font-bold text-primary mt-1">
                    {app.statusText}
                  </p>
                </div>
              </div>

              {/* Adoption Horizontal Stepper */}
              <div className="flex items-center justify-between px-2 pt-2 relative">
                {/* Stepper background track */}
                <div className="absolute left-6 right-6 top-[10px] h-0.5 bg-surface-container-high z-0" />
                
                {/* Progress highlight line based on status */}
                <div 
                  className="absolute left-6 h-0.5 bg-primary z-0 transition-all duration-300"
                  style={{
                    width: 
                      app.status === 'applied' ? '0%' :
                      app.status === 'reviewing' ? '33.33%' :
                      app.status === 'meet' ? '66.66%' : '100%'
                  }}
                />

                {/* Step 1: Applied */}
                <div className="flex flex-col items-center gap-1.5 z-10">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    ['applied', 'reviewing', 'meet', 'home'].includes(app.status)
                      ? 'bg-primary text-white shadow-sm ring-4 ring-primary/10'
                      : 'bg-surface-container-high text-secondary/50'
                  }`}>
                    <Check className="w-3 h-3 stroke-[3px]" />
                  </div>
                  <span className="text-[9px] font-extrabold text-secondary">已申请</span>
                </div>

                {/* Step 2: Reviewing */}
                <div className="flex flex-col items-center gap-1.5 z-10">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    ['reviewing', 'meet', 'home'].includes(app.status)
                      ? 'bg-primary text-white shadow-sm ring-4 ring-primary/10'
                      : 'bg-surface-container-high text-secondary/50'
                  }`}>
                    {['reviewing', 'meet', 'home'].includes(app.status) ? (
                      <Check className="w-3 h-3 stroke-[3px]" />
                    ) : (
                      <span className="w-1.5 h-1.5 bg-white rounded-full" />
                    )}
                  </div>
                  <span className="text-[9px] font-extrabold text-secondary">审查中</span>
                </div>

                {/* Step 3: Meet */}
                <div className="flex flex-col items-center gap-1.5 z-10">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    ['meet', 'home'].includes(app.status)
                      ? 'bg-primary text-white shadow-sm ring-4 ring-primary/10'
                      : 'bg-surface-container-high text-secondary/50'
                  }`}>
                    {['meet', 'home'].includes(app.status) ? (
                      <Check className="w-3 h-3 stroke-[3px]" />
                    ) : (
                      <span className="w-1.5 h-1.5 bg-white rounded-full" />
                    )}
                  </div>
                  <span className="text-[9px] font-extrabold text-secondary">见面</span>
                </div>

                {/* Step 4: Home */}
                <div className="flex flex-col items-center gap-1.5 z-10">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    app.status === 'home'
                      ? 'bg-primary text-white shadow-sm ring-4 ring-primary/10'
                      : 'bg-surface-container-high text-secondary/50'
                  }`}>
                    {app.status === 'home' ? (
                      <Check className="w-3 h-3 stroke-[3px]" />
                    ) : (
                      <span className="w-1.5 h-1.5 bg-white rounded-full" />
                    )}
                  </div>
                  <span className="text-[9px] font-extrabold text-secondary">回家</span>
                </div>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Section: Favorite Pets (收藏的宠物) */}
      <section className="px-6 py-4 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-md font-black text-on-surface font-sans">
            收藏的宠物
          </h3>
          <span className="text-primary text-xs font-bold font-sans">
            共 {favoritePets.length} 只
          </span>
        </div>

        {favoritePets.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-surface-container/60 text-secondary/60 text-xs font-medium">
            暂无收藏的宠物。快去首页点亮爱心吧！
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {favoritePets.map((pet) => (
              <div 
                key={pet.id}
                onClick={() => onSelectPet(pet)}
                className="bg-white border border-surface-container/60 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group"
              >
                {/* Pet Image with heart */}
                <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
                  <img 
                    src={pet.imageUrl} 
                    alt={pet.name} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(pet.id);
                    }}
                    className="absolute right-2 top-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md"
                  >
                    <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                  </button>
                </div>

                {/* Pet Summary */}
                <div className="p-3.5 space-y-1">
                  <h4 className="text-xs font-black text-on-surface truncate">
                    {pet.name.split(' ')[0]}
                  </h4>
                  <p className="text-[10px] font-semibold text-secondary/60 truncate">
                    {pet.age} · {pet.breed}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section: Settings & Support (设置与支持) */}
      <section className="px-6 py-4 space-y-3">
        <h3 className="text-md font-black text-on-surface font-sans">
          设置与支持
        </h3>

        <div className="bg-white border border-surface-container/60 rounded-2xl overflow-hidden divide-y divide-surface-container/40">
          {/* Item 1 */}
          <div className="flex justify-between items-center p-4 hover:bg-surface-container/20 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Settings className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-on-surface">账户偏好</span>
            </div>
            <ChevronRight className="w-4 h-4 text-secondary/40" />
          </div>

          {/* Item 2 */}
          <div className="flex justify-between items-center p-4 hover:bg-surface-container/20 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Bell className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-on-surface">通知</span>
            </div>
            <ChevronRight className="w-4 h-4 text-secondary/40" />
          </div>

          {/* Item 3 */}
          <div className="flex justify-between items-center p-4 hover:bg-surface-container/20 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <HelpCircle className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-on-surface">帮助与支持</span>
            </div>
            <ChevronRight className="w-4 h-4 text-secondary/40" />
          </div>
        </div>
      </section>

      {/* Logout/Reset actions button */}
      <section className="px-6 pt-4 pb-8 flex flex-col items-center gap-3">
        <button
          onClick={onLogout}
          className="px-6 py-2.5 bg-primary text-white font-extrabold text-xs rounded-full border border-primary hover:bg-primary-hover active:scale-95 transition-all focus:outline-none flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          <span>退出登录</span>
        </button>
        <button
          onClick={onResetData}
          className="px-6 py-2.5 bg-red-50 text-red-600 font-extrabold text-xs rounded-full border border-red-100 hover:bg-red-100 active:scale-95 transition-all focus:outline-none flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          <span>重置演示数据</span>
        </button>
      </section>
    </div>
  );
}

function formatPetPreference(type: RegisteredUser['preferredPetType']) {
  const labels: Record<RegisteredUser['preferredPetType'], string> = {
    all: '不限类型',
    dog: '狗狗',
    cat: '猫咪',
    other: '其他宠物',
  };
  return labels[type];
}

function formatHomeType(type: RegisteredUser['homeType']) {
  return type === 'house' ? '独立房屋' : '公寓';
}
