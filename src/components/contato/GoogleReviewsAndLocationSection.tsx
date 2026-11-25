import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Star,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface GoogleReviewItem {
  id: string;
  author: string;
  initial: string;
  avatarBg: string;
  date: string;
  rating: number;
  text: string;
}

const GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Raifran Braga',
    initial: 'R',
    avatarBg: 'bg-slate-700',
    date: 'Há 2 semanas',
    rating: 5,
    text: 'Atendimento perfeito e entrega rápida! A porta pivotante em Freijó ficou impecável na fachada.',
  },
  {
    id: 'rev-2',
    author: 'Joice Queiroz',
    initial: 'J',
    avatarBg: 'bg-purple-700',
    date: 'Há 1 mês',
    rating: 5,
    text: 'Ótimo atendimento! Comprei o kit porta pronta com fechadura digital já instalada, recomendo demais.',
  },
  {
    id: 'rev-3',
    author: 'Jota Cassiano',
    initial: 'J',
    avatarBg: 'bg-indigo-600',
    date: 'Há 1 mês',
    rating: 5,
    text: 'Serviço de qualidade! Equipe pontual na instalação da fechadura biométrica e acabamento de primeira.',
  },
  {
    id: 'rev-4',
    author: 'Arq. Camila Vasconcelos',
    initial: 'C',
    avatarBg: 'bg-amber-700',
    date: 'Há 2 meses',
    rating: 5,
    text: 'Sempre especifico os kits montados e puxadores da PORTA EM PORTA nos meus projetos em Manaus. Confiança total!',
  },
  {
    id: 'rev-5',
    author: 'Marcos Vinícius Souza',
    initial: 'M',
    avatarBg: 'bg-emerald-700',
    date: 'Há 2 meses',
    rating: 5,
    text: 'Preços justos, madeira bem seca e batente regulável com borracha que veda super bem. Nota 10!',
  },
];

function GoogleGLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.58-1.14 2.92-2.4 3.82v3.18h3.88c2.27-2.09 3.54-5.17 3.54-9.24z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.18c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.29C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.11c-.24-.72-.38-1.49-.38-2.11s.14-1.39.38-2.11V6.6H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.4l3.99-3.29z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.6l3.99 3.29c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

function VerifiedBadge() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 shrink-0 text-[#4285F4]"
      fill="currentColor"
      aria-label="Avaliação verificada"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.41 14.59L6.7 12.7l1.41-1.41 2.48 2.48 5.3-5.3 1.41 1.41-6.71 6.71z" />
    </svg>
  );
}

