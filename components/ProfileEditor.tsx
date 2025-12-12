
import React, { useRef } from 'react';
import { FinancialProfile, Badge } from '../types';
import { Icons } from './ui/Icons';
import { LEVEL_THRESHOLDS } from '../constants';

interface ProfileEditorProps {
  profile: FinancialProfile;
  setProfile: (p: FinancialProfile) => void;
}

const BADGES_LIBRARY: Badge[] = [
    { id: 'b1', name: 'Iniciado', icon: '🌱', description: 'Completou o onboarding.', dateEarned: '2023' },
    { id: 'b2', name: 'Guardião', icon: '🛡️', description: 'Criou sua reserva de segurança.', dateEarned: '' },
    { id: 'b3', name: 'Visionário', icon: '🔭', description: 'Definiu seu primeiro grande sonho.', dateEarned: '' },
    { id: 'b4', name: 'Consistente', icon: '🔥', description: '7 dias seguidos de acesso.', dateEarned: '' },
    { id: 'b5', name: 'Sniper', icon: '🎯', description: 'Acertou o orçamento com <5% de erro.', dateEarned: '' },
    { id: 'b6', name: 'Soberano', icon: '👑', description: 'Atingiu a independência financeira.', dateEarned: '' },
];

const ProfileEditor: React.FC<ProfileEditorProps> = ({ profile, setProfile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: keyof FinancialProfile, value: string | number) => {
    setProfile({ ...profile, [field]: value });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile({ ...profile, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const totalExpenses = profile.fixedExpenses + profile.variableExpenses;
  const balance = profile.monthlyIncome - totalExpenses;
  const healthColor = balance > 0 ? 'text-emerald-400' : 'text-rose-400';

  // Level Logic
  const currentLevelData = LEVEL_THRESHOLDS.find(l => l.level === profile.level) || LEVEL_THRESHOLDS[0];
  const nextLevelData = LEVEL_THRESHOLDS.find(l => l.level === profile.level + 1);
  const xpForNext = nextLevelData ? nextLevelData.xp : profile.xp * 1.5;
  const progressPercent = Math.min(100, (profile.xp / xpForNext) * 100);

  return (
    <div className="p-6 space-y-8 pb-32 animate-fade-in">
      <h2 className="text-2xl font-light text-white tracking-wide">Identidade & Legado</h2>
      
      {/* AVATAR SECTION */}
      <div className="flex flex-col items-center justify-center mb-6">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-white/10 group-hover:border-[#5046E4] transition-all shadow-[0_0_30px_rgba(0,0,0,0.5)] bg-[#13141F] relative">
                  {profile.avatar ? (
                      <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/20">
                          <Icons.Profile className="w-12 h-12" />
                      </div>
                  )}
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Icons.Camera className="w-6 h-6 text-white" />
                  </div>
              </div>
              <div className="absolute -bottom-2 -right-2 p-2 bg-[#5046E4] rounded-full border-4 border-[#0F1016]">
                  <Icons.Magic className="w-3 h-3 text-white" />
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleAvatarUpload}
              />
          </div>
          <div className="text-center mt-4">
              <h3 className="text-xl font-medium text-white">{profile.userName}</h3>
              <p className="text-[#5046E4] text-xs tracking-[0.2em] uppercase font-bold mt-1">{currentLevelData.title}</p>
          </div>
      </div>

      {/* GAMIFICATION / CAREER LADDER */}
      <div className="glass-panel p-6 rounded-[24px] border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#5046E4]/10 blur-[50px] rounded-full"></div>
          
          <div className="flex items-center gap-2 mb-4">
             <Icons.Award className="w-5 h-5 text-[#FF9F60]" />
             <h3 className="text-sm font-bold text-white uppercase tracking-wider">Carreira Financeira</h3>
          </div>

          <div className="mb-2 flex justify-between text-xs text-white/60">
              <span>Nível {profile.level}</span>
              <span>{Math.floor(profile.xp)} / {xpForNext} XP</span>
          </div>
          <div className="h-3 w-full bg-[#0F1016] rounded-full overflow-hidden border border-white/5 mb-6">
              <div 
                className="h-full bg-gradient-to-r from-[#5046E4] to-[#FF9F60] transition-all duration-1000 shadow-[0_0_15px_#5046E4]" 
                style={{ width: `${progressPercent}%` }}
              ></div>
          </div>

          <div className="grid grid-cols-3 gap-3">
              {BADGES_LIBRARY.map((badge, idx) => {
                  const isUnlocked = idx < (profile.badges?.length || 1); // Mock logic for unlock
                  return (
                      <div key={badge.id} className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${isUnlocked ? 'bg-white/5 border-white/10' : 'bg-[#0F1016] border-white/5 opacity-40'}`}>
                          <span className={`text-2xl mb-2 ${isUnlocked ? 'grayscale-0' : 'grayscale'}`}>{badge.icon}</span>
                          <span className="text-[10px] text-white/70 text-center leading-tight">{badge.name}</span>
                      </div>
                  )
              })}
          </div>
      </div>

      {/* SETTINGS FORM */}
      <div className="glass-panel p-8 rounded-[32px] border border-white/5 space-y-8">
        
        {/* PERSONAL DATA */}
        <div className="space-y-5">
            <h3 className="flex items-center gap-2 text-xs font-bold text-[#5046E4] uppercase tracking-[0.2em]">
                <Icons.Profile className="w-3 h-3" />
                Dados Pessoais
            </h3>
            
            <div className="group relative">
                <input
                    type="text"
                    id="username"
                    className="block px-2.5 pb-2.5 pt-4 w-full text-sm text-white bg-transparent rounded-lg border border-white/20 appearance-none focus:outline-none focus:ring-0 focus:border-[#5046E4] peer"
                    placeholder=" "
                    value={profile.userName}
                    onChange={(e) => handleChange('userName', e.target.value)}
                />
                <label htmlFor="username" className="absolute text-sm text-white/40 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-[#13141F] px-2 peer-focus:px-2 peer-focus:text-[#5046E4] peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-1">
                    Como prefere ser chamado?
                </label>
            </div>

            <div className="group relative">
               <select 
                 className="block px-2.5 pb-2.5 pt-4 w-full text-sm text-white bg-transparent rounded-lg border border-white/20 appearance-none focus:outline-none focus:ring-0 focus:border-[#5046E4] peer"
                 value={profile.spendingHabit}
                 onChange={(e) => handleChange('spendingHabit', e.target.value)}
               >
                  <option value="controlled" className="bg-[#13141F]">Controlado(a) - Penso antes</option>
                  <option value="impulsive" className="bg-[#13141F]">Impulsivo(a) - Ajo na emoção</option>
                  <option value="anxious" className="bg-[#13141F]">Ansioso(a) - Evito olhar</option>
                  <option value="neutral" className="bg-[#13141F]">Neutro - Observador</option>
               </select>
               <label className="absolute text-sm text-white/40 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-[#13141F] px-2 left-1">
                    Seu modo de agir
                </label>
            </div>
        </div>

        {/* FINANCIAL FLOW */}
        <div className="space-y-6 pt-4 border-t border-white/5">
             <h3 className="flex items-center gap-2 text-xs font-bold text-[#FF9F60] uppercase tracking-[0.2em]">
                <Icons.Activity className="w-3 h-3" />
                Calibragem do Sistema
            </h3>

            <div className="grid grid-cols-1 gap-6">
                <div className="group relative">
                    <input
                        type="number"
                        className="block px-2.5 pb-2.5 pt-4 w-full text-lg font-medium text-emerald-400 bg-transparent rounded-lg border border-white/20 appearance-none focus:outline-none focus:ring-0 focus:border-emerald-500 peer"
                        placeholder=" "
                        value={profile.monthlyIncome || ''}
                        onChange={(e) => handleChange('monthlyIncome', parseFloat(e.target.value))}
                    />
                    <label className="absolute text-sm text-white/40 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-[#13141F] px-2 peer-focus:text-emerald-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-1">
                        Renda Mensal (Líquida)
                    </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="group relative">
                        <input
                            type="number"
                            className="block px-2.5 pb-2.5 pt-4 w-full text-white bg-transparent rounded-lg border border-white/20 appearance-none focus:outline-none focus:ring-0 focus:border-rose-400 peer"
                            placeholder=" "
                            value={profile.fixedExpenses || ''}
                            onChange={(e) => handleChange('fixedExpenses', parseFloat(e.target.value))}
                        />
                        <label className="absolute text-[10px] text-white/40 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-[#13141F] px-1 peer-focus:text-rose-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-1">
                            Gastos Fixos
                        </label>
                    </div>
                    <div className="group relative">
                        <input
                            type="number"
                            className="block px-2.5 pb-2.5 pt-4 w-full text-white bg-transparent rounded-lg border border-white/20 appearance-none focus:outline-none focus:ring-0 focus:border-rose-400 peer"
                            placeholder=" "
                            value={profile.variableExpenses || ''}
                            onChange={(e) => handleChange('variableExpenses', parseFloat(e.target.value))}
                        />
                        <label className="absolute text-[10px] text-white/40 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-[#13141F] px-1 peer-focus:text-rose-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-1">
                            Gastos Variáveis
                        </label>
                    </div>
                </div>
            </div>
            
            {/* Real-time Health Check */}
            <div className="bg-white/5 p-4 rounded-xl flex justify-between items-center">
                <span className="text-xs text-white/50 uppercase tracking-wider">Capacidade de Realização</span>
                <span className={`text-lg font-bold ${healthColor}`}>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(balance)}/mês
                </span>
            </div>

        </div>
      </div>
    </div>
  );
};

export default ProfileEditor;
