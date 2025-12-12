import React, { useState, useEffect, useRef } from 'react';
import { AppMode, ChatMessage, FinancialProfile, Goal } from '../types';
import { createChatSession, sendMessageToGemini } from '../services/geminiService';
import { Icons } from './ui/Icons';
import ReactMarkdown from 'react-markdown';

interface ChatInterfaceProps {
  profile: FinancialProfile;
  goals: Goal[];
  mode: AppMode;
  setMode: (mode: AppMode) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ profile, goals, mode, setMode }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isReflecting, setIsReflecting] = useState(false); // Dim UI when typing long text
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: 'welcome',
        role: 'model',
        content: `Olá, ${profile.userName}. \n\nEstou aqui. O espaço é seguro. O que sua mente financeira precisa resolver agora?`,
        timestamp: Date.now()
      }]);
    }
    createChatSession(profile, goals, mode).catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (input.length > 30) setIsReflecting(true);
    else setIsReflecting(false);
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsReflecting(false);
    setIsLoading(true);

    try {
      const responseText = await sendMessageToGemini(input);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText || "Estou aqui. Continue.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "Houve uma falha na conexão, mas nossa conversa continua importante. Tente novamente.",
        timestamp: Date.now(),
        isError: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] relative"> 
      
      {/* REFLECTION MODE OVERLAY */}
      <div className={`absolute inset-0 bg-[#0F1016]/80 backdrop-blur-sm z-20 pointer-events-none transition-opacity duration-1000 ${isReflecting ? 'opacity-100' : 'opacity-0'}`}></div>

      {/* Living Avatar Header */}
      <div className="flex items-center justify-center py-4 relative z-10">
          <div className="relative">
              <div className="absolute inset-0 bg-[#5046E4]/30 rounded-full blur-xl animate-pulse"></div>
              <Icons.Logo className={`w-10 h-10 text-[#5046E4] transition-all duration-1000 ${isLoading ? 'animate-spin opacity-80' : 'animate-breathe'}`} />
          </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 space-y-8 custom-scrollbar relative z-10">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-4 animate-float`}>
                
                <div
                className={`px-6 py-4 text-[15px] leading-relaxed backdrop-blur-md border ${
                    msg.role === 'user'
                    ? 'bg-white/10 text-white border-white/10 rounded-[24px] rounded-tr-sm'
                    : 'bg-[#13141F]/80 text-slate-300 border-white/5 rounded-[24px] rounded-tl-sm'
                } ${msg.isError ? 'border-red-500/30 bg-red-900/10' : ''}`}
                >
                    {msg.role === 'model' ? (
                        <ReactMarkdown 
                            components={{
                            strong: ({node, ...props}) => <span className="font-semibold text-white" {...props} />,
                            p: ({node, ...props}) => <p className="mb-4 last:mb-0" {...props} />
                            }}
                        >
                            {msg.content}
                        </ReactMarkdown>
                    ) : (
                        msg.content
                    )}
                </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
            <div className="flex justify-start px-4">
                <div className="flex gap-1.5">
                    <div className="w-1.5 h-1.5 bg-[#5046E4] rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-[#5046E4] rounded-full animate-bounce delay-100"></div>
                    <div className="w-1.5 h-1.5 bg-[#5046E4] rounded-full animate-bounce delay-200"></div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 relative z-30">
        <div className={`flex items-center gap-3 bg-white/5 rounded-full px-5 py-4 border transition-all duration-500 ${isReflecting ? 'border-[#5046E4]/50 shadow-[0_0_30px_rgba(80,70,228,0.2)]' : 'border-white/10'}`}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Digite para refletir..."
            className="flex-1 bg-transparent border-none outline-none text-[15px] text-white placeholder:text-white/20"
            disabled={isLoading}
            autoFocus
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`transition-all duration-300 ${input.trim() ? 'text-[#5046E4] scale-110' : 'text-white/20'}`}
          >
            <Icons.Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;