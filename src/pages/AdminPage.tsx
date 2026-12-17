import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Boxes,
  ClipboardList,
  Compass,
  DoorOpen,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Settings,
  Tag,
  X,
} from 'lucide-react';
import { AdminCatalogSection } from '../components/admin/AdminCatalogSection';
import { AdminDashboardSection } from '../components/admin/AdminDashboardSection';
import { AdminPromotionsSection } from '../components/admin/AdminPromotionsSection';
import { AdminQuotesSection } from '../components/admin/AdminQuotesSection';
import { AdminSettingsSection } from '../components/admin/AdminSettingsSection';
import { AdminStockSection } from '../components/admin/AdminStockSection';
import { HelpGuideDrawer } from '../components/admin/HelpGuideDrawer';
import { OnboardingTourModal } from '../components/admin/OnboardingTourModal';
import { useRouter } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import { AdminSectionId } from '../types/admin';

const NAV_ITEMS: {
  id: AdminSectionId;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Visão Geral', shortLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'catalog', label: 'Catálogo & Estoque', shortLabel: 'Catálogo', icon: DoorOpen },
  { id: 'quotes', label: 'Orçamentos & CRM', shortLabel: 'Orçamentos', icon: ClipboardList },
  { id: 'stock', label: 'Estoque & Recebimentos', shortLabel: 'Estoque', icon: Boxes },
  { id: 'promotions', label: 'Promoções & Combos', shortLabel: 'Promoções', icon: Tag },
  { id: 'settings', label: 'Configurações', shortLabel: 'Configurações', icon: Settings },
];

export function AdminPage() {
  const { navigate } = useRouter();
  const {
    isAuthenticated,
    isDemoMode,
    authLoading,
    logout,
    products,
    quotes,
    showTourModal,
    dismissTour,
    reopenTour,
  } = useStore();

  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [createProductTrigger, setCreateProductTrigger] = useState(0);
  const [createManualQuoteTrigger, setCreateManualQuoteTrigger] = useState(0);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/admin/login');
    }
  }, [authLoading, isAuthenticated, navigate]);

  if (authLoading || !isAuthenticated) {
    return null;
  }

  const newQuotesCount = quotes.filter((q) => q.status === 'NOVO').length;
  const lowStockCount = products.filter((p) => p.stockQuantity <= p.minStockAlert).length;

  const activeNav = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  const handleOpenNewProduct = () => {
    setActiveSection('catalog');
    setCreateProductTrigger((v) => v + 1);
  };

  const handleOpenNewManualQuote = () => {
    setActiveSection('quotes');
    setCreateManualQuoteTrigger((v) => v + 1);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#111111] text-white">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-neutral-800 px-5">
        <div>
          <p className="font-display text-base font-bold tracking-wider text-white">
            PORTA <span className="text-amber-500">EM</span> PORTA
          </p>
          <p className="text-[11px] font-medium text-neutral-400">
            Painel do Lojista
            {isDemoMode && (
              <span className="ml-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-400">
                DEMO
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Fechar menu lateral"
          className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation items */}
      <nav aria-label="Menu administrativo" className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const badge =
            item.id === 'quotes' && newQuotesCount > 0
              ? { count: newQuotesCount, tone: 'bg-emerald-600 text-white' }
              : item.id === 'stock' && lowStockCount > 0
              ? { count: lowStockCount, tone: 'bg-amber-500 text-neutral-950' }
              : null;

          return (
            <button
              key={item.id}
              type="button"
              data-tour={`nav-${item.id}`}
              onClick={() => {
                setActiveSection(item.id);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                active
                  ? 'bg-amber-500 text-neutral-950'
                  : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {badge && (
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                    active ? 'bg-neutral-950 text-amber-400' : badge.tone
                  }`}
                >
                  {badge.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom quick link & logout */}
      <div className="space-y-2 border-t border-neutral-800 p-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex w-full items-center justify-between rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-xs font-semibold text-neutral-200 transition-colors hover:border-amber-500/50 hover:text-amber-400"
        >
          <span>Ver Loja Online</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-neutral-400 transition-colors hover:bg-neutral-900 hover:text-red-400"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sair do Painel</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-neutral-900">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 border-r border-neutral-800 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu do Painel Administrativo"
          className="no-print fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs lg:hidden"
        >
          <div className="h-full w-72 max-w-[85vw] shadow-2xl">{SidebarContent}</div>
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setSidebarOpen(false)}
            className="flex-1"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-stone-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menu lateral"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-300 bg-white text-neutral-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                Gestão PORTA EM PORTA
              </p>
              <p className="truncate font-display text-sm font-bold text-neutral-950">
                {activeNav.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={reopenTour}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 transition-colors hover:border-amber-500 hover:text-amber-800 whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span className="hidden sm:inline">Tutorial Guiado</span>
              <span className="sm:hidden">Tutorial</span>
            </button>

            <button
              type="button"
              data-tour="btn-help"
              onClick={() => setHelpOpen(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-100 whitespace-nowrap"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span className="hidden md:inline">Precisa de Ajuda?</span>
              <span className="md:hidden">Ajuda</span>
            </button>

            <button
              type="button"
              data-tour="btn-storefront"
              onClick={() => navigate('/')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 whitespace-nowrap"
            >
              <span className="hidden sm:inline">Ver Loja Online</span>
              <span className="sm:hidden">Loja</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            </button>
          </div>
        </header>

        {/* Active Section */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {activeSection === 'dashboard' && (
              <AdminDashboardSection
                onOpenNewProduct={handleOpenNewProduct}
                onOpenNewManualQuote={handleOpenNewManualQuote}
                onGoToSection={setActiveSection}
              />
            )}
            {activeSection === 'catalog' && (
              <AdminCatalogSection externalCreateTrigger={createProductTrigger} />
            )}
            {activeSection === 'quotes' && (
              <AdminQuotesSection externalManualTrigger={createManualQuoteTrigger} />
            )}
            {activeSection === 'stock' && <AdminStockSection />}
            {activeSection === 'promotions' && <AdminPromotionsSection />}
            {activeSection === 'settings' && <AdminSettingsSection />}
          </div>
        </main>
      </div>

      {/* Tutorial Guiado com Seta Apontando para Cada Funcionalidade */}
      <OnboardingTourModal
        open={showTourModal}
        onClose={dismissTour}
        onNavigateSection={setActiveSection}
        onSetSidebarOpen={setSidebarOpen}
      />

      {/* Contextual Help Guide Drawer */}
      <HelpGuideDrawer
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        onRestartTour={reopenTour}
      />
    </div>
  );
}
