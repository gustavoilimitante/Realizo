
import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import BusinessCenter from './components/BusinessCenter';
import Wallet from './components/Wallet';
import ProfileEditor from './components/ProfileEditor';
import Onboarding from './components/Onboarding';
import Journey from './components/Journey';
import AuthScreen from './components/AuthScreen';
import EmotionalCheckin from './components/EmotionalCheckin';
import FinancialSimulator from './components/FinancialSimulator';
import Rituals from './components/Rituals';
import RitualsCenter from './components/RitualsCenter';
import { FinancialProfile, Goal, AppMode, Tab, Atmosphere, Mission, Transaction, MoodType } from './types';
import { INITIAL_PROFILE, MISSION_LIBRARY, LEVEL_THRESHOLDS } from './constants';
import { Icons } from './components/ui/Icons';
import { api } from './services/api';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false); // Global Loading State
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  
  // Data State
  const [profile, setProfile] = useState<FinancialProfile>(INITIAL_PROFILE);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  const [mode, setMode] = useState<AppMode>(AppMode.NORMAL);
  const [atmosphere, setAtmosphere] = useState<Atmosphere>('serene');
  
  // 🎯 MISSION STATE
  const [dailyMission, setDailyMission] = useState<Mission | null>(null);

  // 🧘 RITUAL & CHECK-IN STATE
  const [showCheckin, setShowCheckin] = useState(false);
  const [activeRitual, setActiveRitual] = useState<'weekly' | 'monthly' | null>(null);

  // 🗺️ FINANCIAL MAP MODAL STATE
  const [showMapModal, setShowMapModal] = useState(false);

  // 🍞 TOAST STATE
  const [toast, setToast] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  const displayToast = (message: string, type: 'success' | 'info' = 'success') => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 3000);
  };

  // --- CLOUD SYNC LOGIC ---
  const loadCloudData = async () => {
      setIsLoadingData(true);
      try {
          const data = await api.loadUserData();
          
          if (data.profile) {
              setProfile({ ...INITIAL_PROFILE, ...data.profile });
              
              // 🔍 NEW ACCOUNT DETECTION LOGIC (ROBUST VERSION)
              // Handle cases where data comes as undefined/null from backend
              const income = data.profile.monthlyIncome || 0;
              const fixed = data.profile.fixedExpenses || 0;
              
              const isNewUser = income === 0 && fixed === 0;
              setIsOnboarded(!isNewUser);
              
          } else {
              // No profile found? Treat as not onboarded
              setIsOnboarded(false);
          }
          
          if (data.goals) setGoals(data.goals);
          if (data.transactions) setTransactions(data.transactions);
          
      } catch (error) {
          console.error("Cloud load error", error);
          displayToast("Erro ao conectar à nuvem. Tentando reconectar...", "info");
          // If 401, logout
          if (error instanceof Error && error.message.includes("401")) {
              handleLogout();
          }
      } finally {
          setIsLoadingData(false);
      }
  };

  // Debounced Save
  const saveToCloud = useCallback(async (newProfile: FinancialProfile, newGoals: Goal[], newTrans: Transaction[]) => {
      try {
          await api.saveUserData(newProfile, newGoals, newTrans);
      } catch (error) {
          console.error("Cloud save error", error);
      }
  }, []);

  // Check Auth on Mount
  useEffect(() => {
    const token = localStorage.getItem('realizo_token');
    if (token) {
        setIsAuthenticated(true);
        loadCloudData(); // Load data immediately on refresh
    }
  }, []);

  // Update Cloud when Data Changes
  useEffect(() => {
      if (isAuthenticated && isOnboarded) {
          const timeout = setTimeout(() => {
              saveToCloud(profile, goals, transactions);
          }, 2000); // 2 second autosave debounce
          return () => clearTimeout(timeout);
      }
  }, [profile, goals, transactions, isAuthenticated, isOnboarded, saveToCloud]);

  // Daily Mission Logic
  useEffect(() => {
    const savedMission = localStorage.getItem('realizo_mission');
    const today = new Date().toDateString();
    
    if (savedMission) {
      const parsedMission: Mission = JSON.parse(savedMission);
      if (parsedMission.dateAssigned !== today) {
        assignNewMission(today);
      } else {
        setDailyMission(parsedMission);
      }
    } else {
      assignNewMission(today);
    }
    
    const hour = new Date().getHours();
    if (hour >= 18) setAtmosphere('night');
  }, []);

  const assignNewMission = (date: string) => {
    const randomMission = MISSION_LIBRARY[Math.floor(Math.random() * MISSION_LIBRARY.length)];
    const newMission: Mission = {
        ...randomMission,
        dateAssigned: date,
        completed: false
    };
    setDailyMission(newMission);
    localStorage.setItem('realizo_mission', JSON.stringify(newMission));
  };

  const handleLogin = (data: any) => {
    localStorage.setItem('realizo_token', data.token);
    setIsAuthenticated(true);
    // Important: We load cloud data to check if they need onboarding
    loadCloudData(); 
  };

  const handleLogout = () => {
    localStorage.removeItem('realizo_token');
    setIsAuthenticated(false);
    setProfile(INITIAL_PROFILE);
    setGoals([]);
    setTransactions([]);
  };

  const handleOnboardingComplete = (data: FinancialProfile) => {
    const newProfile = { 
        ...data, 
        // Ensure some defaults if they skipped (though required in form)
        variableExpenses: data.variableExpenses || 0, 
        savings: 0, 
        consistencyScore: 50, 
        consecutiveDays: 1, 
        moodHistory: [],
        xp: 100, // Bonus XP for completing onboarding
        level: 1,
        levelTitle: 'Caminhante',
        impulseHistory: []
    };
    
    setProfile(newProfile);
    setIsOnboarded(true);
    
    // 💾 SAVE IMMEDIATELY TO CLOUD
    // This ensures that if they refresh, they don't see onboarding again
    saveToCloud(newProfile, [], []); 
    
    displayToast("Perfil criado. Bem-vindo ao Realizo.", "success");
  };

  const handleMoodComplete = (mood: MoodType) => {
      const newHistory = [...profile.moodHistory, { date: new Date().toISOString(), mood }];
      const newConsistency = Math.min(100, profile.consistencyScore + 2);
      
      let newAtmosphere: Atmosphere = 'serene';
      if (mood === 'anxious') newAtmosphere = 'neutral';
      if (mood === 'impulsive') newAtmosphere = 'volcanic';
      if (mood === 'focus') newAtmosphere = 'focus';
      if (mood === 'confident') newAtmosphere = 'creative';

      setProfile(prev => ({ ...prev, moodHistory: newHistory, lastMood: mood, consistencyScore: newConsistency }));
      setAtmosphere(newAtmosphere);
      setShowCheckin(false);
  };

  const handleRitualComplete = (xpEarned: number) => {
      addXp(xpEarned);
      const now = new Date().toISOString();
      
      setProfile(prev => ({
          ...prev,
          lastWeeklyReview: activeRitual === 'weekly' ? now : prev.lastWeeklyReview,
          lastMonthlyReview: activeRitual === 'monthly' ? now : prev.lastMonthlyReview,
          consistencyScore: Math.min(100, prev.consistencyScore + 10)
      }));
      
      displayToast(`Ritual concluído! +${xpEarned} XP`, 'success');
      setActiveRitual(null);
  };

  const handleLogImpulse = (amount: number, description: string) => {
     const newImpulse = { date: new Date().toISOString(), amount, description };
     setProfile(prev => ({
         ...prev,
         impulseHistory: [...(prev.impulseHistory || []), newImpulse]
     }));
     displayToast("Registro salvo. A consciência é o primeiro passo.", "info");
  };

  const handleAddTransaction = (t: Transaction) => {
    setTransactions(prev => [t, ...prev]); // State update triggers effect which saves to cloud
    addXp(5);
    displayToast(t.type === 'expense' ? 'Conta registrada.' : 'Renda registrada.', 'success');
  };

  const handleAddGoal = (goal: Goal) => {
    setGoals(prev => [...prev, goal]);
    addXp(20);
    displayToast("Sonho materializado no sistema.");
  };

  const handleUpdateGoal = (id: string, currentVal: number) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, currentValue: currentVal } : g));
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
    displayToast("Objetivo removido.", 'info');
  };

  const addXp = (amount: number) => {
    setProfile(prev => {
        const newXp = (prev.xp || 0) + amount;
        const currentLevel = prev.level || 1;
        const threshold = 100 * Math.pow(2, currentLevel - 1);
        
        let newLevel = currentLevel;
        let title = prev.levelTitle;

        if (newXp >= threshold) {
            newLevel += 1;
            const levelData = LEVEL_THRESHOLDS.find(l => l.level === newLevel);
            title = levelData ? levelData.title : title;
            setTimeout(() => displayToast(`Evolução! Nível: ${title}`, 'success'), 500);
        }

        return { ...prev, xp: newXp, level: newLevel, levelTitle: title || 'Caminhante' };
    });
  };

  const handleCompleteMission = (id: string) => {
    if (dailyMission && dailyMission.id === id) {
        setDailyMission({ ...dailyMission, completed: true });
        setProfile(prev => ({ ...prev, consistencyScore: Math.min(100, prev.consistencyScore + 5) }));
        displayToast("Missão cumprida. +50 XP.");
        addXp(50);
    }
  };

  // --- RENDER ---
  
  if (!isAuthenticated) return <AuthScreen onLogin={handleLogin} />;
  
  // Loading Cloud Data Screen
  if (isAuthenticated && isLoadingData) {
      return (
          <div className="min-h-screen bg-[#0F1016] flex flex-col items-center justify-center text-white">
              <Icons.Logo className="w-16 h-16 text-[#5046E4] animate-breathe mb-6" />
              <h2 className="text-xl font-light tracking-widest uppercase mb-2">Sincronizando Atmosfera</h2>
              <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[#5046E4] animate-[shimmer_1s_infinite]"></div>
              </div>
          </div>
      );
  }

  // 🚪 FORCE ONBOARDING IF NOT COMPLETED
  if (!isOnboarded) return <Onboarding onComplete={handleOnboardingComplete} />;

  return (
    <>
      {showCheckin && !activeRitual && (
          <EmotionalCheckin userName={profile.userName} onComplete={handleMoodComplete} />
      )}

      {activeRitual && (
          <Rituals 
            type={activeRitual} 
            profile={profile} 
            transactions={transactions} 
            goals={goals}
            onComplete={handleRitualComplete} 
            onSkip={() => setActiveRitual(null)}
          />
      )}

      <Layout activeTab={activeTab} onTabChange={setActiveTab} atmosphere={atmosphere} toast={toast}>
        {activeTab === 'dashboard' && (
            <Dashboard 
                profile={profile} 
                goals={goals} 
                mission={dailyMission}
                transactions={transactions}
                onNavigateToChat={() => setActiveTab('chat')} 
                onNavigateToJourney={() => setActiveTab('journey')}
                onNavigateToIncome={() => setActiveTab('income')}
                onCompleteMission={handleCompleteMission}
            />
        )}
        {activeTab === 'chat' && <ChatInterface profile={profile} goals={goals} mode={mode} setMode={setMode} />}
        
        {activeTab === 'wallet' && (
            <Wallet 
                transactions={transactions} 
                addTransaction={handleAddTransaction} 
                goals={goals}
                updateGoal={handleUpdateGoal}
            />
        )}
        
        {activeTab === 'journey' && (
            <Journey 
                profile={profile}
                goals={goals}
                addGoal={handleAddGoal}
                updateGoal={handleUpdateGoal}
                deleteGoal={handleDeleteGoal}
            />
        )}

        {activeTab === 'rituals' && (
            <RitualsCenter 
                profile={profile}
                onTriggerCheckin={() => setShowCheckin(true)}
                onTriggerReview={setActiveRitual}
                onLogImpulse={handleLogImpulse}
            />
        )}

        {activeTab === 'income' && (
            <BusinessCenter />
        )}
        {activeTab === 'profile' && (
          <div className="flex flex-col gap-4">
             <ProfileEditor profile={profile} setProfile={setProfile} />
             <button onClick={handleLogout} className="mx-6 mb-24 flex items-center justify-center gap-2 p-4 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 transition">
                <Icons.Logout className="w-4 h-4" />
                Desconectar da Nuvem
             </button>
          </div>
        )}
      </Layout>

      {/* MAP MODAL */}
      {showMapModal && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
           <div className="w-full max-w-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar rounded-[32px]">
              <div className="sticky top-0 right-0 z-50 flex justify-end pb-4 bg-transparent pointer-events-none">
                  <button
                    onClick={() => setShowMapModal(false)}
                    className="bg-black/80 backdrop-blur-xl px-4 py-2 rounded-full text-white/70 hover:text-white flex items-center gap-2 border border-white/20 transition-all pointer-events-auto hover:bg-[#5046E4] shadow-lg"
                  >
                    <Icons.Maximize className="w-4 h-4" /> Fechar Mapa
                  </button>
              </div>
              
              <div className="bg-[#0F1016] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl">
                  <div className="p-2">
                     <FinancialSimulator profile={profile} />
                  </div>
              </div>
           </div>
        </div>
      )}
      
      {/* MAP TRIGGER */}
      <button
        onClick={() => setShowMapModal(true)}
        className="fixed bottom-24 md:bottom-8 left-4 md:left-8 z-40 bg-[#13141F]/90 backdrop-blur-xl border border-white/10 p-2 md:p-3 pr-4 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.5)] group hover:scale-105 transition-all flex items-center gap-3 animate-float"
      >
        <div className="bg-[#FF9F60]/20 p-2 rounded-full group-hover:bg-[#FF9F60] transition-colors relative">
            <Icons.Map className="w-5 h-5 text-[#FF9F60] group-hover:text-white" />
            <div className="absolute inset-0 bg-[#FF9F60] opacity-20 blur-md rounded-full animate-pulse"></div>
        </div>
        <div className="flex flex-col text-left">
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest hidden md:block">Simulador</span>
            <span className="text-xs font-bold text-white">Mapa Mental</span>
        </div>
      </button>
    </>
  );
};

export default App;
