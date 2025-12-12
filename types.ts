
export interface FinancialProfile {
  monthlyIncome: number; // Revenue
  fixedExpenses: number; // Burn Rate
  variableExpenses: number;
  debts: number;
  savings: number; // Cash Reserves
  userName: string;
  avatar?: string;
  spendingHabit: 'controlled' | 'impulsive' | 'anxious' | 'neutral';
  financialHealth: 'critical' | 'warning' | 'stable' | 'healthy';
  
  // Business Specifics
  companyName?: string;
  cnpj?: string;
  taxRegime?: 'simples' | 'lucro_presumido' | 'lucro_real';
  
  // Maximum Level Experience Fields
  consistencyScore: number;
  lastAccessDate?: string;
  consecutiveDays: number;
  
  // Ritual Tracking
  lastWeeklyReview?: string; // ISO Date of last weekly tuning
  lastMonthlyReview?: string; // ISO Date of last monthly closing
  
  // NEW: Impulse Tracking
  impulseHistory?: Array<{ date: string; amount: number; description: string; }>;

  // Gamification & Progression
  xp: number;
  level: number;
  levelTitle: string;
  badges?: Badge[];
  
  // Emotional Memory & Biossync
  moodHistory: Array<{ date: string; mood: MoodType; context?: string }>; 
  lastMood?: MoodType; 
  biossyncPhase?: 'preparation' | 'expansion' | 'contraction' | 'review';
  
  // Cinematic / Immersion
  immersionLevel?: number;
}

export type MoodType = 'anxious' | 'impulsive' | 'confident' | 'focus' | 'tired' | 'neutral';

export interface Badge {
    id: string;
    icon: string;
    name: string;
    description: string;
    dateEarned: string;
}

export type MissionType = 'detox' | 'focus' | 'courage' | 'calm' | 'habit' | 'audit' | 'optimize';

export interface Mission {
  id: string;
  text: string;
  type: MissionType;
  completed: boolean;
  xp: number;
  dateAssigned: string;
}

export interface Goal {
  id: string;
  name: string;
  totalValue: number;
  currentValue: number;
  deadline?: string;
  monthlyContribution?: number;
  priority: 'low' | 'medium' | 'high';
  category?: 'expansion' | 'equipment' | 'reserve' | 'marketing';
  imageUrl?: string;
}

export type TransactionStatus = 'pending' | 'paid' | 'overdue' | 'reconciled';

export interface Transaction {
  id: string;
  date: string; // Data de competência ou registro
  dueDate?: string; // Data de vencimento (essencial para contas a pagar/receber)
  amount: number;
  type: 'income' | 'expense';
  category: string;
  status: TransactionStatus;
  description?: string;
  
  // Business Fields
  supplier?: string; // Fornecedor
  customer?: string; // Cliente
  invoiceNumber?: string; // Número da NF
  documentUrl?: string; // Link para o comprovante/boleto
  
  emotionalContext?: 'necessity' | 'impulse' | 'investment' | 'guilt' | 'joy' | 'operational' | 'strategic';
}

export interface Budget {
    categoryId: string;
    limit: number;
    spent: number;
}

export interface IncomeIdea {
    id: string;
    title: string;
    description: string;
    difficulty: 'easy' | 'medium' | 'hard';
    potential: string;
    imageUrl?: string;
    detailedGuide?: string[];
    timeToCash?: string; // e.g., "Imediato", "7 dias", "30 dias"
    category?: 'digital' | 'service' | 'sales';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
  isError?: boolean;
}

export enum AppMode {
  NORMAL = 'Normal',
  MOTIVATION = 'Motivação',
  FIRMEZA = 'Firmeza',
  SUAVIDADE = 'Suavidade',
  CRISE = 'Crise',
  HABITOS = 'Hábitos',
  REALIZACAO = 'Realização',
}

// Updated tabs: Added 'rituals' to accommodate 3 items on the left side
export type Tab = 'dashboard' | 'wallet' | 'rituals' | 'chat' | 'journey' | 'income' | 'profile';

export type Atmosphere = 'serene' | 'focus' | 'creative' | 'night' | 'neutral' | 'volcanic' | 'oceanic';

export type SoundMode = 'on' | 'off';

export interface RoadmapStage {
    level: number;
    title: string;
    description: string;
    targetAmount: number;
    isUnlocked: boolean;
    isCompleted: boolean;
    progress: number;
    estimatedDate?: string;
}

export interface BusinessDocument {
    id: string;
    title: string;
    type: 'invoice' | 'contract' | 'receipt' | 'report';
    date: string;
    url?: string;
}
