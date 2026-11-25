import { OPENING_DIRECTION_LABELS } from '../data/products';
import { WhatsAppAttendant } from '../data/storeConfig';
import { ComponentVariant, KitConfiguration, Product, QuoteItem } from '../types/product';
import { formatBRL } from './format';

export const LOCK_INSTALLATION_SERVICE_ESTIMATE = 280;

export function buildSingleProductWhatsappUrl(
  attendant: WhatsAppAttendant,
  params: {
    product: Product;
    quantity: number;
    estimatedUnitPrice: number;
    kitConfiguration?: KitConfiguration;
    selectedVariant?: ComponentVariant;
    customerName?: string;
    customerNeighborhood?: string;
  }
): string {
  const {
    product,
    quantity,
    estimatedUnitPrice,
    kitConfiguration,
    selectedVariant,
    customerName,
    customerNeighborhood,
  } = params;

  const lines: string[] = [
    '*PORTA EM PORTA — Orçamento de Item*',
    `Olá! Vim pelo site e gostaria de fechar/consultar este item:`,
    '',
    `*Produto:* ${product.name}`,
    `*Código:* ${product.sku} | *Qtd:* ${quantity}x`,
  ];

  if (kitConfiguration) {
    lines.push(
      `*Medida da Folha:* ${kitConfiguration.dimension.label}`,
      `*Lado de Abertura:* ${OPENING_DIRECTION_LABELS[kitConfiguration.openingDirection]}`,
      `*Acabamento:* ${kitConfiguration.finish.label}`,
      `*Batente/Caixonete:* ${kitConfiguration.frameOption.label}`,
      `*Guarnição/Alisar:* ${kitConfiguration.trimOption.label}`,
      `*Ferragens / Fechadura:* ${kitConfiguration.hardwareOption.label}`
    );
    if (kitConfiguration.includeLockInstallation) {
      lines.push(`*Serviço Adicional:* Instalação de Fechadura inclusa`);
    }
  } else if (selectedVariant) {
    lines.push(`*Especificação:* ${selectedVariant.attributeName}: ${selectedVariant.label}`);
  }

  if (product.priceOnRequest) {
    lines.push(`*Valor:* Sob consulta (projeto personalizado)`);
  } else {
    lines.push(`*Valor Estimado:* ${formatBRL(estimatedUnitPrice * quantity)}`);
  }

  if (customerName?.trim() || customerNeighborhood?.trim()) {
    lines.push('');
    if (customerName?.trim()) lines.push(`*Cliente:* ${customerName.trim()}`);
    if (customerNeighborhood?.trim()) lines.push(`*Bairro/Cidade:* ${customerNeighborhood.trim()}`);
  }

  lines.push('', 'Aguardo atendimento para fechamento e prazo de entrega/instalação.');

  return `https://wa.me/${attendant.rawPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildQuoteListWhatsappUrl(
  attendant: WhatsAppAttendant,
  items: QuoteItem[],
  customer?: { name?: string; neighborhood?: string }
): string {
  const lines: string[] = [
    '*PORTA EM PORTA — Lista de Orçamento Completa*',
    'Olá! Montei minha lista no site e gostaria de finalizar o pedido com vocês:',
    '',
  ];

  let totalEstimated = 0;
  let hasConsultItem = false;

  items.forEach((item, index) => {
    const subtotal = item.estimatedUnitPrice * item.quantity;
    if (item.product.priceOnRequest) {
      hasConsultItem = true;
    } else {
      totalEstimated += subtotal;
    }

    lines.push(
      `*${index + 1}. ${item.product.name}* (${item.quantity}x)`,
      `   SKU: ${item.product.sku}`
    );

    if (item.kitConfiguration) {
      const k = item.kitConfiguration;
      lines.push(
        `   • Medida: ${k.dimension.label}`,
        `   • Abertura: ${OPENING_DIRECTION_LABELS[k.openingDirection]}`,
        `   • Acabamento: ${k.finish.label}`,
        `   • Batente: ${k.frameOption.label}`,
        `   • Guarnição: ${k.trimOption.label}`,
        `   • Ferragens: ${k.hardwareOption.label}`
      );
      if (k.includeLockInstallation) {
        lines.push(`   • Adicional: Serviço de Instalação de Fechadura`);
      }
    } else if (item.selectedVariant) {
      lines.push(`   • Opção: ${item.selectedVariant.attributeName} — ${item.selectedVariant.label}`);
    }

    lines.push(
      `   • Estimado: ${
        item.product.priceOnRequest ? 'Sob consulta' : formatBRL(subtotal)
      }`,
      ''
    );
  });

  if (totalEstimated > 0) {
    lines.push(
      `*Total Estimado da Lista:* ${formatBRL(totalEstimated)}${
        hasConsultItem ? ' (+ itens sob consulta)' : ''
      }`
    );
  } else {
    lines.push(`*Valor Total:* Sob consulta técnica`);
  }

  if (customer?.name?.trim() || customer?.neighborhood?.trim()) {
    lines.push('');
    if (customer.name?.trim()) lines.push(`*Nome:* ${customer.name.trim()}`);
    if (customer.neighborhood?.trim()) lines.push(`*Bairro/Cidade:* ${customer.neighborhood.trim()}`);
  }

  lines.push('', 'Podemos confirmar disponibilidade, frete e condições de pagamento?');

  return `https://wa.me/${attendant.rawPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildContactTriageWhatsappUrl(
  attendant: WhatsAppAttendant,
  payload: {
    name: string;
    interest: string;
    neighborhood?: string;
    details: string;
  }
): string {
  const lines = [
    '*PORTA EM PORTA — Solicitação de Atendimento*',
    `*Interesse:* ${payload.interest}`,
    payload.name.trim() ? `*Nome:* ${payload.name.trim()}` : null,
    payload.neighborhood?.trim() ? `*Bairro/Cidade:* ${payload.neighborhood.trim()}` : null,
    payload.details.trim() ? `*Medidas / Dúvida:* ${payload.details.trim()}` : null,
    '',
    'Vem fazer seu projeto conosco — aguardo retorno!',
  ].filter(Boolean);

  return `https://wa.me/${attendant.rawPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
