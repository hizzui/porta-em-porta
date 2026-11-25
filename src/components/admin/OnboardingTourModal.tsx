import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, X } from 'lucide-react';
import { AdminSectionId } from '../../types/admin';

interface OnboardingTourModalProps {
  open: boolean;
  onClose: (dontShowAgain: boolean) => void;
  onNavigateSection: (section: AdminSectionId) => void;
  onSetSidebarOpen: (open: boolean) => void;
}

type Placement = 'right' | 'left' | 'bottom' | 'top';

interface TourStep {
  target: string;
  title: string;
  description: string;
  section: AdminSectionId;
  preferredPlacement: Placement;
  isSidebarTarget?: boolean;
}

const TOUR_STEPS: TourStep[] = [
  {
    target: 'nav-dashboard',
    title: 'Visão Geral da Loja',
    description:
      'Aqui você acompanha o resumo do dia: portas ativas, orçamentos recebidos, alertas de estoque baixo e próximas entregas.',
    section: 'dashboard',
    preferredPlacement: 'right',
    isSidebarTarget: true,
  },
  {
    target: 'quick-actions',
    title: 'Atalhos Rápidos',
    description:
      'Use estes 3 botões para cadastrar uma porta nova, criar um orçamento de balcão ou abrir os últimos pedidos sem procurar no menu.',
    section: 'dashboard',
    preferredPlacement: 'bottom',
  },
  {
    target: 'nav-catalog',
    title: 'Catálogo & Estoque',
    description:
      'Cadastre ou edite portas, fechaduras e peças. Você também pode ocultar um produto sem estoque com 1 clique sem perdê-lo.',
    section: 'catalog',
    preferredPlacement: 'right',
    isSidebarTarget: true,
  },
  {
    target: 'nav-quotes',
    title: 'Orçamentos & CRM',
    description:
      'Todo pedido enviado pelo site cai aqui automaticamente. Mova o status, gere PDF para imprimir e chame o cliente no WhatsApp.',
    section: 'quotes',
    preferredPlacement: 'right',
    isSidebarTarget: true,
  },
  {
    target: 'nav-stock',
    title: 'Estoque & Recebimentos',
    description:
      'Dê entrada/saída rápida e agende os materiais que vão chegar dos fornecedores (data e quantidade) para ver o estoque projetado.',
    section: 'stock',
    preferredPlacement: 'right',
    isSidebarTarget: true,
  },
  {
    target: 'nav-promotions',
    title: 'Promoções & Combos',
    description:
      'Ative selos como "Instalação Grátis" ou "Pronta Entrega" nos cards da vitrine para destacar ofertas e vender mais.',
    section: 'promotions',
    preferredPlacement: 'right',
    isSidebarTarget: true,
  },
  {
    target: 'nav-settings',
    title: 'Configurações da Loja',
    description:
      'Troque os dois números de WhatsApp, horário de atendimento, CNPJ que sai no PDF e a senha do seu painel.',
    section: 'settings',
    preferredPlacement: 'right',
    isSidebarTarget: true,
  },
  {
    target: 'btn-help',
    title: 'Guia de Ajuda Rápida',
    description:
      'Sempre que esquecer como fazer algo ou quiser rodar este tutorial novamente, clique aqui.',
    section: 'dashboard',
    preferredPlacement: 'bottom',
  },
  {
    target: 'btn-storefront',
    title: 'Ver Loja Online',
    description:
      'Volte para a vitrine pública a qualquer momento para conferir como os clientes estão vendo suas alterações.',
    section: 'dashboard',
    preferredPlacement: 'bottom',
  },
];

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

interface PopoverLayout {
  top: number;
  left: number;
  placement: Placement;
  arrowOffset: number;
}

