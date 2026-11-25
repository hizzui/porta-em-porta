import { FaqItem } from '../types/contact';

export const TRIAGE_INTERESTS = [
  'Porta Pivotante / de Correr',
  'Fechadura Digital / Puxador',
  'Instalação de Fechadura',
  'Peças Avulsas (Folha, Batente, Guarnição)',
] as const;

export const TECHNICAL_FAQ: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Atendimento WhatsApp',
    question: 'Como funciona a compra pelo site da PORTA EM PORTA?',
    answer:
      'Você escolhe ou configura suas portas, fechaduras digitais, puxadores e serviços aqui no catálogo e envia sua lista para um dos nossos dois WhatsApps oficiais: (92) 99155-5350 ou (92) 99471-1412. Não há pagamento online — todo fechamento, prazo de entrega e agendamento de instalação é combinado diretamente com nosso consultor.',
  },
  {
    id: 'faq-2',
    category: 'Medição',
    question: 'Qual a folga necessária na alvenaria para instalar o Kit Porta Montada?',
    answer:
      'Recomendamos deixar de 6 a 8 cm a mais na largura e 5 cm na altura em relação à medida da folha. Exemplo: uma porta de 80 × 210 cm exige um vão acabado entre 86 × 215 cm e 88 × 215 cm.',
  },
  {
    id: 'faq-3',
    category: 'Fechadura Digital',
    question: 'Vocês também fazem a instalação da Fechadura Digital?',
    answer:
      'Sim! Na PORTA EM PORTA você pode adquirir a fechadura digital já instalada em uma porta nova do kit ou contratar nosso serviço técnico avulso de instalação em portas já existentes na sua residência ou escritório.',
  },
  {
    id: 'faq-4',
    category: 'Abertura',
    question: 'Como saber se a porta abre para a Direita ou Esquerda?',
    answer:
      'Posicione-se do lado de fora do ambiente (empurrando a porta para entrar). Se as dobradiças ou pivô estiverem à sua direita, é Direita; à sua esquerda, é Esquerda. No nosso configurador exibimos o diagrama em planta baixa na hora.',
  },
];
