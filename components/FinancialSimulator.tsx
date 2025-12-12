
import React, { useState, useMemo } from 'react';
import { FinancialProfile } from '../types';
import { Icons } from './ui/Icons';

interface FinancialSimulatorProps {
  profile: FinancialProfile;
}

const FinancialSimulator: React.FC<FinancialSimulatorProps> = ({ profile }) => {
  // Default Target: 1 Million or next big milestone
  const [targetPatrimony, setTargetPatrimony] = useState<number>(1000000);
  const [fortnightlySave, setFortnightlySave] = useState<number>(500); // 500 every 15 days = 1000/mo
  
  // Conservative estimate: 0.8% per month (~10% per year)
  const MONTHLY_INTEREST_RATE = 0.008;

  const simulation = useMemo(() => {
    const currentWealth = profile.savings || 0;
    const monthlyContribution = fortnightlySave * 2;
    
    if (monthlyContribution <= 0) return { months: Infinity, years: Infinity, totalInvested: 0, interestEarned: 0 };
    if (currentWealth >= targetPatrimony) return { months: 0, years: 0, totalInvested: 0, interestEarned: 0 };

    let balance = currentWealth;
    let months = 0;
    let totalInvested = 0;

    // Cap at 50 years (600 months)
    while (balance < targetPatrimony && months < 600) {
      balance = balance * (1 + MONTHLY_INTEREST_RATE) + monthlyContribution;
      totalInvested += monthlyContribution;
      months++;
    }

    const interestEarned = balance - (currentWealth + totalInvested);

    return {
      months,
      years: (months / 12).toFixed(1),
      totalInvested,
      interestEarned
    };
  }, [profile.savings, targetPatrimony, fortnightlySave]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="glass-panel p-6 rounded-[32px] border border-white/10 relative overflow-hidden space-y-8 animate-fade-in mt-8 pb-12">
      
      {/* HEADER */}
      <div className="flex items-center gap-3 border-b border-white/5 pb-4">
        <div className="p-2 bg-[#5046E4]/10 rounded-lg text-[#5046E4]">
           <Icons.Map className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-white font-medium">Mapa de Construção de Riqueza</h3>
          <p className="text-white/40 text-xs">Simulador Lógico Quinzenal</p>
        </div>
      </div>

      {/* CONTROLS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* CONTROL 1: THE TARGET */}
        <div className="space-y-3">
           <label className="flex items-center gap-2 text-xs text-white/50 uppercase tracking-wider">
              <Icons.Target className="w-3 h-3 text-[#FF9F60]" />
              Patrimônio Alvo
           </label>
           <div className="relative group">
              <input 
                type="number" 
                value={targetPatrimony}
                onChange={(e) => setTargetPatrimony(Number(e.target.value))}
                className="w-full bg-[#0F1016] border border-white/20 rounded-xl p-4 text-xl font-bold text-white focus:border-[#FF9F60] outline-none transition-colors"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 text-xs font-medium">META</div>
           </div>
           <input 
              type="range" 
              min="10000" 
              max="5000000" 
              step="10000" 
              value={targetPatrimony}
              onChange={(e) => setTargetPatrimony(Number(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#FF9F60]"
           />
        </div>

        {/* CONTROL 2: THE EFFORT */}
        <div className="space-y-3">
           <label className="flex items-center gap-2 text-xs text-white/50 uppercase tracking-wider">
              <Icons.Wallet className="w-3 h-3 text-[#5046E4]" />
              Aporte por Quinzena
           </label>
           <div className="relative group">
              <input 
                type="number" 
                value={fortnightlySave}
                onChange={(e) => setFortnightlySave(Number(e.target.value))}
                className="w-full bg-[#0F1016] border border-white/20 rounded-xl p-4 text-xl font-bold text-white focus:border-[#5046E4] outline-none transition-colors"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 text-xs font-medium">/ 15 DIAS</div>
           </div>
           <input 
              type="range" 
              min="50" 
              max="10000" 
              step="50" 
              value={fortnightlySave}
              onChange={(e) => setFortnightlySave(Number(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#5046E4]"
           />
           <p className="text-[10px] text-white/30 text-right">= {formatCurrency(fortnightlySave * 2)} / mês</p>
        </div>
      </div>

      {/* THE MIND MAP VISUALIZATION - Vertical on Mobile, Horizontal on Desktop */}
      <div className="relative py-8 px-4 bg-[#0F1016]/50 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-10 md:gap-0 mt-4">
         
         {/* Connecting Lines */}
         {/* Desktop Line (Horizontal) */}
         <div className="absolute top-1/2 left-10 right-10 h-0.5 bg-gradient-to-r from-emerald-500/20 via-[#5046E4]/50 to-[#FF9F60]/50 hidden md:block -z-0"></div>
         {/* Mobile Line (Vertical) */}
         <div className="absolute top-10 bottom-10 left-1/2 w-0.5 bg-gradient-to-b from-emerald-500/20 via-[#5046E4]/50 to-[#FF9F60]/50 block md:hidden -z-0"></div>

         {/* Node 1: Start */}
         <div className="relative z-10 flex flex-col items-center gap-2 bg-[#0F1016] p-4 rounded-2xl border border-white/5 w-full md:w-auto">
            <div className="w-12 h-12 rounded-full bg-[#13141F] border-2 border-emerald-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
               <Icons.Node className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-center">
               <span className="text-[10px] text-white/40 uppercase block">Hoje</span>
               <span className="text-xs font-bold text-white">{formatCurrency(profile.savings)}</span>
            </div>
         </div>

         {/* Arrow Flow */}
         <div className="relative z-10 bg-[#0F1016] p-1 rounded-full border border-white/10 animate-pulse">
            <Icons.ArrowRight className="w-4 h-4 text-white/50 rotate-90 md:rotate-0" />
         </div>

         {/* Node 2: The Strategy */}
         <div className="relative z-10 flex flex-col items-center gap-2 bg-[#0F1016] p-4 rounded-2xl border border-white/5 w-full md:w-auto">
            <div className="w-14 h-14 rounded-full bg-[#13141F] border-2 border-[#5046E4] flex items-center justify-center shadow-[0_0_20px_rgba(80,70,228,0.3)]">
               <span className="text-xs font-bold text-white">+{formatCurrency(fortnightlySave)}</span>
            </div>
            <div className="text-center">
               <span className="text-[10px] text-white/40 uppercase block">A cada 15 dias</span>
               <span className="text-[10px] text-[#5046E4] font-medium">Juros Compostos Ativos</span>
            </div>
         </div>

         {/* Arrow Flow */}
         <div className="relative z-10 bg-[#0F1016] p-1 rounded-full border border-white/10 animate-pulse delay-100">
             <Icons.ArrowRight className="w-4 h-4 text-white/50 rotate-90 md:rotate-0" />
         </div>

         {/* Node 3: The Result */}
         <div className="relative z-10 flex flex-col items-center gap-2 bg-[#0F1016] p-4 rounded-2xl border border-white/5 w-full md:w-auto shadow-[0_0_30px_rgba(255,159,96,0.1)]">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FF9F60]/20 to-[#FF9F60]/5 border-2 border-[#FF9F60] flex items-center justify-center shadow-[0_0_30px_rgba(255,159,96,0.3)]">
               <Icons.Flag className="w-6 h-6 text-[#FF9F60]" />
            </div>
            <div className="text-center">
               <span className="text-[10px] text-white/40 uppercase block">Conquista em</span>
               <span className="text-lg font-bold text-white">{simulation.years} Anos</span>
               <span className="text-[10px] text-white/30 block">({simulation.months} meses)</span>
            </div>
         </div>
      </div>

      {/* SUMMARY FOOTER */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
         <div className="bg-white/5 p-3 rounded-xl">
            <span className="text-[10px] text-white/40 uppercase block">Total Investido (Principal)</span>
            <span className="text-sm font-medium text-white">{formatCurrency(simulation.totalInvested)}</span>
         </div>
         <div className="bg-[#5046E4]/10 p-3 rounded-xl border border-[#5046E4]/20">
            <span className="text-[10px] text-[#5046E4] uppercase block flex items-center gap-1">
               <Icons.Sparkles className="w-3 h-3" />
               Ganho em Juros
            </span>
            <span className="text-sm font-bold text-[#5046E4]">{formatCurrency(simulation.interestEarned)}</span>
         </div>
      </div>

    </div>
  );
};

export default FinancialSimulator;
