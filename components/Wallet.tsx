
import React, { useState, useEffect } from 'react';
import { Transaction, TransactionStatus, Goal } from '../types';
import { Icons } from './ui/Icons';
import { TRANSACTION_CATEGORIES, EMOTIONAL_CONTEXTS } from '../constants';

interface WalletProps {
  transactions: Transaction[];
  addTransaction: (t: Transaction) => void;
  // We need goals to allocate money to them
  goals?: Goal[];
  updateGoal?: (id: string, amount: number) => void;
}

// Helper to calculate total spent per category in current month
const calculateCategorySpending = (transactions: Transaction[]) => {
    const currentMonth = new Date().getMonth();
    const spending: Record<string, number> = {};
    
    transactions.forEach(t => {
        const tDate = new Date(t.date);
        if (t.type === 'expense' && tDate.getMonth() === currentMonth) {
            spending[t.category] = (spending[t.category] || 0) + t.amount;
        }
    });
    return spending;
};

const Wallet: React.FC<WalletProps> = ({ transactions, addTransaction, goals = [], updateGoal }) => {
  const [view, setView] = useState<'cashflow' | 'payable' | 'receivable'>('cashflow');
  const [isAdding, setIsAdding] = useState(false);
  
  // Smart Allocation Modal
  const [showAllocation, setShowAllocation] = useState(false);
  const [pendingIncome, setPendingIncome] = useState<number>(0);
  const [allocationAmount, setAllocationAmount] = useState<number>(0);
  
  // Guard for goals being potentially empty
  const topGoal = goals && goals.length > 0 
    ? goals.sort((a, b) => (b.priority === 'high' ? 1 : -1))[0] 
    : undefined;
  
  // Form State
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<TransactionStatus>('pending');
  const [entity, setEntity] = useState(''); // Supplier or Customer
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>('expense');

  // Budget Limits (Mocked for now, usually user defined)
  const categoryLimits: Record<string, number> = {
      'marketing': 2000,
      'operational': 5000,
      'services': 1500,
      'impulse': 200 // Low limit for impulse
  };

  const categorySpending = calculateCategorySpending(transactions);

  const handleSubmit = () => {
    if (!amount || !category) return;
    
    const numAmount = parseFloat(amount);
    
    addTransaction({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        dueDate: dueDate || new Date().toISOString(),
        amount: numAmount,
        type: transactionType,
        category,
        status: status,
        description,
        supplier: transactionType === 'expense' ? entity : undefined,
        customer: transactionType === 'income' ? entity : undefined,
        emotionalContext: 'operational'
    });

    setIsAdding(false);
    resetForm();

    // Trigger Smart Allocation if it's income and we have a goal
    if (transactionType === 'income' && topGoal && updateGoal) {
        setPendingIncome(numAmount);
        setAllocationAmount(Math.floor(numAmount * 0.10)); // Default 10%
        setShowAllocation(true);
    }
  };

  const handleConfirmAllocation = () => {
      if (topGoal && updateGoal) {
          updateGoal(topGoal.id, topGoal.currentValue + allocationAmount);
          // Optional: Add an expense transaction to track this transfer? 
          // For now, simpler is better. Just updating the goal.
          setShowAllocation(false);
      }
  };

  const resetForm = () => {
      setAmount('');
      setDescription('');
      setCategory('');
      setDueDate('');
      setEntity('');
      setStatus('pending');
      setTransactionType('expense');
  };

  const toggleStatus = (t: Transaction) => {
      // In a real app this would call an update function on parent
      // For now, just visual feedback
      // alert(`Status de ${t.description} alterado para: ${t.status === 'pending' ? 'Conciliado/Pago' : 'Pendente'}`);
      // Simple toggle logic (local simulation would require updating transactions prop or state)
  };

  const filteredTransactions = transactions.filter(t => {
      if (view === 'payable') return t.type === 'expense' && t.status !== 'reconciled';
      if (view === 'receivable') return t.type === 'income' && t.status !== 'reconciled';
      return true; // Cashflow shows all history
  });

  const categories = transactionType === 'income' ? TRANSACTION_CATEGORIES.income : TRANSACTION_CATEGORIES.expense;

  const totalPendingPayable = transactions
    .filter(t => t.type === 'expense' && t.status === 'pending')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalPendingReceivable = transactions
    .filter(t => t.type === 'income' && t.status === 'pending')
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="p-6 space-y-8 animate-fade-in pb-32">
       
       {/* 🌟 SMART ALLOCATION MODAL */}
       {showAllocation && topGoal && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
               <div className="bg-[#13141F] border border-[#5046E4] rounded-[32px] p-6 max-w-sm w-full shadow-[0_0_50px_rgba(80,70,228,0.3)] relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#5046E4] to-transparent"></div>
                    
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-[#5046E4]/10 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
                            <Icons.Goal className="w-8 h-8 text-[#5046E4]" />
                        </div>
                        <h3 className="text-xl font-light text-white">Pague-se Primeiro</h3>
                        <p className="text-white/50 text-xs mt-1">Você gerou renda. Que tal acelerar seu sonho <strong>"{topGoal.name}"</strong>?</p>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                            <div className="flex justify-between text-sm text-white/70 mb-2">
                                <span>Entrada:</span>
                                <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(pendingIncome)}</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold text-[#FF9F60]">
                                <span>Alocar:</span>
                                <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(allocationAmount)}</span>
                            </div>
                            <input 
                                type="range" 
                                min="0" 
                                max={pendingIncome} 
                                value={allocationAmount} 
                                onChange={(e) => setAllocationAmount(Number(e.target.value))}
                                className="w-full mt-4 accent-[#FF9F60] h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>

                        <div className="flex gap-3">
                            <button 
                                onClick={() => setShowAllocation(false)}
                                className="flex-1 py-3 text-white/40 hover:text-white transition-colors"
                            >
                                Agora não
                            </button>
                            <button 
                                onClick={handleConfirmAllocation}
                                className="flex-1 py-3 bg-[#5046E4] text-white rounded-xl font-bold hover:bg-[#4338ca] transition-colors shadow-lg"
                            >
                                Confirmar
                            </button>
                        </div>
                    </div>
               </div>
           </div>
       )}

       {/* HEADER - TREASURY SUMMARY (Clean & Humanized) */}
       <div className="grid grid-cols-2 gap-4">
           <div className="bg-[#1A1B26] p-4 rounded-2xl border border-white/5 relative overflow-hidden">
               <div className="absolute right-0 top-0 p-3 opacity-10">
                   <Icons.TrendingDown className="w-12 h-12 text-rose-500" />
               </div>
               <span className="text-[10px] uppercase font-bold tracking-wider text-rose-400 block mb-1">Compromissos</span>
               <span className="text-xl font-medium text-white block">
                   {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalPendingPayable)}
               </span>
               <span className="text-[10px] text-white/30 block mt-1">A Pagar</span>
           </div>
           <div className="bg-[#1A1B26] p-4 rounded-2xl border border-white/5 relative overflow-hidden">
               <div className="absolute right-0 top-0 p-3 opacity-10">
                   <Icons.TrendingUp className="w-12 h-12 text-emerald-500" />
               </div>
               <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 block mb-1">Futuro</span>
               <span className="text-xl font-medium text-white block">
                   {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalPendingReceivable)}
               </span>
               <span className="text-[10px] text-white/30 block mt-1">A Receber</span>
           </div>
       </div>

       {/* TABS (Simplified) */}
       <div className="flex bg-[#13141F] rounded-xl p-1 border border-white/5">
            {[
                { id: 'cashflow', label: 'Histórico' },
                { id: 'payable', label: 'Compromissos' },
                { id: 'receivable', label: 'A Receber' }
            ].map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setView(tab.id as any)}
                    className={`flex-1 py-3 text-xs font-medium rounded-lg transition-all ${view === tab.id ? 'bg-white/10 text-white shadow-lg' : 'text-white/40 hover:text-white/70'}`}
                >
                    {tab.label}
                </button>
            ))}
       </div>

        {/* QUICK ADD BUTTON */}
        <button 
            onClick={() => setIsAdding(!isAdding)}
            className={`w-full py-4 rounded-2xl font-medium flex items-center justify-center gap-2 shadow-lg transition-all ${isAdding ? 'bg-white/10 text-white' : 'bg-[#5046E4] hover:bg-[#4338ca] text-white'}`}
        >
            {isAdding ? <Icons.X className="w-5 h-5" /> : <Icons.Plus className="w-5 h-5" />}
            {isAdding ? 'Cancelar' : 'Registrar Movimento'}
        </button>

        {/* INPUT FORM (Expandable & Clean) */}
        {isAdding && (
            <div className="glass-panel p-6 rounded-[24px] border border-white/10 space-y-6 animate-float">
                 
                 {/* Type Switcher */}
                 <div className="flex bg-black/20 p-1 rounded-xl">
                     <button 
                        onClick={() => setTransactionType('expense')}
                        className={`flex-1 py-3 rounded-lg text-xs font-bold uppercase transition-all ${transactionType === 'expense' ? 'bg-rose-500 text-white shadow-lg' : 'text-white/30'}`}
                     >
                         Saída
                     </button>
                     <button 
                        onClick={() => setTransactionType('income')}
                        className={`flex-1 py-3 rounded-lg text-xs font-bold uppercase transition-all ${transactionType === 'income' ? 'bg-emerald-500 text-white shadow-lg' : 'text-white/30'}`}
                     >
                         Entrada
                     </button>
                 </div>
                 
                 <div className="space-y-1">
                    <label className="text-[10px] text-white/40 uppercase pl-2">Qual o valor?</label>
                    <input 
                        type="number" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full bg-transparent border-b border-white/10 p-2 text-3xl font-light text-white outline-none focus:border-[#5046E4] placeholder:text-white/10"
                        placeholder="0,00"
                        autoFocus
                    />
                 </div>

                 <div className="space-y-1">
                    <label className="text-[10px] text-white/40 uppercase pl-2">O que é isso?</label>
                    <input 
                        type="text" 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full bg-[#0F1016] border border-white/10 rounded-xl p-4 text-white outline-none focus:border-[#5046E4] placeholder:text-white/20"
                        placeholder={transactionType === 'expense' ? "Ex: Mercado, Aluguel..." : "Ex: Salário, Freelance..."}
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                         <label className="text-[10px] text-white/40 uppercase pl-2">Vencimento</label>
                         <input 
                            type="date" 
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="w-full bg-[#0F1016] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-[#5046E4]"
                        />
                    </div>
                     <div className="space-y-1">
                         <label className="text-[10px] text-white/40 uppercase pl-2">Status</label>
                         <select 
                            value={status}
                            onChange={(e) => setStatus(e.target.value as any)}
                            className="w-full bg-[#0F1016] border border-white/10 rounded-xl p-3.5 text-white outline-none focus:border-[#5046E4]"
                         >
                             <option value="pending">Pendente</option>
                             <option value="paid">Realizado</option>
                         </select>
                    </div>
                 </div>

                 {/* Categories Grid */}
                 <div className="space-y-2">
                    <label className="text-[10px] text-white/40 uppercase pl-2">Categoria</label>
                    <div className="grid grid-cols-4 gap-2">
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setCategory(cat.id)}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${category === cat.id ? 'bg-[#5046E4]/20 border-[#5046E4] text-white' : 'bg-transparent border-white/5 hover:bg-white/5 text-white/50'}`}
                            >
                                <span className="text-xl mb-1">{cat.icon}</span>
                                <span className="text-[9px] text-center leading-tight">{cat.label}</span>
                            </button>
                        ))}
                    </div>
                 </div>

                 <button onClick={handleSubmit} className="w-full py-4 bg-white text-black font-bold rounded-xl mt-4 hover:scale-[1.02] transition-transform">
                     Confirmar
                 </button>
            </div>
        )}

        {/* TRANSACTION LIST */}
        <div className="space-y-4">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest pl-2">
                {view === 'cashflow' ? 'Últimas Movimentações' : view === 'payable' ? 'Contas Abertas' : 'Valores a Receber'}
            </h3>

            {filteredTransactions.length === 0 ? (
                <div className="text-center py-12 text-white/20 border border-dashed border-white/10 rounded-3xl">
                    <Icons.Briefcase className="w-10 h-10 mx-auto mb-3 opacity-50" />
                    <p className="text-sm font-medium">Tudo tranquilo por aqui.</p>
                </div>
            ) : (
                filteredTransactions.map((t) => {
                    const catInfo = [...TRANSACTION_CATEGORIES.expense, ...TRANSACTION_CATEGORIES.income].find(c => c.id === t.category);
                    const isOverdue = t.status === 'pending' && new Date(t.dueDate || '') < new Date();
                    const isIncome = t.type === 'income';

                    return (
                        <div key={t.id} className="bg-[#13141F] p-4 rounded-2xl flex items-center justify-between border border-white/5 hover:border-white/10 transition-all group">
                            <div className="flex items-center gap-4">
                                <div 
                                    className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all ${
                                        isIncome 
                                        ? 'bg-emerald-500/10 text-emerald-400' 
                                        : 'bg-rose-500/10 text-rose-400'
                                    }`}
                                >
                                    {catInfo?.icon || '⚪'}
                                </div>
                                <div>
                                    <h4 className="text-white text-sm font-medium mb-0.5">{t.description || catInfo?.label}</h4>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${t.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-white/40'}`}>
                                            {t.status === 'pending' ? (isOverdue ? 'Vencido' : 'Pendente') : 'Realizado'}
                                        </span>
                                        {t.dueDate && (
                                            <span className="text-[10px] text-white/30">
                                                {new Date(t.dueDate).toLocaleDateString('pt-BR', {day:'2-digit', month:'short'})}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className={`block font-medium ${isIncome ? 'text-emerald-400' : 'text-white'}`}>
                                    {isIncome ? '+' : '-'} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.amount)}
                                </span>
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    </div>
  );
};

export default Wallet;
