# VYCTORY Yönetim Paneli — Kurulum Kılavuzu

Bu kılavuz, yazılım bilgisi gerektirmeden adım adım ilerlemek için hazırlandı. Kurulum yalnızca bir kez yapılır, toplam **20–30 dakika** sürer.
Kurulumdan sonra yeni içerik eklemek için: **site-adresiniz/admin/** → giriş → dosyayı sürükle → **YAYINLA**.

> **Ücret:** Kurulumun hiçbir adımı ücretli değildir; kredi kartı istenmez. Supabase'in ücretsiz planı yeterlidir.
> Ücretli bir yükseltme (Pro, aylık 25 $) yalnızca ileride siz isterseniz söz konusu olur. Bkz. bölüm 11.

---

## 0. Pakette neler var?

| Dosya / klasör | Ne işe yarar |
|---|---|
| `index.html`, `css/`, `js/`, `assets/` | VYCTORY V3 sitesi. Mevcut tüm bölümler korunmuştur. |
| `admin/` | Yönetim paneli (`/admin/` adresi). |
| `js/cms-config.js` | **Sizin dolduracağınız tek dosya:** Supabase adresi ve herkese açık anahtar. |
| `js/cms.js`, `css/cms.css` | Yayınladığınız içerikleri The Archive bölümüne ekleyen kod. |
| `supabase/1-kurulum.sql` | Veritabanı, güvenlik kuralları ve dosya alanı kurulumu. |
| `supabase/2-yonetici-ekle.sql` | Sizi yönetici olarak tanımlar. |

Değişiklik öncesi sitenin tam yedeği ayrı bir dosyadır: `VYCTORY-V3-yedek-2026-12-04.zip`. Bu dosyayı saklayın.

---

## 1. Supabase projesini oluşturun

1. **https://supabase.com** adresine gidin → **Start your project** → GitHub hesabınızla veya e-postayla kaydolun.
2. **New project** düğmesine basın:
   - **Name:** `vyctory`
   - **Database Password:** **Generate a password** ile güçlü bir şifre oluşturun ve bir yere kaydedin. (Panel girişinde bu şifre kullanılmaz; yalnızca acil durumlar için gerekir.)
   - **Region:** **Central EU (Frankfurt)**. Türkiye'ye en yakın bölge budur.
   - **Plan:** **Free**
3. **Create new project** deyin ve 1–2 dakika bekleyin.

## 2. Veritabanını kurun

1. Soldaki menüden **SQL Editor** → **New query**.
2. `supabase/1-kurulum.sql` dosyasını Not Defteri ile açın, **tamamını** kopyalayıp buraya yapıştırın.
3. Sağ alttaki **Run** düğmesine basın. Altta **Success** yazmalıdır.
   (“destructive operation” uyarısı çıkarsa **Run this query** deyin. Betik hiçbir veriyi silmez, tekrar çalıştırmak güvenlidir.)

Bu adım şunları kurar:
- Kategori, alt kategori ve içerik tabloları. 8 ana kategori ve HISTORY altındaki 6 alt kategori hazır gelir.
- **Mustafa Kemal Atatürk** içeriği, taslak olarak (fotoğrafını 8. adımda yükleyeceksiniz).
- Güvenlik kuralları (RLS): ziyaretçi yalnızca yayınlanmış içeriği okur; ekleme, değiştirme ve silme yalnızca yöneticiye açıktır.
- **Gizli** dosya alanı `vyctory`: taslak dosyalar hiçbir şekilde ziyaretçiye açılmaz.

## 3. Herkese açık kaydı kapatın

1. **Authentication** → **Sign In / Providers** (bazı sürümlerde **Providers** veya **Settings**).
2. **Allow new users to sign up** seçeneğini **kapatın** → **Save**.
3. **Email** sağlayıcısının açık kaldığından emin olun.

> Bu ayar kapalı olmasa bile yabancı biri panelde hiçbir şey yapamaz, çünkü yönetici yetkisi ayrı bir listeden kontrol edilir. Bu ikinci bir kilittir.

## 4. Yönetici hesabınızı oluşturun

1. **Authentication** → **Users** → **Add user** → **Create new user**.
2. E-posta adresinizi ve **en az 12 karakterli, güçlü** bir şifre girin. **Auto Confirm User** kutusunu işaretleyin → **Create user**.
3. **SQL Editor** → **New query** → `supabase/2-yonetici-ekle.sql` içeriğini yapıştırın.
4. `BURAYA-EPOSTANIZI-YAZIN@ornek.com` yazan yere **kendi e-postanızı** yazın → **Run**.
5. Altta e-postanızın göründüğü bir satır çıkmalıdır. Görünmüyorsa e-postayı yanlış yazmışsınızdır; düzeltip tekrar çalıştırın.

Panele **yalnızca bu listedeki hesap** girebilir. Başka bir hesap doğru şifreyle giriş yapsa bile panel açılmaz ve oturumu hemen kapatılır.

## 5. Bağlantı bilgilerini girin

1. Supabase'de üstteki **Connect** düğmesine veya **Project Settings → API Keys** bölümüne gidin.
2. İki değeri kopyalayın:
   - **Project URL** → örnek: `https://abcdefghijkl.supabase.co`
   - **Publishable key** (`sb_publishable_...` ile başlar). Yoksa **Legacy API Keys** sekmesindeki **anon public** anahtarını kullanın.
3. `js/cms-config.js` dosyasını Not Defteri ile açın ve şöyle doldurun:

```js
window.VY_CMS = {
  url: 'https://abcdefghijkl.supabase.co',
  key: 'sb_publishable_xxxxxxxxxxxxxxxx',
  bucket: 'vyctory'
};
```

> ⚠️ **`secret` / `service_role` anahtarını ASLA bu dosyaya yazmayın.** Yanlışlıkla yazarsanız panel ve site bunu algılar, çalışmayı durdurur ve uyarı verir.
> Publishable/anon anahtarı tarayıcıda görünmek için tasarlanmıştır; GitHub'a yüklemek güvenlidir. Güvenliği veritabanındaki kurallar sağlar.

## 6. Siteyi GitHub Pages'e yükleyin

**Siteniz zaten GitHub'daysa:**
1. GitHub'da depo (repository) sayfanızı açın → **Add file** → **Upload files**.
2. Bu paketin **içindeki** tüm dosya ve klasörleri (`index.html`, `admin`, `css`, `js`, `assets`, `supabase`, bu kılavuz) sürükleyip bırakın. ZIP'in kendisini değil, içini sürükleyin.
3. Aşağıda **Commit changes** deyin. Aynı adlı dosyalar güncellenir.

**İlk kez yayınlıyorsanız:**
1. GitHub'da **New repository** → ad: `vyctory` → **Public** → **Create repository**.
2. **uploading an existing file** bağlantısına tıklayın → paket içindekileri sürükleyin → **Commit changes**.
3. **Settings** → **Pages** → **Source: Deploy from a branch** → **Branch: main**, klasör **/ (root)** → **Save**.
4. 1–3 dakika sonra adresiniz görünür: `https://KULLANICI-ADINIZ.github.io/vyctory/`

