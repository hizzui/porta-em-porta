export interface WhatsAppAttendant {
  id: 'attendant-1' | 'attendant-2';
  label: string;
  formattedPhone: string;
  rawPhone: string;
  role: string;
}

export const STORE_CONFIG = {
  brandName: 'PORTA EM PORTA',
  sloganPrimary: 'Vem fazer seu projeto conosco!',
  sloganSecondary: 'Qualidade, Design e Confiança!',
  topBarNotice:
    'Atendimento & Vendas 100% via WhatsApp: Escolha suas portas ou peças no catálogo e envie seu orçamento direto para nossa equipe!',
  pillars: [
    { label: 'Portas de Correr', filterKey: 'PORTA_CORRER' },
    { label: 'Portas Pivotantes', filterKey: 'PORTA_PIVOTANTE' },
    { label: 'Instalação de Fechadura', filterKey: 'FECHADURA_DIGITAL_PUXADOR' },
    { label: 'Puxadores', filterKey: 'FECHADURA_DIGITAL_PUXADOR' },
    { label: 'Fechadura Digital', filterKey: 'FECHADURA_DIGITAL_PUXADOR' },
  ] as const,
  attendants: [
    {
      id: 'attendant-1',
      label: 'Atendente 1',
      formattedPhone: '(92) 99155-5350',
      rawPhone: '5592991555350',
      role: 'Consultor de Projetos & Portas',
    },
    {
      id: 'attendant-2',
      label: 'Atendente 2',
      formattedPhone: '(92) 99471-1412',
      rawPhone: '5592994711412',
      role: 'Fechaduras Digitais & Peças',
    },
  ] as WhatsAppAttendant[],
  instagram: {
    handle: '@portaemporta',
    url: 'https://instagram.com/portaemporta',
  },
  email: {
    address: 'contato@portaemporta.com.br',
    responseTime: 'Envie plantas baixas, medidas e listas de obra',
  },
  hours: {
    week: 'Segunda a Sexta: 08h00 às 18h00',
    saturday: 'Sábado: 08h00 às 13h00',
  },
};

export function getStoreOnlineStatus(): {
  isOnline: boolean;
  label: string;
} {
  const now = new Date();
  const manausTime = new Date(now.toLocaleString('en-US', { timeZone: 'America/Manaus' }));
  const day = manausTime.getDay();
  const decimal = manausTime.getHours() + manausTime.getMinutes() / 60;

  const isWeek = day >= 1 && day <= 5 && decimal >= 8 && decimal < 18;
  const isSat = day === 6 && decimal >= 8 && decimal < 13;

  if (isWeek || isSat) {
    return { isOnline: true, label: 'Online para Orçamentos' };
  }
  return { isOnline: false, label: 'Orçamento Rápido (Retorno às 08h)' };
}
