# VYCTORY’yi GitHub Pages ile yayınlama (ücretsiz)

GitHub Pages’i, dosyalarınızı koyduğunuz ve herkese açık bir vitrine dönüştüren ücretsiz bir “dükkân” gibi düşünebilirsiniz. Dosyaları rafa koyarsınız (yüklersiniz), GitHub da kapıyı açar (adres verir).

## 1. Hesap açın
1. https://github.com adresine gidin ve **Sign up** ile ücretsiz hesap açın.
2. Kullanıcı adınızı not edin (ör. `vyctory`). Sitenin adresinde görünecek.

## 2. Depo (repository) oluşturun
1. Sağ üstteki **+** işaretine, ardından **New repository**’ye tıklayın.
2. **Repository name** kutusuna bir ad yazın (ör. `vyctory`).
3. **Public** (herkese açık) seçili olsun. Ücretsiz hesapta Pages için gereklidir.
4. **Create repository** düğmesine basın.

## 3. Dosyaları yükleyin
1. Açılan sayfada **uploading an existing file** bağlantısına tıklayın.
2. Bilgisayarınızdaki **vyctory** klasörünü açın ve **içindeki her şeyi** seçin:
   `index.html`, `.nojekyll`, `BENIOKU.md`, `YAYINLAMA.md`, `css`, `js`, `assets` klasörleri.
   - Klasörün kendisini değil, **içindekileri** sürükleyin. `index.html` en üst düzeyde olmalıdır.
   - `.nojekyll` gizli bir dosyadır. Mac’te Finder’da görmek için **Cmd + Shift + .** tuşlarına basın. Windows’ta Gezgin’de **Görünüm → Gizli öğeler** seçeneğini açın.
   - `yedek` klasörünü yüklemenize gerek yoktur.
3. Sayfayı aşağı kaydırıp **Commit changes** düğmesine basın.

## 4. Pages’i açın
1. Deponun üstündeki **Settings** (Ayarlar) sekmesine girin.
2. Soldaki menüden **Pages**’e tıklayın.
3. **Source** bölümünde **Deploy from a branch** seçin.
4. **Branch** olarak **main**, klasör olarak **/ (root)** seçip **Save**’e basın.

## 5. Adresinizi görün
1–3 dakika bekleyip **Settings → Pages** sayfasını yenileyin. Üstte şu kutu çıkar:
> Your site is live at **https://KULLANICIADI.github.io/DEPOADI/**

Örnek: `https://vyctory.github.io/vyctory/`. Bu adresi paylaşabilirsiniz.

## 6. Güncelleme yayınlama
1. Depo sayfasında **Add file → Upload files**’a tıklayın.
2. Değişen dosyaları **aynı klasör yapısıyla** sürükleyin. Aynı adlı dosyalar otomatik olarak üzerine yazılır.
3. **Commit changes**’e basın. 1–3 dakika içinde site güncellenir.
4. Eski hâli görürseniz tarayıcıda zorla yenileyin: **Ctrl + F5** (Windows) ya da **Cmd + Shift + R** (Mac).

## Sık karşılaşılan sorunlar
- **404 hatası:** `index.html` deponun en üst düzeyinde değil. Dosyaların bir alt klasörde kalmadığından emin olun.
- **Site tasarımsız görünüyor:** `css` ve `js` klasörleri eksik yüklenmiş olabilir.
- **Free World açılmıyor:** `js/vendor/three.min.js` dosyasının yüklendiğini kontrol edin.
- **Kendi alan adınızı (ör. vyctory.com) bağlamak:** Settings → Pages → **Custom domain**. Alan adını satın aldığınız firmanın DNS ayarı gerekir.
