import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Instagram,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { HERO_DOOR_IMAGE, PRODUCTS_MOCK } from '../../data/products';
import { getStoreOnlineStatus, STORE_CONFIG } from '../../data/storeConfig';
import { ResilientImage } from '../ui/ResilientImage';

export function DirectChannelCards() {
  const { settings } = useStore();
  const [status, setStatus] = useState<{ isOnline: boolean; label: string } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    setStatus(getStoreOnlineStatus());
    const timer = setInterval(() => setStatus(getStoreOnlineStatus()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2600);
    } catch {
      window.location.href = `mailto:${settings.email}`;
    }
  };

  const previewImages = [
    PRODUCTS_MOCK[0].images[0],
    PRODUCTS_MOCK[3].images[0],
    HERO_DOOR_IMAGE,
  ];

  return (
    <>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {/* CARDS 1 & 2: Os dois números oficiais de WhatsApp */}
        {settings.attendants.map((att, index) => (
          <div
            key={att.id}
            className="flex flex-col justify-between rounded-xl border border-neutral-800 bg-[#111111] p-6 text-white"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                  <MessageCircle className="h-5 w-5" />
                </span>

                {status ? (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      status.isOnline ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>{status.label}</span>
                  </span>
                ) : (
                  <span className="h-4 w-32 animate-pulse rounded bg-neutral-800" />
                )}
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                WhatsApp {index + 1} · {att.label}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold tabular-nums text-white">
                {att.formattedPhone}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-300">{att.role}</p>
            </div>

            <a
              href={`https://wa.me/${att.rawPhone}?text=${encodeURIComponent(
                `Olá! Vim pelo site ${STORE_CONFIG.brandName} e gostaria de fazer um orçamento.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              Chamar no WhatsApp
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </a>
          </div>
        ))}

        {/* CARD 3: Instagram */}
        <div className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-amber-600/10 text-amber-700">
                <Instagram className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Projetos Instalados
              </span>
            </div>

            <h2 className="mt-5 font-display text-lg font-semibold text-neutral-950">
              Instagram Oficial
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
              Veja fotos reais de portas instaladas, fechaduras digitais e puxadores. Chame também
              pelo Direct.
            </p>

            <div className="mt-4 flex items-center gap-3">
              <div className="flex -space-x-2">
                {previewImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="h-9 w-9 overflow-hidden rounded-full border-2 border-white bg-stone-200"
                  >
                    <ResilientImage
                      src={img}
                      alt={`Projeto instalado PORTA EM PORTA ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
              <span className="text-xs font-semibold text-neutral-900">
                {settings.instagramHandle}
              </span>
            </div>
          </div>

          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex min-h-11 items-center justify-center gap-2 rounded-lg border border-stone-300 bg-[#FAFAFA] px-4 py-2.5 text-xs font-semibold text-neutral-900 transition-colors hover:border-amber-600 whitespace-nowrap"
          >
            Ver Portfólio & DM
            <ArrowUpRight className="h-4 w-4 shrink-0" />
          </a>
        </div>

        {/* CARD 4: E-mail */}
        <div className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-stone-100 text-neutral-800">
                <Mail className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                Plantas & Obras
              </span>
            </div>

            <h2 className="mt-5 font-display text-lg font-semibold text-neutral-950">
              E-mail Corporativo
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
              {STORE_CONFIG.email.responseTime}.
            </p>
            <p className="mt-3 break-all font-mono text-xs font-semibold text-neutral-900">
              {settings.email}
            </p>
          </div>

          <div className="mt-6 space-y-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                copiedEmail
                  ? 'bg-emerald-600 text-white'
                  : 'bg-neutral-950 text-white hover:bg-neutral-800'
              }`}
            >
              {copiedEmail ? (
                <>
                  <Check className="h-4 w-4 shrink-0" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" /> Copiar E-mail
                </>
              )}
            </button>
            <a
              href={`mailto:${settings.email}`}
              className="block text-center text-xs font-medium text-neutral-500 hover:text-neutral-900 hover:underline"
            >
              Abrir aplicativo de e-mail
            </a>
          </div>
        </div>
      </div>

      {/* Toast acessível */}
      <div
        aria-live="polite"
        className={`fixed bottom-20 right-5 z-50 flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-3 text-xs font-semibold text-white shadow-lg transition-all duration-200 ${
          copiedEmail
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <Check className="h-4 w-4 shrink-0 text-emerald-400" />
        <span>E-mail {settings.email} copiado!</span>
      </div>
    </>
  );
}
