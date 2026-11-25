import { useState } from 'react';
import { Instagram, Mail, MessageCircle, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { STORE_CONFIG } from '../../data/storeConfig';

export function WhatsAppFab() {
  const { settings } = useStore();
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div
          role="menu"
          aria-label="Menu rápido de atendimento WhatsApp"
          className="w-72 overflow-hidden rounded-2xl border border-neutral-800 bg-[#111111] text-white shadow-2xl"
        >
          <div className="border-b border-neutral-800 px-4 py-3">
            <p className="font-display text-xs font-bold tracking-wider text-amber-400">
              {STORE_CONFIG.brandName}
            </p>
            <p className="mt-0.5 text-xs text-neutral-300">
              Escolha um canal para orçamento imediato:
            </p>
          </div>

          <div className="space-y-1.5 p-3">
            {settings.attendants.map((att) => (
              <a
                key={att.id}
                href={`https://wa.me/${att.rawPhone}?text=${encodeURIComponent(
                  `Olá! Vim pelo site ${STORE_CONFIG.brandName} e gostaria de atendimento.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl bg-emerald-600/15 px-3 py-2.5 text-left transition-colors hover:bg-emerald-600/25"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-emerald-400">{att.label}</p>
                  <p className="truncate text-[11px] text-neutral-300">{att.role}</p>
                </div>
                <span className="font-mono text-xs font-bold text-white whitespace-nowrap">
                  {att.formattedPhone}
                </span>
              </a>
            ))}

            <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-neutral-800 pt-2">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-2.5 py-2 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
              >
                <Instagram className="h-3.5 w-3.5 text-amber-400" />
                <span>Instagram</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-2.5 py-2 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
              >
                <Mail className="h-3.5 w-3.5 text-amber-400" />
                <span>E-mail</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Fechar menu de atendimento' : 'Atendimento WhatsApp PORTA EM PORTA'}
        className="flex h-13 items-center gap-2 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white shadow-lg transition-transform duration-150 hover:scale-105 hover:bg-emerald-500"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="hidden sm:inline whitespace-nowrap">Falar no WhatsApp</span>
      </button>
    </div>
  );
}
