# PORTA EM PORTA — E-Commerce WhatsApp-First & Painel do Lojista

Plataforma web completa da **PORTA EM PORTA** (*"Vem fazer seu projeto conosco! Qualidade, Design e Confiança!"*) para configuração e orçamento via WhatsApp de **portas pivotantes, portas de correr, kits porta pronta montada, fechaduras digitais, puxadores, peças avulsas e serviço de instalação**, integrada a um **Painel Administrativo (`/admin`)** exclusivo do lojista com **Supabase (PostgreSQL + Auth + Storage)**.

---

## Arquitetura & Stack de Produção

- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Lucide React
- **Banco de Dados (Nuvem):** Supabase PostgreSQL com Row Level Security (RLS)
  - `products` — Catálogo completo, especificações técnicas, `kit_schema` e controle de estoque
  - `quotes` — Orçamentos capturados automaticamente da vitrine pública (`INSERT` público anônimo + trigger automático `trg_increment_quote_counts`, leitura/edição/exclusão restrita ao lojista autenticado)
  - `stock_movements` — Histórico auditável de entradas e saídas de estoque
  - `incoming_deliveries` — Agendamento de materiais a receber de fornecedores e cálculo de estoque projetado
  - `promotions` — Campanhas e selos promocionais sincronizados com os produtos
  - `store_settings` — Configurações dos 2 números de WhatsApp, textos da vitrine, dados fiscais do PDF A4 e e-mail do administrador (sem expor senhas no cliente)
- **Autenticação (`/admin/login`):** Supabase Auth (`signInWithPassword`, `onAuthStateChange`, `updateUser` para troca real de senha na aba Configurações)
- **Upload de Mídia:** Supabase Storage (bucket público otimizado `porta-em-porta-media` para fotos principais, galeria de produtos e banner da Home)
- **Roteamento SPA:** Configurado com fallback em `vercel.json` e `public/_redirects` para suportar acesso direto a `/catalogo`, `/produto/:slug`, `/contato`, `/admin/login` e `/admin`.

---

## Como Rodar Localmente

### 1. Pré-requisitos
- **Node.js** 20+ e **npm**

### 2. Instalação
```bash
npm install
```

### 3. Variáveis de Ambiente
Copie o arquivo `.env.example` para `.env.local` e preencha com as credenciais do seu projeto Supabase:
```bash
cp .env.example .env.local
```

Variáveis necessárias:
```env
VITE_SUPABASE_URL="https://tduwanumxrhyxgwgfdal.supabase.co"
VITE_SUPABASE_ANON_KEY="sua_chave_publica_anon_do_supabase"
```

### 4. Banco de Dados & Seed Inicial
O banco no Supabase já está provisionado e populado com os 10 produtos iniciais, 4 campanhas promocionais, movimentações de estoque, recebimentos agendados e configurações da loja. Para verificar a conexão e rodar o script de seed:
```bash
npm run seed
```

### 5. Executar em Desenvolvimento
```bash
npm run dev
```
Acesse `http://localhost:3000`.

### 6. Validar Tipagem e Build de Produção
```bash
npm run lint
npm run build
```

---

## Deploy em Produção (Vercel + GitHub)

1. Suba o repositório para o **GitHub**:
   ```bash
   git init
   git add .
   git commit -m "feat: production release with Supabase DB, Auth and Storage"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/porta-em-porta.git
   git push -u origin main
   ```
2. Na **Vercel**, clique em **Add New Project** e importe o repositório do GitHub.
3. Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Clique em **Deploy**. O arquivo `vercel.json` já garante que todas as rotas SPA (`/admin`, `/catalogo`, `/produto/...`) funcionem sem erro 404.
