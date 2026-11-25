import { QuoteDrawer } from './components/cart/QuoteDrawer';
import { WhatsAppFab } from './components/contato/WhatsAppFab';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { QuoteProvider } from './context/QuoteContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { StoreProvider } from './context/StoreContext';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminPage } from './pages/AdminPage';
import { CatalogPage } from './pages/CatalogPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProductPage } from './pages/ProductPage';

function AppShell() {
  const { pathname } = useRouter();

  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
    return <AdminLoginPage />;
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <AdminPage />;
  }

  let page = <HomePage />;
  if (pathname.startsWith('/catalogo')) {
    page = <CatalogPage />;
  } else if (pathname.startsWith('/produto/')) {
    const slug = pathname.replace('/produto/', '').replace(/\/+$/, '');
    page = <ProductPage slug={slug} />;
  } else if (pathname.startsWith('/contato')) {
    page = <ContactPage />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA]">
      <Header />
      <div className="flex-1">{page}</div>
      <Footer />
      <QuoteDrawer />
      <WhatsAppFab />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <StoreProvider>
        <QuoteProvider>
          <AppShell />
        </QuoteProvider>
      </StoreProvider>
    </RouterProvider>
  );
}
