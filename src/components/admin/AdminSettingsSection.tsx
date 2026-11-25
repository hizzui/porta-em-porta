import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  MessageCircle,
  Save,
  Store,
  Upload,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { uploadImageToStorage } from '../../lib/supabase';
import { StoreSettings } from '../../types/admin';
import { TooltipHelp } from './TooltipHelp';

function digitsOnly(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '5592991555350';
  return digits.startsWith('55') ? digits : `55${digits}`;
}

export function AdminSettingsSection() {
  const { settings, updateSettings, updateAdminCredentials } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    setSavedNotice(null);

    if (newPassword.trim()) {
      if (newPassword.trim().length < 6) {
        setErrorNotice('A nova senha do painel deve ter pelo menos 6 caracteres.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorNotice('A confirmação de senha não confere com a nova senha digitada.');
        return;
      }
    }

    setSaving(true);
    try {
      const cleaned: StoreSettings = {
        ...form,
        adminPassword: '',
        attendants: [
          {
            ...form.attendants[0],
            rawPhone: digitsOnly(form.attendants[0].formattedPhone),
          },
          {
            ...form.attendants[1],
            rawPhone: digitsOnly(form.attendants[1].formattedPhone),
          },
        ],
      };

      updateSettings(cleaned);
      setForm(cleaned);

      if (newPassword.trim() || form.adminEmail.trim() !== settings.adminEmail.trim()) {
        const credRes = await updateAdminCredentials(
          form.adminEmail.trim(),
          newPassword.trim() || undefined
        );
        if (!credRes.ok) {
          setErrorNotice(credRes.error ?? 'Erro ao atualizar credenciais no Supabase Auth.');
          return;
        }
        setNewPassword('');
        setConfirmPassword('');
        setSavedNotice(
          'Configurações da vitrine e credenciais de acesso atualizadas com sucesso no Supabase!'
        );
      } else {
        setSavedNotice(
          'Configurações salvas no banco de dados e aplicadas na vitrine pública da PORTA EM PORTA!'
        );
      }

      setTimeout(() => setSavedNotice(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorNotice(null);
    setUploadingBanner(true);
    try {
      const res = await uploadImageToStorage(file, 'banners');
      if (res.error || !res.url) {
        setErrorNotice(`Falha no upload para o Storage: ${res.error ?? 'Erro desconhecido'}`);
        return;
      }
      setForm((prev) => ({ ...prev, heroCardImage: res.url }));
    } finally {
      setUploadingBanner(false);
      e.target.value = '';
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-950">
            Configurações da Vitrine, WhatsApp & Acesso
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Todas as alterações salvas aqui atualizam imediatamente o site público e o PDF de
            orçamento.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploadingBanner}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-neutral-950 transition-colors hover:bg-amber-400 whitespace-nowrap disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? 'Salvando...' : 'Salvar Configurações'}</span>
        </button>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* 1. Números de Atendimento WhatsApp */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <MessageCircle className="h-4 w-4 text-emerald-600" />
          <h2 className="font-display text-sm font-semibold text-neutral-950">
            1. Números de Atendimento WhatsApp
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {form.attendants.map((att, idx) => (
            <div key={att.id} className="space-y-3 rounded-lg border border-stone-200 bg-[#FAFAFA] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                WhatsApp {idx + 1}
              </p>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Nome / Rótulo do Atendente
                </label>
                <input
                  type="text"
                  value={att.label}
                  onChange={(e) => {
                    const next = [...form.attendants] as StoreSettings['attendants'];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setForm({ ...form, attendants: next });
                  }}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Número (com DDD)
                </label>
                <input
                  type="text"
                  value={att.formattedPhone}
                  onChange={(e) => {
                    const next = [...form.attendants] as StoreSettings['attendants'];
                    next[idx] = { ...next[idx], formattedPhone: e.target.value };
                    setForm({ ...form, attendants: next });
                  }}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-amber-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Especialidade exibida no site
                </label>
                <input
                  type="text"
                  value={att.role}
                  onChange={(e) => {
                    const next = [...form.attendants] as StoreSettings['attendants'];
                    next[idx] = { ...next[idx], role: e.target.value };
                    setForm({ ...form, attendants: next });
                  }}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-600"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Número Principal Padrão
            </label>
            <select
              value={form.primaryAttendantIndex}
              onChange={(e) =>
                setForm({ ...form, primaryAttendantIndex: Number(e.target.value) as 0 | 1 })
              }
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-600"
            >
              <option value={0}>
                Atendente 1 ({form.attendants[0].formattedPhone})
              </option>
              <option value={1}>
                Atendente 2 ({form.attendants[1].formattedPhone})
              </option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 bg-[#FAFAFA] px-4 py-3">
            <span className="text-xs font-semibold text-neutral-900">
              Ativar Distribuição Alternada entre os 2 números
              <TooltipHelp text="Quando ativado, o botão rápido 'Pedir no WhatsApp' nos cards alterna automaticamente entre o Atendente 1 e o Atendente 2 para equilibrar o atendimento da equipe." />
            </span>
            <input
              type="checkbox"
              checked={form.alternateDistribution}
              onChange={(e) => setForm({ ...form, alternateDistribution: e.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>
        </div>
      </section>

      {/* 2. Textos e Banners da Home */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <Store className="h-4 w-4 text-amber-600" />
          <h2 className="font-display text-sm font-semibold text-neutral-950">
            2. Textos, Banners da Home & Horários
          </h2>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Faixa de Aviso Superior (Top Bar)
          </label>
          <input
            type="text"
            value={form.topBarNotice}
            onChange={(e) => setForm({ ...form, topBarNotice: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Subtítulo do Card Principal (Hero Direita)
            </label>
            <input
              type="text"
              value={form.heroCardKicker}
              onChange={(e) => setForm({ ...form, heroCardKicker: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Título do Card Principal (Hero Direita)
            </label>
            <input
              type="text"
              value={form.heroCardTitle}
              onChange={(e) => setForm({ ...form, heroCardTitle: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-8">
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Foto do Card Principal (Hero Direita — URL Pública)
            </label>
            <input
              type="text"
              value={form.heroCardImage}
              onChange={(e) => setForm({ ...form, heroCardImage: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-stone-300 bg-[#FAFAFA] px-3 py-2 text-xs font-semibold text-neutral-800 hover:border-amber-600">
              {uploadingBanner ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-700" />
                  <span>Enviando ao Storage...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 text-amber-700" />
                  <span>Trocar Foto (Storage)</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                disabled={uploadingBanner}
                onChange={handleHeroImageUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Horário (Segunda a Sexta)
            </label>
            <input
              type="text"
              value={form.hoursWeek}
              onChange={(e) => setForm({ ...form, hoursWeek: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Horário (Sábado)
            </label>
            <input
              type="text"
              value={form.hoursSaturday}
              onChange={(e) => setForm({ ...form, hoursSaturday: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
        </div>
      </section>

      {/* 3. Dados da Loja para o PDF de Orçamento */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="border-b border-stone-100 pb-3 font-display text-sm font-semibold text-neutral-950">
          3. Dados da Loja (Rodapé & PDF de Orçamento)
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">CNPJ</label>
            <input
              type="text"
              value={form.cnpj}
              onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Endereço Físico
            </label>
            <input
              type="text"
              value={form.physicalAddress}
              onChange={(e) => setForm({ ...form, physicalAddress: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">Instagram</label>
            <input
              type="text"
              value={form.instagramHandle}
              onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              E-mail Corporativo
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Link do Perfil da Empresa no Google Maps / Google Business (Opcional)
              <TooltipHelp text="Quando cadastrar a loja no Google Meu Negócio (business.google.com), cole o link aqui. Se deixar em branco, o site gera a rota no Google Maps automaticamente usando o Endereço Físico acima." />
            </label>
            <input
              type="url"
              value={form.googleBusinessUrl ?? ''}
              onChange={(e) => setForm({ ...form, googleBusinessUrl: e.target.value })}
              placeholder="https://g.page/r/..."
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Nota Google (Ex: 5.0)
            </label>
            <input
              type="text"
              value={form.googleRatingScore ?? '5.0'}
              onChange={(e) => setForm({ ...form, googleRatingScore: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Total de Avaliações
            </label>
            <input
              type="number"
              min="1"
              value={form.googleReviewsCount ?? 62}
              onChange={(e) =>
                setForm({
                  ...form,
                  googleReviewsCount: Math.max(1, parseInt(e.target.value, 10) || 62),
                })
              }
              className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm outline-none focus:border-amber-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Condições Padrão de Pagamento (PDF)
            </label>
            <textarea
              rows={2}
              value={form.paymentTerms}
              onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Condições Padrão de Garantia / Entrega (PDF)
            </label>
            <textarea
              rows={2}
              value={form.warrantyTerms}
              onChange={(e) => setForm({ ...form, warrantyTerms: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs outline-none focus:border-amber-600"
            />
          </div>
        </div>
      </section>

      {/* 4. Credenciais do Lojista (Supabase Auth Real) */}
      <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <Lock className="h-4 w-4 text-amber-600" />
          <h2 className="font-display text-sm font-semibold text-neutral-950">
            4. Credenciais de Acesso do Lojista (Supabase Auth)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              E-mail de Login do Painel
            </label>
            <input
              type="email"
              value={form.adminEmail}
              onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Nova Senha do Painel (deixe em branco p/ manter)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Confirmar Nova Senha
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a nova senha"
              autoComplete="new-password"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
        </div>
      </section>
    </form>
  );
}