export function GoogleReviewsAndLocationSection() {
  const { settings } = useStore();
  const [startIndex, setStartIndex] = useState(0);

  const visibleCount = 3;
  const maxStart = Math.max(0, GOOGLE_REVIEWS.length - visibleCount);

  const handlePrev = () => {
    setStartIndex((prev) => (prev <= 0 ? maxStart : prev - 1));
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev >= maxStart ? 0 : prev + 1));
  };

  const visibleReviews = GOOGLE_REVIEWS.slice(startIndex, startIndex + visibleCount);

  const address = settings.physicalAddress.trim() || 'Manaus - AM';
  const encodedAddress = encodeURIComponent(address);
  const mapsDirectionsUrl =
    settings.googleBusinessUrl && settings.googleBusinessUrl.trim()
      ? settings.googleBusinessUrl.trim()
      : `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
  const mapsSearchUrl =
    settings.googleBusinessUrl && settings.googleBusinessUrl.trim()
      ? settings.googleBusinessUrl.trim()
      : `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodedAddress}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const ratingScore = settings.googleRatingScore || '5.0';
  const reviewsCount = settings.googleReviewsCount || 62;
  const siteHost =
    typeof window !== 'undefined' && window.location.host
      ? window.location.host
      : 'portaemporta.com.br';

  return (
    <section
      id="avaliacoes-e-localizacao"
      aria-label="Avaliações de clientes no Google e localização em Manaus"
      className="border-t border-stone-200 bg-[#FAFAFA] pt-14"
    >
      {/* PARTE 1: FAIXA DE AVALIAÇÕES DO GOOGLE */}
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Resumo EXCELENTE 5 Estrelas + Logo Google */}
          <div className="flex flex-col items-center justify-center text-center lg:col-span-3">
            <p className="font-display text-lg font-extrabold tracking-wide text-neutral-950 uppercase">
              EXCELENTE
            </p>
            <div className="mt-1.5 flex items-center gap-1" aria-label={`Nota ${ratingScore} de 5`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="h-5 w-5 fill-[#FBBC05] text-[#FBBC05]"
                />
              ))}
            </div>
            <p className="mt-1.5 text-xs text-neutral-600">
              Nota <strong className="text-neutral-950">{ratingScore}</strong> com base em{' '}
              <strong className="text-neutral-950">{reviewsCount} avaliações</strong>
            </p>

            {/* Google Wordmark Oficial Colorido */}
            <div className="mt-2 inline-flex items-center font-display text-2xl font-bold tracking-tight select-none">
              <span className="text-[#4285F4]">G</span>
              <span className="text-[#EA4335]">o</span>
              <span className="text-[#FBBC05]">o</span>
              <span className="text-[#4285F4]">g</span>
              <span className="text-[#34A853]">l</span>
              <span className="text-[#EA4335]">e</span>
            </div>

            <a
              href={mapsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:text-amber-800 hover:underline"
            >
              <span>Ver perfil no Google</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* Carrossel de Cards de Depoimentos Google */}
          <div className="relative flex items-center gap-2 lg:col-span-9">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Avaliação anterior"
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-300 bg-white text-neutral-600 shadow-xs transition-colors hover:border-amber-500 hover:text-neutral-950 sm:inline-flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-3">
              {visibleReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="flex h-full flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-xs transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold text-white ${rev.avatarBg}`}
                        >
                          {rev.initial}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-neutral-950">
                            {rev.author}
                          </p>
                          <p className="text-[11px] text-neutral-400">{rev.date}</p>
                        </div>
                      </div>
                      <GoogleGLogo className="h-4 w-4 shrink-0" />
                    </div>

                    <div className="mt-3 flex items-center gap-1">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-[#FBBC05] text-[#FBBC05]"
                          />
                        ))}
                      </div>
                      <VerifiedBadge />
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-neutral-700">
                      {rev.text}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Próxima avaliação"
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-300 bg-white text-neutral-600 shadow-xs transition-colors hover:border-amber-500 hover:text-neutral-950 sm:inline-flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Controles Mobile + Selo Verificado */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 sm:justify-end">
          <div className="flex items-center gap-1.5 sm:hidden">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 bg-white text-neutral-700"
              aria-label="Anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 bg-white text-neutral-700"
              aria-label="Próximo"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
            <span>Avaliações Verificadas · Google Business</span>
          </span>
        </div>
      </div>

      {/* PARTE 2: CARD "VENHA NOS CONHECER / ESTAMOS LOCALIZADOS EM MANAUS-AM" COM MAPA INTERATIVO */}
      <div className="relative pb-16">
        {/* Faixa sólida inferior na identidade #111111 para efeito arquitetônico igual ao modelo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-[#111111]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl sm:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              {/* Coluna Esquerda: Venha nos Conhecer + Endereço + Contatos */}
              <div className="space-y-4 lg:col-span-5">
                <span className="inline-block rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs">
                  Venha nos Conhecer
                </span>

                <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl leading-tight">
                  Estamos localizados{' '}
                  <span className="block text-emerald-700">em Manaus-AM</span>
                </h2>

                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Confira o mapa ao lado
                  </p>
                  <p className="flex items-start gap-2 text-sm font-medium text-neutral-800">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{address}</span>
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-stone-100 pt-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Contatos
                  </p>

                  <div className="space-y-2 text-xs text-neutral-700">
                    {settings.attendants.map((att) => (
                      <a
                        key={att.id}
                        href={`https://wa.me/${att.rawPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 font-mono font-semibold text-neutral-900 transition-colors hover:text-emerald-700"
                      >
                        <Phone className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>
                          {att.formattedPhone}{' '}
                          <span className="font-sans font-normal text-neutral-500">
                            ({att.label})
                          </span>
                        </span>
                      </a>
                    ))}

                    <a
                      href={`mailto:${settings.email}`}
                      className="flex items-center gap-2.5 text-neutral-700 transition-colors hover:text-amber-700"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{settings.email}</span>
                    </a>

                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-neutral-700 transition-colors hover:text-amber-700"
                    >
                      <Globe className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        {siteHost} · {settings.instagramHandle}
                      </span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Coluna Direita: Botão "Rota até o endereço" + Mapa Google Maps Interativo */}
              <div className="flex flex-col space-y-3 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                  <a
                    href={mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-500"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Rota até o endereço</span>
                  </a>
                </div>

                <div className="relative h-64 w-full overflow-hidden rounded-xl border border-stone-200 bg-stone-100 sm:h-72">
                  <iframe
                    title="Mapa de Localização PORTA EM PORTA em Manaus - AM"
                    src={mapsEmbedUrl}
                    width="100%"
                    height="100%"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
