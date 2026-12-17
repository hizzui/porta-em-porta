import { ChevronRight, ShieldCheck } from 'lucide-react';
import { ContactFaqAndShowroom } from '../components/contato/ContactFaqAndShowroom';
import { DirectChannelCards } from '../components/contato/DirectChannelCards';
import { SmartTriageForm } from '../components/contato/SmartTriageForm';
import { useRouter } from '../context/RouterContext';
import { STORE_CONFIG } from '../data/storeConfig';

export function ContactPage() {
  const { navigate, resolveHref } = useRouter();

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-neutral-900">
      {/* HERO SECTION DARK CHARCOAL */}
      <section className="border-b border-neutral-800 bg-[#111111] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs text-neutral-400"
          >
            <a
              href={resolveHref('/')}
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="hover:text-white"
            >
              Início
            </a>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-amber-400">Contato & Atendimento</span>
          </nav>

          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <ShieldCheck className="h-4 w-4" />
              <span>{STORE_CONFIG.brandName} · Atendimento 100% WhatsApp-First</span>
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
              {STORE_CONFIG.sloganPrimary} Fale direto com nossa equipe.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-neutral-300">
              Escolha um dos nossos dois WhatsApps oficiais para orçamentos rápidos, acompanhe
              nossos projetos no Instagram ou envie sua planta baixa por e-mail.
            </p>
          </div>
        </div>
      </section>

      {/* CANAIS DIRETOS */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <DirectChannelCards />
      </section>

      {/* FORMULÁRIO DE TRIAGEM RÁPIDA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SmartTriageForm />
      </section>

      {/* FAQ TÉCNICO + HORÁRIOS */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-2 sm:px-6 lg:px-8">
        <ContactFaqAndShowroom />
      </section>
    </main>
  );
}
