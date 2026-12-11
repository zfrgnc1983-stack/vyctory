/* VYCTORY CMS — Supabase bağlantı ayarları
   ------------------------------------------------------------------
   Supabase panelinde: Project Settings → API Keys (veya "Connect" düğmesi)
   1) url : "Project URL"            örnek: https://abcdefghijkl.supabase.co
   2) key : "Publishable key" (sb_publishable_...) ya da eski adıyla "anon public" anahtarı

   Bu iki değer tarayıcıda görünmek ÜZERE tasarlanmıştır; GitHub'a yüklemek güvenlidir.
   Güvenliği veritabanındaki RLS kuralları sağlar.

   !!! "service_role" / "secret" anahtarını ASLA buraya yazmayın. !!!
   ------------------------------------------------------------------ */
window.VY_CMS = {
  url: '',
  key: '',
  bucket: 'vyctory'
};
