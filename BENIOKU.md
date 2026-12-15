# VYCTORY — Sürüm 3

**NO RULES. JUST CURIOSITY.** · Merakın sınır tanımaz.

## Kanal vitrini (Aralık 2026)
Ana sayfa artık VYCTORY YouTube belgesel kanalının vitrini: zaman yolcusu karakteri, “Merak Et · Keşfet · Öğren” sloganı, Bölümler listesi ve YouTube bağlantısı.
- **Yeni bölüm eklemek:** `js/app.js` içinde `EPIS` listesine bir satır ekleyin. `url` alanına videonun YouTube adresini yazın (boşsa kanal sayfasına gider), `ready: true` yapın, görseli `assets/` klasörüne koyup `img` alanına yazın.
- **Menüde görünen bölümler:** `js/app.js` içindeki `NAV` listesi. Academy, English Game, Free World ve kategori sayfaları menüden kaldırıldı ama silinmedi; adresleriyle (`#academy`, `#english`, `#freeworld` …) açılmaya devam eder.
- Bildirim zili, Kişisel Alan ve site içi arama gizlendi (`css/style.css` sonundaki ilk satır). Geri açmak için o satırı silmeniz yeterli.

## Nasıl açılır?
Klasördeki `index.html` dosyasına çift tıklayın; site tarayıcıda açılır.
İnternette yayınlamak için `YAYINLAMA.md` dosyasındaki adımları izleyin (GitHub Pages, ücretsiz).

## Bölümler ve adresler
| Bölüm | Adres | Ne var? |
|---|---|---|
| Home | `#kesfet` | Ana sayfa |
| Engineering | `#muhendislik` | Mühendislik yazıları |
| Academy | `#academy` | Kurslar, dersler, testler |
| English Game | `#english` | “Choose Your Reality”: İlk hikâye *The Last Signal* (A2–B1) |
| Inventions | `#icatlar` | 8 icat alanı, 10 bilim insanı, 4 deney |
| The Archive | `#arsiv` | 8 koleksiyon, 40 kayıt; Arşivde Bugün, Zaman Yolculuğu, Bağlantılı Fikirler |
| Free World | `#freeworld` | Forest World: 3D orman, göl, gün batımı, ata binme |

## Dosyalar
| Dosya | Ne işe yarar? |
|---|---|
| `index.html` | Sayfanın iskeleti: menü, footer, SEO başlıkları |
| `css/style.css` | Bütün tasarım (V3 eklemeleri dosyanın sonunda) |
| `js/data.js` | Yazılar, kurslar, dersler, testler, bildirimler |
| `js/data-english.js` | English Game hikâyeleri ve kelimeleri |
| `js/data-inventions.js` | İcat alanları, bilim insanları, deney listesi |
| `js/data-archive.js` | Arşiv koleksiyonları ve kayıtları |
| `js/english.js`, `js/inventions.js`, `js/archive.js`, `js/freeworld.js` | Yeni bölümlerin çalışma kodları |
| `js/art.js` | Kartlardaki neon çizimleri üreten kod |
| `js/app.js` | Sayfa geçişleri, menü, arama, kaydetme, Kişisel Alan |
| `js/vendor/three.min.js` | 3D motor Three.js (MIT lisanslı, yalnızca Free World’de yüklenir) |
| `assets/` | Karşılama görseli, paylaşım görseli, site ikonu |
| `.nojekyll` | GitHub Pages için gerekli boş dosya, silmeyin |

## İçerik eklemek
- **Yeni hikâye:** `js/data-english.js` içinde `VY.STORIES` listesine aynı yapıda bir hikâye ekleyin. Seviye (A1–C2) belirtildiğinde liste sayfasındaki seviye filtresinde görünür.
- **Yeni bilim insanı / icat:** `js/data-inventions.js` dosyasının başındaki açıklamaya bakın.
- **Yeni arşiv kaydı:** `js/data-archive.js` dosyasının başındaki alan listesine göre `VY.ARCHIVE` listesine ekleyin. İlişkili kayıtlar (`rel`) var olan kimlikler olmalıdır.
- **Yeni harita veya araç (Free World):** `js/freeworld.js` dosyasında `FW.maps` ve `FW.mounts` kayıtları bunun için hazırdır.

## Bilinmesi gerekenler
- Kişisel Alan ve oyun ilerlemeleri **gerçek bir üyelik sistemi değildir**. Bilgiler yalnızca ziyaretçinin kendi tarayıcısında (localStorage) saklanır.
- Arşiv ve Inventions bölümlerindeki görseller VYCTORY illüstrasyonudur, tarihî belge değildir. Orijinal belgeler; adı, saklandığı yer ve kaynak bağlantısıyla tanıtılır.
- English Game’de sesli okuma, tarayıcının ücretsiz konuşma motorunu kullanır. Sesin kalitesi cihaza göre değişir.
- Hiçbir ücretli servis, API anahtarı ya da parola kullanılmaz.
- Önceki sürümlerin yedekleri: `yedek/` klasörü (ZIP paketinde).
