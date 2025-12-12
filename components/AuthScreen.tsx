
import React, { useState } from 'react';
import { Icons } from './ui/Icons';
import { api } from '../services/api';

interface AuthScreenProps {
  onLogin: (user: any) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      let data;
      if (activeTab === 'login') {
          try {
            data = await api.login(email, password);
          } catch (loginError: any) {
             // Smart Fallback: If user not found, suggest registering
             if (loginError.message && (loginError.message.includes('não encontrado') || loginError.message.includes('inválidas'))) {
                 throw new Error("Conta não encontrada ou senha incorreta. Verifique os dados ou crie uma conta.");
             }
             throw loginError;
          }
      } else {
          if (!name) throw new Error("Por favor, diga seu nome.");
          data = await api.register(name, email, password);
      }
      onLogin(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erro de conexão com a nuvem.");
      
      // If error is "User not found" (generic match), maybe suggest switching tabs?
      if (activeTab === 'login' && err.message.includes('não encontrada')) {
         // Optional: Auto switch or just show a specific link
      }
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (tab: 'login' | 'register') => {
      setActiveTab(tab);
      setError('');
  };

  return (
    <div className="min-h-screen bg-[#0F1016] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Cinematic Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#5046E4]/20 rounded-full blur-[120px] animate-pulse-glow"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#2D3DF7]/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="glass-panel w-full max-w-md rounded-[32px] relative z-10 flex flex-col shadow-[0_40px_80px_rgba(0,0,0,0.6)] overflow-hidden">
        
        {/* Header Logo */}
        <div className="pt-8 pb-4 flex flex-col items-center">
            <div className="p-3 rounded-full bg-white/5 border border-white/10 animate-float mb-3">
               <Icons.Logo className="w-10 h-10 text-[#5046E4]" />
            </div>
            <h2 className="text-2xl font-light text-white tracking-[0.2em] mb-1">REALIZO</h2>
        </div>

        {/* TABS SWITCHER */}
        <div className="flex px-8 mb-6">
            <button 
                onClick={() => switchTab('login')}
                className={`flex-1 pb-3 text-sm font-medium transition-all relative ${activeTab === 'login' ? 'text-white' : 'text-white/30 hover:text-white/60'}`}
            >
                Acessar
                {activeTab === 'login' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#5046E4] shadow-[0_0_10px_#5046E4]"></div>}
            </button>
            <button 
                onClick={() => switchTab('register')}
                className={`flex-1 pb-3 text-sm font-medium transition-all relative ${activeTab === 'register' ? 'text-white' : 'text-white/30 hover:text-white/60'}`}
            >
                Criar Conta
                {activeTab === 'register' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#5046E4] shadow-[0_0_10px_#5046E4]"></div>}
            </button>
        </div>

        <div className="px-8 pb-10">
            {error && (
                <div className="w-full bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-xs text-center mb-6 flex flex-col gap-1">
                    <span>{error}</span>
                    {error.includes('não encontrada') && activeTab === 'login' && (
                        <button onClick={() => switchTab('register')} className="underline font-bold hover:text-white mt-1">
                            Clique aqui para criar agora.
                        </button>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit} className="w-full space-y-4">
            
            {activeTab === 'register' && (
                <div className="group animate-fade-in">
                    <input 
                    type="text" 
                    placeholder="Como prefere ser chamado?" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full bg-[#13141F] border border-white/10 p-4 rounded-xl text-white outline-none focus:border-[#5046E4] transition-all placeholder:text-white/20"
                    required
                    />
                </div>
            )}
            
            <div className="group">
                <input 
                type="email" 
                placeholder="Seu melhor email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-[#13141F] border border-white/10 p-4 rounded-xl text-white outline-none focus:border-[#5046E4] transition-all placeholder:text-white/20"
                required
                />
            </div>

            <div className="group">
                <input 
                type="password" 
                placeholder={activeTab === 'register' ? "Crie uma senha segura" : "Sua senha"} 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#13141F] border border-white/10 p-4 rounded-xl text-white outline-none focus:border-[#5046E4] transition-all placeholder:text-white/20"
                required
                minLength={6}
                />
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-[#5046E4] text-white py-4 rounded-xl font-medium tracking-wide shadow-[0_0_30px_rgba(80,70,228,0.3)] hover:shadow-[0_0_50px_rgba(80,70,228,0.5)] transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
                {loading ? <Icons.Activity className="w-5 h-5 animate-spin"/> : (activeTab === 'login' ? <Icons.Login className="w-5 h-5 group-hover:translate-x-1 transition-transform" /> : <Icons.Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" />)}
                {activeTab === 'login' ? "Entrar na Atmosfera" : "Iniciar Jornada"}
            </button>
            </form>

            <p className="text-center text-white/20 text-[10px] mt-6 uppercase tracking-widest">
                Ambiente Seguro & Criptografado
            </p>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