Yönetim paneli: `https://KULLANICI-ADINIZ.github.io/vyctory/admin/`

## 7. Supabase'e site adresini bildirin

**Authentication** → **URL Configuration** → **Site URL** alanına site adresinizi yazın (örn. `https://KULLANICI-ADINIZ.github.io/vyctory/`) → **Save**.

## 8. İlk içerik: Atatürk fotoğrafı

1. Fotoğrafı Google Drive'dan bilgisayarınıza indirin (Drive'da dosyayı açın → **İndir**).
2. `…/admin/` adresine gidin ve 4. adımdaki e-posta ve şifreyle giriş yapın.
3. **İçerikler** → **Mustafa Kemal Atatürk** → **Düzenle**.
4. Fotoğrafı **Kapak görseli** alanına sürükleyin.
5. İsterseniz açıklama, tarih, kaynak ve telif bilgisini doldurun → **Önizle** ile kontrol edin → **YAYINLA**.
6. Sitede **The Archive** → **Tarih ve Antik Eserler** → **Atatürk** filtresinde görünür.

---

## 9. Günlük kullanım

| Ne yapmak istiyorsunuz? | Nasıl? |
|---|---|
| Yeni içerik | **+ Yeni içerik** → alanları doldur → dosyaları sürükle → **YAYINLA** |
| Taslak kaydetme | **Taslak olarak kaydet**. Ziyaretçiler göremez. |
| Önizleme | **Önizle**. Sitenin gerçek tasarımında yeni sekmede açılır; kaydetmez, yayınlamaz. |
| Düzenleme / kapak değiştirme | **İçerikler** → **Düzenle** → **Kapağı değiştir** → **DEĞİŞİKLİKLERİ YAYINLA** |
| Yayından kaldırma | **İçerikler** → **Yayından kaldır** |
| Silme | **Sil** → onay penceresinde **Evet, kalıcı olarak sil**. Dosyalar da silinir. |
| Kategori / alt kategori | **Kategoriler** sekmesi: ekle, adını değiştir, sil |

