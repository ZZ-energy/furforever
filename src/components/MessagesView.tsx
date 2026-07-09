import React, { useState } from 'react';
import { Bone, MessageSquare, Send, ArrowLeft, MoreVertical, PawPrint, CheckCheck } from 'lucide-react';
import { Chat, ChatMessage } from '../types';

interface MessagesViewProps {
  chats: Chat[];
  onSendMessage: (chatId: string, text: string) => void;
  onMarkAsRead: (chatId: string) => void;
}

export default function MessagesView({ chats, onSendMessage, onMarkAsRead }: MessagesViewProps) {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');

  const activeChat = chats.find(c => c.id === selectedChatId);

  const handleOpenChat = (chatId: string) => {
    setSelectedChatId(chatId);
    onMarkAsRead(chatId);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedChatId) return;

    onSendMessage(selectedChatId, inputText.trim());
    setInputText('');

    // Trigger an automatic cute reply after 1.2s to look extremely premium and interactive
    const shelterName = activeChat?.shelterName || '收容所工作人员';
    const petTag = activeChat?.petTag || '毛孩子';
    setTimeout(() => {
      let automatedResponse = `收到您的消息啦！我们非常感谢您对 ${petTag} 的喜爱。我们的团队通常会在 24 小时内审查完领养申请并回复。期待很快能跟您线下见面！🐾`;
      if (petTag === '贝拉') {
        automatedResponse = `没问题！我们会在周六上午10点准时在收容所正门接待您。到时候请携带您的身份证件，并确保全家人都能一同到场以便与贝拉互动。期待见面！🐕`;
      }
      onSendMessage(selectedChatId, automatedResponse);
    }, 1200);
  };

  return (
    <div className="flex-1 bg-app-bg min-h-screen pb-24 relative flex flex-col">
      {/* Outer List view */}
      {!selectedChatId ? (
        <div className="flex-1 flex flex-col animate-fade-in">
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
                alt="User Profile" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </header>

          {/* Heading Section */}
          <section className="px-6 py-4">
            <h1 className="text-[28px] font-extrabold text-on-surface tracking-tight leading-9 font-sans flex items-center gap-2">
              消息
            </h1>
            <p className="text-secondary/70 text-sm mt-1.5 font-medium">
              与收容所和未来的毛孩子保持联系。
            </p>
          </section>

          {/* Chat List */}
          <section className="px-6 space-y-4 flex-1">
            {chats.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-surface-container">
                <MessageSquare className="w-12 h-12 text-secondary/30 mx-auto" />
                <p className="text-secondary/70 mt-3 text-sm font-medium">暂无消息记录</p>
              </div>
            ) : (
              chats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => handleOpenChat(chat.id)}
                  className={`bg-white rounded-2xl p-4 border transition-all duration-200 flex gap-3.5 cursor-pointer hover:shadow-md ${
                    chat.unread ? 'border-primary/30 ring-1 ring-primary/5 shadow-sm' : 'border-surface-container/60'
                  }`}
                >
                  {/* Shelter Logo */}
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-container flex-shrink-0 border border-surface-container-high relative">
                    <img 
                      src={chat.shelterLogo} 
                      alt={chat.shelterName} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {chat.unread && (
                      <span className="absolute top-0 right-0 w-3 h-3 bg-orange-500 border-2 border-white rounded-full" />
                    )}
                  </div>

                  {/* Chat Metadata & Snippet */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-1">
                      <h3 className="text-sm font-extrabold text-on-surface truncate">
                        {chat.shelterName}
                      </h3>
                      <span className="text-[10px] font-semibold text-secondary/50 flex-shrink-0">
                        {chat.time}
                      </span>
                    </div>

                    {/* Pet tag indicator */}
                    <div className="mt-1">
                      <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-[10px] font-black px-2 py-0.5 rounded-md">
                        <PawPrint className="w-2.5 h-2.5" />
                        {chat.petTag}
                      </span>
                    </div>

                    {/* Message Preview */}
                    <p className={`text-xs mt-2 truncate ${
                      chat.unread ? 'text-on-surface font-semibold' : 'text-secondary/70'
                    }`}>
                      {chat.lastMessage}
                    </p>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      ) : (
        /* Inner chat window drawer (Slide-in) */
        <div className="absolute inset-0 bg-app-bg z-50 flex flex-col animate-slide-left h-full">
          {/* Active Chat Header */}
          <header className="bg-white border-b border-surface-container px-4 py-3.5 flex items-center gap-3 shadow-sm sticky top-0 z-10">
            <button 
              onClick={() => setSelectedChatId(null)}
              className="p-1 rounded-full hover:bg-surface-container text-secondary/90 transition-colors focus:outline-none"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {/* Logo image */}
            <div className="w-10 h-10 rounded-full overflow-hidden border border-surface-container-high flex-shrink-0">
              <img 
                src={activeChat?.shelterLogo} 
                alt={activeChat?.shelterName} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Shelter title details */}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-extrabold text-on-surface truncate">
                {activeChat?.shelterName}
              </h3>
              <p className="text-[10px] text-primary font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                正在沟通：{activeChat?.petTag}
              </p>
            </div>

            <button className="p-1 text-secondary/60 hover:text-primary">
              <MoreVertical className="w-5 h-5" />
            </button>
          </header>

          {/* Messages list bubble panel */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 flex flex-col-reverse">
            {/* Flex-col-reverse helps start reading from the bottom up! */}
            <div className="space-y-4 flex flex-col justify-end">
              {activeChat?.messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div 
                    key={msg.id}
                    className={`flex flex-col max-w-[80%] ${isUser ? 'self-end items-end' : 'self-start items-start'}`}
                  >
                    {/* Time snippet */}
                    <span className="text-[9px] font-medium text-secondary/40 mb-1 px-1">
                      {msg.timestamp}
                    </span>

                    {/* Bubble body */}
                    <div className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                      isUser 
                        ? 'bg-primary text-white rounded-tr-none font-medium' 
                        : 'bg-white border border-surface-container/60 text-on-surface rounded-tl-none font-normal'
                    }`}>
                      {msg.text}
                    </div>

                    {/* Status check on user message */}
                    {isUser && (
                      <span className="text-[9px] font-semibold text-primary flex items-center gap-0.5 mt-1 px-1">
                        <CheckCheck className="w-3 h-3" />
                        已送达
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Chat Inputs bar */}
          <form 
            onSubmit={handleSend}
            className="p-4 bg-white border-t border-surface-container/80 flex gap-2 items-center shadow-[0_-4px_15px_rgba(0,0,0,0.02)] sticky bottom-0 z-10"
          >
            <input 
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`给 ${activeChat?.shelterName.slice(0,4)}... 发消息`}
              className="flex-1 h-11 px-4 bg-surface border border-surface-container rounded-full text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface"
            />
            
            <button
              type="submit"
              disabled={!inputText.trim()}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all focus:outline-none shadow-md ${
                inputText.trim() 
                  ? 'bg-primary text-white hover:scale-105 active:scale-95' 
                  : 'bg-surface-container text-secondary/40'
              }`}
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
