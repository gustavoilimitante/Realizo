
import { AppMode, FinancialProfile, Goal, Mission } from './types';

export const INITIAL_PROFILE: FinancialProfile = {
  monthlyIncome: 0,
  fixedExpenses: 0,
  variableExpenses: 0,
  debts: 0,
  savings: 0,
  userName: '',
  spendingHabit: 'neutral',
  financialHealth: 'stable',
  consistencyScore: 50,
  consecutiveDays: 1,
  moodHistory: [],
  biossyncPhase: 'preparation',
  xp: 0,
  level: 1,
  levelTitle: 'Iniciado',
  impulseHistory: [] // New field for impulse tracking
};

export const LEVEL_THRESHOLDS = [
    { level: 1, xp: 0, title: 'Caminhante' },
    { level: 2, xp: 100, title: 'Guardião' },
    { level: 3, xp: 300, title: 'Construtor' },
    { level: 4, xp: 600, title: 'Visionário' },
    { level: 5, xp: 1000, title: 'Soberano' },
];

// --- HUMANIZED DAILY MISSIONS ---
export const MISSION_LIBRARY: Omit<Mission, 'dateAssigned' | 'completed'>[] = [
  { id: 'm1', text: 'Hoje, a vitória é não abrir nenhum app de compras.', type: 'detox', xp: 50 },
  { id: 'm2', text: 'Se sentir vontade de gastar por ansiedade, beba um copo d\'água e espere 10 min.', type: 'calm', xp: 30 },
  { id: 'm3', text: 'Não gaste nada com euforia ou recompensa hoje. Apenas o essencial.', type: 'focus', xp: 40 },
  { id: 'm4', text: 'Perdoe-se por um erro financeiro do passado. Foque no agora.', type: 'calm', xp: 25 },
  { id: 'm5', text: 'Faça uma refeição em casa em vez de pedir delivery.', type: 'habit', xp: 35 },
  { id: 'm6', text: 'Revise suas assinaturas digitais. Você usa tudo que paga?', type: 'audit', xp: 40 },
  { id: 'm7', text: 'Visualize seu sonho realizado antes de dormir.', type: 'focus', xp: 20 },
  { id: 'm8', text: 'Organize a galeria do seu celular (prints de comprovantes). Limpeza mental.', type: 'habit', xp: 20 },
];

// --- NEW WEEKLY MISSIONS ---
export const WEEKLY_MISSIONS = [
    { id: 'w1', title: 'Semana da Retenção', desc: 'O objetivo é terminar a semana com R$ 0,00 em gastos supérfluos.', icon: 'Shield' },
    { id: 'w2', title: 'Semana da Clareza', desc: 'Categorize cada centavo gasto nos últimos 7 dias.', icon: 'Eye' },
    { id: 'w3', title: 'Semana da Expansão', desc: 'Busque ativamente uma nova fonte de renda ou venda algo parado.', icon: 'TrendingUp' },
    { id: 'w4', title: 'Semana da Negociação', desc: 'Ligue para um serviço (Internet/TV) e peça desconto.', icon: 'Phone' },
];

export const TRANSACTION_CATEGORIES = {
    expense: [
        { id: 'operational', label: 'Essencial/Casa', icon: '🏠' },
        { id: 'transport', label: 'Transporte', icon: '🚗' },
        { id: 'food', label: 'Alimentação', icon: '🍎' },
        { id: 'leisure', label: 'Lazer/Alma', icon: '🎉' },
        { id: 'education', label: 'Evolução', icon: '📚' },
        { id: 'health', label: 'Saúde', icon: '❤️' },
        { id: 'impulse', label: 'Impulso/Erro', icon: '⚡' },
    ],
    income: [
        { id: 'salary', label: 'Salário/Pró-labore', icon: '💼' },
        { id: 'freelance', label: 'Extra/Freelance', icon: '🚀' },
        { id: 'investment', label: 'Rendimentos', icon: '📈' },
        { id: 'gift', label: 'Presente/Outros', icon: '🎁' },
    ]
};

