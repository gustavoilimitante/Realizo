
import React, { useState } from 'react';
import { MoodType } from '../types';
import { Icons } from './ui/Icons';

interface EmotionalCheckinProps {
  onComplete: (mood: MoodType) => void;
  userName: string;
}

const MOODS: { id: MoodType; label: string; icon: any; description: string; color: string }[] = [
  { 
    id: 'anxious', 
    label: 'Nebuloso', 
    icon: Icons.Wind, 
    description: 'Ansiedade ou incerteza sobre o futuro.', 
    color: 'text-gray-400' 
  },
  { 
    id: 'impulsive', 
    label: 'Vulcânico', 
    icon: Icons.Zap, 
    description: 'Vontade de gastar ou agir rápido.', 
    color: 'text-rose-400' 
  },
  { 
    id: 'focus', 
    label: 'Montanha', 
    icon: Icons.Mountain, 
    description: 'Focado, firme e pragmático.', 
    color: 'text-emerald-400' 
  },
  { 
    id: 'confident', 
    label: 'Solar', 
    icon: Icons.Sun, 
    description: 'Otimista e pronto para expandir.', 
    color: 'text-[#FF9F60]' 
  },
];

const EmotionalCheckin: React.FC<EmotionalCheckinProps> = ({ onComplete, userName }) => {
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);

  const handleSelect = (mood: MoodType) => {
    setSelectedMood(mood);
    // Add a small delay for the user to see the selection interaction before closing
    setTimeout(() => {
        onComplete(mood);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F1016] flex flex-col items-center justify-center p-6 animate-fade-in">
      <div className="max-w-md w-full text-center space-y-12">
        
        <div className="space-y-2">
            <Icons.Logo className="w-12 h-12 text-[#5046E4] mx-auto mb-6 animate-breathe" />
            <h1 className="text-2xl font-light text-white tracking-wide">
                Olá, {userName.split(' ')[0]}.
            </h1>
            <p className="text-white/50 text-sm font-light">
                Antes dos números, como está sua energia interna hoje?
            </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
            {MOODS.map((mood) => {
                const Icon = mood.icon;
                const isSelected = selectedMood === mood.id;
                
                return (
                    <button
                        key={mood.id}
                        onClick={() => handleSelect(mood.id)}
                        className={`group relative p-6 rounded-2xl border transition-all duration-500 flex flex-col items-center justify-center gap-3 overflow-hidden ${
                            isSelected 
                            ? 'bg-white/10 border-white/30 scale-105' 
                            : 'bg-[#13141F] border-white/5 hover:bg-white/5 hover:border-white/10'
                        }`}
                    >
                        {isSelected && (
                            <div className="absolute inset-0 bg-white/5 animate-pulse"></div>
                        )}
                        <Icon className={`w-8 h-8 transition-colors ${mood.color} ${isSelected ? 'scale-110' : 'opacity-70 group-hover:opacity-100'}`} />
                        <span className={`text-xs font-medium tracking-widest uppercase ${isSelected ? 'text-white' : 'text-white/40'}`}>
                            {mood.label}
                        </span>
                    </button>
                );
            })}
        </div>

        <p className="text-[10px] text-white/20 uppercase tracking-widest animate-pulse">
            Calibrando Sistema...
        </p>
      </div>
    </div>
  );
};

export default EmotionalCheckin;
