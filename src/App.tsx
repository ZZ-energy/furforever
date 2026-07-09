import React, { useState, useEffect } from 'react';
import { INITIAL_PETS, INITIAL_CHATS, INITIAL_APPLICATIONS } from './data';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { Pet, Chat, AdoptionApplication, ChatMessage, AuthLoginPayload, AuthRegisterPayload, RegisteredUser } from './types';
import Navbar from './components/Navbar';
import AuthView from './components/AuthView';
import HomeView from './components/HomeView';
import PetDetailsView from './components/PetDetailsView';
import ApplicationForm from './components/ApplicationForm';
import MessagesView from './components/MessagesView';
import ProfileView from './components/ProfileView';
import { Smartphone, Monitor, Info, Check, RefreshCw, AlertTriangle } from 'lucide-react';
import {
  checkRegisteredUsersTable,
  fetchRegisteredUser,
  fetchPets,
  toggleFavorite as apiToggleFavorite,
  fetchChats,
  createChat as apiCreateChat,
  sendMessage as apiSendMessage,
  markChatAsRead as apiMarkChatAsRead,
  fetchApplications,
  createApplication as apiCreateApplication,
  createRegisteredUser as apiCreateRegisteredUser,
  signInUser as apiSignInUser,
  signOutUser as apiSignOutUser,
  signUpUser as apiSignUpUser,
  subscribeToAuthChanges,
  resetAllData
} from './lib/api';

const REGISTERED_USER_STORAGE_KEY = 'furforever_registered_user';

