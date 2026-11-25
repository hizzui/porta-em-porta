import { createClient, SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://tduwanumxrhyxgwgfdal.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRkdXdhbnVteHJoeXhnd2dmZGFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2MTIzMjgsImV4cCI6MjExMTE4ODMyOH0.cIKC4Ifjgb9GPfhrqgYT2S9M_JVbTPdT2rPo95oFYg8';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  DEFAULT_SUPABASE_URL;

const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  DEFAULT_SUPABASE_ANON_KEY;

export const STORAGE_BUCKET = 'porta-em-porta-media';

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'pep_supabase_auth_token',
  },
});

export async function uploadImageToStorage(
  file: File,
  folder: 'products' | 'banners' = 'products'
): Promise<{ url: string; error?: string }> {
  try {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const safeName = file.name
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40);

    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName || 'img'}.${ext || 'jpg'}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '31536000',
        upsert: true,
        contentType: file.type || 'image/jpeg',
      });

    if (uploadError) {
      return { url: '', error: uploadError.message };
    }

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
    return { url: data.publicUrl };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Falha ao enviar imagem para o Storage.';
    return { url: '', error: msg };
  }
}
