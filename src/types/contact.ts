export type ContactTopicId =
  | 'TECHNICAL_GAP'
  | 'PROJECT_QUOTE'
  | 'SPARE_PARTS'
  | 'ORDER_TRACKING';

export interface ContactTopicOption {
  id: ContactTopicId;
  title: string;
  subtitle: string;
  recommendedChannel: 'WHATSAPP' | 'EMAIL';
  label: string;
}

export interface ContactFormState {
  topic: ContactTopicId;
  name: string;
  phone: string;
  email: string;
  cityState: string;
  doorCount: string;
  gapMeasurement: string;
  partReference: string;
  orderNumber: string;
  message: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}
