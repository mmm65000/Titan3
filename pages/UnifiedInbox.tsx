import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from '../components/GlassUI';
import { Send, Phone, MessageCircle, MoreVertical, Search, User } from 'lucide-react';
import { db } from '../services/mockDb';
import { useUI } from '../contexts/UIContext';

export const UnifiedInbox = () => {
  const { showToast } = useUI();
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [chats, setChats] = useState<any[]>([]);

  useEffect(() => {
    setChats(db.getChats());
  }, []);

  const activeChatData = chats.find(c => c.id === activeChat);

  const sendMessage = () => {
    if(!inputText.trim() || !activeChat) return;
    
    const updatedChats = chats.map(chat => {
      if(chat.id === activeChat) {
        return {
          ...chat,
          messages: [...chat.messages, { id: Date.now(), text: inputText, isUser: true, time: new Date().toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'}) }]
        };
      }
      return chat;
    });
    
    setChats(updatedChats);
    // Persist to DB
    const chatToUpdate = updatedChats.find(c => c.id === activeChat);
    if(chatToUpdate) db.updateChat(chatToUpdate);
    
    setInputText('');
  };

  return (
    <div className="h-[calc(100vh-140px)] flex gap-6">
      {/* Sidebar List */}
      <Card className="w-80 flex flex-col p-0 overflow-hidden shrink-0">
         <div className="p-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800 mb-3 text-lg">الرسائل الواردة</h2>
            <div className="relative">
               <Input placeholder="بحث في المحادثات..." className="pl-10 !py-2 text-sm bg-slate-50" />
               <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            </div>
         </div>
         <div className="flex-1 overflow-y-auto custom-scrollbar">
            {chats.length === 0 && <div className="text-center text-slate-400 p-8">لا توجد رسائل</div>}
            {chats.map(chat => (
               <div 
                 key={chat.id} 
                 onClick={() => setActiveChat(chat.id)}
                 className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${activeChat === chat.id ? 'bg-blue-50/50 border-l-4 border-l-blue-500' : ''}`}
               >
                  <div className="flex justify-between items-start mb-1">
                     <h4 className={`font-bold text-sm ${activeChat === chat.id ? 'text-blue-700' : 'text-slate-700'}`}>{chat.name}</h4>
                     <span className="text-[10px] text-slate-400">{chat.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1 mb-2">
                    {chat.messages && chat.messages.length > 0 ? chat.messages[chat.messages.length - 1]?.text : 'بدء محادثة جديدة'}
                  </p>
                  <div className="flex justify-between items-center">
                     <span className={`text-[10px] px-2 py-0.5 rounded border ${
                        chat.platform === 'WHATSAPP' ? 'bg-green-50 text-green-600 border-green-200' : 
                        chat.platform === 'INSTAGRAM' ? 'bg-pink-50 text-pink-600 border-pink-200' : 'bg-slate-100 text-slate-500 border-slate-200'
                     }`}>
                        {chat.platform}
                     </span>
                     {chat.unread > 0 && <span className="bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">{chat.unread}</span>}
                  </div>
               </div>
            ))}
         </div>
      </Card>

      {/* Chat Area */}
      <Card className="flex-1 flex flex-col p-0 overflow-hidden bg-white/60">
         {activeChatData ? (
            <>
               {/* Chat Header */}
               <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/40 backdrop-blur-md">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                        <User size={20} className="text-slate-500" />
                     </div>
                     <div>
                        <h3 className="font-bold text-slate-800">{activeChatData.name}</h3>
                        <p className="text-xs text-green-600 flex items-center gap-1">
                           <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> متصل الآن
                        </p>
                     </div>
                  </div>
                  <div className="flex gap-2">
                     <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500" onClick={() => showToast('جاري الاتصال...', 'info')}><Phone size={18} /></button>
                     <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"><MoreVertical size={18} /></button>
                  </div>
               </div>

               {/* Messages */}
               <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f0f2f5]/50 custom-scrollbar">
                  {activeChatData.messages.map((msg: any) => (
                    <div key={msg.id} className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}>
                       <div className={`p-3 rounded-2xl shadow-sm max-w-[70%] ${msg.isUser ? 'bg-blue-600 text-white rounded-tl-none' : 'bg-white text-slate-800 rounded-tr-none border border-slate-100'}`}>
                          <p className="text-sm">{msg.text}</p>
                          <span className={`text-[10px] block mt-1 ${msg.isUser ? 'text-blue-200 text-right' : 'text-slate-400 text-left'}`}>{msg.time}</span>
                       </div>
                    </div>
                  ))}
               </div>

               {/* Input Area */}
               <div className="p-4 bg-white border-t border-slate-100 flex gap-2 items-center">
                  <button className="p-2 text-slate-400 hover:text-blue-600"><MessageCircle size={20} /></button>
                  <input 
                    className="flex-1 bg-slate-50 border-none rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-100 transition-all" 
                    placeholder="اكتب رسالتك..." 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  />
                  <Button variant="primary" className="h-10 w-10 p-0 flex items-center justify-center rounded-xl" onClick={sendMessage}><Send size={18} /></Button>
               </div>
            </>
         ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
               <MessageCircle size={64} className="mb-4 opacity-20" />
               <p>اختر محادثة للبدء</p>
            </div>
         )}
      </Card>
    </div>
  );
};