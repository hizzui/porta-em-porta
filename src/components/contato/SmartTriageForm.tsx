import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { TRIAGE_INTERESTS } from '../../data/contact';
import { buildContactTriageWhatsappUrl } from '../../utils/whatsapp';

export function SmartTriageForm() {
  const { settings, captureQuote } = useStore();
  const [name, setName] = useState('');
  const [interest, setInterest] = useState<string>(TRIAGE_INTERESTS[0]);
  const [neighborhood, setNeighborhood] = useState('');
  const [details, setDetails] = useState('');

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="border-b border-stone-100 pb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Triagem Rápida para WhatsApp
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-neutral-950">
          Descreva seu projeto ou dúvida em segundos
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Preencha os campos abaixo e escolha qual dos nossos consultores vai receber tudo já
          formatado no WhatsApp.
        </p>
      </div>

      <div className="mt-6 space-y-5">
        {/* Interesse */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
            Qual é o seu interesse principal?
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {TRIAGE_INTERESTS.map((opt) => {
              const active = interest === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setInterest(opt)}
                  className={`rounded-lg border p-3.5 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'border-neutral-950 bg-neutral-950 text-amber-400'
                      : 'border-stone-200 bg-[#FAFAFA] text-neutral-800 hover:border-amber-600'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Seu Nome
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Maria Clara"
              className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Bairro / Cidade (para entrega ou instalação)
            </label>
            <input
              type="text"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              placeholder="Ex: Parque 10 / Manaus"
              className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
            Medidas do vão, quantidade de portas ou dúvida
          </label>
          <textarea
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Ex: Preciso de 1 porta pivotante 120x220 com fechadura digital instalada + 2 portas internas de 80cm..."
            className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
          />
        </div>

        {/* Envio Direto para os 2 WhatsApps Oficiais */}
        <div className="border-t border-stone-100 pt-4">
          <p className="mb-3 text-xs font-semibold text-neutral-700">
            Clique no atendente desejado para enviar esta mensagem pronta no WhatsApp:
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {settings.attendants.map((att) => (
              <a
                key={att.id}
                href={buildContactTriageWhatsappUrl(att, {
                  name,
                  interest,
                  neighborhood,
                  details,
                })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  captureQuote({
                    source: 'SITE',
                    customerName: name || 'Cliente Central de Contato',
                    customerPhone: '',
                    customerNeighborhood: neighborhood,
                    attendantPhone: att.formattedPhone,
                    items: [
                      {
                        sku: 'TRIAGEM',
                        name: interest,
                        quantity: 1,
                        unitPrice: 0,
                        priceOnRequest: true,
                        measure: 'Sob medida / A confirmar',
                        openingSide: 'A confirmar',
                        specsSummary: details.trim() || 'Triagem via página de contato',
                      },
                    ],
                    technicalNotes: details.trim(),
                  });
                }}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Enviar para {att.formattedPhone}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
