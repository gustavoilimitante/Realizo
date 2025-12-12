
import React, { useState } from 'react';
import { FinancialProfile, Goal } from '../types';
import FinancialRoadmap from './FinancialRoadmap';
import GoalTracker from './GoalTracker';
import FinancialSimulator from './FinancialSimulator';
import { Icons } from './ui/Icons';

interface JourneyProps {
  profile: FinancialProfile;
  goals: Goal[];
  addGoal: (goal: Goal) => void;
  updateGoal: (id: string, amount: number) => void;
  deleteGoal: (id: string) => void;
}

const Journey: React.FC<JourneyProps> = ({ profile, goals, addGoal, updateGoal, deleteGoal }) => {
  const [view, setView] = useState<'roadmap' | 'dreams'>('roadmap');

  return (
    <div className="h-full flex flex-col">
       {/* TOGGLE HEADER */}
       <div className="px-6 pt-6 pb-2">
          <div className="bg-[#13141F] p-1 rounded-full flex relative border border-white/5">
              {/* Sliding Background */}
              <div 
                className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-[#5046E4] rounded-full transition-all duration-300 shadow-lg ${view === 'roadmap' ? 'left-1' : 'left-[calc(50%+4px)]'}`}
              ></div>
              
              <button 
                onClick={() => setView('roadmap')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-sm font-medium relative z-10 transition-colors ${view === 'roadmap' ? 'text-white' : 'text-white/40 hover:text-white/70'}`}
              >
                  <Icons.Map className="w-4 h-4" />
                  Mapa da Vida
              </button>
              <button 
                onClick={() => setView('dreams')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-sm font-medium relative z-10 transition-colors ${view === 'dreams' ? 'text-white' : 'text-white/40 hover:text-white/70'}`}
              >
                  <Icons.Target className="w-4 h-4" />
                  Galeria de Sonhos
              </button>
          </div>
       </div>

       {/* CONTENT */}
       <div className="flex-1 overflow-y-auto custom-scrollbar">
           {view === 'roadmap' ? (
               <div className="p-6">
                   <FinancialRoadmap profile={profile} />
                   
                   {/* SIMULATOR ADDITION */}
                   <div className="mt-8 border-t border-white/5 pt-8">
                      <div className="flex items-center gap-2 mb-2 px-2">
                          <Icons.Calculator className="w-4 h-4 text-[#5046E4]" />
                          <span className="text-xs font-bold text-white/50 uppercase tracking-widest">Simulador de Futuro</span>
                      </div>
                      <FinancialSimulator profile={profile} />
                   </div>
               </div>
           ) : (
               <GoalTracker 
                  profile={profile}
                  goals={goals} 
                  addGoal={addGoal} 
                  updateGoal={updateGoal} 
                  deleteGoal={deleteGoal} 
               />
           )}
       </div>
    </div>
  );
};

export default Journey;
