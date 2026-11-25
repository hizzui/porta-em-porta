import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { STORE_CONFIG } from '../src/data/storeConfig';

dotenv.config({ path: '.env.local' });
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://tduwanumxrhyxgwgfdal.supabase.co';
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  '';

if (!supabaseKey) {
  console.error('Defina VITE_SUPABASE_ANON_KEY ou SUPABASE_SERVICE_ROLE_KEY no arquivo .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runSeed() {
  console.log('Iniciando verificação/seed do banco PORTA EM PORTA no Supabase...');

  const { data: existingSettings, error: settingsErr } = await supabase
    .from('store_settings')
    .select('id')
    .eq('id', 1)
    .maybeSingle();

  if (settingsErr) {
    console.error('Erro ao conectar na tabela store_settings:', settingsErr.message);
    process.exit(1);
  }

  if (!existingSettings) {
    console.log('Inserindo configurações iniciais em store_settings...');
    await supabase.from('store_settings').insert({
      id: 1,
      attendants: STORE_CONFIG.attendants,
      primary_attendant_index: 0,
      alternate_distribution: false,
      top_bar_notice: STORE_CONFIG.topBarNotice,
      hero_card_kicker: 'Projeto & Acabamento',
      hero_card_title: 'Portas Pivotantes, Correr & Fechaduras Digitais',
      hero_card_image: '',
      hours_week: STORE_CONFIG.hours.week,
      hours_saturday: STORE_CONFIG.hours.saturday,
      cnpj: '42.819.304/0001-58',
      physical_address: 'Av. Djalma Batista, 1840 — Chapada, Manaus - AM',
      instagram_handle: STORE_CONFIG.instagram.handle,
      instagram_url: STORE_CONFIG.instagram.url,
      email: STORE_CONFIG.email.address,
      warranty_terms:
        'Garantia de 1 ano contra defeitos de fabricação em ferragens/fechaduras digitais e 90 dias nos serviços de instalação.',
      payment_terms:
        'Pagamento facilitado via PIX (5% de desconto à vista) ou cartão de crédito em até 10x. Orçamento válido por 7 dias úteis.',
      admin_email: 'admin@portaemporta.com.br',
    });
  }

  const { count } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });

  console.log(`Produtos ativos no banco Supabase: ${count ?? 0}`);
  console.log('Seed verificado com sucesso!');
}

runSeed().catch((err) => {
  console.error('Falha no seed:', err);
  process.exit(1);
});
