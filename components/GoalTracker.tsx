
import React, { useState, useEffect } from 'react';
import { Goal, FinancialProfile } from '../types';
import { Icons } from './ui/Icons';

interface GoalTrackerProps {
  profile: FinancialProfile;
  goals: Goal[];
  addGoal: (goal: Goal) => void;
  updateGoal: (id: string, amount: number) => void;
  deleteGoal: (id: string) => void;
}

const GoalTracker: React.FC<GoalTrackerProps> = ({ profile, goals, addGoal, updateGoal, deleteGoal }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({ priority: 'medium', monthlyContribution: 0 });
  const [previewImage, setPreviewImage] = useState<string>('');
  
  // Cinema Mode State
  const [cinemaMode, setCinemaMode] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Financial Context
  const surplus = profile.monthlyIncome - (profile.fixedExpenses + profile.variableExpenses);
  const safeSurplus = Math.max(0, surplus);

  // Auto-play for Cinema Mode
  useEffect(() => {
    let interval: any;
    if (cinemaMode && goals.length > 0) {
      interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % goals.length);
      }, 5000); // 5 seconds per slide
    }
    return () => {
        if (interval) clearInterval(interval);
    };
  }, [cinemaMode, goals.length]);

  const generateDreamImage = () => {
    if (!newGoal.name) return;
    const keyword = newGoal.name.replace(/\s+/g, '+');
    // Using Pollinations for stable demo AI generation without API Key requirement for images
    const stableUrl = `https://image.pollinations.ai/prompt/${keyword}?width=800&height=600&nologo=true`;
    setPreviewImage(stableUrl);
    setNewGoal({ ...newGoal, imageUrl: stableUrl });
  };

  const calculateTimeline = (total: number, current: number, monthly: number) => {
    if (monthly <= 0) return "Infinito";
    const remaining = total - current;
    if (remaining <= 0) return "Conquistado";
    const months = Math.ceil(remaining / monthly);
    if (months > 12) {
        return `${(months / 12).toFixed(1)} anos`;
    }
    return `${months} meses`;
  };

  const handleAdd = () => {
    if (newGoal.name && newGoal.totalValue) {
      addGoal({
        id: Date.now().toString(),
        name: newGoal.name,
        totalValue: Number(newGoal.totalValue),
        currentValue: Number(newGoal.currentValue) || 0,
        deadline: newGoal.deadline,
        priority: newGoal.priority as 'low' | 'medium' | 'high',
        monthlyContribution: Number(newGoal.monthlyContribution) || (safeSurplus * 0.1),
        imageUrl: previewImage
      });
      setIsAdding(false);
      setNewGoal({ priority: 'medium' });
      setPreviewImage('');
    }
  };

  // --- CINEMA MODE RENDER ---
  if (cinemaMode && goals.length > 0) {
    const activeGoal = goals[currentSlide];
    const percent = Math.min(100, Math.round((activeGoal.currentValue / activeGoal.totalValue) * 100));

    return (
      <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center animate-fade-in">
         {/* Background Layer */}
         <div className="absolute inset-0 z-0">
             {activeGoal.imageUrl && (
                 <img 
                    src={activeGoal.imageUrl} 
                    className="w-full h-full object-cover opacity-40 scale-105 animate-[pulse-glow_8s_infinite]" 
                    alt="Background" 
                 />
             )}
             <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
         </div>

         {/* Content Layer */}
         <div className="relative z-10 w-full max-w-4xl px-8 flex flex-col items-center text-center space-y-8">
             <div className="mb-4">
                 <Icons.Logo className="w-16 h-16 text-[#5046E4] animate-breathe mx-auto opacity-80" />
                 <p className="text-[#5046E4] text-xs tracking-[0.5em] uppercase mt-2">Visualização Ativa</p>
             </div>

             <h1 className="text-5xl md:text-7xl font-light text-white tracking-tight leading-tight drop-shadow-2xl">
                {activeGoal.name}
             </h1>

             <p className="text-xl text-white/80 font-extralight italic max-w-2xl leading-relaxed">
                 "Eu estou construindo isso dia após dia. A energia do meu trabalho flui diretamente para a materialização desta visão."
             </p>

             <div className="w-full max-w-md mt-8">
                 <div className="flex justify-between text-xs text-white/60 mb-2 uppercase tracking-widest">
                     <span>Materialização</span>
                     <span>{percent}%</span>
                 </div>
                 <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                     <div 
                        className="h-full bg-white shadow-[0_0_20px_rgba(255,255,255,0.8)] transition-all duration-1000" 
                        style={{ width: `${percent}%` }}
                     ></div>
                 </div>
             </div>
         </div>

         {/* Controls */}
         <button 
            onClick={() => setCinemaMode(false)}
            className="absolute top-8 right-8 text-white/30 hover:text-white transition-colors z-20"
         >
             <Icons.Maximize className="w-8 h-8" />
             <span className="text-[10px] uppercase block text-center mt-1">Sair</span>
         </button>
         
         <div className="absolute bottom-12 flex gap-2">
             {goals.map((_, idx) => (
                 <div 
                    key={idx} 
                    className={`h-1 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/20'}`}
                 ></div>
             ))}
         </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 pb-32 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
            <h2 className="text-2xl font-light text-white tracking-wide">Galeria de Visão</h2>
            <p className="text-white/40 text-xs mt-1">Se você pode ver, você pode ter.</p>
            <div className="h-0.5 w-8 bg-[#FF9F60] mt-4 rounded-full"></div>
        </div>
        <div className="flex gap-2">
            {goals.length > 0 && (
                <button
                onClick={() => setCinemaMode(true)}
                className="bg-[#13141F] border border-white/10 hover:bg-white/5 text-white p-3 rounded-full transition-all"
                title="Modo Cinema"
                >
                <Icons.Film className="w-6 h-6 text-[#FF9F60]" />
                </button>
            )}
            <button
            onClick={() => setIsAdding(!isAdding)}
            className="bg-[#5046E4] hover:bg-[#4338ca] text-white p-3 rounded-full transition-all shadow-[0_0_20px_rgba(80,70,228,0.4)]"
            >
            <Icons.Plus className="w-6 h-6" />
            </button>
        </div>
      </div>

      {isAdding && (
        <div className="glass-panel p-6 rounded-[32px] space-y-6 animate-float relative overflow-hidden">
          
          {/* IMAGE PREVIEW HEADER */}
          <div className="relative h-48 w-full rounded-2xl overflow-hidden bg-[#0F1016] flex items-center justify-center group border border-white/10">
              {previewImage ? (
                  <>
                    <img src={previewImage} alt="Dream" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#13141F] to-transparent"></div>
                  </>
              ) : (
                  <div className="text-center p-4">
                      <Icons.Image className="w-8 h-8 text-white/20 mx-auto mb-2" />
                      <p className="text-white/30 text-xs">Visualize seu sonho aqui</p>
                  </div>
              )}
              
              <div className="absolute bottom-4 right-4">
                  <button 
                    onClick={generateDreamImage}
                    disabled={!newGoal.name}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-xs font-medium text-white transition-all border border-white/10"
                  >
                      <Icons.Magic className="w-4 h-4 text-[#FF9F60]" />
                      {previewImage ? "Gerar Nova Imagem" : "Materializar Visualmente"}
                  </button>
              </div>
          </div>

          <div className="space-y-4">
             <div className="group relative">
                <input
                    type="text"
                    className="block px-2.5 pb-2.5 pt-4 w-full text-xl font-medium text-white bg-transparent rounded-lg border border-white/10 appearance-none focus:outline-none focus:ring-0 focus:border-[#5046E4] peer"
                    placeholder=" "
                    value={newGoal.name || ''}
                    onChange={e => setNewGoal({ ...newGoal, name: e.target.value })}
                />
                <label className="absolute text-sm text-white/40 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-[#13141F] px-2 left-1">
                    O que você deseja? (Seja específico)
                </label>
             </div>

             <div className="flex gap-4">
                 <div className="group relative w-1/2">
                    <input
                        type="number"
                        className="block px-2.5 pb-2.5 pt-4 w-full text-white bg-transparent rounded-lg border border-white/10 appearance-none focus:outline-none focus:ring-0 focus:border-[#5046E4] peer"
                        placeholder=" "
                        value={newGoal.totalValue || ''}
                        onChange={e => setNewGoal({ ...newGoal, totalValue: Number(e.target.value) })}
                    />
                    <label className="absolute text-sm text-white/40 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-[#13141F] px-2 left-1">Valor Total</label>
                 </div>
                 <div className="group relative w-1/2">
                    <input
                        type="number"
                        className="block px-2.5 pb-2.5 pt-4 w-full text-white bg-transparent rounded-lg border border-white/10 appearance-none focus:outline-none focus:ring-0 focus:border-[#5046E4] peer"
                        placeholder=" "
                        value={newGoal.currentValue || ''}
                        onChange={e => setNewGoal({ ...newGoal, currentValue: Number(e.target.value) })}
                    />
                    <label className="absolute text-sm text-white/40 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-[#13141F] px-2 left-1">Já Tenho</label>
                 </div>
             </div>
          </div>

          {/* INTELLIGENT PROGRAMMING */}
          {(newGoal.totalValue || 0) > 0 && (
              <div className="bg-[#1A1B26] p-4 rounded-xl border border-white/5">
                  <h4 className="text-[#FF9F60] text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Icons.Brain className="w-4 h-4" />
                      Programação Financeira
                  </h4>
                  
                  <div className="space-y-6">
                      <div>
                          <div className="flex justify-between text-xs text-white/60 mb-2">
                              <span>Contribuição Mensal Sugerida</span>
                              <span className="text-white font-medium">
                                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(newGoal.monthlyContribution || 0)}
                              </span>
                          </div>
                          <input 
                            type="range"
                            min={0}
                            max={safeSurplus * 1.5 || 5000} // Allow going a bit over surplus to motivate
                            step={50}
                            value={newGoal.monthlyContribution || 0}
                            onChange={(e) => setNewGoal({...newGoal, monthlyContribution: Number(e.target.value)})}
                            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#5046E4]"
                          />
                          <div className="flex justify-between text-[10px] text-white/30 mt-1">
                              <span>0</span>
                              <span>Fluxo Livre: {safeSurplus}</span>
                          </div>
                      </div>

                      <div className="flex items-center justify-between bg-white/5 p-3 rounded-lg">
                          <span className="text-sm text-white/60">Tempo Estimado:</span>
                          <span className="text-lg font-bold text-[#5046E4]">
                              {calculateTimeline(
                                  newGoal.totalValue || 0, 
                                  newGoal.currentValue || 0, 
                                  newGoal.monthlyContribution || 0
                               )}
                          </span>
                      </div>
                  </div>
              </div>
          )}

          <button onClick={handleAdd} className="w-full bg-white text-[#0F1016] py-4 rounded-xl font-bold tracking-wide hover:bg-gray-200 transition-colors">
              Confirmar Visão
          </button>
        </div>
      )}

      {/* DREAM CARDS GRID */}
      <div className="grid grid-cols-1 gap-6">
        {goals.map(goal => {
          const percent = Math.min(100, Math.round((goal.currentValue / goal.totalValue) * 100));
          const remaining = goal.totalValue - goal.currentValue;
          
          return (
            <div key={goal.id} className="relative group rounded-[32px] overflow-hidden min-h-[300px] border border-white/10 shadow-2xl transition-all duration-500 hover:scale-[1.02]">
              
              {/* IMMERSIVE BACKGROUND */}
              <div className="absolute inset-0 z-0">
                  {goal.imageUrl ? (
                      <img src={goal.imageUrl} alt={goal.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity duration-700 group-hover:scale-110 transform" />
                  ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#13141F] to-[#0F1016]"></div>
                  )}
                  {/* Cinematic Vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1016] via-[#0F1016]/80 to-transparent"></div>
              </div>

              <div className="relative z-10 p-8 h-full flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                      <div className="bg-black/30 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                          <span className="text-[10px] font-bold text-white uppercase tracking-wider">{goal.priority} Priority</span>
                      </div>
                      <button 
                        onClick={() => deleteGoal(goal.id)}
                        className="p-2 bg-black/30 backdrop-blur-md rounded-full text-white/50 hover:text-red-400 transition-colors"
                      >
                        <Icons.Delete className="w-4 h-4" />
                      </button>
                  </div>

                  <div>
                      <h3 className="text-3xl font-light text-white mb-2 leading-tight tracking-wide">{goal.name}</h3>
                      <div className="flex items-center gap-4 mb-6">
                          <div className="flex flex-col">
                             <span className="text-[10px] text-white/40 uppercase">Alvo</span>
                             <span className="text-sm font-medium text-white/80">
                                 {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(goal.totalValue)}
                             </span>
                          </div>
                          <div className="w-px h-8 bg-white/10"></div>
                          <div className="flex flex-col">
                             <span className="text-[10px] text-white/40 uppercase">Falta</span>
                             <span className="text-sm font-medium text-white/80">
                                 {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' }).format(remaining)}
                             </span>
                          </div>
                      </div>

                      {/* Progress Line */}
                      <div className="space-y-2">
                          <div className="flex justify-between text-xs text-white/50">
                              <span>{percent}% Materializado</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-[#5046E4] to-[#FF9F60] shadow-[0_0_15px_#5046E4]" 
                                style={{ width: `${percent}%` }}
                              ></div>
                          </div>
                      </div>
                      
                      {/* ACTION BUTTON */}
                      <button 
                        onClick={() => updateGoal(goal.id, goal.currentValue + (goal.monthlyContribution || 100))}
                        className="mt-6 w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2 backdrop-blur-sm group-hover:border-[#5046E4]/50"
                      >
                         <Icons.Plus className="w-4 h-4 text-[#5046E4]" />
                         Aportar Mensalidade ({new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(goal.monthlyContribution || 100)})
                      </button>
                  </div>
              </div>
            </div>
          );
        })}
        
        {goals.length === 0 && !isAdding && (
            <div className="flex flex-col items-center justify-center py-20 text-white/20">
                <Icons.Image className="w-12 h-12 mb-4 opacity-50" />
                <p className="font-light tracking-wider text-sm">Sua galeria está vazia.</p>
                <p className="text-xs mt-2 text-white/10">Adicione uma visão para começar a programá-la.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default GoalTracker;
