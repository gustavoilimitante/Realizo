
import React, { useState } from 'react';
import { FinancialProfile, MoodType } from '../types';
import { Icons } from './ui/Icons';

interface RitualsCenterProps {
    profile: FinancialProfile;
    onTriggerCheckin: () => void;
    onTriggerReview: (type: 'weekly' | 'monthly') => void;
    onLogImpulse?: (amount: number, description: string) => void;
}

const RitualsCenter: React.FC<RitualsCenterProps> = ({ profile, onTriggerCheckin, onTriggerReview, onLogImpulse }) => {
    
    // State for Impulse Scanner
    const [scannerState, setScannerState] = useState<'idle' | 'scanning' | 'clean' | 'caught'>('idle');
    const [impulseData, setImpulseData] = useState({ amount: '', reason: '' });

    const flameIntensity = Math.min(100, Math.max(20, profile.consistencyScore));
    const flameColor = flameIntensity > 80 ? '#10B981' : flameIntensity > 50 ? '#5046E4' : '#F43F5E';

    const handleStartScan = () => {
        setScannerState('scanning');
    };

    const handleScanResult = (hasImpulse: boolean) => {
        if (hasImpulse) setScannerState('caught');
        else setScannerState('clean');
    };

    const handleSaveImpulse = () => {
        if (onLogImpulse && impulseData.amount) {
            onLogImpulse(Number(impulseData.amount), impulseData.reason || 'Sem motivo especificado');
        }
        setScannerState('idle');
        setImpulseData({ amount: '', reason: '' });
    };

    return (
        <div className="p-6 space-y-8 animate-fade-in pb-32">
             {/* HEADER */}
             <div className="relative">
                <h2 className="text-2xl font-light text-white tracking-wide flex items-center gap-3">
                    <Icons.CalendarCheck className="w-6 h-6 text-[#5046E4]" />
                    Templo de Hábitos
                </h2>
                <p className="text-white/40 text-xs mt-1">A consistência vence a intensidade.</p>
                <div className="h-0.5 w-12 bg-[#5046E4] mt-4 rounded-full"></div>
            </div>

            {/* MAIN STATUS CARD (Immersive) */}
            <div className="glass-panel p-8 rounded-[32px] border border-white/10 relative overflow-hidden flex flex-col items-center text-center shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
                 <div className="absolute top-0 right-0 w-48 h-48 bg-[#5046E4]/10 blur-[60px] rounded-full animate-pulse-glow"></div>
                 
                 <div className="relative mb-6">
                    <div className="w-24 h-24 bg-current rounded-full blur-2xl opacity-20 absolute bottom-0 left-1/2 -translate-x-1/2 animate-pulse" style={{ color: flameColor }}></div>
                    <Icons.Zap className="w-16 h-16 relative z-10 transition-colors duration-1000" style={{ color: flameColor }} />
                 </div>

                 <h3 className="text-5xl font-light text-white mb-2 tracking-tighter liquid-text">{profile.consistencyScore}%</h3>
                 <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mb-8">Score de Constância</span>

                 <div className="grid grid-cols-2 gap-4 w-full">
                     <div className="bg-[#0F1016]/50 rounded-2xl p-4 border border-white/5 backdrop-blur-md">
                         <span className="block text-2xl font-medium text-white">{profile.consecutiveDays}</span>
                         <span className="text-[10px] text-white/30 uppercase tracking-wider">Dias Seguidos</span>
                     </div>
                     <div className="bg-[#0F1016]/50 rounded-2xl p-4 border border-white/5 backdrop-blur-md">
                         <span className="block text-2xl font-medium text-white">{profile.level}</span>
                         <span className="text-[10px] text-white/30 uppercase tracking-wider">Nível Atual</span>
                     </div>
                 </div>
            </div>

            {/* IMPULSE SCANNER (New Feature) */}
            <div className="bg-gradient-to-br from-[#1A1B26] to-[#0F1016] rounded-[32px] p-6 border border-white/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5"></div>
                
                <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-6 flex items-center gap-2 relative z-10">
                    <Icons.Eye className="w-4 h-4 text-[#FF9F60]" />
                    Raio-X do Dia
                </h3>

                {scannerState === 'idle' && (
                    <div className="text-center py-6 relative z-10">
                        <p className="text-white/80 text-sm mb-6">Para um diagnóstico preciso, precisamos da verdade.</p>
                        <button 
                            onClick={handleStartScan}
                            className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-sm font-medium transition-all"
                        >
                            Iniciar Varredura
                        </button>
                    </div>
                )}

                {scannerState === 'scanning' && (
                    <div className="text-center py-4 relative z-10 animate-fade-in">
                        <p className="text-lg text-white font-light mb-8">Houve algum escape financeiro hoje?</p>
                        <div className="flex gap-4">
                            <button 
                                onClick={() => handleScanResult(false)}
                                className="flex-1 py-4 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl font-bold transition-all"
                            >
                                Não, fui forte.
                            </button>
                            <button 
                                onClick={() => handleScanResult(true)}
                                className="flex-1 py-4 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl font-bold transition-all"
                            >
                                Sim, gastei.
                            </button>
                        </div>
                    </div>
                )}

                {scannerState === 'clean' && (
                    <div className="text-center py-6 relative z-10 animate-fade-in">
                        <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Icons.Shield className="w-8 h-8 text-emerald-400" />
                        </div>
                        <h4 className="text-white font-medium mb-2">Defesa Intacta</h4>
                        <p className="text-white/50 text-xs mb-6">Mais um dia construindo seu império. Continue.</p>
                        <button onClick={() => setScannerState('idle')} className="text-white/30 hover:text-white text-xs">Voltar</button>
                    </div>
                )}

                {scannerState === 'caught' && (
                    <div className="space-y-4 relative z-10 animate-fade-in">
                        <p className="text-white/60 text-xs text-center">A transparência é o primeiro passo da mudança.</p>
                        <div className="space-y-3">
                            <input 
                                type="number" 
                                placeholder="Valor (R$)" 
                                value={impulseData.amount}
                                onChange={(e) => setImpulseData({...impulseData, amount: e.target.value})}
                                className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-rose-500 transition-colors"
                            />
                            <input 
                                type="text" 
                                placeholder="Motivo (ex: Ansiedade, Fome, Tédio)" 
                                value={impulseData.reason}
                                onChange={(e) => setImpulseData({...impulseData, reason: e.target.value})}
                                className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-rose-500 transition-colors"
                            />
                        </div>
                        <button 
                            onClick={handleSaveImpulse}
                            className="w-full py-3 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-colors shadow-lg"
                        >
                            Registrar Aprendizado
                        </button>
                    </div>
                )}
            </div>

            {/* RITUAL ACTIONS */}
            <div className="grid grid-cols-1 gap-4">
                <button 
                    onClick={onTriggerCheckin}
                    className="flex items-center gap-4 p-5 bg-[#13141F] border border-white/10 hover:border-[#5046E4]/50 rounded-2xl group transition-all"
                >
                    <div className="p-3 bg-white/5 rounded-full group-hover:bg-[#5046E4]/20 transition-colors">
                        <Icons.Heart className="w-5 h-5 text-white group-hover:text-[#5046E4]" />
                    </div>
                    <div className="text-left flex-1">
                        <span className="block text-white font-medium text-sm group-hover:text-[#5046E4]">Check-in Emocional</span>
                        <span className="text-[10px] text-white/40">Como você se sente agora?</span>
                    </div>
                    <Icons.ChevronRight className="w-4 h-4 text-white/20" />
                </button>

                <button 
                    onClick={() => onTriggerReview('weekly')}
                    className="flex items-center gap-4 p-5 bg-[#13141F] border border-white/10 hover:border-[#5046E4]/50 rounded-2xl group transition-all"
                >
                    <div className="p-3 bg-white/5 rounded-full group-hover:bg-[#5046E4]/20 transition-colors">
                        <Icons.Refresh className="w-5 h-5 text-white group-hover:text-[#5046E4]" />
                    </div>
                    <div className="text-left flex-1">
                        <span className="block text-white font-medium text-sm group-hover:text-[#5046E4]">Revisão Semanal</span>
                        <span className="text-[10px] text-white/40">Fechamento de ciclo.</span>
                    </div>
                    <Icons.ChevronRight className="w-4 h-4 text-white/20" />
                </button>
            </div>

            {/* HISTORY LOG (Simplified) */}
            <div>
                <h3 className="text-xs font-bold text-white/30 uppercase tracking-widest mb-4 pl-2">Registro de Frequência</h3>
                <div className="flex gap-2 overflow-x-auto pb-4 custom-scrollbar">
                    {/* Mock Calendar Visualization */}
                    {Array.from({length: 14}).map((_, i) => (
                        <div key={i} className={`min-w-[40px] h-14 rounded-lg flex flex-col items-center justify-center border ${i % 3 === 0 ? 'bg-rose-500/10 border-rose-500/20' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
                            <span className="text-[10px] text-white/40">Dia</span>
                            <span className={`text-xs font-bold ${i % 3 === 0 ? 'text-rose-400' : 'text-emerald-400'}`}>{14-i}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default RitualsCenter;