**Dosya türleri ve sınırlar:** JPG, JPEG, PNG, WEBP (en fazla 20 MB) · PDF, MP4, WEBM, GLB, GLTF, STL, OBJ (en fazla 50 MB). Bir içerikte en fazla 18 dosya olabilir.
**Görsel küçültme:** “Büyük görselleri web için otomatik küçült” açıkken 2000 pikselden büyük veya 1,5 MB'tan ağır görseller sitede hızlı açılması için küçültülür. **Orijinal dosya da ayrıca saklanır** ve sitede “orijinal” indirme bağlantısıyla sunulur.
**Yarım kayıt oluşmaz:** Önce tüm dosyalar yüklenir, kayıt ancak hepsi başarılıysa yazılır. Bir dosya yüklenemezse o denemede yüklenenler geri silinir, içerik değişmeden kalır ve ekranda kırmızı bir uyarı çıkar. Aynı düğmeye basarak tekrar deneyebilirsiniz.
**Oturum:** Oturum yalnızca açık olan sekmede geçerlidir. Sekmeyi kapattığınızda, **Çıkış**'a bastığınızda veya 30 dakika işlem yapmadığınızda kapanır.

---

## 10. Yedekleme ve geri yükleme prosedürü

Supabase ücretsiz planında otomatik yedek **yoktur**. Yedek almak panelden tek tıkla yapılır.

**Düzenli yedek (önerilen: ayda bir ve her büyük değişiklikten önce):**
1. Panel → **Yedek & Kullanım** → **Yedeği indir (ZIP)**.
2. İnen `vyctory-yedek-YYYY-AA-GG.zip` dosyası tüm kategorileri, içerikleri ve dosyaları içerir.
3. Bu dosyayı bilgisayarınızın dışında da saklayın (Google Drive gibi). Son 3 yedeği tutmanız yeterlidir.

**Bir içeriği yanlışlıkla sildiyseniz:**
Panel → **Yedek & Kullanım** → **Yedek dosyası seç…** → en son yedeği seçin → **Geri yükle**.
Yedekteki içerikler geri gelir. Sonradan eklediğiniz içerikler silinmez. İşlem yarıda kalırsa aynı adımı tekrarlamak güvenlidir.

**Her şeyi kaybettiyseniz (proje silindi veya yeni hesaba taşınma):**
1. Bu kılavuzun 1–5. adımlarını yeni projede tekrarlayın.
2. `js/cms-config.js` dosyasına yeni projenin URL ve anahtarını yazıp GitHub'a yükleyin.
3. Panele girin → **Yedek & Kullanım** → yedek ZIP'i seçin → **Geri yükle**.

**Site dosyalarının yedeği:** GitHub her değişikliğin geçmişini zaten tutar. Ayrıca bu paket ve `VYCTORY-V3-yedek-2026-12-04.zip` sitenin kopyalarıdır.

**Bakım:** **Sahipsiz dosyaları bul** düğmesi, kesilen bağlantılar yüzünden hiçbir içeriğe bağlı kalmamış dosyaları bulur ve onayınızla siler. Bu dosyalar boşuna yer kaplar.

---

## 11. Ücretsiz plan sınırları

Panelde **Yedek & Kullanım** bölümü dosya alanını, veritabanı boyutunu ve en büyük dosyayı çubuklarla gösterir. Kullanım %75'i geçince çubuk sarıya, %90'ı geçince kırmızıya döner.

| Kaynak | Ücretsiz plan | Nerede izlenir |
|---|---|---|
| Dosya alanı | 1 GB | Panel |
| Veritabanı | 500 MB | Panel |
| Dosya başına boyut | 50 MB | Panel (en büyük dosya) |
| Aylık veri trafiği | 5 GB | Supabase → Usage (panelde bağlantısı var) |
| Uyku modu | 1 hafta hiç kullanılmazsa | E-postayla uyarı gelir |

**Uyku modu:** Proje bir hafta hiç kullanılmazsa durdurulur. Bu durumda panel açılmaz ve panelden eklenen içerikler sitede görünmez; eski 40 arşiv kaydı ve sitenin geri kalanı çalışmaya devam eder. Supabase panelinde **Restore project** ile ücretsiz olarak yeniden açılır. Veriler kaybolmaz.

