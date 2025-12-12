
import React, { useEffect, useState, useRef } from 'react';
import { Tab, Atmosphere, SoundMode } from '../types';
import { Icons } from './ui/Icons';

interface ToastProps {
    message: string;
    type: 'success' | 'info';
}

const Toast: React.FC<ToastProps> = ({ message, type }) => (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] animate-float">
        <div className={`glass-panel px-6 py-3 rounded-full flex items-center gap-3 shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-white/10 ${type === 'success' ? 'bg-[#5046E4]/20' : 'bg-white/5'}`}>
            <Icons.Sparkles className="w-4 h-4 text-[#FF9F60] animate-pulse" />
            <span className="text-sm font-medium text-white tracking-wide">{message}</span>
        </div>
    </div>
);

interface LayoutProps {
  children: React.ReactNode;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  atmosphere?: Atmosphere;
  toast?: ToastProps | null;
}

// 🎧 GENERATIVE SOUND ENGINE (Subtle Version)
class SoundManager {
  ctx: AudioContext | null = null;
  ambienceOsc: OscillatorNode | null = null;
  ambienceGain: GainNode | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  async resumeContext() {
      if (this.ctx && this.ctx.state === 'suspended') {
          await this.ctx.resume();
      }
  }

  playAmbience() {
    if (!this.ctx) this.init();
    this.resumeContext();
    if (this.ambienceOsc) return;

    // Binaural Beat Base (very low volume)
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(40, this.ctx!.currentTime); // Gamma/Focus freq base
    
    // Soft fade in
    gain.gain.setValueAtTime(0, this.ctx!.currentTime);
    gain.gain.linearRampToValueAtTime(0.015, this.ctx!.currentTime + 4); 

    osc.connect(gain);
    gain.connect(this.ctx!.destination);
    
    osc.start();
    this.ambienceOsc = osc;
    this.ambienceGain = gain;
  }

  stopAmbience() {
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 2);
      setTimeout(() => {
        this.ambienceOsc?.stop();
        this.ambienceOsc = null;
      }, 2000);
    }
  }

  playClick() {
    if (!this.ctx) this.init();
    this.resumeContext();
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    
    // Softer "glass" tap sound
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx!.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.ctx!.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0.02, this.ctx!.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx!.destination);
    
    osc.start();
    osc.stop(this.ctx!.currentTime + 0.15);
  }
}

