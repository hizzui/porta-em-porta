import { useState } from 'react';
import { ClipboardList, Lock, Menu, MessageCircle, X } from 'lucide-react';
import { useQuote } from '../../context/QuoteContext';
import { useRouter } from '../../context/RouterContext';
import { useStore } from '../../context/StoreContext';
import { STORE_CONFIG } from '../../data/storeConfig';

const NAV_LINKS = [
  { label: 'Catálogo', href: '/catalogo' },
  { label: 'Portas Montadas', href: '/catalogo?filtro=KIT_MONTADO' },
  { label: 'Peças & Fechaduras', href: '/catalogo?filtro=FECHADURA_DIGITAL_PUXADOR' },
  { label: 'Contato', href: '/contato' },
];

export function Header() {
  const { pathname, search, navigate, resolveHref } = useRouter();
  const { getTotalItems, openDrawer } = useQuote();
  const { settings, isAuthenticated } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalItems = getTotalItems();
  const adminHref = isAuthenticated ? '/admin' : '/admin/login';

  const isActive = (href: string) => {
    const current = `${pathname}${search}`;
    if (href === '/catalogo') return pathname === '/catalogo' && !search.includes('filtro=');
    return current === href || pathname === href;
  };

  const handleLinkClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(href);
  };

  const noticeText = settings.topBarNotice;
  const colonIdx = noticeText.indexOf(':');
  const noticeHighlight = colonIdx > -1 ? noticeText.slice(0, colonIdx + 1) : '';
  const noticeRest = colonIdx > -1 ? noticeText.slice(colonIdx + 1) : noticeText;

  return (
    <div className="sticky top-0 z-40">
      {/* Top Bar de Aviso 100% WhatsApp */}
      <div className="border-b border-neutral-800 bg-neutral-950 px-4 py-1.5 text-xs text-neutral-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="truncate font-medium">
            {noticeHighlight && <span className="text-amber-400">{noticeHighlight}</span>}
            {noticeRest}
          </p>
          <div className="flex items-center gap-3 shrink-0">
            {settings.attendants.map((att, idx) => (
              <a
                key={att.id}
                href={`https://wa.me/${att.rawPhone}?text=${encodeURIComponent(
                  `Olá! Vim pelo site ${STORE_CONFIG.brandName} e gostaria de fazer um orçamento.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 whitespace-nowrap"
              >
                <MessageCircle className="h-3 w-3 shrink-0" />
                <span>{att.formattedPhone}</span>
                {idx === 0 && <span className="ml-2 text-neutral-600 hidden sm:inline">|</span>}
              </a>
            ))}

            <a
              href={resolveHref(adminHref)}
              onClick={(e) => handleLinkClick(e, adminHref)}
              className="ml-1 inline-flex items-center gap-1 rounded-md border border-neutral-700/80 px-2 py-0.5 text-[11px] font-medium text-neutral-400 transition-colors hover:border-neutral-500 hover:text-neutral-100 whitespace-nowrap shrink-0"
            >
              <Lock className="h-3 w-3 shrink-0" />
              <span>Área do Lojista</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Dark Charcoal Header */}
      <header className="border-b border-neutral-800 bg-[#111111] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href={resolveHref('/')}
            onClick={(e) => handleLinkClick(e, '/')}
            className="font-display text-lg font-bold tracking-wider text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
          >
            PORTA <span className="text-amber-500">EM</span> PORTA
          </a>

          {/* Zone 2: Nav Links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-300"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <a
                  key={link.href}
                  href={resolveHref(link.href)}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'font-semibold text-amber-400 underline decoration-amber-500 decoration-2 underline-offset-6'
                      : 'hover:text-white hover:underline hover:decoration-neutral-500 hover:underline-offset-6'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Lista de Orçamento Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Abrir Lista de Orçamento (${totalItems} itens)`}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
            >
              <ClipboardList className="h-4 w-4 shrink-0" />
              <span>Lista de Orçamento</span>
              <span className="rounded bg-black/25 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-900 text-white md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Panel */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navegação mobile"
            className="border-t border-neutral-800 bg-neutral-950 px-4 py-3 md:hidden"
          >
            <div className="flex flex-col divide-y divide-neutral-800">
              <a
                href={resolveHref('/')}
                onClick={(e) => handleLinkClick(e, '/')}
                className="py-3 text-sm font-medium text-neutral-200"
              >
                Início
              </a>
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <a
                    key={link.href}
                    href={resolveHref(link.href)}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`py-3 text-sm font-medium ${
                      active ? 'font-semibold text-amber-400' : 'text-neutral-200'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
              <a
                href={resolveHref(adminHref)}
                onClick={(e) => handleLinkClick(e, adminHref)}
                className="flex items-center gap-2 py-3 text-xs font-medium text-neutral-400 hover:text-white"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Área do Lojista</span>
              </a>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
