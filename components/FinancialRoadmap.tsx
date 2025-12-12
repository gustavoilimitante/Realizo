
import React, { useMemo } from 'react';
import { FinancialProfile, RoadmapStage } from '../types';
import { Icons } from './ui/Icons';

interface FinancialRoadmapProps {
  profile: FinancialProfile;
}

const FinancialRoadmap: React.FC<FinancialRoadmapProps> = ({ profile }) => {
  const roadmapData = useMemo(() => {
    const totalExpenses = profile.fixedExpenses + profile.variableExpenses;
    const surplus = profile.monthlyIncome - totalExpenses;
    const currentSavings = profile.savings || 0;

    // Define Stages based on logic
    const stagesDef = [
      {
        level: 1,
        title: "Respiro Inicial",
        description: "1 Mês de custos garantidos. O fim da ansiedade imediata.",
        multiplier: 1,
        icon: Icons.Feather
      },
      {
        level: 2,
        title: "Escudo de Segurança",
        description: "6 Meses de proteção. Você não aceita mais qualquer coisa.",
        multiplier: 6,
        icon: Icons.Shield
      },
      {
        level: 3,
        title: "Construção de Patrimônio",
        description: "2 Anos de liberdade. Onde os grandes sonhos nascem.",
        multiplier: 24,
        icon: Icons.Mountain
      },
      {
        level: 4,
        title: "Soberania Financeira",
        description: "Seus rendimentos pagam seus custos. Liberdade total.",
        multiplier: 300,
        icon: Icons.Crown
      }
    ];
    
    return stagesDef.map((stage, index) => {
        const target = totalExpenses * stage.multiplier;
        const isCompleted = currentSavings >= target;
        
        let progress = 0;
        let estimatedDate = undefined;

        // Progress Calculation
        const prevTarget = index > 0 ? totalExpenses * stagesDef[index - 1].multiplier : 0;
        
        if (currentSavings >= target) {
            progress = 100;
        } else if (currentSavings > prevTarget) {
            const range = target - prevTarget;
            const currentInStage = currentSavings - prevTarget;
            progress = (currentInStage / range) * 100;
        } else {
            progress = 0;
        }

        // Time Estimation
        if (surplus > 0 && !isCompleted) {
            const remaining = target - currentSavings;
            const monthsToReach = remaining / surplus;
            const date = new Date();
            date.setMonth(date.getMonth() + Math.ceil(monthsToReach));
            estimatedDate = date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
        }

        return {
            ...stage,
            targetAmount: target,
            isUnlocked: index === 0 || currentSavings >= prevTarget,
            isCompleted,
            progress,
            estimatedDate
        };
    });

  }, [profile]);

  const totalExpenses = profile.fixedExpenses + profile.variableExpenses;
  const surplus = profile.monthlyIncome - totalExpenses;
  const isCrisis = surplus <= 0;

  return (
    <div className="space-y-8 animate-fade-in pb-24">
      {/* HEADER */}
      <div className="text-center relative py-8">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#5046E4]/10 blur-[80px] rounded-full pointer-events-none"></div>
         <h2 className="text-2xl font-light text-white tracking-widest uppercase mb-2 relative z-10">Estrada Mental</h2>
         <p className="text-white/40 text-xs font-medium max-w-xs mx-auto relative z-10 px-4">
            {isCrisis 
             ? "O caminho está bloqueado. Precisamos liberar fluxo primeiro." 
             : "Sua jornada da sobrevivência à soberania."}
         </p>
      </div>

      {/* THE IMMERSIVE TIMELINE - Now using Flexbox for robustness */}
      <div className="relative pl-0 md:pl-4 pr-0 space-y-0">
         
         {roadmapData.map((stage, index) => {
             const Icon = stage.icon;
             const isActive = stage.isUnlocked && !stage.isCompleted;
             const isLast = index === roadmapData.length - 1;

             return (
                 <div key={index} className={`flex gap-4 md:gap-6 ${!stage.isUnlocked ? 'opacity-40 grayscale' : 'opacity-100'} transition-all duration-500`}>
                     
                     {/* TIMELINE COLUMN */}
                     <div className="flex flex-col items-center min-w-[50px] md:min-w-[60px]">
                         {/* The Node Icon */}
                         <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full border-4 flex shrink-0 items-center justify-center z-10 transition-all duration-500 shadow-xl 
                            ${stage.isCompleted ? 'bg-emerald-500 border-[#0F1016] shadow-[0_0_20px_rgba(16,185,129,0.4)] scale-90' 
                            : isActive ? 'bg-[#13141F] border-[#5046E4] shadow-[0_0_30px_rgba(80,70,228,0.5)] scale-110' 
                            : 'bg-[#0F1016] border-white/10'}`}>
                             {stage.isCompleted ? (
                                 <Icons.Check className="w-5 h-5 text-white" />
                             ) : (
                                 <Icon className={`w-5 h-5 ${isActive ? 'text-[#5046E4] animate-pulse' : 'text-white/30'}`} />
                             )}
                         </div>
                         
                         {/* Connecting Line (Only if not last) */}
                         {!isLast && (
                             <div className="flex-1 w-1 bg-[#1A1B26] my-2 relative overflow-hidden rounded-full">
                                  {(stage.isCompleted || isActive) && (
                                      <div className="absolute inset-0 bg-gradient-to-b from-[#5046E4] to-transparent opacity-50"></div>
                                  )}
                             </div>
                         )}
                     </div>

                     {/* CONTENT COLUMN */}
                     <div className="flex-1 pb-12">
                         <div className={`glass-panel p-6 rounded-[24px] border relative overflow-hidden transition-all duration-500 hover:scale-[1.01] 
                            ${isActive ? 'border-[#5046E4]/50 bg-[#13141F] shadow-2xl' : 'border-white/5'}`}>
                            
                            {/* Active Glow */}
                            {isActive && (
                                <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#5046E4]/10 rounded-full blur-[50px]"></div>
                            )}

                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-3">
                                    <span className={`text-[10px] font-bold tracking-[0.2em] uppercase ${isActive ? 'text-[#5046E4]' : 'text-white/30'}`}>
                                        Nível {stage.level}
                                    </span>
                                    {stage.estimatedDate && (
                                        <div className="flex items-center gap-1.5 text-[10px] text-[#FF9F60] bg-[#FF9F60]/10 px-2 py-1 rounded-full">
                                            <Icons.Clock className="w-3 h-3" />
                                            <span>Chegada: {stage.estimatedDate}</span>
                                        </div>
                                    )}
                                </div>
                                
                                <h3 className="text-white font-light text-xl mb-1">{stage.title}</h3>
                                <p className="text-white/50 text-xs mb-6 leading-relaxed max-w-sm">{stage.description}</p>

                                {/* Progress Visuals */}
                                <div className="space-y-3">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] text-white/40 uppercase">Progresso</span>
                                        <span className="text-white font-medium text-sm">{Math.round(stage.progress)}%</span>
                                    </div>
                                    <div className="h-2 w-full bg-[#0F1016] rounded-full overflow-hidden border border-white/5">
                                        <div 
                                            className={`h-full transition-all duration-1000 ${stage.isCompleted ? 'bg-emerald-500' : 'bg-gradient-to-r from-[#5046E4] to-[#818CF8] shadow-[0_0_15px_#5046E4]'}`}
                                            style={{ width: `${stage.progress}%` }}
                                        ></div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] text-white/30">Alvo: </span>
                                        <span className="text-xs font-bold text-emerald-400">
                                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(stage.targetAmount)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                         </div>
                     </div>
                 </div>
             );
         })}
         
         {/* Infinite Future */}
         <div className="flex gap-6 opacity-30">
             <div className="min-w-[60px] flex justify-center">
                 <div className="w-0.5 h-16 bg-gradient-to-b from-[#1A1B26] to-transparent"></div>
             </div>
             <p className="pt-2 text-xs text-white/30 italic">O horizonte continua...</p>
         </div>
      </div>
    </div>
  );
};

export default FinancialRoadmap;
