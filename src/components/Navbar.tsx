import React from 'react';
import { Home, Search, MessageSquare, User } from 'lucide-react';

interface NavbarProps {
  activeTab: 'home' | 'search' | 'messages' | 'profile';
  setActiveTab: (tab: 'home' | 'search' | 'messages' | 'profile') => void;
  hasUnreadMessages: boolean;
}

export default function Navbar({ activeTab, setActiveTab, hasUnreadMessages }: NavbarProps) {
  const tabs = [
    { id: 'home' as const, label: '首页', icon: Home },
    { id: 'search' as const, label: '搜索', icon: Search },
    { id: 'messages' as const, label: '消息', icon: MessageSquare, badge: hasUnreadMessages },
    { id: 'profile' as const, label: '我的', icon: User },
  ];

  return (
    <div id="bottom-navbar" className="bg-white border-t border-surface-container/80 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.02)] sticky bottom-0 z-40">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center w-16 h-full relative transition-colors focus:outline-none"
            >
              {tab.badge && (
                <span className="absolute top-2.5 right-4 w-2.5 h-2.5 bg-orange-500 rounded-full border-2 border-white animate-pulse" />
              )}
              
              <div 
                className={`flex items-center justify-center p-1.5 rounded-full transition-all duration-200 ${
                  isActive 
                    ? 'bg-primary text-white scale-110 shadow-md' 
                    : 'text-secondary/70 hover:text-primary hover:bg-surface-container/50'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              
              <span 
                className={`text-[10px] mt-1 font-medium transition-all ${
                  isActive ? 'text-primary font-bold' : 'text-secondary/60'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
