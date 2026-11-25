import { useState } from 'react';
import { ChevronDown, Clock, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { TECHNICAL_FAQ } from '../../data/contact';
import { STORE_CONFIG } from '../../data/storeConfig';

export function ContactFaqAndShowroom() {
  const { settings } = useStore();
  const [openId, setOpenId] = useState<string | null>(TECHNICAL_FAQ[0].id);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* FAQ Técnico */}
      <div className="lg:col-span-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Dúvidas Frequentes
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-neutral-950">
          Orientações de Medição, Portas & Instalação
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Tire suas principais dúvidas antes de enviar sua lista para nossos consultores.
        </p>

        <div className="mt-5 space-y-3">
          {TECHNICAL_FAQ.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-stone-200 bg-white"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-stone-50"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                      {item.category}
                    </span>
                    <p className="mt-0.5 text-sm font-semibold text-neutral-950">{item.question}</p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-amber-700' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-stone-100 bg-[#FAFAFA] px-4 py-3.5 text-sm leading-relaxed text-neutral-600">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Resumo de Atendimento WhatsApp-First */}
      <div className="lg:col-span-5">
        <div className="flex h-full flex-col justify-between rounded-xl border border-neutral-800 bg-[#111111] p-6 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              {STORE_CONFIG.brandName}
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold">
              {STORE_CONFIG.sloganPrimary}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-300">
              Todo orçamento é conferido individualmente por nossos especialistas para garantir que
              a medida da folha, o lado de abertura e a fechadura escolhida sejam 100% compatíveis
              com seu vão.
            </p>

            <div className="mt-6 space-y-4 border-t border-neutral-800 pt-5 text-sm">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <p className="font-semibold text-white">Horário de Atendimento</p>
                  <p className="text-neutral-300">{settings.hoursWeek}</p>
                  <p className="text-neutral-300">{settings.hoursSaturday}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2 rounded-xl border border-neutral-800 bg-neutral-900 p-4">
            <p className="text-xs font-semibold text-amber-400">
              Prefere conversar direto agora?
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {settings.attendants.map((att) => (
                <a
                  key={att.id}
                  href={`https://wa.me/${att.rawPhone}?text=${encodeURIComponent(
                    `Olá! Vim pelo site ${STORE_CONFIG.brandName} e gostaria de ajuda no meu projeto.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{att.formattedPhone}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