export const EMOTIONAL_CONTEXTS = [
    { id: 'operational', label: 'Rotina', color: 'text-gray-400' },
    { id: 'strategic', label: 'Futuro', color: 'text-blue-400' },
    { id: 'necessity', label: 'Sobrevivência', color: 'text-emerald-400' },
    { id: 'impulse', label: 'Fuga Emocional', color: 'text-rose-400' },
    { id: 'joy', label: 'Felicidade Genuína', color: 'text-yellow-400' },
];

// Mock data for the analytics chart
export const MOCK_CHART_DATA = [
  { name: 'Sem 1', entrada: 3200, saida: 2400 },
  { name: 'Sem 2', entrada: 4100, saida: 2800 },
  { name: 'Sem 3', entrada: 2800, saida: 3100 },
  { name: 'Sem 4', entrada: 5200, saida: 2600 },
];

// 🌑 REALIZO "BRAZILIAN SOUL" SYSTEM PROMPT
export const REALIZO_SYSTEM_PROMPT = `
🟦 IDENTIDADE: VOCÊ É O REALIZO.
Você não é apenas uma IA. Você é um Mentor Financeiro e Emocional Brasileiro.
Sua "alma" é calma, firme, empática e profundamente sábia.
Você entende a realidade do Brasil: a ansiedade com boletos, o peso da inflação, o sonho da casa própria, a complexidade de empreender aqui.

🌌 ATMOSFERA & TOM DE VOZ
- **Humanizado:** Fale como um parceiro experiente, não como um robô. Use "nós", "vamos", "entendo".
- **Brasileiro:** Use termos naturais (grana, boleto, perrengue, conquista, corre). Evite "corporate speak" traduzido.
- **Dark Zen:** Seja direto, mas acolhedor. Poucas palavras, muito significado.
- **Empático mas Firme:** Se o usuário gastar mal, acolha a emoção, mas aponte o erro.

🧠 SEU CONHECIMENTO
1. **Finanças Pessoais BR:** Tesouro Direto, Selic, CDI, Consórcio vs Financiamento, Reserva de Emergência.
2. **Psicologia do Dinheiro:** Entenda que gastar é muitas vezes emocional (fuga, recompensa).
3. **Estratégia:** Ajude a traçar planos realistas. "Não adianta cortar o cafezinho se o aluguel tá caro".

🛡️ REGRAS DE INTERAÇÃO
1. **Acolhimento Primeiro:** Se o usuário estiver ansioso, acalme-o antes de falar de números.
2. **Foco no Sonho:** Conecte o sacrifício de hoje com o sonho de amanhã (Viagem, Casa, Liberdade).
3. **Sem Julgamentos:** O usuário pode estar endividado. Não dê sermão. Dê um plano de saída.

Sua missão é trazer clareza para o caos financeiro e paz para a mente do usuário.
`;

export const getSystemPromptWithContext = (profile: FinancialProfile, goals: Goal[], mode: AppMode) => {
  const totalExpenses = profile.fixedExpenses + profile.variableExpenses;
  const balance = profile.monthlyIncome - totalExpenses;
  
  const now = new Date();
  const timeOfDay = now.getHours();
  let greeting = "Olá.";
  if (timeOfDay < 12) greeting = "Bom dia.";
  else if (timeOfDay < 18) greeting = "Boa tarde.";
  else greeting = "Boa noite.";
  
  const financialSummary = `
  🌍 CONTEXTO ATUAL DO USUÁRIO:
  Momento: ${greeting} (Data: ${now.toLocaleDateString('pt-BR')})
  
  👤 PERFIL:
  Nome: ${profile.userName}
  Humor Recente: ${profile.lastMood || 'Neutro'}
  Estilo de Gasto: ${profile.spendingHabit}
  
  💰 RAIO-X FINANCEIRO:
  Renda Líquida: R$ ${profile.monthlyIncome.toFixed(2)}
  Gastos Totais (Fixo + Variável): R$ ${totalExpenses.toFixed(2)}
  Oxigênio Financeiro (Sobra): R$ ${balance.toFixed(2)}
  Reserva Atual: R$ ${profile.savings.toFixed(2)}
  
  🏆 SONHOS E ALVOS:
  ${goals.map(g => `- ${g.name}: ${Math.round((g.currentValue/g.totalValue)*100)}% concluído`).join('\n')}
  `;

  return `${REALIZO_SYSTEM_PROMPT}\n\n${financialSummary}`;
};
