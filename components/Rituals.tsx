
import React, { useState, useMemo } from 'react';
import { FinancialProfile, Transaction, Goal } from '../types';
import { Icons } from './ui/Icons';

interface RitualsProps {
  type: 'weekly' | 'monthly';
  profile: FinancialProfile;
  transactions: Transaction[];
  goals: Goal[];
  onComplete: (xpEarned: number) => void;
  onSkip: () => void;
}

const Rituals: React.FC<RitualsProps> = ({ type, profile, transactions, goals, onComplete, onSkip }) => {
  const [step, setStep] = useState(0);

  // Calculate real weekly spending
  const weeklySpending = useMemo(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    return transactions
        .filter(t => t.type === 'expense' && new Date(t.date) >= oneWeekAgo)
        .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  // --- CONTENT LOGIC ---
  
  // Weekly Content
  const weeklySteps = [
    {
      title: "Sintonia Semanal",
      subtitle: "Pequenos ajustes evitam grandes desvios.",
      content: (
        <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-[#5046E4]/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <Icons.Refresh className="w-8 h-8 text-[#5046E4]" />
            </div>
            <p className="text-white/80">Vamos revisar rapidamente os últimos 7 dias. O objetivo não é culpa, é consciência.</p>
        </div>
      )
    },
    {
      title: "Raio-X Rápido",
      subtitle: "Para onde sua energia foi?",
      content: (
        <div className="space-y-4">
            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <h4 className="text-xs text-white/50 uppercase tracking-wider mb-2">Gastos da Semana (Últimos 7 dias)</h4>
                <div className="flex items-center gap-3">
                    <Icons.TrendingDown className="w-5 h-5 text-rose-400" />
                    <span className="text-2xl font-light text-white">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(weeklySpending)}
                    </span> 
                </div>
            </div>
            <div className="space-y-2">
                <p className="text-sm text-white/70">Você sente que esses gastos foram alinhados com quem você quer ser?</p>
                <div className="flex gap-2">
                    <button className="flex-1 py-3 bg-white/5 hover:bg-emerald-500/20 hover:border-emerald-500 border border-white/10 rounded-xl transition-all text-sm">Sim, alinhei.</button>
                    <button className="flex-1 py-3 bg-white/5 hover:bg-rose-500/20 hover:border-rose-500 border border-white/10 rounded-xl transition-all text-sm">Desviei um pouco.</button>
                </div>
            </div>
        </div>
      )
    },
    {
      title: "Definir Intenção",
      subtitle: "Uma palavra para guiar sua próxima semana.",
      content: (
        <div className="space-y-4">
            <input type="text" placeholder="Ex: Foco, Calma, Coragem..." className="w-full bg-[#13141F] border-b border-white/20 p-4 text-center text-xl text-white outline-none focus:border-[#5046E4]" />
            <p className="text-xs text-white/40 text-center">Escreva e mentalize.</p>
        </div>
      )
    }
  ];

  // Monthly Content
  const monthlySteps = [
    {
        title: "Fechamento de Ciclo",
        subtitle: "O Grande Conselho Mensal",
        content: (
            <div className="text-center space-y-4">
                <div className="w-24 h-24 bg-gradient-to-tr from-[#FF9F60] to-[#5046E4] rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_40px_rgba(80,70,228,0.4)] animate-float">
                    <Icons.Crown className="w-10 h-10 text-white" />
                </div>
                <p className="text-white/80 text-lg font-light">Um mês se encerra. Um novo capítulo começa. Vamos celebrar sua evolução.</p>
            </div>
        )
    },
    {
        title: "Evolução Patrimonial",
        subtitle: "Você está mais rico do que ontem?",
        content: (
            <div className="space-y-6">
                 <div className="flex justify-between items-end">
                     <div className="text-left">
                         <span className="text-xs text-white/40 uppercase">Saldo Inicial</span>
                         <p className="text-xl text-white/60">R$ {profile.savings.toFixed(2)}</p>
                     </div>
                     <div className="text-right">
                         <span className="text-xs text-white/40 uppercase">Saldo Final (Estimado)</span>
                         <p className="text-2xl text-emerald-400 font-bold">R$ {(profile.savings * 1.01).toFixed(2)}</p>
                     </div>
                 </div>
                 <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                     <div className="h-full bg-emerald-500 w-[60%] animate-[shimmer_2s_infinite]"></div>
                 </div>
                 <p className="text-center text-sm text-white/70 italic">"A riqueza cresce no silêncio da constância."</p>
            </div>
        )
    },
    {
        title: "Vitória & Aprendizado",
        subtitle: "O que fica para a história?",
        content: (
            <div className="space-y-4">
                <div>
                    <label className="text-xs text-emerald-400 uppercase font-bold">Sua maior vitória este mês</label>
                    <textarea className="w-full bg-[#13141F] rounded-xl p-3 text-sm text-white mt-1 outline-none border border-white/10 focus:border-emerald-500" rows={2} placeholder="Ex: Não usei o cartão de crédito..."></textarea>
                </div>
                <div>
                    <label className="text-xs text-rose-400 uppercase font-bold">O que precisa melhorar</label>
                    <textarea className="w-full bg-[#13141F] rounded-xl p-3 text-sm text-white mt-1 outline-none border border-white/10 focus:border-rose-500" rows={2} placeholder="Ex: Pedi muito delivery..."></textarea>
                </div>
            </div>
        )
    }
  ];

  const currentScenario = type === 'weekly' ? weeklySteps : monthlySteps;
  const isLastStep = step === currentScenario.length - 1;

  const handleNext = () => {
      if (isLastStep) {
          // Calculate rewards
          const xp = type === 'weekly' ? 100 : 500;
          onComplete(xp);
      } else {
          setStep(prev => prev + 1);
      }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#0F1016]/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-fade-in">
        
        {/* PROGRESS BAR */}
        <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
            <div 
                className="h-full bg-[#5046E4] transition-all duration-500" 
                style={{ width: `${((step + 1) / currentScenario.length) * 100}%` }}
            ></div>
        </div>

        <button onClick={onSkip} className="absolute top-6 right-6 text-white/30 hover:text-white text-sm">
            Fazer depois
        </button>

        <div className="max-w-md w-full relative">
            
            {/* CARD CONTENT */}
            <div className="min-h-[400px] flex flex-col justify-between">
                <div key={step} className="text-center mb-8 animate-fade-in">
                    <h2 className="text-3xl font-light text-white mb-2">{currentScenario[step].title}</h2>
                    <p className="text-[#FF9F60] text-sm tracking-widest uppercase font-medium">{currentScenario[step].subtitle}</p>
                </div>

                <div key={`c-${step}`} className="flex-1 flex flex-col justify-center animate-fade-in">
                    {currentScenario[step].content}
                </div>

                <div className="mt-12">
                    <button 
                        onClick={handleNext}
                        className="w-full py-4 bg-white text-[#0F1016] rounded-xl font-bold text-lg tracking-wide hover:scale-[1.02] transition-transform shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                    >
                        {isLastStep ? 'Concluir Ritual' : 'Próximo'}
                    </button>
                </div>
            </div>

        </div>
    </div>
  );
};

export default Rituals;