const soundManager = new SoundManager();

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, atmosphere = 'serene', toast }) => {
  const [soundEnabled, setSoundEnabled] = useState<SoundMode>('off');
  
  const handleInteraction = () => {
    if (soundEnabled === 'on') soundManager.playClick();
  };

  const toggleSound = () => {
    if (soundEnabled === 'off') {
      setSoundEnabled('on');
      soundManager.playAmbience();
    } else {
      setSoundEnabled('off');
      soundManager.stopAmbience();
    }
  };

  const getBackgroundGradient = () => {
    switch (atmosphere) {
      case 'focus': return 'from-[#0F1016] via-[#141526] to-[#0F1016]';
      case 'creative': return 'from-[#0F1016] via-[#1A1625] to-[#0F1016]';
      case 'volcanic': return 'from-[#0F1016] via-[#1F1212] to-[#0F1016]';
      case 'oceanic': return 'from-[#0F1016] via-[#0D1520] to-[#0F1016]';
      default: return 'from-[#0F1016] via-[#13141F] to-[#0F1016]'; 
    }
  };

  return (
    <div className={`flex flex-col h-full bg-gradient-to-b ${getBackgroundGradient()} text-[#F9FAFB] transition-colors duration-[2000ms] overflow-hidden relative`}>
      
      {/* 🌌 ATMOSPHERIC PARTICLES & GLOW */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute top-[-20%] left-[10%] w-[600px] h-[600px] bg-[#5046E4]/5 rounded-full blur-[120px] animate-pulse-glow"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#2D3DF7]/5 rounded-full blur-[100px]"></div>
          {/* Noise Texture Overlay for Film Grain effect */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }}></div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} />}

      <header className="sticky top-0 z-30 px-6 py-5 flex items-center justify-between bg-[#0F1016]/80 backdrop-blur-xl border-b border-white/5 transition-all">
        <div className="flex items-center gap-3 group">
          <Icons.Logo className="w-8 h-8 text-[#5046E4] animate-breathe group-hover:text-white transition-colors" />
          <h1 className="text-xl font-light tracking-[0.2em] text-white/90 font-['Inter']">REALIZO</h1>
        </div>
        <button 
            onClick={toggleSound}
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-500 ${soundEnabled === 'on' ? 'bg-white/10 border-white/20 text-[#5046E4] shadow-[0_0_15px_rgba(80,70,228,0.3)]' : 'bg-transparent border-transparent text-white/20 hover:text-white/50'}`}
        >
           {soundEnabled === 'on' ? <Icons.SoundOn className="w-4 h-4" /> : <Icons.SoundOff className="w-4 h-4" />}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth z-10 custom-scrollbar">
        <div className="max-w-md mx-auto min-h-full pb-32">
           {children}
        </div>
      </main>

      {/* Bottom Navigation - Refined Dock (3 Left, Chat, 3 Right) */}
      <div className="fixed bottom-6 left-0 right-0 z-30 flex justify-center px-4 pointer-events-none">
        <nav className="glass-panel pointer-events-auto rounded-[28px] px-1 md:px-2 h-[72px] flex items-center gap-1 md:gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.6)] max-w-lg mx-auto w-full justify-between backdrop-blur-2xl border-white/10">
          
          <div className="flex-1 flex gap-1 justify-center">
            <NavButton 
              active={activeTab === 'dashboard'} 
              onClick={() => { handleInteraction(); onTabChange('dashboard'); }} 
              icon={Icons.Dashboard} 
            />
            <NavButton 
              active={activeTab === 'wallet'} 
              onClick={() => { handleInteraction(); onTabChange('wallet'); }} 
              icon={Icons.Wallet} 
            />
            <NavButton 
              active={activeTab === 'rituals'} 
              onClick={() => { handleInteraction(); onTabChange('rituals'); }} 
              icon={Icons.CalendarCheck} 
            />
          </div>

          {/* Central AI Assistant - Floating Soul */}
          <div className="relative -top-6 mx-1 shrink-0">
             <button 
                onClick={() => { handleInteraction(); onTabChange('chat'); }}
                className={`group flex items-center justify-center w-16 h-16 rounded-full shadow-[0_0_40px_rgba(80,70,228,0.4)] transition-all duration-500 hover:scale-110 hover:-translate-y-1 ${
                    activeTab === 'chat' 
                    ? 'bg-white text-[#0F1016]' 
                    : 'bg-gradient-to-tr from-[#5046E4] to-[#7c3aed] text-white'
                }`}
             >
                <Icons.Chat className="w-6 h-6 animate-pulse" />
             </button>
          </div>

          <div className="flex-1 flex gap-1 justify-center">
            <NavButton 
              active={activeTab === 'journey'} 
              onClick={() => { handleInteraction(); onTabChange('journey'); }} 
              icon={Icons.Target} 
            />
            <NavButton 
              active={activeTab === 'income'} 
              onClick={() => { handleInteraction(); onTabChange('income'); }} 
              icon={Icons.Rocket} 
            />
            <NavButton 
              active={activeTab === 'profile'} 
              onClick={() => { handleInteraction(); onTabChange('profile'); }} 
              icon={Icons.Profile} 
            />
          </div>
          
        </nav>
      </div>
    </div>
  );
};

const NavButton = ({ active, onClick, icon: Icon }: any) => (
  <button 
    onClick={onClick}
    className={`relative p-2 md:p-3 transition-all duration-300 flex-1 flex justify-center rounded-2xl ${
      active ? 'text-white bg-white/5' : 'text-white/30 hover:text-white/60 hover:bg-white/5'
    }`}
  >
    <Icon className={`w-5 h-5 md:w-6 md:h-6 transition-transform duration-300 ${active ? 'scale-110' : 'scale-100'}`} />
    {active && <div className="absolute bottom-1 w-1 h-1 bg-[#5046E4] rounded-full shadow-[0_0_10px_#5046E4]"></div>}
  </button>
);

export default Layout;
