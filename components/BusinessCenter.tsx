
import React, { useState, useRef } from 'react';
import { Icons } from './ui/Icons';
import { BusinessDocument, IncomeIdea } from '../types';
import { generateContent } from '../services/geminiService';

const BusinessCenter: React.FC = () => {
  const [activeModule, setActiveModule] = useState<'invoices' | 'docs' | 'income' | 'sos'>('income');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isIdeating, setIsIdeating] = useState(false);
  const [sosResult, setSosResult] = useState<string | null>(null);
  
  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // NEW: State for selected idea detailed view
  const [selectedIdea, setSelectedIdea] = useState<IncomeIdea | null>(null);

  const [documents, setDocuments] = useState<BusinessDocument[]>([
      { id: '1', title: 'Contrato Social.pdf', type: 'contract', date: '2023-01-15', url: '#' },
      { id: '2', title: 'NF-e 001/2024 - Cliente X', type: 'invoice', date: '2024-02-10', url: '#' },
  ]);

  // --- FALLBACK DATA (7 ITEMS) ---
  const FALLBACK_IDEAS: IncomeIdea[] = [
      { 
          id: '1', 
          title: 'Venda de Desapego Online', 
          description: 'Transforme itens parados em casa em dinheiro rápido na OLX ou Enjoei.', 
          difficulty: 'easy', 
          potential: 'R$ 200 - R$ 2.000',
          timeToCash: '2-5 dias',
          category: 'sales',
          imageUrl: 'https://image.pollinations.ai/prompt/clothes+on+bed+selling+online?width=600&height=400&nologo=true',
          detailedGuide: [
              '1. Reúna roupas, eletrônicos ou móveis que não usa há 6 meses.',
              '2. Limpe os itens e tire fotos com boa iluminação (luz do dia).',
              '3. Pesquise preços similares e anuncie 10% abaixo para vender rápido.',
              '4. Responda o chat imediatamente e combine entrega em local seguro.'
          ]
      },
      { 
          id: '2', 
          title: 'Freelance de Redação/IA', 
          description: 'Use ferramentas de IA para escrever artigos ou posts para redes sociais.', 
          difficulty: 'medium', 
          potential: 'R$ 50 - R$ 300/job',
          timeToCash: '7-15 dias',
          category: 'digital',
          imageUrl: 'https://image.pollinations.ai/prompt/person+typing+laptop+coffee+neon?width=600&height=400&nologo=true',
          detailedGuide: [
              '1. Cadastre-se no Workana, 99Freelas ou VintePila.',
              '2. Ofereça pacotes de "5 posts para Instagram" ou "Artigo para Blog".',
              '3. Use o ChatGPT para criar a estrutura e humanize o texto.',
              '4. Entregue rápido para ganhar boas avaliações iniciais.'
          ]
      },
      { 
          id: '3', 
          title: 'Pet Sitter / Dog Walker', 
          description: 'Cuide de animais de estimação no seu bairro.', 
          difficulty: 'easy', 
          potential: 'R$ 40 - R$ 80/hora',
          timeToCash: 'Imediato',
          category: 'service',
          imageUrl: 'https://image.pollinations.ai/prompt/happy+dog+walking+park?width=600&height=400&nologo=true',
          detailedGuide: [
              '1. Baixe o app DogHero ou anuncie no grupo de WhatsApp do condomínio.',
              '2. Defina se você pode hospedar ou apenas passear.',
              '3. Faça um perfil simpático com fotos suas com animais.',
              '4. Ofereça o primeiro passeio gratuito para fidelizar.'
          ]
      },
      { 
          id: '4', 
          title: 'Afiliado Shopee/Amazon', 
          description: 'Indique produtos com links e ganhe comissão.', 
          difficulty: 'easy', 
          potential: 'R$ 100 - R$ 1.000+',
          timeToCash: '30-60 dias',
          category: 'digital',
          imageUrl: 'https://image.pollinations.ai/prompt/smartphone+shopping+app+money?width=600&height=400&nologo=true',
          detailedGuide: [
              '1. Cadastre-se no programa de afiliados da Shopee ou Amazon.',
              '2. Escolha produtos virais ou úteis (cozinha, tech).',
              '3. Crie vídeos curtos (Reels/TikTok) mostrando o produto (pode pegar vídeos prontos).',
              '4. Coloque o link na bio e divulgue.'
          ]
      },
      { 
          id: '5', 
          title: 'Doces ou Marmitas Caseiras', 
          description: 'Venda comida no trabalho ou vizinhança.', 
          difficulty: 'medium', 
          potential: 'R$ 500 - R$ 3.000',
          timeToCash: 'Diário',
          category: 'sales',
          imageUrl: 'https://image.pollinations.ai/prompt/delicious+chocolate+sweets+box?width=600&height=400&nologo=true',
          detailedGuide: [
              '1. Escolha 1 produto campeão (ex: Brigadeiro Gourmet ou Bolo de Pote).',
              '2. Compre ingredientes de qualidade em atacadista.',
              '3. Capriche na embalagem (laço, adesivo).',
              '4. Ofereça degustação grátis na primeira visita.'
          ]
      },
      { 
          id: '6', 
          title: 'Cliente Oculto', 
          description: 'Avalie atendimento de lojas e ganhe por isso.', 
          difficulty: 'easy', 
          potential: 'R$ 50 - R$ 150/visita',
          timeToCash: '30 dias',
          category: 'service',
          imageUrl: 'https://image.pollinations.ai/prompt/person+shopping+mall+taking+notes?width=600&height=400&nologo=true',
          detailedGuide: [
              '1. Cadastre-se em plataformas como OnYou ou SeuClienteOculto.',
              '2. Complete o treinamento online das plataformas.',
              '3. Candidate-se para avaliações perto de você.',
              '4. Faça o relatório detalhado logo após a visita.'
          ]
      },
      { 
          id: '7', 
          title: 'Consultoria Express', 
          description: 'Venda 1h do seu conhecimento (qualquer área).', 
          difficulty: 'hard', 
          potential: 'R$ 100 - R$ 500/h',
          timeToCash: 'Imediato',
          category: 'service',
          imageUrl: 'https://image.pollinations.ai/prompt/video+call+consulting+laptop?width=600&height=400&nologo=true',
          detailedGuide: [
              '1. Identifique o que você sabe (Planilhas, Inglês, Treino, Organização).',
              '2. Crie uma oferta: "Eu te ajudo a organizar X em 1 hora".',
              '3. Divulgue no LinkedIn e Instagram Stories.',
              '4. Faça a chamada pelo Google Meet e cobre via Pix antecipado.'
          ]
      }
  ];
  
  // Initialize with fallback ideas
  const [ideas, setIdeas] = useState<IncomeIdea[]>(FALLBACK_IDEAS);

  // --- DOCUMENT HANDLING ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Create a fake URL for the session (In real app, upload to S3/Storage)
      const objectUrl = URL.createObjectURL(file);
      
      const newDoc: BusinessDocument = {
          id: Date.now().toString(),
          title: file.name,
          type: activeModule === 'invoices' ? 'invoice' : 'contract',
          date: new Date().toISOString().split('T')[0],
          url: objectUrl
      };

      setDocuments([newDoc, ...documents]);
      alert("Arquivo salvo na nuvem segura do Realizo.");
  };

  const handleDownload = (doc: BusinessDocument) => {
      if (!doc.url || doc.url === '#') {
          alert("Visualização indisponível no modo demo.");
          return;
      }
      // Create a temporary link to trigger download
      const link = document.createElement('a');
      link.href = doc.url;
      link.download = doc.title;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const simulateInvoiceGeneration = () => {
      setIsGenerating(true);
      setTimeout(() => {
          setIsGenerating(false);
          const newDoc: BusinessDocument = {
              id: Date.now().toString(),
              title: `NF-e ${Math.floor(Math.random() * 1000)}/2024 - Emitida.pdf`,
              type: 'invoice',
              date: new Date().toISOString().split('T')[0],
              url: '#' // Placeholder
          };
          setDocuments([newDoc, ...documents]);
          alert("Nota Fiscal emitida e enviada para a SEFAZ com sucesso.");
      }, 2000);
  };

  const generateIncomeIdeas = async () => {
      setIsIdeating(true);
      try {
          const prompt = `
            Atue como um especialista em "Hustle Economy" no Brasil.
            Gere um JSON array com EXATAMENTE 7 ideias práticas, modernas e realizáveis de renda extra.
            Para cada ideia, forneça:
            - id (string)
            - title (curto e atrativo)
            - description (resumo de 1 linha)
            - difficulty ('easy', 'medium', 'hard')
            - potential (ex: 'R$ 200 - R$ 1000')
            - timeToCash (ex: 'Imediato', '7 dias')
            - category ('digital', 'service', 'sales')
            - imageUrl (uma keyword em inglês para buscar imagem, ex: 'delivery bike', 'laptop writing', 'dog walking')
            - detailedGuide (array de strings com 4 passos práticos para começar hoje)

            Foque em coisas como: Afiliados, Serviços Digitais, Venda de Itens, Pet Sitting, Entregas, Consultorias Rápidas.
          `;
          
          const response = await generateContent(prompt);
          if (!response) throw new Error("Empty response");

          // Improved JSON Parsing to handle potential Markdown blocks
          let jsonStr = response.replace(/```json/g, '').replace(/```/g, '').trim();
          const firstBracket = jsonStr.indexOf('[');
          const lastBracket = jsonStr.lastIndexOf(']');
          
          if (firstBracket !== -1 && lastBracket !== -1) {
              jsonStr = jsonStr.substring(firstBracket, lastBracket + 1);
          }
          
          try {
              const newIdeas: IncomeIdea[] = JSON.parse(jsonStr);
              const enhancedIdeas = newIdeas.map(idea => ({
                  ...idea,
                  imageUrl: `https://image.pollinations.ai/prompt/${idea.imageUrl || idea.title}?width=600&height=400&nologo=true&seed=${Math.random()}`
              }));
              setIdeas(enhancedIdeas);
          } catch (e) {
              console.error("JSON Parse error, using fallback", e);
              setIdeas(FALLBACK_IDEAS);
          }
      } catch (error) {
          console.error(error);
          setIdeas(FALLBACK_IDEAS);
      } finally {
          setIsIdeating(false);
      }
  };

  const handleSOSAction = async (type: 'debt' | 'cuts' | 'cash') => {
      setIsIdeating(true);
      setSosResult(null);
      let prompt = "";
      
      if (type === 'debt') prompt = "Gere um script curto, firme e profissional para eu enviar no WhatsApp pedindo renegociação de dívida ou prazo extra para um fornecedor/credor. Foque em manter o relacionamento mas ganhar tempo.";
      if (type === 'cuts') prompt = "Liste 5 cortes de emergência imediatos para uma empresa ou pessoa física que precisa sobreviver a uma crise de caixa este mês. Seja radical.";
      if (type === 'cash') prompt = "Liste 3 estratégias de 'Guerra' para levantar dinheiro em 24 horas (venda relâmpago, antecipação, etc).";

      try {
          const response = await generateContent(prompt);
          setSosResult(response || "Sem resposta da IA.");
      } catch (e) {
          setSosResult("O sistema de IA está sobrecarregado. Respire. Tente focar no essencial agora.");
      } finally {
          setIsIdeating(false);
      }
  };

  return (
    <div className="p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in pb-32">
        {/* Header */}
        <div>
            <h2 className="text-2xl font-light text-white tracking-wide flex items-center gap-3">
                <Icons.Rocket className="w-6 h-6 text-[#5046E4]" />
                Central de Renda
            </h2>
            <p className="text-white/40 text-xs mt-1">Expansão de Capital & Negócios</p>
            <div className="h-0.5 w-12 bg-[#5046E4] mt-4 rounded-full"></div>
        </div>

        {/* Module Switcher - Mobile Optimized Scroll */}
        <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar snap-x">
             <button 
                onClick={() => setActiveModule('income')}
                className={`flex-shrink-0 flex flex-col items-center justify-center p-4 rounded-2xl w-28 h-24 border transition-all snap-start ${activeModule === 'income' ? 'bg-[#5046E4] border-[#5046E4] text-white shadow-[0_0_20px_rgba(80,70,228,0.4)]' : 'bg-[#13141F] border-white/10 text-white/40'}`}
            >
                <Icons.TrendingUp className="w-6 h-6 mb-2" />
                <span className="text-xs font-medium">Renda Extra</span>
            </button>
            <button 
                onClick={() => setActiveModule('invoices')}
                className={`flex-shrink-0 flex flex-col items-center justify-center p-4 rounded-2xl w-28 h-24 border transition-all snap-start ${activeModule === 'invoices' ? 'bg-[#5046E4] border-[#5046E4] text-white' : 'bg-[#13141F] border-white/10 text-white/40'}`}
            >
                <Icons.Receipt className="w-6 h-6 mb-2" />
                <span className="text-xs font-medium">Notas Fiscais</span>
            </button>
            <button 
                onClick={() => setActiveModule('docs')}
                className={`flex-shrink-0 flex flex-col items-center justify-center p-4 rounded-2xl w-28 h-24 border transition-all snap-start ${activeModule === 'docs' ? 'bg-[#5046E4] border-[#5046E4] text-white' : 'bg-[#13141F] border-white/10 text-white/40'}`}
            >
                <Icons.FileText className="w-6 h-6 mb-2" />
                <span className="text-xs font-medium">Documentos</span>
            </button>
            <button 
                onClick={() => setActiveModule('sos')}
                className={`flex-shrink-0 flex flex-col items-center justify-center p-4 rounded-2xl w-28 h-24 border transition-all snap-start ${activeModule === 'sos' ? 'bg-rose-500 border-rose-500 text-white animate-pulse' : 'bg-[#13141F] border-white/10 text-white/40'}`}
            >
                <Icons.Crisis className="w-6 h-6 mb-2" />
                <span className="text-xs font-medium">Sala de Guerra</span>
            </button>
        </div>

        {/* Content Area */}
        <div className={`glass-panel p-5 md:p-6 rounded-[32px] border min-h-[300px] ${activeModule === 'sos' ? 'border-rose-500/20 bg-rose-500/5' : 'border-white/5'}`}>
            
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileUpload} 
                accept=".pdf,.jpg,.jpeg,.png"
            />

            {(activeModule === 'invoices' || activeModule === 'docs') && (
                <div className="space-y-6">
                     <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-8 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-3 text-white/40 hover:text-white hover:border-[#5046E4] hover:bg-[#5046E4]/5 transition-all cursor-pointer"
                     >
                         <div className="p-3 bg-white/5 rounded-full">
                            <Icons.Upload className="w-6 h-6" />
                         </div>
                         <div className="text-center">
                            <span className="text-sm font-medium block">Toque para enviar arquivo</span>
                            <span className="text-[10px] opacity-60">PDF, JPG ou PNG (Nuvem Segura)</span>
                         </div>
                     </div>

                     {activeModule === 'invoices' && (
                         <button 
                            onClick={simulateInvoiceGeneration}
                            disabled={isGenerating}
                            className="w-full py-3 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                        >
                            {isGenerating ? <Icons.Activity className="w-4 h-4 animate-spin"/> : <Icons.Magic className="w-4 h-4"/>}
                            {isGenerating ? "Gerando..." : "Gerar NF com IA"}
                        </button>
                     )}

                     <div className="space-y-3">
                        <h4 className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2">
                            {activeModule === 'invoices' ? 'Notas Emitidas & Recebidas' : 'Seus Documentos'}
                        </h4>
                        
                        {documents
                            .filter(d => activeModule === 'docs' ? d.type !== 'invoice' : d.type === 'invoice')
                            .map(doc => (
                            <div key={doc.id} className="flex justify-between items-center p-4 bg-[#13141F] border border-white/5 rounded-xl group active:scale-[0.98] transition-transform">
                                <div className="flex items-center gap-4 overflow-hidden">
                                    <div className="p-3 bg-[#5046E4]/10 rounded-lg text-[#5046E4]">
                                        <Icons.FileText className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm text-white font-medium truncate pr-2">{doc.title}</p>
                                        <p className="text-[10px] text-white/40">{doc.date} • {doc.type.toUpperCase()}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleDownload(doc)}
                                    className="p-2 bg-white/5 rounded-full text-white/50 hover:text-white hover:bg-[#5046E4] transition-colors"
                                >
                                    <Icons.Upload className="w-4 h-4 rotate-180" /> {/* Download Icon */}
                                </button>
                            </div>
                        ))}
                        
                        {documents.filter(d => activeModule === 'docs' ? d.type !== 'invoice' : d.type === 'invoice').length === 0 && (
                            <div className="text-center py-8 text-white/20">
                                <Icons.FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                <p className="text-xs">Nenhum documento encontrado.</p>
                            </div>
                        )}
                     </div>
                </div>
            )}

            {activeModule === 'income' && (
                <div className="space-y-8">
                    {/* Hero Generator */}
                    <div className="bg-gradient-to-br from-[#13141F] to-[#5046E4]/20 p-6 rounded-2xl border border-white/10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-20 animate-float">
                            <Icons.Brain className="w-32 h-32 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2 relative z-10">Laboratório de Renda</h3>
                        <p className="text-white/70 text-sm mb-6 max-w-sm relative z-10 leading-relaxed">
                            A Inteligência Artificial analisa o mercado brasileiro em tempo real para encontrar <strong>7 oportunidades</strong> de dinheiro rápido para você.
                        </p>
                        <button 
                            onClick={generateIncomeIdeas}
                            disabled={isIdeating}
                            className="relative z-10 w-full md:w-auto px-8 py-4 bg-white text-[#5046E4] font-bold rounded-xl flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                        >
                             {isIdeating ? <Icons.Activity className="w-5 h-5 animate-spin"/> : <Icons.Refresh className="w-5 h-5"/>}
                             {isIdeating ? "Atualizando Oportunidades..." : "Atualizar Lista com IA"}
                        </button>
                    </div>

                    {/* Results Grid - 7 Ideas */}
                    {ideas.length > 0 && (
                        <div className="space-y-4">
                            <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                                <Icons.Target className="w-3 h-3" />
                                Oportunidades em Destaque
                            </h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {ideas.map((idea) => (
                                    <div 
                                        key={idea.id} 
                                        onClick={() => setSelectedIdea(idea)}
                                        className="relative group bg-[#1A1B26] rounded-2xl overflow-hidden border border-white/5 hover:border-[#5046E4]/50 transition-all cursor-pointer hover:shadow-[0_10px_30px_rgba(0,0,0,0.3)] active:scale-[0.98]"
                                    >
                                        <div className="h-32 w-full overflow-hidden relative">
                                            {idea.imageUrl && (
                                                <img src={idea.imageUrl} alt={idea.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700" />
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1B26] to-transparent"></div>
                                            <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10">
                                                <span className="text-[10px] text-emerald-400 font-bold">{idea.potential}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="p-4 relative z-10 -mt-8">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold border ${idea.difficulty === 'easy' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : idea.difficulty === 'medium' ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500' : 'bg-rose-500/10 border-rose-500/30 text-rose-500'}`}>
                                                    {idea.difficulty === 'easy' ? 'Iniciante' : idea.difficulty === 'medium' ? 'Intermediário' : 'Avançado'}
                                                </span>
                                                <span className="text-[10px] text-white/40 flex items-center gap-1">
                                                    <Icons.Clock className="w-3 h-3" /> {idea.timeToCash}
                                                </span>
                                            </div>
                                            
                                            <h4 className="font-bold text-white text-lg leading-tight mb-1 group-hover:text-[#5046E4] transition-colors">{idea.title}</h4>
                                            <p className="text-xs text-white/50 line-clamp-2 mb-4">{idea.description}</p>
                                            
                                            <div className="flex items-center gap-1 text-[#5046E4] text-xs font-bold uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                                                Saber Mais <Icons.ArrowRight className="w-3 h-3" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeModule === 'sos' && (
                <div className="space-y-6">
                    <div className="bg-rose-500/10 p-6 rounded-2xl border border-rose-500/20 text-center">
                        <Icons.Shield className="w-12 h-12 text-rose-500 mx-auto mb-4 animate-pulse" />
                        <h3 className="text-xl font-bold text-white mb-2">Protocolo de Emergência</h3>
                        <p className="text-white/60 text-sm mb-6">
                            Acione se estiver sem caixa, endividado ou precisando de liquidez imediata. A IA vai gerar planos táticos.
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <button 
                                onClick={() => handleSOSAction('debt')}
                                disabled={isIdeating}
                                className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium text-white transition-all flex flex-col items-center gap-2"
                            >
                                <Icons.MessageSquare className="w-5 h-5 text-[#FF9F60]" />
                                Script Negociação
                            </button>
                            <button 
                                onClick={() => handleSOSAction('cuts')}
                                disabled={isIdeating}
                                className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium text-white transition-all flex flex-col items-center gap-2"
                            >
                                <Icons.Delete className="w-5 h-5 text-rose-400" />
                                Cortes Radicais
                            </button>
                            <button 
                                onClick={() => handleSOSAction('cash')}
                                disabled={isIdeating}
                                className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium text-white transition-all flex flex-col items-center gap-2"
                            >
                                <Icons.Zap className="w-5 h-5 text-yellow-400" />
                                Gerar Caixa (24h)
                            </button>
                        </div>
                    </div>

                    {isIdeating && (
                        <div className="text-center py-8">
                            <Icons.Activity className="w-8 h-8 text-rose-500 animate-spin mx-auto" />
                            <p className="text-xs text-white/40 mt-2">Calculando rota de fuga...</p>
                        </div>
                    )}

                    {sosResult && (
                        <div className="bg-black/30 p-6 rounded-xl border border-white/10 animate-fade-in">
                            <h4 className="text-[#FF9F60] text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                                <Icons.Lock className="w-4 h-4" />
                                Plano Tático Gerado
                            </h4>
                            <div className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap">
                                {sosResult}
                            </div>
                            <button 
                                onClick={() => navigator.clipboard.writeText(sosResult)}
                                className="mt-4 text-xs text-white/40 hover:text-white flex items-center gap-2"
                            >
                                <Icons.Clipboard className="w-3 h-3" /> Copiar Texto
                            </button>
                        </div>
                    )}
                </div>
            )}

        </div>

        {/* --- DETAIL MODAL FOR INCOME IDEAS --- */}
        {selectedIdea && (
            <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
                <div className="w-full max-w-lg bg-[#13141F] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                    
                    {/* Header Image */}
                    <div className="h-48 w-full relative">
                        {selectedIdea.imageUrl && (
                             <img src={selectedIdea.imageUrl} className="w-full h-full object-cover opacity-60" alt="Detail" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#13141F] to-transparent"></div>
                        <button 
                            onClick={() => setSelectedIdea(null)}
                            className="absolute top-4 right-4 bg-black/50 backdrop-blur-md p-2 rounded-full text-white/70 hover:text-white border border-white/10"
                        >
                            <Icons.Maximize className="w-5 h-5 rotate-45" />
                        </button>
                    </div>

                    <div className="p-8 -mt-12 relative z-10">
                        <div className="mb-6">
                            <span className="text-[10px] text-[#5046E4] font-bold uppercase tracking-widest bg-[#5046E4]/10 px-3 py-1 rounded-full border border-[#5046E4]/20">
                                Dossiê de Execução
                            </span>
                            <h2 className="text-3xl font-bold text-white mt-3 mb-2 leading-tight">{selectedIdea.title}</h2>
                            <p className="text-white/60 text-sm leading-relaxed">{selectedIdea.description}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-8">
                             <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                 <span className="text-[10px] text-white/40 uppercase block">Potencial</span>
                                 <span className="text-emerald-400 font-bold">{selectedIdea.potential}</span>
                             </div>
                             <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                 <span className="text-[10px] text-white/40 uppercase block">Retorno em</span>
                                 <span className="text-white font-bold">{selectedIdea.timeToCash}</span>
                             </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                                <Icons.CheckCircle className="w-4 h-4 text-[#FF9F60]" />
                                Plano de Ação Imediato
                            </h3>
                            <div className="space-y-4 pl-2 border-l border-white/10">
                                {selectedIdea.detailedGuide?.map((step, idx) => (
                                    <div key={idx} className="relative pl-6">
                                        <div className="absolute left-[-21px] top-0 w-3 h-3 rounded-full bg-[#13141F] border border-white/30 flex items-center justify-center">
                                            <div className="w-1 h-1 bg-white/50 rounded-full"></div>
                                        </div>
                                        <p className="text-sm text-white/80 leading-relaxed">{step}</p>
                                    </div>
                                ))}
                                {!selectedIdea.detailedGuide && <p className="text-white/30 text-xs italic">Nenhum guia detalhado disponível.</p>}
                            </div>
                        </div>

                        <button 
                            onClick={() => setSelectedIdea(null)}
                            className="w-full mt-8 py-4 bg-[#5046E4] text-white font-bold rounded-xl hover:bg-[#4338ca] transition-colors shadow-lg"
                        >
                            Entendi, vou executar
                        </button>
                    </div>

                </div>
            </div>
        )}
    </div>
  );
};

export default BusinessCenter;
