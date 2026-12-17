import { Instagram, Mail, MessageCircle } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useStore } from '../../context/StoreContext';
import { STORE_CONFIG } from '../../data/storeConfig';

export function Footer() {
  const { navigate, resolveHref } = useRouter();
  const { settings } = useStore();

  const handleLink = (e: React.MouseEvent, to: string) => {
    e.preventDefault();
    navigate(to);
  };

  return (
    <footer className="border-t border-neutral-800 bg-[#111111] text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="font-display text-lg font-bold tracking-wider text-white">
              PORTA <span className="text-amber-500">EM</span> PORTA
            </span>
            <p className="mt-2 text-sm font-medium text-amber-400">
              {STORE_CONFIG.sloganPrimary}
            </p>
            <p className="mt-1 text-xs text-neutral-400">{STORE_CONFIG.sloganSecondary}</p>
            <p className="mt-3 text-xs leading-relaxed text-neutral-400">
              Atendimento e vendas 100% via WhatsApp para portas pivotantes, portas de correr,
              fechaduras digitais, puxadores e instalação especializada.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Soluções & Catálogo
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href={resolveHref('/catalogo?filtro=PORTA_PIVOTANTE')}
                  onClick={(e) => handleLink(e, '/catalogo?filtro=PORTA_PIVOTANTE')}
                  className="hover:text-amber-400 hover:underline"
                >
                  Portas Pivotantes
                </a>
              </li>
              <li>
                <a
                  href={resolveHref('/catalogo?filtro=PORTA_CORRER')}
                  onClick={(e) => handleLink(e, '/catalogo?filtro=PORTA_CORRER')}
                  className="hover:text-amber-400 hover:underline"
                >
                  Portas de Correr
                </a>
              </li>
              <li>
                <a
                  href={resolveHref('/catalogo?filtro=KIT_MONTADO')}
                  onClick={(e) => handleLink(e, '/catalogo?filtro=KIT_MONTADO')}
                  className="hover:text-amber-400 hover:underline"
                >
                  Kits Porta Montada
                </a>
              </li>
              <li>
                <a
                  href={resolveHref('/catalogo?filtro=FECHADURA_DIGITAL_PUXADOR')}
                  onClick={(e) => handleLink(e, '/catalogo?filtro=FECHADURA_DIGITAL_PUXADOR')}
                  className="hover:text-amber-400 hover:underline"
                >
                  Fechaduras Digitais & Puxadores
                </a>
              </li>
              <li>
                <a
                  href={resolveHref('/catalogo?filtro=PECA_AVULSA')}
                  onClick={(e) => handleLink(e, '/catalogo?filtro=PECA_AVULSA')}
                  className="hover:text-amber-400 hover:underline"
                >
                  Peças Avulsas
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              WhatsApp Oficial
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {settings.attendants.map((att) => (
                <li key={att.id}>
                  <a
                    href={`https://wa.me/${att.rawPhone}?text=${encodeURIComponent(
                      `Olá! Vim pelo site ${STORE_CONFIG.brandName} e gostaria de atendimento.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-emerald-400 hover:text-emerald-300"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>{att.formattedPhone}</span>
                  </a>
                  <p className="text-xs text-neutral-400">{att.role}</p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Canais Digitais & Horário
            </h3>
            <div className="mt-3 space-y-2.5 text-sm">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-neutral-300 hover:text-amber-400"
              >
                <Instagram className="h-4 w-4 shrink-0 text-amber-500" />
                <span>{settings.instagramHandle}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2 text-neutral-300 hover:text-amber-400"
              >
                <Mail className="h-4 w-4 shrink-0 text-amber-500" />
                <span className="break-all text-xs">{settings.email}</span>
              </a>
              <div className="pt-2 text-xs text-neutral-400">
                <p>{settings.hoursWeek}</p>
                <p>{settings.hoursSaturday}</p>
              </div>
              <a
                href={resolveHref('/contato')}
                onClick={(e) => handleLink(e, '/contato')}
                className="inline-block pt-1 text-xs font-semibold text-amber-400 hover:underline"
              >
                Ir para Central de Atendimento →
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-neutral-800 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {STORE_CONFIG.brandName}. {STORE_CONFIG.sloganSecondary}
          </p>
          <p>Orçamentos e fechamento 100% personalizados via WhatsApp.</p>
        </div>
      </div>
    </footer>
  );
}
