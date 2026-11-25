import { useState } from 'react';
import { BookOpen, ChevronDown, PlayCircle, X } from 'lucide-react';

interface HelpGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  onRestartTour: () => void;
}

const GUIDE_TOPICS = [
  {
    id: 'kit-completo',
    category: 'Catálogo',
    title: 'Como cadastrar um Kit Porta Completa',
    steps: [
      'Acesse "Catálogo & Estoque" no menu lateral e clique em "+ Cadastrar Nova Porta/Peça".',
      'Escolha a categoria (ex: Portas Pivotantes, Portas de Correr ou Kits Montados) e marque as medidas disponíveis (60x210cm até 120x210cm ou Sob Medida).',
      'Na seção "Composição do Kit", marque o que acompanha o kit (Folha, Batente, Guarnição, Dobradiças, Fechadura ou Puxador).',
      'Defina o preço à vista e salve — o produto entra imediatamente na vitrine pública.',
    ],
  },
  {
    id: 'whatsapp-auto',
    category: 'Orçamentos & CRM',
    title: 'Como funciona o orçamento automático no WhatsApp',
    steps: [
      'Quando um cliente monta a Lista de Orçamento ou pede um item pelo site, o sistema registra automaticamente o pedido na aba "Orçamentos & CRM" com status "Novo Orçamento".',
      'Você pode abrir o orçamento para conferir medidas, lado de abertura, incluir desconto ou taxa de entrega/instalação.',
      'Com 1 clique, gere o PDF profissional para imprimir/enviar ou abra o WhatsApp já preenchido com o resumo atualizado.',
    ],
  },
  {
    id: 'pausar-sem-estoque',
    category: 'Estoque',
    title: 'Como pausar um item sem estoque sem perdê-lo',
    steps: [
      'Na tabela de "Catálogo & Estoque", clique no botão interruptor "Ativo / Oculto" na linha do produto.',
      'Itens marcados como "Oculto" somem imediatamente da vitrine pública, mas continuam salvos com fotos e especificações para quando o fornecedor entregar novamente.',
      'Para dar baixa rápida em vendas de balcão, use a aba "Controle de Estoque" (+ Entrada / - Saída).',
    ],
  },
  {
    id: 'recebimento-materiais',
    category: 'Recebimentos & Estoque Projetado',
    title: 'Como controlar materiais que vamos receber (data e quantidade)',
    steps: [
      'Abra "Controle de Estoque" e clique em "+ Agendar Recebimento".',
      'Escolha o material, informe a quantidade comprada, a data prevista de chegada e o fornecedor.',
      'Na tabela "Posição de Estoque & Projetado", você vê lado a lado o Saldo Físico, o que está "A Receber" (com data) e o Estoque Projetado.',
      'Quando o caminhão chegar, vá na aba "Agenda de Recebimentos" e clique em "Confirmar Chegada" (total ou parcial) para somar automaticamente no estoque físico.',
    ],
  },
  {
    id: 'trocar-whatsapp',
    category: 'Configurações',
    title: 'Como trocar os números de WhatsApp ou alternar atendentes',
    steps: [
      'Vá em "Configurações" no menu lateral.',
      'Edite o número do Atendente 1 ou Atendente 2 (o link wa.me é atualizado automaticamente em todo o site).',
      'Ative "Distribuição Alternada" se desejar dividir os cliques dos botões de orçamento igualmente entre os dois números.',
    ],
  },
  {
    id: 'selos-promocionais',
    category: 'Promoções',
    title: 'Como aplicar selos como "Instalação Grátis" ou "Pronta Entrega"',
    steps: [
      'Abra a aba "Promoções & Combos".',
      'Crie um selo personalizado ou use os modelos prontos ("Instalação Grátis", "Pronta Entrega", "Queima de Estoque", "Combo Porta + Fechadura Digital").',
      'Marque os produtos desejados — o selo aparece instantaneamente nos cards da vitrine.',
    ],
  },
];

export function HelpGuideDrawer({ open, onClose, onRestartTour }: HelpGuideDrawerProps) {
  const [expandedId, setExpandedId] = useState<string>(GUIDE_TOPICS[0].id);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Guia Rápido do Painel Administrativo"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAFAFA] shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-800 bg-[#111111] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold">Guia Rápido do Lojista</h2>
              <p className="text-[11px] text-neutral-400">
                Dicas práticas organizadas por tema
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar guia de ajuda"
            className="rounded-lg p-1.5 text-neutral-300 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRestartTour();
            }}
            className="flex w-full items-center justify-between rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-3 text-left transition-colors hover:bg-amber-100"
          >
            <div className="flex items-center gap-2.5">
              <PlayCircle className="h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <p className="text-xs font-bold text-amber-950">
                  Iniciar Tutorial Guiado na Tela (9 passos)
                </p>
                <p className="text-[11px] text-amber-800">
                  Mostra cada botão com seta apontando e explica o que ele faz
                </p>
              </div>
            </div>
          </button>

          {GUIDE_TOPICS.map((topic) => {
            const isOpen = expandedId === topic.id;
            return (
              <div
                key={topic.id}
                className="overflow-hidden rounded-xl border border-stone-200 bg-white"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? '' : topic.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-stone-50"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                      {topic.category}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-neutral-950">{topic.title}</p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform ${
                      isOpen ? 'rotate-180 text-amber-700' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <ol className="space-y-2 border-t border-stone-100 bg-[#FAFAFA] px-4 py-3.5 text-xs leading-relaxed text-neutral-700 list-decimal list-inside">
                    {topic.steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