export default function App() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [applications, setApplications] = useState<AdoptionApplication[]>([]);
  const [authUser, setAuthUser] = useState<SupabaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [registeredUser, setRegisteredUser] = useState<RegisteredUser | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'messages' | 'profile'>('home');
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [isAdopting, setIsAdopting] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'dog' | 'cat' | 'other' | 'all'>('all');
  const [notification, setNotification] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 检测 Supabase 是否配置
  const isSupabaseConfigured = 
    import.meta.env.VITE_SUPABASE_URL && 
    import.meta.env.VITE_SUPABASE_URL !== 'https://your-project-id.supabase.co' &&
    import.meta.env.VITE_SUPABASE_ANON_KEY &&
    import.meta.env.VITE_SUPABASE_ANON_KEY !== 'your-anon-key';

  async function loadRegisteredProfile(userId: string) {
    try {
      const profile = await fetchRegisteredUser(userId);
      setRegisteredUser(profile);
      if (profile) {
        saveRegisteredUserToStorage(profile);
      } else {
        clearRegisteredUserStorage();
      }
    } catch (err) {
      console.error('读取注册用户档案失败：', err);
      const cachedUser = loadRegisteredUserFromStorage();
      setRegisteredUser(cachedUser?.id === userId ? cachedUser : null);
    }
  }

  // 初始化登录状态
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthUser(null);
      setRegisteredUser(loadRegisteredUserFromStorage());
      setIsAuthReady(true);
      return;
    }

    let cancelled = false;

    async function initAuth() {
      try {
        if (cancelled) return;
        await apiSignOutUser();
        setAuthUser(null);
        setRegisteredUser(null);
        clearRegisteredUserStorage();
      } catch (err) {
        console.error('初始化登录状态失败：', err);
      } finally {
        if (!cancelled) {
          setIsAuthReady(true);
        }
      }
    }

    const { data } = subscribeToAuthChanges((user) => {
      setAuthUser(user);
      if (user) {
        void loadRegisteredProfile(user.id);
      } else {
        setRegisteredUser(null);
        clearRegisteredUserStorage();
      }
      setIsAuthReady(true);
    });

    void initAuth();

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [isSupabaseConfigured]);

  // 加载数据
  useEffect(() => {
    async function loadData() {
      if (isSupabaseConfigured && (!isAuthReady || !authUser)) {
        setIsLoading(false);
        return;
      }

      if (!isSupabaseConfigured) {
        // 使用 Mock 数据作为 Fallback
        setPets(INITIAL_PETS);
        setChats(INITIAL_CHATS);
        setApplications(INITIAL_APPLICATIONS);
        setRegisteredUser(loadRegisteredUserFromStorage());
        setIsLoading(false);
        return;
      }

      try {
        const [petsData, chatsData, appsData] = await Promise.all([
          fetchPets(),
          fetchChats(),
          fetchApplications()
        ]);
        setPets(petsData);
        setChats(chatsData);
        setApplications(appsData);
      } catch (err) {
        console.error('加载 Supabase 数据出错，退回到本地初始数据：', err);
        setPets(INITIAL_PETS);
        setChats(INITIAL_CHATS);
        setApplications(INITIAL_APPLICATIONS);
        triggerNotification('⚠️ 数据加载失败，已启用离线演示数据');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [authUser, isAuthReady, isSupabaseConfigured]);

  // 切换收藏状态
  const handleToggleFavorite = async (petId: string) => {
    let currentFav = false;
    const updated = pets.map((pet) => {
      if (pet.id === petId) {
        currentFav = !pet.isFavorite;
        triggerNotification(currentFav ? `已成功加入 “收藏的宠物”` : `已从 “收藏的宠物” 移除`);
        return { ...pet, isFavorite: currentFav };
      }
      return pet;
    });
    setPets(updated);

    // 同步详情状态
    if (selectedPet && selectedPet.id === petId) {
      setSelectedPet({ ...selectedPet, isFavorite: currentFav });
    }

    if (isSupabaseConfigured) {
      try {
        await apiToggleFavorite(petId, currentFav);
      } catch (err) {
        console.error('更新 Supabase 收藏状态失败：', err);
      }
    }
  };

  // 触发通知
  const triggerNotification = (text: string) => {
    setNotification(text);
    setTimeout(() => {
      setNotification(null);
    }, 2200);
  };

  // 登录账号
  const handleAuthLogin = async (payload: AuthLoginPayload) => {
    const user = await apiSignInUser(payload);
    setAuthUser(user);
    await loadRegisteredProfile(user.id);
    triggerNotification('✅ 登录成功');
  };

  // 注册账号
  const handleAuthRegister = async (payload: AuthRegisterPayload) => {
    const { password: _password, ...profileData } = payload;
    await checkRegisteredUsersTable();
    const { user, session } = await apiSignUpUser(payload);
    const newUser: RegisteredUser = {
      ...profileData,
      id: user.id,
      createdAt: new Date().toISOString(),
    };

    try {
      await apiCreateRegisteredUser(newUser);
    } catch (err) {
      console.error('保存注册用户到 Supabase 失败：', err);
      throw new Error('账号已创建，但用户档案保存失败。请先执行 registered_users 建表 SQL。');
    }

    setRegisteredUser(newUser);
    saveRegisteredUserToStorage(newUser);

    if (session?.user) {
      setAuthUser(session.user);
      triggerNotification('✅ 注册成功，已登录');
      return '注册成功，正在进入应用。';
    }

    return '注册成功，请完成邮箱验证后再登录。';
  };

  // 退出登录
  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      await apiSignOutUser();
    }
    setAuthUser(null);
    setRegisteredUser(null);
    clearRegisteredUserStorage();
    setSelectedPet(null);
    setIsAdopting(false);
    setActiveTab('home');
  };

  // 注册领养人档案
  const handleRegisterUser = async (formData: Omit<RegisteredUser, 'id' | 'createdAt'>) => {
    const newUser: RegisteredUser = {
      ...formData,
      id: authUser?.id || `user_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      try {
        await apiCreateRegisteredUser(newUser);
      } catch (err) {
        console.error('保存注册用户到 Supabase 失败：', err);
        throw new Error('数据库保存失败，请先执行 registered_users 建表 SQL。');
      }
    }

    setRegisteredUser(newUser);
    saveRegisteredUserToStorage(newUser);
    setActiveTab('profile');
    triggerNotification(isSupabaseConfigured ? '✅ 注册成功，已保存到数据库' : '✅ 注册成功，已保存到本地演示数据');
  };

  // 提交申请
  const handleFormSubmit = async (formData: Omit<AdoptionApplication, 'id' | 'date'>) => {
    const timestamp = Date.now();
    const newApp: AdoptionApplication = {
      ...formData,
      id: `app_${timestamp}`,
      date: new Date().toISOString().split('T')[0],
    };

    const newChat: Chat = {
      id: `chat_${timestamp}`,
      shelterName: selectedPet?.shelter || '领养收容所',
      shelterLogo: selectedPet?.imageUrl || 'https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?auto=format&fit=crop&q=80&w=100',
      petTag: selectedPet?.name.split(' ')[0] || '毛孩子',
      time: '刚刚',
      lastMessage: '申请已提交！我们会尽快审核您的家庭背景，安排见面细节。🐾',
      unread: true,
      messages: [
        {
          id: `msg_auto_${timestamp}`,
          sender: 'shelter' as const,
          text: `您好 ${formData.formDetails.fullName}！感谢您提交对 ${selectedPet?.name.split(' ')[0]} 的领养申请。我们已成功接收您的材料（房屋类型：${formData.formDetails.houseType === 'house' ? '独立房屋' : '公寓'}，院子：${formData.formDetails.hasYard ? '有安全围栏' : '无围栏'}）。我们会安排人工初审并在24小时内联系您。🐾`,
          timestamp: '刚刚'
        }
      ]
    };

    setApplications([newApp, ...applications]);
    setChats([newChat, ...chats]);

    if (isSupabaseConfigured) {
      try {
        await apiCreateApplication(newApp);
        await apiCreateChat(newChat);
      } catch (err) {
        console.error('提交领养申请到 Supabase 失败：', err);
      }
    }

    setIsAdopting(false);
    setSelectedPet(null);
    setActiveTab('profile');
    triggerNotification('🎉 申请提交成功！已切换到“我的”查看状态');
  };

  // 发送消息
  const handleSendMessage = async (chatId: string, text: string) => {
    const timestamp = Date.now();
    const isUser = !text.includes('收到您的消息啦') && !text.includes('准时在收容所正门');
    const newMsg: ChatMessage = {
      id: `msg_${timestamp}`,
      sender: isUser ? 'user' : 'shelter',
      text,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedChats = chats.map((chat) => {
      if (chat.id === chatId) {
        return {
          ...chat,
          messages: [newMsg, ...chat.messages],
          lastMessage: text,
          time: '刚刚',
          unread: !isUser,
        };
      }
      return chat;
    });
    setChats(updatedChats);

    if (isSupabaseConfigured) {
      try {
        await apiSendMessage(chatId, newMsg);
      } catch (err) {
        console.error('发送消息到 Supabase 失败：', err);
      }
    }
  };

  // 标记为已读
  const handleMarkAsRead = async (chatId: string) => {
    const updated = chats.map((chat) => {
      if (chat.id === chatId) {
        return { ...chat, unread: false };
      }
      return chat;
    });
    setChats(updated);

    if (isSupabaseConfigured) {
      try {
        await apiMarkChatAsRead(chatId);
      } catch (err) {
        console.error('标记已读状态到 Supabase 失败：', err);
      }
    }
  };

  // 检查是否有未读消息
  const hasUnreadMessages = chats.some(c => c.unread);

  // 选择宠物
  const handleSelectPet = (pet: Pet) => {
    setSelectedPet(pet);
  };

  // 重置数据
  const handleResetData = async () => {
    if (window.confirm('您确定要重置系统到初始演示状态吗？这会清除所有自定义申请和聊天。')) {
      setIsLoading(true);
      if (isSupabaseConfigured) {
        try {
          await resetAllData();
          const [petsData, chatsData, appsData] = await Promise.all([
            fetchPets(),
            fetchChats(),
            fetchApplications()
          ]);
          setPets(petsData);
          setChats(chatsData);
          setApplications(appsData);
          setRegisteredUser(null);
          clearRegisteredUserStorage();
          setSelectedPet(null);
          setIsAdopting(false);
          setActiveTab('home');
          triggerNotification('🔄 数据库已恢复初始演示状态！');
        } catch (err) {
          console.error('重置 Supabase 数据失败：', err);
          triggerNotification('❌ 数据库重置失败');
        } finally {
          setIsLoading(false);
        }
      } else {
        setPets(INITIAL_PETS);
        setChats(INITIAL_CHATS);
        setApplications(INITIAL_APPLICATIONS);
        setRegisteredUser(null);
        clearRegisteredUserStorage();
        setSelectedPet(null);
        setIsAdopting(false);
        setActiveTab('home');
        triggerNotification('🔄 本地数据已重置！');
        setIsLoading(false);
      }
    }
  };

  // 渲染当前 Tab 的内容
  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomeView 
            pets={pets} 
            onSelectPet={handleSelectPet}
            onToggleFavorite={handleToggleFavorite}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            onNavigateToTab={setActiveTab}
          />
        );
      case 'search':
        return (
          <HomeView 
            pets={pets} 
            onSelectPet={handleSelectPet}
            onToggleFavorite={handleToggleFavorite}
            activeCategory="all"
            setActiveCategory={setActiveCategory}
            onNavigateToTab={setActiveTab}
          />
        );
      case 'messages':
        return (
          <MessagesView 
            chats={chats}
            onSendMessage={handleSendMessage}
            onMarkAsRead={handleMarkAsRead}
          />
        );
      case 'profile':
        return (
          <ProfileView 
            applications={applications}
            favoritePets={pets.filter(p => p.isFavorite)}
            registeredUser={registeredUser}
            onToggleFavorite={handleToggleFavorite}
            onSelectPet={handleSelectPet}
            onRegisterUser={handleRegisterUser}
            onLogout={handleLogout}
            onResetData={handleResetData}
          />
        );
      default:
        return null;
    }
  };

  const shouldShowAuthLoading = Boolean(isSupabaseConfigured && !isAuthReady);
  const shouldShowAuthGate = Boolean(isSupabaseConfigured && isAuthReady && !authUser);

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center font-sans py-0 md:py-6 antialiased selection:bg-primary/20 selection:text-primary">
      
      {/* 桌面模拟器，手机则正常 flex */}
      <div className="w-full max-w-md h-screen md:h-[880px] bg-white md:rounded-[40px] md:shadow-[0_20px_50px_rgba(0,0,0,0.15)] md:border-[12px] md:border-slate-800 flex flex-col overflow-hidden relative">
        
        {/* Notch */}
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-slate-800 rounded-b-2xl z-50">
          <div className="w-3.5 h-3.5 rounded-full bg-slate-900 absolute right-8 top-1.5" />
          <div className="w-12 h-1 bg-slate-700/50 rounded absolute left-10 top-2.5" />
        </div>

        {/* 顶部警示条（若 Supabase 未配置） */}
        {!isSupabaseConfigured && (
          <div className="bg-amber-500 text-white text-[11px] font-bold px-4 py-2 flex items-center justify-between z-40 shrink-0">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Supabase 处于未配置的离线演示模式
            </span>
            <span className="text-[9px] bg-amber-600 px-1.5 py-0.5 rounded">
              仅使用本地数据
            </span>
          </div>
        )}

        {/* 悬浮通知 */}
        {notification && (
          <div className="absolute top-16 left-4 right-4 bg-primary text-white text-xs font-black px-4 py-3.5 rounded-2xl shadow-lg z-50 flex items-center gap-2.5 animate-slide-up">
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-white" />
            </div>
            <span>{notification}</span>
          </div>
        )}

        {/* 滚动容器 */}
        <div className="flex-1 overflow-y-auto relative bg-app-bg flex flex-col">
          {shouldShowAuthLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 text-primary animate-spin" />
              <span className="text-xs text-secondary/60 font-semibold">正在检查登录状态...</span>
            </div>
          ) : shouldShowAuthGate ? (
            <AuthView
              isSupabaseConfigured={Boolean(isSupabaseConfigured)}
              onLogin={handleAuthLogin}
              onRegister={handleAuthRegister}
            />
          ) : isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 text-primary animate-spin" />
              <span className="text-xs text-secondary/60 font-semibold">正在载入数据...</span>
            </div>
          ) : selectedPet ? (
            /* 宠物详情页 */
            <PetDetailsView 
              pet={selectedPet}
              onBack={() => setSelectedPet(null)}
              onToggleFavorite={() => handleToggleFavorite(selectedPet.id)}
              onAdopt={() => setIsAdopting(true)}
            />
          ) : (
            /* 主导航 Tab 内容 */
            renderTabContent()
          )}
        </div>

        {/* 底部固定导航栏 */}
        {!selectedPet && !isLoading && !shouldShowAuthLoading && !shouldShowAuthGate && (
          <Navbar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            hasUnreadMessages={hasUnreadMessages}
          />
        )}

        {/* 领养申请表单 */}
        {isAdopting && selectedPet && !shouldShowAuthGate && (
          <ApplicationForm 
            pet={selectedPet}
            onClose={() => setIsAdopting(false)}
            onSubmit={handleFormSubmit}
          />
        )}
      </div>

      {/* 桌面模式侧边交互说明 */}
      <div className="hidden xl:flex flex-col max-w-xs ml-10 p-6 bg-white rounded-3xl shadow-md border border-surface-container/60 space-y-4">
        <h4 className="text-sm font-black text-on-surface flex items-center gap-1.5">
          <span>ℹ️</span> 演示系统交互说明
        </h4>
        <ul className="text-xs text-secondary/70 space-y-2 list-disc list-inside leading-relaxed">
          <li><strong>支持全检索过滤：</strong>可在搜索栏中输入名字、品种进行模糊匹配，或点击筛选按钮。</li>
          <li><strong>品类快速切换：</strong>可点击 <b>狗狗</b> 或 <b>猫咪</b> 标签一键筛选。</li>
          <li><strong>收藏实时同步：</strong>在列表或详情点击红心，会在“我的”中同步显示。</li>
          <li><strong>极速领养申请：</strong>点击领养宠物后，自动加载草稿信息，并支持极速提交。</li>
          <li><strong>智能消息回复：</strong>在消息页面可与收容所沟通并获得即时回复。</li>
          <li><strong>Supabase 后端连接：</strong>在配置 <code className="bg-surface-container px-1 py-0.5 rounded">.env</code> 后可连接到真实的云端数据库。</li>
        </ul>
        
        <div className="pt-2 border-t border-surface-container-high text-[11px] text-secondary/40 font-mono text-center">
          FurForever 卓越版 v1.0.0
        </div>
      </div>
    </div>
  );
}

function loadRegisteredUserFromStorage(): RegisteredUser | null {
  try {
    const raw = localStorage.getItem(REGISTERED_USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RegisteredUser) : null;
  } catch (err) {
    console.error('读取本地注册用户失败：', err);
    return null;
  }
}

function saveRegisteredUserToStorage(user: RegisteredUser) {
  localStorage.setItem(REGISTERED_USER_STORAGE_KEY, JSON.stringify(user));
}

function clearRegisteredUserStorage() {
  localStorage.removeItem(REGISTERED_USER_STORAGE_KEY);
}
