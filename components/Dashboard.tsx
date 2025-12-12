
import React, { useState } from 'react';
import { FinancialProfile, Goal, Mission, MoodType, Transaction } from '../types';
import { WEEKLY_MISSIONS } from '../constants';
import { Icons } from './ui/Icons';
import AnalyticsWidget from './AnalyticsWidget';

interface DashboardProps {
  profile: FinancialProfile;
  goals: Goal[];
  mission: Mission | null;
  transactions: Transaction[];
  onNavigateToChat: () => void;
  onNavigateToJourney: () => void;
  onNavigateToIncome: () => void;
  onCompleteMission: (id: string) => void;
}

const getMoodAdvice = (mood?: MoodType) => {
    switch (mood) {
        case 'anxious': return "Respire fundo. A ansiedade mente. Vamos focar apenas no hoje.";
        case 'impulsive': return "Cuidado. Sua mente busca recompensa rápida. Onde você quer chegar vale mais.";
        case 'focus': return "Sua energia está ótima. Hora de resolver aquela pendência chata.";
        case 'confident': return "O horizonte está limpo. Aproveite para planejar o próximo grande passo.";
        default: return "A constância é o segredo de quem constrói impérios.";
    }
};

const Dashboard: React.FC<DashboardProps> = ({ 
  profile, 
  goals, 
  mission, 
  transactions, 
  onNavigateToChat, 
  onNavigateToJourney, 
  onNavigateToIncome,
  onCompleteMission 
}) => {
  const [showIncomeRecommender, setShowIncomeRecommender] = useState(true);

  const totalExpenses = profile.fixedExpenses + profile.variableExpenses;
  const balance = profile.monthlyIncome - totalExpenses;
  
  // Humanized Time Logic
  const hour = new Date().getHours();
  let greeting = "Bem-vindo de volta";
  if (hour < 6) greeting = "Madrugada de reflexão";
  else if (hour < 12) greeting = "Vamos fazer um bom dia";
  else if (hour < 18) greeting = "Seguindo o plano";
  else greeting = "Hora de desacelerar";
  
  const firstName = profile.userName.split(' ')[0];
  
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const getMissionIcon = (type: string) => {
    switch (type) {
        case 'audit': return Icons.Clipboard;
        case 'optimize': return Icons.TrendingUp;
        case 'focus': return Icons.Target;
        case 'calm': return Icons.Heart;
        case 'detox': return Icons.Shield;
        default: return Icons.Check;
    }
  };

  // Determine Current Weekly Mission (Simulated based on week of month)
  const currentWeekIndex = Math.floor(new Date().getDate() / 7) % WEEKLY_MISSIONS.length;
  const weeklyMission = WEEKLY_MISSIONS[currentWeekIndex];

  // Business KPIs
  const runway = totalExpenses > 0 ? (profile.savings / totalExpenses).toFixed(1) : '∞';
  const savingsRate = profile.monthlyIncome > 0 ? ((balance / profile.monthlyIncome) * 100) : 0;
  
  // High Priority Goal for "The Why"
  const topGoal = goals.sort((a, b) => (b.priority === 'high' ? 1 : -1))[0];

  // Logic for contextual recommendation (Low Income / Distant Dream)
  const isIncomeLow = balance < 200; // Less than 200 BRL free
  const isDreamDistant = topGoal && (topGoal.totalValue - topGoal.currentValue) > (balance * 24); // More than 2 years away
  const showBoost = (isIncomeLow || isDreamDistant) && showIncomeRecommender;

  // Consistency Flame Logic
  const flameIntensity = Math.min(100, Math.max(20, profile.consistencyScore));
  const flameColor = flameIntensity > 80 ? '#10B981' : flameIntensity > 50 ? '#5046E4' : '#F43F5E';

  return (
    <div className="p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in pb-32">
      
      {/* HEADER: Greeting & Flame */}
      <div className="mt-2 mb-2 flex justify-between items-end">
         <div className="flex-1">
            <h2 className="text-xl font-light text-white/90 tracking-wide leading-relaxed">
            {greeting}, <span className="font-normal text-white">{firstName}</span>.
            </h2>
            <div className="h-0.5 w-12 bg-[#5046E4] mt-4 rounded-full opacity-60"></div>
         </div>
         
         <div className="flex flex-col items-center ml-4 relative group cursor-help">
             <div className="relative w-10 h-14 flex items-end justify-center">
                 <div 
                    className="w-full bg-current rounded-full blur-md opacity-50 absolute bottom-0 animate-pulse"
                    style={{ height: `${flameIntensity}%`, color: flameColor }}
                 ></div>
                 <Icons.Zap 
                    className="relative z-10 w-6 h-6 mb-1 transition-colors duration-500" 
                    style={{ color: flameColor }}
                 />
             </div>
             <span className="text-[10px] text-white/30 font-bold tracking-wider mt-1">{profile.consistencyScore}%</span>
         </div>
      </div>

      {/* INTELLIGENT RECOMMENDATION (The "Angel") */}
      {showBoost && (
        <div className="bg-gradient-to-r from-[#5046E4] to-[#7c3aed] rounded-2xl p-5 shadow-[0_10px_40px_rgba(80,70,228,0.3)] relative overflow-hidden animate-fade-in">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-[40px] -mr-10 -mt-10"></div>
            
            <div className="relative z-10 flex justify-between items-start">
                <div className="max-w-[70%]">
                    <h3 className="text-white font-bold text-lg mb-1 flex items-center gap-2">
                        <Icons.Sparkles className="w-5 h-5 text-yellow-300" />
                        Boost de Renda
                    </h3>
                    <p className="text-white/80 text-xs leading-relaxed mb-3">
                        {isIncomeLow 
                          ? "Seu oxigênio está baixo. O Realizo encontrou 7 formas de gerar caixa rápido essa semana." 
                          : "Seu sonho está distante. Vamos acelerar isso com uma nova fonte de renda?"}
                    </p>
                    <button 
                        onClick={onNavigateToIncome}
                        className="bg-white text-[#5046E4] px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider shadow-lg active:scale-95 transition-transform"
                    >
                        Ver Oportunidades
                    </button>
                </div>
                <button onClick={() => setShowIncomeRecommender(false)} className="text-white/30 hover:text-white">
                    <Icons.Maximize className="w-4 h-4 rotate-45" />
                </button>
            </div>
        </div>
      )}

      {/* CONTEXTUAL MOOD ADVICE */}
      {profile.lastMood && (
          <div className="glass-panel p-4 rounded-xl border border-white/5 flex items-start gap-3 bg-gradient-to-r from-white/5 to-transparent animate-shimmer">
              <div className="mt-1">
                  <Icons.Sparkles className="w-4 h-4 text-[#FF9F60]" />
              </div>
              <div>
                  <span className="text-[10px] uppercase tracking-widest text-white/40 block mb-1">Sua Bússola Interna</span>
                  <p className="text-sm text-white/90 italic leading-relaxed">
                      "{getMoodAdvice(profile.lastMood)}"
                  </p>
              </div>
          </div>
      )}

      {/* FINANCIAL OXYGEN 2.0 (Clean & Professional) */}
      <div className="glass-panel rounded-[32px] p-6 border border-white/5 bg-[#13141F] relative overflow-hidden shadow-2xl">
          <div className="flex justify-between items-start mb-6">
              <div>
                  <span className="text-[#5046E4] text-[10px] uppercase tracking-[0.2em] font-bold flex items-center gap-2 mb-1">
                      <Icons.Activity className="w-3 h-3" />
                      Oxigênio Financeiro
                  </span>
                  <h1 className="text-4xl font-light tracking-tighter text-white liquid-text">
                      {formatCurrency(balance)}
                  </h1>
                  <p className="text-xs text-white/40 mt-1">Fluxo Livre Mensal</p>
              </div>
              <div className={`px-3 py-1 rounded-full border ${balance > 0 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                  <span className="text-[10px] font-bold uppercase">{balance > 0 ? 'Positivo' : 'Crítico'}</span>
              </div>
          </div>

          {/* Mini Viz: Income vs Expense */}
          <div className="space-y-4 mb-6">
              {/* Income Bar */}
              <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-white/50">
                      <span>Entradas</span>
                      <span>{formatCurrency(profile.monthlyIncome)}</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 w-full opacity-80 rounded-full"></div>
                  </div>
              </div>
              {/* Expense Bar */}
              <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-white/50">
                      <span>Saídas (Fixo + Variável)</span>
                      <span>{formatCurrency(totalExpenses)}</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-rose-500 opacity-80 rounded-full transition-all duration-1000"
                        style={{ width: `${Math.min(100, (totalExpenses / (profile.monthlyIncome || 1)) * 100)}%` }}
                      ></div>
                  </div>
              </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
              <div className="text-center p-2 rounded-xl bg-white/5">
                  <span className="text-[10px] text-white/40 uppercase block mb-1">Sobrevivência</span>
                  <span className="text-lg font-bold text-white">{runway} <span className="text-xs font-normal text-white/50">meses</span></span>
              </div>
              <div className="text-center p-2 rounded-xl bg-white/5">
                  <span className="text-[10px] text-white/40 uppercase block mb-1">Taxa Poupança</span>
                  <span className={`text-lg font-bold ${savingsRate > 20 ? 'text-emerald-400' : 'text-white'}`}>
                      {savingsRate.toFixed(0)}%
                  </span>
              </div>
          </div>
      </div>

      {/* THE "WHY" WIDGET (Target) OR EMPTY STATE CALL TO ACTION */}
      {topGoal ? (
        <div 
          onClick={onNavigateToJourney}
          className="relative overflow-hidden rounded-[24px] cursor-pointer group shadow-[0_10px_40px_rgba(0,0,0,0.4)] transition-all hover:scale-[1.02] min-h-[160px]"
        >
             <div className="absolute inset-0">
                 {topGoal.imageUrl ? (
                     <img src={topGoal.imageUrl} className="w-full h-full object-cover opacity-50 group-hover:opacity-60 transition-opacity duration-700" alt="Goal" />
                 ) : (
                    <div className="w-full h-full bg-gradient-to-r from-[#FF9F60]/20 to-[#5046E4]/20 animate-gradient"></div>
                 )}
                 <div className="absolute inset-0 bg-gradient-to-r from-[#0F1016] via-[#0F1016]/70 to-transparent"></div>
             </div>

             <div className="relative z-10 p-5 flex flex-col justify-between h-full">
                 <div className="flex justify-between items-start">
                     <div>
                        <span className="text-[10px] text-[#FF9F60] font-bold uppercase tracking-widest flex items-center gap-1 mb-1">
                            <Icons.Target className="w-3 h-3" />
                            Seu Norte
                        </span>
                        <h3 className="text-white text-2xl font-light">{topGoal.name}</h3>
                     </div>
                     <Icons.ArrowUpRight className="w-5 h-5 text-white/30" />
                 </div>
                 
                 <div className="mt-4">
                     <div className="flex justify-between items-end mb-2">
                        <p className="text-white/60 text-xs">Estamos construindo isso juntos.</p>
                        <span className="text-2xl font-bold text-white block">
                             {Math.round((topGoal.currentValue / topGoal.totalValue) * 100)}%
                        </span>
                     </div>
                     <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                         <div style={{ width: `${(topGoal.currentValue / topGoal.totalValue) * 100}%` }} className="h-full bg-gradient-to-r from-[#FF9F60] to-[#5046E4] shadow-[0_0_15px_#FF9F60]"></div>
                     </div>
                 </div>
             </div>
        </div>
      ) : (
          /* EMPTY GOAL STATE - CALL TO ADVENTURE */
          <div className="rounded-[32px] p-1 bg-gradient-to-br from-[#FF9F60]/50 via-[#5046E4]/50 to-transparent">
              <div className="bg-[#13141F] rounded-[30px] p-8 text-center relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
                   <div className="relative z-10 flex flex-col items-center">
                       <div className="w-16 h-16 bg-[#FF9F60]/10 rounded-full flex items-center justify-center mb-4 animate-float">
                            <Icons.Map className="w-8 h-8 text-[#FF9F60]" />
                       </div>
                       <h3 className="text-2xl font-light text-white mb-2">Sua bússola está parada.</h3>
                       <p className="text-white/60 text-sm max-w-xs mx-auto mb-6 leading-relaxed">
                           Economizar sem um sonho definido é apenas sofrimento. O Realizo acelera conquistas reais.
                       </p>
                       <button 
                         onClick={onNavigateToJourney}
                         className="px-8 py-3 bg-white text-[#0F1016] rounded-xl font-bold tracking-wide hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                       >
                           Definir Meu Grande Sonho
                       </button>
                   </div>
              </div>
          </div>
      )}

      {/* WEEKLY MISSION CARD */}
      <div className="relative group rounded-[24px] p-0.5 bg-gradient-to-r from-[#5046E4]/30 to-[#FF9F60]/30 animate-pulse-glow">
          <div className="glass-panel rounded-[23px] p-5 relative z-10 bg-[#13141F]">
              <div className="flex items-start gap-4">
                  <div className="p-3 rounded-full bg-[#5046E4]/10 text-[#5046E4] shrink-0">
                      <Icons.Flag className="w-5 h-5" />
                  </div>
                  <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#5046E4] block mb-1 font-bold">
                          Foco da Semana
                      </span>
                      <h4 className="text-white font-medium mb-1">{weeklyMission.title}</h4>
                      <p className="text-white/60 text-xs leading-relaxed">
                          {weeklyMission.desc}
                      </p>
                  </div>
              </div>
          </div>
      </div>

      {/* DAILY MISSION */}
      {mission && (
        <div 
            className={`relative overflow-hidden rounded-[24px] p-0.5 transition-all duration-700 ${mission.completed ? 'opacity-50' : 'opacity-100'}`}
        >
            <div className={`glass-panel rounded-[22px] p-5 flex items-center justify-between relative z-10 ${mission.completed ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-[#13141F]/60 border-white/10'}`}>
                <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-full ${mission.completed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#FF9F60]/10 text-[#FF9F60]'}`}>
                        {React.createElement(getMissionIcon(mission.type), { className: "w-5 h-5" })}
                    </div>
                    <div>
                        <span className="text-[10px] uppercase tracking-widest text-white/40 block mb-1">
                            {mission.completed ? 'CONCLUÍDO' : 'MISSÃO DO DIA'}
                        </span>
                        <p className={`text-sm font-medium ${mission.completed ? 'text-white/40 line-through' : 'text-white/90'}`}>
                            {mission.text}
                        </p>
                    </div>
                </div>

                {!mission.completed && (
                    <button 
                        onClick={() => onCompleteMission(mission.id)}
                        className="group relative flex items-center justify-center w-10 h-10 rounded-full border border-white/20 hover:bg-white/10 transition-all"
                    >
                        <Icons.Check className="w-5 h-5 text-white/50 group-hover:text-white transition-colors" />
                    </button>
                )}
            </div>
        </div>
      )}

      {/* ANALYTICS WIDGET - Now using Real Data */}
      <AnalyticsWidget transactions={transactions} />

    </div>
  );
};

export default Dashboard;
