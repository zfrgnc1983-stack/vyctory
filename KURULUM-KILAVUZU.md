# VYCTORY Yönetim Paneli — Kurulum Kılavuzu (GitHub)

Panel artık yalnızca GitHub ile çalışır; Supabase ya da başka bir servis gerekmez ve hiçbir adımı ücretli değildir.

- **İçerikler:** depodaki `data/cms.json` dosyasında durur.
- **Yüklenen dosyalar (görsel, PDF, video, 3D):** depodaki `uploads/` klasörüne kaydedilir.
- **Kaydet / YAYINLA:** panel değişikliği doğrudan GitHub'a yazar, site birkaç dakika içinde güncellenir.

Kurulum bir kez yapılır: panele girmek için kendinize bir **GitHub erişim anahtarı** oluşturursunuz. Yaklaşık 5 dakika sürer.

## 1. Erişim anahtarını oluşturun (bir kez)

1. Bilgisayardan GitHub'a giriş yapın ve şu sayfayı açın: https://github.com/settings/personal-access-tokens/new
   (Ya da: sağ üstte profil resminiz → **Settings** → sol menünün en altında **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.)
2. **Token name:** `VYCTORY panel` yazın.
3. **Expiration (süre):** **Custom** seçip bir yıl sonrasını seçin. Süre dolunca aynı adımlarla yenisini alırsınız.
4. **Resource owner:** `zfrgnc1983-stack` olsun.
5. **Repository access:** **Only select repositories** seçin ve listeden yalnızca **vyctory** deposunu işaretleyin.
6. **Permissions** bölümünde **Repository permissions** altında **Contents** satırını bulun ve **Read and write** seçin. Başka izin vermeyin. (*Metadata: Read-only* kendiliğinden eklenir, öyle kalsın.)
7. En alttaki **Generate token** düğmesine basın.
8. Çıkan anahtarı (`github_pat_` ile başlar) kopyalayın. GitHub bunu **yalnızca bir kez** gösterir.

> Anahtar bir şifre gibidir. Kimseye göndermeyin, e-postaya, mesaja ya da koda yazmayın. Yalnızca panelin giriş ekranına yapıştırın.

## 2. Panele girin

1. `https://zfrgnc1983-stack.github.io/vyctory/admin/` adresini açın.
2. Anahtarı **GitHub erişim anahtarı** kutusuna yapıştırın.
3. Kendi bilgisayarınız ya da telefonunuzsa **Bu cihazda hatırla** kutusunu işaretleyin; bir dahaki sefere anahtar sorulmaz.
   Başkasının cihazındaysanız işaretlemeyin: sekmeyi kapatınca ya da 30 dakika işlem yapmayınca anahtar silinir.
4. **Giriş yap**'a basın.

Anahtar yalnızca o tarayıcıda saklanır. Depoya, siteye ya da başka bir yere yazılmaz. **Çıkış** düğmesi anahtarı o tarayıcıdan siler.

## 3. Günlük kullanım

1. **+ Yeni içerik** → başlık, açıklama, kategori → kapak görselini ve dosyaları sürükleyin.
2. **YAYINLA**'ya basın. Panel dosyaları ve içeriği tek seferde GitHub'a kaydeder.
3. Site 1–5 dakika içinde güncellenir; içerik **The Archive** bölümünde görünür.

**Taslak olarak kaydet** sitede göstermez. Ama GitHub deposu herkese açık olduğu için taslağın metni ve dosyaları depoda görülebilir. Gizli kalması gereken bir şeyi taslak olarak bile yüklemeyin.

## 4. Sınırlar

| Konu | Sınır |
|---|---|
| Görsel | en fazla 20 MB (panel büyük görselleri web için ayrıca küçültür) |
| PDF, video, 3D | en fazla 50 MB |
| Sitenin toplam boyutu | 1 GB'ı geçmemesi önerilir |
| Aylık trafik | yaklaşık 100 GB'a kadar |

**Yedek & Kullanım** sekmesi depo boyutunu gösterir. Ayda bir **Yedeği indir (ZIP)** ile yedek alın.

## 5. Sık sorulanlar

**“Erişim anahtarı geçersiz ya da süresi dolmuş” diyor.** Anahtarın süresi bitmiş ya da silinmiş. 1. bölümdeki adımlarla yenisini alın.

**“Bu anahtarın depoya yazma izni yok” diyor.** Anahtarı oluştururken **Contents → Read and write** seçilmemiş. Anahtarı GitHub'da düzenleyip izni verin ya da yenisini alın.

**“Depo bulunamadı” diyor.** Anahtarı oluştururken **vyctory** deposu seçilmemiş.

**Bir içeriği yanlışlıkla sildim.** Her kayıt GitHub geçmişinde durur; eski hâli geri getirilebilir. Varsa son yedek ZIP'ini **Yedekten geri yükle** ile de yükleyebilirsiniz.

**Kullanılmazsa kapanır mı?** Hayır. GitHub Pages siteyi ve paneli kullanmasanız da açık tutar.
