
import React, { useState } from 'react';
import { FinancialProfile } from '../types';
import { Icons } from './ui/Icons';

interface OnboardingProps {
  onComplete: (profile: FinancialProfile) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'intro' | 'form'>('intro');
  const [introStep, setIntroStep] = useState(0);
  const [formStep, setFormStep] = useState(0);
  const [data, setData] = useState<Partial<FinancialProfile>>({
    spendingHabit: 'neutral',
    financialHealth: 'stable'
  });

  const introSlides = [
    {
      title: "Realizar é um processo.",
      desc: "Eu sou a consciência que faltava nas suas finanças. Vou te ajudar a organizar o caos.",
      icon: Icons.Logo
    },
    {
      title: "Sem julgamentos.",
      desc: "Este é um espaço seguro e privado. Ninguém além de você vê esses números.",
      icon: Icons.Heart
    },
    {
      title: "Vamos começar.",
      desc: "Para eu funcionar, preciso calibrar o sistema com sua realidade atual.",
      icon: Icons.Sparkles
    }
  ];

  const formSteps = [
    {
      title: "Identidade",
      desc: "Como prefere ser chamado(a) neste espaço?",
      field: 'userName',
      type: 'text',
      placeholder: 'Seu nome'
    },
    {
      title: "Calibragem de Fluxo",
      desc: "Qual sua renda mensal líquida aproximada? (O que cai na conta)",
      field: 'monthlyIncome',
      type: 'number',
      placeholder: 'R$ 0,00'
    },
    {
      title: "Sobrevivência",
      desc: "Some aluguel, luz, internet e parcelas fixas. Quanto dá?",
      field: 'fixedExpenses',
      type: 'number',
      placeholder: 'R$ 0,00'
    },
    {
      title: "Estilo de Vida",
      desc: "Uma estimativa para mercado, lazer e transporte.",
      field: 'variableExpenses',
      type: 'number',
      placeholder: 'R$ 0,00'
    }
  ];

  const handleIntroNext = () => {
    if (introStep < introSlides.length - 1) {
      setIntroStep(prev => prev + 1);
    } else {
      setPhase('form');
    }
  };

  const handleFormNext = () => {
    if (formStep < formSteps.length - 1) {
      setFormStep(prev => prev + 1);
    } else {
      // Ensure numeric values are clean
      const profileData = { 
          ...data,
          monthlyIncome: Number(data.monthlyIncome) || 0,
          fixedExpenses: Number(data.fixedExpenses) || 0,
          variableExpenses: Number(data.variableExpenses) || 0,
          debts: 0 
      } as FinancialProfile;
      
      onComplete(profileData);
    }
  };

  // Render Intro Phase (Dark Zen)
  if (phase === 'intro') {
    const slide = introSlides[introStep];
    const Icon = slide.icon;
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F1016] text-white p-8 text-center animate-fade-in relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
           <div className="absolute top-[-20%] right-[-20%] w-[500px] h-[500px] bg-[#5046E4] rounded-full blur-[120px]"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-12 animate-float">
            <Icon className="w-16 h-16 text-[#5046E4]" />
          </div>
          
          <h1 className="text-2xl font-light mb-6 tracking-widest uppercase">{slide.title}</h1>
          <p className="text-white/60 mb-16 max-w-xs text-lg font-extralight leading-relaxed">{slide.desc}</p>
          
          <button 
            onClick={handleIntroNext}
            className="group flex items-center gap-3 bg-white/5 border border-white/10 text-white px-8 py-4 rounded-full hover:bg-white/10 transition-all"
          >
            {introStep === introSlides.length - 1 ? 'Iniciar Calibragem' : 'Próximo'}
            <Icons.ChevronRight className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all" />
          </button>
        </div>
      </div>
    );
  }

  // Render Form Phase (Dark Zen)
  const currentStep = formSteps[formStep];
  return (
    <div className="flex flex-col min-h-screen bg-[#0F1016] text-white">
      <div className="w-full h-1 bg-[#1A1A1D]">
        <div 
          className="h-full bg-[#5046E4] transition-all duration-700 ease-out shadow-[0_0_10px_#5046E4]" 
          style={{ width: `${((formStep + 1) / formSteps.length) * 100}%` }}
        />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-lg mx-auto w-full animate-fade-in">
        <div className="w-full mb-12">
           <div className="flex items-center gap-2 mb-4 opacity-50">
               <span className="text-xs uppercase tracking-widest">Passo {formStep + 1} de {formSteps.length}</span>
           </div>
           <h2 className="text-3xl font-light text-white mb-3 tracking-wide">{currentStep.title}</h2>
           <p className="text-white/40 text-sm font-light">{currentStep.desc}</p>
        </div>

        <div className="w-full space-y-8">
            <input
              type={currentStep.type}
              autoFocus
              className="w-full bg-transparent border-b border-white/10 p-4 text-3xl font-light text-white focus:border-[#5046E4] outline-none transition-colors placeholder:text-white/10"
              placeholder={currentStep.placeholder}
              value={data[currentStep.field as keyof FinancialProfile] || ''}
              onChange={(e) => {
                 const val = currentStep.type === 'number' ? parseFloat(e.target.value) : e.target.value;
                 setData({...data, [currentStep.field]: val});
              }}
              onKeyDown={e => e.key === 'Enter' && handleFormNext()}
            />

            <button 
                onClick={handleFormNext}
                disabled={!data[currentStep.field as keyof FinancialProfile]}
                className="w-full mt-8 bg-[#5046E4] text-white py-4 rounded-xl font-medium tracking-widest shadow-[0_0_20px_rgba(80,70,228,0.2)] hover:shadow-[0_0_30px_rgba(80,70,228,0.4)] transition-all disabled:opacity-30 disabled:shadow-none"
            >
                {formStep === formSteps.length - 1 ? 'Concluir Perfil' : 'Continuar'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