**Sınırlara yaklaşırsanız** iki yol var: kullanılmayan içerikleri veya sahipsiz dosyaları silmek ya da Pro plana geçmek (aylık 25 $). Pro planda uyku modu yoktur, 100 GB dosya alanı ve günlük otomatik yedek vardır. **Bu karar tamamen sizindir; hiçbir şey kendiliğinden ücretli plana geçmez.**

---

## 12. Güvenlik özeti

- Gizli `service_role` anahtarı hiçbir dosyada yok ve gerekmiyor.
- Yönetici yetkisi, kullanıcının kendisinin değiştiremeyeceği `admins` tablosundan gelir; kullanıcı metadata'sı kullanılmaz.
- Ziyaretçi ekleme, değiştirme ve silme yapamaz; taslakları ve taslak dosyalarını göremez.
- Dosyalar gizli alanda durur. Ziyaretçi yalnızca **yayınlanmış** içeriğin dosyaları için 6 saat geçerli bağlantı alabilir.
- Herkese açık kayıt kapalıdır. Kayıt açık kalsa bile yeni hesaplar hiçbir yetkiye sahip olmaz.
- Panel arama motorlarına kapalıdır ve sıkı bir içerik güvenlik politikası (CSP) kullanır.
- Oturum sekmeye özeldir. Çıkışta ve 30 dakika işlemsizlikte kapanır; çıkıştan sonra panel içeriği ekrandan silinir.

**Şifrenizi unutursanız:** Supabase → Authentication → Users → kullanıcınızın satırı → **⋯** → **Send password recovery** veya **Update password** (sürüme göre adı değişebilir).
**Yöneticiyi değiştirmek için:** Yeni kullanıcıyı 4. adımdaki gibi ekleyin. Eskisini Authentication → Users listesinden silin; yöneticilik de kendiliğinden kalkar.

---

## 13. Sorun giderme

| Belirti | Çözüm |
|---|---|
| Panelde “Kurulum tamamlanmamış” | `js/cms-config.js` boş veya GitHub'a yüklenmemiş (5. ve 6. adım). |
| “Supabase kütüphanesi yüklenemedi” | İnternet bağlantınızı kontrol edip sayfayı yenileyin. |
| “Supabase'e ulaşılamıyor” | Proje uyku modunda olabilir: Supabase panelinde **Restore project**. |
| Giriş doğru ama “yönetici olarak tanımlı değil” | 4. adımdaki `2-yonetici-ekle.sql` doğru e-postayla çalıştırılmamış. |
| Yayınladım ama sitede yok | Sayfayı yenileyin (Ctrl+F5). GitHub'a yükleme yeni yapıldıysa 1–3 dakika bekleyin. |
| “Bu dosya türüne izin verilmiyor” | Yalnızca listedeki türler kabul edilir (bölüm 9). |
| “Dosya Supabase sınırını aşıyor” | Dosya 50 MB'tan büyük. Videoyu sıkıştırın veya kısaltın. |

---

## 14. Yapılan testler

Teslimattan önce şunlar otomatik olarak test edildi:
- **Güvenlik kuralları gerçek PostgreSQL 16 üzerinde:** ziyaretçi ve yönetici olmayan kullanıcı ekleme, değiştirme, silme yapamıyor ve kendini yönetici yapamıyor. Taslak dosya gizli kalıyor. Kullanım bilgisi yalnızca yöneticiye açık. Betik iki kez çalıştırılınca sorun çıkmıyor.
- **Panel ve site, Supabase'i taklit eden bir test ortamında: 65/65 test geçti.** Giriş ve yetki, yayınlama, görsel küçültme ve orijinali saklama, başarısız yüklemede geri alma, önizleme, liste, arama ve filtreler, kategori yönetimi, yedek alma, silip yedekten geri yükleme, sahipsiz dosya temizliği, çıkış ve oturum güvenliği, mobil görünüm.
- **Mevcut site:** 10 bölüm (Home, Engineering, Academy, English Game, Inventions, The Archive ve kayıt sayfaları, Free World, Kişisel Alan) ile Archive filtre ve araması, eski ve yeni sürümde **birebir aynı** çalışıyor; konsolda hata yok.

> Not: Bu ortamda gerçek bir Supabase sunucusuna bağlanılamadığı için son kontrolü kurulumdan sonra siz yapacaksınız. 8. adımdaki Atatürk fotoğrafını yükleyip sitede görmeniz, gerçek bağlantının da çalıştığını gösterir.
