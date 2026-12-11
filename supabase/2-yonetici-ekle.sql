-- =====================================================================
-- VYCTORY CMS — İlk yöneticiyi tanımlama
-- ÖNCE: Supabase → Authentication → Users → "Add user" → "Create new user"
--       ile kendi e-postanızı ve güçlü bir şifre girip kullanıcıyı oluşturun
--       ("Auto Confirm User" kutusu işaretli olsun).
-- SONRA: Aşağıdaki e-posta adresini kendi adresinizle değiştirip RUN deyin.
-- =====================================================================

insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('BURAYA-EPOSTANIZI-YAZIN@ornek.com')
on conflict (user_id) do nothing;

-- Kontrol: aşağıdaki sorgu e-postanızı göstermelidir.
select u.email, a.created_at as yonetici_olma_tarihi
from public.admins a join auth.users u on u.id = a.user_id;