function findVisibleTarget(selector: string): HTMLElement | null {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${selector}"]`));
  for (const el of nodes) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

export function OnboardingTourModal({
  open,
  onClose,
  onNavigateSection,
  onSetSidebarOpen,
}: OnboardingTourModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(true);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [popoverLayout, setPopoverLayout] = useState<PopoverLayout | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const step = TOUR_STEPS[stepIndex];
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  // Reset step to 0 whenever tour opens
  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  // Navigate to the right section and open/close mobile sidebar as needed
  useEffect(() => {
    if (!open || !step) return;
    onNavigateSection(step.section);
    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      onSetSidebarOpen(Boolean(step.isSidebarTarget));
    }
  }, [open, step, onNavigateSection, onSetSidebarOpen]);

  const measureAndPosition = useCallback(() => {
    if (!open || !step) return;
    const el = findVisibleTarget(step.target);
    if (!el) {
      setTargetRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const rect: TargetRect = {
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      right: r.right,
      bottom: r.bottom,
    };
    setTargetRect(rect);

    const popW = Math.min(332, window.innerWidth - 24);
    const popH = popoverRef.current?.offsetHeight || 195;
    const gap = 16;
    const margin = 12;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Choose best placement that fits without clipping
    const order: Placement[] =
      step.preferredPlacement === 'right'
        ? ['right', 'bottom', 'top', 'left']
        : step.preferredPlacement === 'bottom'
        ? ['bottom', 'top', 'left', 'right']
        : step.preferredPlacement === 'top'
        ? ['top', 'bottom', 'right', 'left']
        : ['left', 'right', 'bottom', 'top'];

    let chosen: Placement = order[0];
    for (const p of order) {
      if (p === 'right' && rect.right + gap + popW + margin <= vw) {
        chosen = p;
        break;
      }
      if (p === 'left' && rect.left - gap - popW - margin >= 0) {
        chosen = p;
        break;
      }
      if (p === 'bottom' && rect.bottom + gap + popH + margin <= vh) {
        chosen = p;
        break;
      }
      if (p === 'top' && rect.top - gap - popH - margin >= 0) {
        chosen = p;
        break;
      }
    }

    let top = 0;
    let left = 0;
    let arrowOffset = 24;

    if (chosen === 'right') {
      left = Math.min(vw - popW - margin, rect.right + gap);
      const idealTop = rect.top + rect.height / 2 - popH / 2;
      top = Math.max(margin, Math.min(vh - popH - margin, idealTop));
      arrowOffset = Math.max(20, Math.min(popH - 20, rect.top + rect.height / 2 - top));
    } else if (chosen === 'left') {
      left = Math.max(margin, rect.left - gap - popW);
      const idealTop = rect.top + rect.height / 2 - popH / 2;
      top = Math.max(margin, Math.min(vh - popH - margin, idealTop));
      arrowOffset = Math.max(20, Math.min(popH - 20, rect.top + rect.height / 2 - top));
    } else if (chosen === 'bottom') {
      top = Math.min(vh - popH - margin, rect.bottom + gap);
      const idealLeft = rect.left + rect.width / 2 - popW / 2;
      left = Math.max(margin, Math.min(vw - popW - margin, idealLeft));
      arrowOffset = Math.max(22, Math.min(popW - 22, rect.left + rect.width / 2 - left));
    } else {
      top = Math.max(margin, rect.top - gap - popH);
      const idealLeft = rect.left + rect.width / 2 - popW / 2;
      left = Math.max(margin, Math.min(vw - popW - margin, idealLeft));
      arrowOffset = Math.max(22, Math.min(popW - 22, rect.left + rect.width / 2 - left));
    }

    setPopoverLayout({ top, left, placement: chosen, arrowOffset });
  }, [open, step]);

  // Measure immediately + after DOM settles (section switch / mobile sidebar animation)
  useLayoutEffect(() => {
    if (!open || !step) return;
    const scrollTarget = findVisibleTarget(step.target);
    if (scrollTarget && !step.isSidebarTarget) {
      scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    measureAndPosition();
    const t1 = window.setTimeout(measureAndPosition, 80);
    const t2 = window.setTimeout(measureAndPosition, 240);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [open, step, measureAndPosition]);

  // Re-measure on resize/scroll and support keyboard arrows/Escape
  useEffect(() => {
    if (!open) return;
    const handleUpdate = () => measureAndPosition();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSetSidebarOpen(false);
        onClose(dontShowAgain);
      } else if (e.key === 'ArrowRight') {
        if (stepIndex < TOUR_STEPS.length - 1) {
          setStepIndex((i) => i + 1);
        } else {
          onSetSidebarOpen(false);
          onClose(dontShowAgain);
        }
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        setStepIndex((i) => i - 1);
      }
    };

    window.addEventListener('resize', handleUpdate);
    window.addEventListener('scroll', handleUpdate, true);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('scroll', handleUpdate, true);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, stepIndex, dontShowAgain, measureAndPosition, onClose, onSetSidebarOpen]);

  if (!open || !step) return null;

  const handleClose = () => {
    onSetSidebarOpen(false);
    onClose(dontShowAgain);
  };

  const handleNext = () => {
    if (isLast) {
      handleClose();
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
    }
  };

  const pad = 6;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={`Tutorial passo ${stepIndex + 1} de ${TOUR_STEPS.length}: ${step.title}`}
      className="no-print"
    >
      {/* Click backdrop layer to dismiss or block stray clicks */}
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="fixed inset-0 z-[55] bg-transparent"
      />

      {/* Spotlight Cutout Frame highlighting the exact real feature */}
      {targetRect && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: targetRect.top - pad,
            left: targetRect.left - pad,
            width: targetRect.width + pad * 2,
            height: targetRect.height + pad * 2,
            boxShadow: '0 0 0 9999px rgba(17, 17, 17, 0.56)',
            transition: 'top 180ms ease, left 180ms ease, width 180ms ease, height 180ms ease',
          }}
          className="pointer-events-none z-[56] rounded-xl border-2 border-amber-400 ring-4 ring-amber-400/25"
        />
      )}

      {/* Anchored Tutorial Popover with Directional Arrow */}
      <div
        ref={popoverRef}
        style={
          popoverLayout
            ? {
                position: 'fixed',
                top: popoverLayout.top,
                left: popoverLayout.left,
                width: Math.min(332, typeof window !== 'undefined' ? window.innerWidth - 24 : 332),
                transition: 'top 180ms ease, left 180ms ease',
              }
            : {
                position: 'fixed',
                bottom: 20,
                right: 20,
                width: 320,
              }
        }
        className="z-[60] rounded-xl border border-amber-500/60 bg-[#111111] text-white shadow-2xl"
      >
        {/* Directional pointer arrow pointing straight at the highlighted feature */}
        {popoverLayout && popoverLayout.placement === 'right' && (
          <span
            aria-hidden="true"
            style={{ top: popoverLayout.arrowOffset }}
            className="absolute -left-2 -translate-y-1/2 h-3.5 w-3.5 rotate-45 border-b border-l border-amber-500/60 bg-[#111111]"
          />
        )}
        {popoverLayout && popoverLayout.placement === 'left' && (
          <span
            aria-hidden="true"
            style={{ top: popoverLayout.arrowOffset }}
            className="absolute -right-2 -translate-y-1/2 h-3.5 w-3.5 rotate-45 border-r border-t border-amber-500/60 bg-[#111111]"
          />
        )}
        {popoverLayout && popoverLayout.placement === 'bottom' && (
          <span
            aria-hidden="true"
            style={{ left: popoverLayout.arrowOffset }}
            className="absolute -top-2 -translate-x-1/2 h-3.5 w-3.5 rotate-45 border-l border-t border-amber-500/60 bg-[#111111]"
          />
        )}
        {popoverLayout && popoverLayout.placement === 'top' && (
          <span
            aria-hidden="true"
            style={{ left: popoverLayout.arrowOffset }}
            className="absolute -bottom-2 -translate-x-1/2 h-3.5 w-3.5 rotate-45 border-b border-r border-amber-500/60 bg-[#111111]"
          />
        )}

        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-neutral-800 px-4 py-2.5">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-400 tabular-nums">
            Passo {stepIndex + 1} de {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar tutorial"
            className="rounded-md p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Simple Body */}
        <div className="px-4 py-3.5">
          <h3 className="font-display text-sm font-bold text-white">{step.title}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">{step.description}</p>

          {isLast && (
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-[11px] text-neutral-400">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="h-3.5 w-3.5 accent-amber-500"
              />
              <span>Não abrir automaticamente no próximo login</span>
            </label>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-2 border-t border-neutral-800 bg-neutral-950/90 px-4 py-2.5 rounded-b-xl">
          <button
            type="button"
            onClick={handleClose}
            className="text-[11px] font-medium text-neutral-400 hover:text-white"
          >
            Pular
          </button>

          <div className="flex items-center gap-1.5">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 hover:bg-neutral-800"
              >
                <ArrowLeft className="h-3 w-3" />
                Voltar
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-neutral-950 transition-colors hover:bg-amber-400"
            >
              {isLast ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Entendi!
                </>
              ) : (
                <>
                  Próximo
                  <ArrowRight className="h-3 w-3" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
