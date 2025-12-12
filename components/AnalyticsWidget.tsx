
import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, CartesianGrid, YAxis } from 'recharts';
import { Transaction } from '../types';
import { Icons } from './ui/Icons';

interface AnalyticsWidgetProps {
    transactions: Transaction[];
}

const AnalyticsWidget: React.FC<AnalyticsWidgetProps> = ({ transactions }) => {
  
  const chartData = useMemo(() => {
    // 1. Get last 6 months
    const today = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        months.push({
            date: d,
            key: `${d.getFullYear()}-${d.getMonth()}`, // Unique key for grouping
            name: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
            entrada: 0,
            saida: 0
        });
    }

    // 2. Aggregate transactions
    transactions.forEach(t => {
        const tDate = new Date(t.date);
        const key = `${tDate.getFullYear()}-${tDate.getMonth()}`;
        
        const monthEntry = months.find(m => m.key === key);
        if (monthEntry) {
            if (t.type === 'income') monthEntry.entrada += t.amount;
            if (t.type === 'expense') monthEntry.saida += t.amount;
        }
    });

    return months;
  }, [transactions]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const entrada = payload[0]?.value || 0;
      const saida = payload[1]?.value || 0;
      const saldo = entrada - saida;
      
      return (
        <div className="bg-[#13141F] border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-white/50 text-[10px] uppercase mb-1 font-bold">{label}</p>
          <div className="space-y-1">
              <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-xs text-white">Ent: R$ {entrada.toLocaleString('pt-BR')}</span>
              </div>
              <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                  <span className="text-xs text-white">Sai: R$ {saida.toLocaleString('pt-BR')}</span>
              </div>
              <div className="pt-2 mt-2 border-t border-white/5">
                  <span className={`text-xs font-bold ${saldo >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      Saldo: {saldo > 0 ? '+' : ''}R$ {saldo.toLocaleString('pt-BR')}
                  </span>
              </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel p-6 rounded-[24px] relative overflow-hidden group border border-white/5">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-[#5046E4]/10 rounded-full text-[#5046E4]">
                <Icons.Activity className="w-5 h-5" />
            </div>
            <div>
                <h3 className="text-white font-medium text-sm">Pulsação Financeira</h3>
                <p className="text-white/40 text-[10px] tracking-wider uppercase">Últimos 6 Meses (Real)</p>
            </div>
        </div>
      </div>

      <div className="h-[200px] w-full relative z-10 -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorEntrada" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorSaida" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#F43F5E" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
            <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 500 }} 
                dy={10}
            />
            <YAxis 
                hide 
                domain={[0, 'auto']} // Start at 0 usually nicer for income/expense
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }} />
            
            <Area 
                type="monotone" 
                dataKey="entrada" 
                stroke="#10B981" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorEntrada)" 
                activeDot={{ r: 4, strokeWidth: 0, fill: '#10B981' }}
            />
            <Area 
                type="monotone" 
                dataKey="saida" 
                stroke="#F43F5E" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorSaida)" 
                activeDot={{ r: 4, strokeWidth: 0, fill: '#F43F5E' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {transactions.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-20">
              <p className="text-white/40 text-xs">Sem dados suficientes ainda.</p>
              <p className="text-white/20 text-[10px]">Registre transações para ver o gráfico.</p>
          </div>
      )}
    </div>
  );
};

export default AnalyticsWidget;
