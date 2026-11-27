# Siyer Vakti

Sites üzerinde özel erişimli web sitesi ve aynı React kaynaklarını kullanan Android/iOS geliştirme uygulamaları.

Site hedefi: https://siyer.etkiva.com (DNS bağlantısı hazırlanıyor)

Kaynak başlangıcı: Masaüstündeki `siyer/siyer-ahlak-rehberi`, Git kaydı `b7c976f`.
Orijinal klasöre dokunulmadı. Mevcut içerikler korundu; 130 Türkçe ses kaydı aşağıdaki üretim akışıyla yenilendi.

## 0.3.0 sade okuma düzeni

Ana gezinme dört bölümden oluşur: Ana Sayfa, Keşfet, Çocuk ve Kitaplığım. Ana sayfa günün okumasını, son okuma bağlantısını ve üç öneriyi gösterir. Keşfet altında 16 koleksiyon ve 176 içerik yer alır. Başlık listeleri tek bir okuma ekranına açılır; Dinle birincil işlem, yer imi ikincil işlem, not/okundu/alıntı kartı/PDF ise Diğer işlemler menüsündedir. Eski konu bağlantıları koleksiyon listelerine yönlenir. Yeni okuma bağlantıları `#oku/<koleksiyon>/<içerik>` biçimindedir; yenileme ve geri gezinme desteklenir. Mevcut not/favori/ilerleme kimlikleri korunur.

Çocuk alanı yetişkin gezinmesinden ayrılır. Kıssalar, Öğren ve Oyna girişleri kullanılır. Kıssa listesi ile okuma ekranı ayrıdır; 32 Farz bölüm, konu ve tek içerik olarak açılır. Testlerde ve bilmece/örnek olay oyunlarında bir seferde tek soru gösterilir. Yıldızlar ve kazanılmış ilerleme korunur. Dinleme metinleri aynı olduğundan mevcut 130 Türkçe ve 130 İngilizce ElevenLabs kaydı aynen kullanılır.

`src/data/readingCatalog.js` okuma verilerini ve eski yol eşlemelerini, `ReadingLibrary.jsx` okuma/koleksiyon/kitaplık ekranlarını, `calm.css` sade görsel düzeni tanımlar. Geliştirme sunucusu `artifacts`, Android ve iOS üretim dizinlerini izlemez. Mobil sürüm yayımlanmaz.

## Geliştirme

Node.js 22+, pnpm 11.25.0, Android için Java 21 / Android SDK, iOS için Xcode gerekir.

```sh
pnpm install
pnpm dev
pnpm test
pnpm build
pnpm mobile:sync
pnpm mobile:android
pnpm mobile:ios
```

Android test APK: `cd android && ./gradlew assembleDebug`.
iOS simülatör derlemesi: `xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build`.

## Mobil sürüm durumu

Kullanıcı 27 Kasım 2026 tarihinde mobil mağaza yayınına izin verdi. 1.0.0 (11) mağaza adayı hazırlanıyor. Mağaza kaydı, incelemeye gönderim ve herkese açık yayın ayrı ayrı doğrulanır.

Android debug kimliği `com.siyerahlak.portali.dev`; temel kimlik `com.siyerahlak.portali` (mağaza kaydı öncesinde kesinleştirilebilir).

Web arayüzü, içerikler ve sesler uygulamaya gömülüdür. İnternet olmadığında sistem fontları kullanılır.
Notlar ve ilerleme cihazın yerel depolamasında saklanır; cihazlar arasında hesap/senkronizasyon yoktur.
Konum yalnızca kullanıcının düğmesine basmasıyla istenir, sunucuya gönderilmez. Paylaşımda dosyalar sistemin paylaşım ekranına verilir.
Telefon geri tuşu, güvenli ekran boşlukları, görsel/JSON paylaşımı ve sistem yazdırma bağlantısı eklenmiştir.

## Yayın öncesinde tamamlanacak incelemeler

- Fiziksel Android/iPhone üzerinde ses, konum, dosya paylaşımı, yazdırma ve çevrimdışı akışların test edilmesi.
- Mevcut kaynakta kalan Türkçe/İngilizce içerik eşleşmelerinin editoryal kontrolü (günün sünneti 7. maddesinde anlam uyuşmazlığı gözlendi).
- “40 Hadis” başlıklı seçkide mevcut 8 kaydın kapsamının netleştirilmesi.
- Namaz vakitlerinin resmî verilerle karşılaştırılması; uluslararası şehirler için saat dilimi ve yaz saati hesabının düzeltilmesi. Mevcut vakitler yerel astronomik hesaplamadır.
- Mağaza açıklamaları, yaş grubu, ekran görüntüleri, destek/gizlilik sayfaları ve imzalama işlemlerinin yayına hazırlık aşamasında tamamlanması.

Sites yayımlama, `.openai/hosting.json` ve Sites kaynak iş akışı üzerinden yapılır. Bu GitHub reposundaki `.github/workflows/deploy.yml` yalnız test ve web derlemesi doğrulaması yapar. GitHub Pages yayını 27 Kasım 2026 tarihinde kullanıcı talebiyle kapatılmıştır. Web yayını Sites üzerinden siyer.etkiva.com adresinde yönetilir. İş akışı mobil mağazalara gönderim yapmaz.

## Ses üretimi

Güncel anlatıcı ElevenLabs üzerindeki **Fatih Yıldırım — Deep, Clear and Rich** (`7VqWGAWwo2HMrylfKrcm`), model `eleven_multilingual_v2` olarak seçilmiştir. Kullanıcının dinleyip onayladığı üç örnekteki ayarlar korunur: hız 1, kararlılık 0,5, benzerlik 0,75, stil 0, speaker boost açık. Kapsam 130 Türkçe kayıttır; onaylanmış üç kayıt yeniden kullanılır. Gösterilen metinler değiştirilmez; seslendirme girdisinde kısaltmalar açılır ve başlıklar ayrı satıra alınır. Sözcük dizisinin aynı olduğu üretim öncesinde doğrulanır.

`pnpm audio:corpus` etkin ses düğmelerinin metinlerini `artifacts/audio-corpus.json` dosyasına çıkarır ve ses haritasıyla birebir eşleştirir. `python3 scripts/generate-elevenlabs-audio.py` harcama yapmadan üretim planını doğrular; `--execute` yalnız açıkça yetkilendirilmiş üretimi başlatır. Betik mevcut kredi ve 35.000 kredi üst sınırını denetler, iki eşzamanlı istekle `artifacts/audio-elevenlabs-fatih-v1/` altında çalışır. Sağlayıcının özgün MP3 dosyaları, istek kimlikleri ve SHA-256 özetleri korunur. Belirsiz istekler otomatik tekrarlanmaz. Python 3.9+ ve FFmpeg gerekir.

Üretimden sonra `node scripts/install-elevenlabs-audio.mjs` 130 dosyanın tamamında anlatıcı, model, ayarlar, metin eşleşmesi, süre ve SHA-256 kontrollerini zorunlu kılar. Kontroller geçince `public/audio/elevenlabs-fatih-v1/` ve ses haritasını kurar; önceki sesleri göz ardı edilen çalışma dizinine yedekler. `public/audio/provenance.json` üretim kayıtlarını, `public/audio/CREDITS.txt` sağlayıcı ve anlatıcı bilgisini içerir. Aynı `dist` çıktısı web ile her iki mobil projeye kopyalanır. Sesler önceden üretilmiştir; dinleme sırasında ElevenLabs isteği gönderilmez.

Kur'an ve sosyal roller bölümlerindeki farklı veri alanı adları ortak sunum alanlarına eşlenmiştir. Böylece 12 kayıtta eski kaynak nedeniyle oluşan `undefined` ifadeleri yerine kaynakta bulunan başlık, sure bilgisi ve açıklamalar okunur. Metin dışa aktarımı eksik alanları reddeder. Üretici her MP3 dosyasını baştan sona çözümler; süre ve sessiz çıktı kontrolü yapar. `scripts/check-elevenlabs-audio.py`, `scripts/requirements-audio-qa.txt` ile kurulan yerel konuşma tanıma modeliyle 15 temsilî kaydı metne çevirir. Bu kontrol insan dinleme incelemesinin yerine geçmez.

Anahtar yalnız `artifacts/secure/elevenlabs.env` içinde, 0600 dosya izniyle tutulur; kaynak koduna, web arşivine veya mobil pakete alınmaz. Kullanıcının onayıyla oluşturulan bu anahtar 1 gün geçerli, 35.000 krediyle sınırlıdır; yalnız metinden ses üretimi ve gerekli kullanıcı/ses bilgilerini okuma izinlerine sahiptir. Ücretli Starter hesabında üretilen kayıtlar kullanılır. Önceki Pocket TTS üretim betikleri geçmiş üretimin yeniden incelenebilmesi için korunmuştur.

0.2.2, İngilizce dinleme alanlarına aynı Fatih Yıldırım sesi ve `eleven_multilingual_v2` ile 130 kayıt ekler. `node scripts/export-english-speech-corpus.mjs` mevcut İngilizce çevirilerden tam metinleri çıkarır; `python3 scripts/generate-elevenlabs-english.py --execute` sınırlı anahtarı kullanır. Her istek için önce tam karakter sayısı kadar kredi ayrılır, ardından sağlayıcının gerçek kredi tüketimiyle hesap kapatılır. Türkçe üretimde harcanan krediler de aynı 35.000 kredi sınırına dahildir. Belirsiz istekler yeniden gönderilmez.

`node scripts/install-elevenlabs-english.mjs`, İngilizce kayıtların tamamında metin, ses, model ve SHA-256 eşleşmesini denetleyerek `public/audio/elevenlabs-fatih-en-v1/`, `english-provenance.json` ve `src/data/englishAudioManifest.js` dosyalarını kurar. Türkçe kayıtlar değişmez. İngilizce ruh hali kartlarında “Advice” okunur. Dil değiştirildiğinde önceki ses ve çocuk radyosu durur. Her iki dilde de yalnız dosya açılamazsa cihaz sesi yedek olarak kullanılır. `validate-elevenlabs-audio.py --english` tüm İngilizce dosyaların sinyalini, `check-elevenlabs-audio.py --english` temsilî metin eşleşmesini kontrol eder. İnsan dinleme ve fiziksel cihaz kontrolü ayrıca yapılmalıdır.

Web sitesini yayımlamak mobil mağaza yayını yapmaz. İngilizce ve Türkçe kayıtların aynı dosyaları Android ve iOS geliştirme paketlerine eklenir; mobil uygulama henüz yayımlanmaz.

## 0.2.0 arayüz düzeni

Yeni ana sayfa; günlük sünnet, öğrenme yolları, kişisel ilerleme ve aile içeriğini bir araya getirir. Masaüstünde kalıcı bölüm menüsü, telefonda açılır menü ve alt gezinme kullanılır. Ortak tasarım sistemi `src/portal.css`, uygulama çerçevesi `PortalShell.jsx`, ana sayfa `PortalHome.jsx` içindedir.

Bölüm adresleri `#rehber/dualar`, `#siyer/kronoloji`, `#ahlak/roller`, `#cocuk` gibi paylaşılabilir bağlantılarla saklanır; tarayıcı geri/ileri gezinmesi desteklenir. Arama Türkçe karakter varyasyonlarını karşılar, eksik kayıt alanlarında kapanmaz. Okuma boyutu ve tema tercihleri cihazda saklanır. Çocuk ve tanışma bölümleri gerektiğinde yüklenir.

0.2.0 arayüz sürümünde 130 adet `male_3 / mutlu` ses dosyası aynı kalmıştı; 0.2.1 bunları Fatih Yıldırım kayıtlarıyla yeniler. Mevcut notlar, favoriler ve ilerleme anahtarları değiştirilmez. Bu sürümler mobil mağaza yayını içermez.

### 0.3.1 — Editoryal görsel tasarım

Zümrüt ve altın renklerle yeniden tasarlanan kapak, günün okuması, görsel koleksiyonlar, sesli okuma ve çocuk dünyası alanları. Keşfet, koleksiyon listeleri, okuma ekranı ve kitaplık aynı tasarım dilini paylaşır. Dört ana gezinme bölümü, mevcut içerikler, notlar ve Türkçe/İngilizce 260 ses kaydı korunur. Android/iOS geliştirme sürümü 0.3.1 (7); mağaza yayını yapılmaz.

### 0.3.2 — Renkli çocuk dünyası

Çocuk alanına özel bahçe çizimi, mercan/yeşil/mor etkinlik kartları, görsel kıssa kitaplığı, renkli öğrenme yolları ve okunaklı oyun ekranları. Var olan yıldızlar, rozetler, görevler ve 260 Türkçe/İngilizce ses kaydı korunur. Hareket azaltma tercihi desteklenir. Aynı tasarım Android/iOS 0.3.2 (8) geliştirme paketlerine eklenir; mağaza yayını yapılmaz.

### 0.4.0 — Etkileşimli oyunlar ve bütüncül yerleşim

Çocuk oyun salonu dört görsel etkinlik sunar: resimli davranış senaryoları, üçer çiftlik kart gruplarıyla eşleştirme, aşamalı ipuçlarıyla Siyer dedektifi ve görev kartlarıyla 30 günlük iyilik takvimi. Doğru/yanlış cevaplar erişilebilir durum alanlarında açıklanır. Doğru cevaplar tekrar tıklanamaz; eşleştirme yeniden oynandığında kazanılmış yıldızlar tekrar verilmez. Mevcut ilerleme kimlikleri korunur; süre baskısı ve otomatik ilerleme yoktur. Azaltılmış hareket ve gece teması desteklenir.

Ana sayfa, Keşfet, 16 koleksiyon, okuma ekranları, kişisel kitaplık, İslam’ı tanı ve günlük araçlar ortak çizimler, daha okunaklı yazılar ve telefon yerleşimleriyle güncellenir. Web, Android ve iOS aynı kaynakları ve 260 mevcut ElevenLabs ses dosyasını kullanır. Android/iOS 0.4.0 (9) yalnız geliştirme paketidir; App Store, Google Play ve TestFlight yayını yapılmaz.

Doğrulama: 18 otomatik test; masaüstü ve 390px tarayıcı kontrolleri; yanlış/doğru cevap, iki eşleştirme grubu, yeniden oynama ödülleri, ipucu açma, dil değişimi, görev işaretleme, takvim gezinmesi, gece teması ve büyük yazı. Fiziksel cihaz incelemesi yayın öncesinde ayrıca yapılmalıdır.

### GitHub kaynak eşitlemesi

22 Kasım 2026 tarihinde Sites kaynak kaydı `c0b41dbf45d6b9042a7adea99456bdbd95d60922` üzerinden 0.4.0 (9) sürümü aktarıldı. Repoda web, Android/iOS kaynakları ve 130 Türkçe + 130 İngilizce ses dosyası bulunur. API anahtarları, yerel SDK yolları, geliştirme çıktıları ve çalışma arşivleri Git dışında tutulur.

## 0.5.0 günlük yolculuk

Ana sayfa günlük okuma ve sesli dinleme, duyguya göre içerik bağlantıları, günlük iyilik önerisi, son yedi günün işaretleri ve kişisel not alanını bir araya getirir. Üç okuma planı mevcut koleksiyonlardan yedişer içerik seçer; ilerleme mevcut okundu kayıtlarını kullanır. Okuma ekranının sonunda görünür tamamla, not al ve planın sıradaki okumasına geç işlemleri vardır. Hiçbir içerik abonelikle sınırlandırılmaz.

Günlük notlar ve iyilik işaretleri `siyer_daily_journal`, seçili plan `siyer_active_plan` anahtarıyla bu cihazda tutulur. Kitaplığım günlük notları listeler. JSON yedekleri yeni alanları içerir; eski yedeklerle uyumludur. Depolama başarısız olduğunda uyarı gösterilir; dışa aktarma bellekteki günlük verilerini de alır. Dini içerikler, kaynakları ve mevcut ses kayıtları değiştirilmemiştir. İyilik önerileri editoryal etkinliklerdir, hadis alıntısı değildir.

Doğrulama: `node --test tests/*.test.mjs` ve `node scripts/verify-journey-render.mjs`. İkinci komut Türkçe/İngilizce ana sayfa, kitaplık ve okuma durumlarını sunucu tarafında oluşturur; tarayıcı etkileşimi veya görsel kontrol yerine geçmez. Bu sürümün tarayıcı/mobil görsel kontrolü oturumun tarayıcı erişimi bulunmadığından doğrulanmamıştır. Bu güncelleme Sites web sürümüne yöneliktir; yeni yerel mobil paket üretmez.


### 27 Kasım 2026 — Ana sayfa 0.5.1

Ana sayfaya geniş kapak görseli ve üç özgün koleksiyon görseli eklendi. Hızlı erişim, günlük okuma, duygu rehberi ve çocuk alanı girişinin yerleşimi yenilendi. Günlük planlar, notlar, ilerleme, Türkçe/İngilizce sesler ve tema tercihleri korundu. Görsellerin üretim özeti `src/assets/home-visuals-provenance.json` dosyasındadır.

Web ile aynı içerik Android ve iOS geliştirme projelerine kopyalanır. Bu güncelleme bir mobil mağaza yayını değildir.

GitHub eşitleme kaynağı: `56418f1f1913327836a0e6de122091090fa39f7a` (27 Kasım 2026). 0.5.1 için 23 test ve Türkçe/İngilizce görünüm kontrolü başarılıdır.


### 0.5.2 — Siyer Vakti marka kimliği

Uygulama adı **Siyer Vakti**, mağaza başlığı **Siyer Vakti: Dua ve Ahlak**, sloganı **Bir hayatı tanı. Her güne bir iyilik kat.** olarak güncellendi. Özgün vektör amblem hilal ve açık kitabı birleştirir; zümrüt `#164B3C`, altın `#E6C783`, fildişi `#FFF8E8` renklerini kullanır. SVG/PNG logo, PWA, Android/iOS simgeleri ve paylaşım görseli aynı çizimden üretilir; dosyalar `public/brand/` altındadır.

Site adı, başlık/açıklama, paylaşım kartları ve WebSite yapılandırılmış verisi yeni markayı taşır. Mevcut site adresi, uygulama kimlikleri, kaynak repo adı ve kullanıcı verisi anahtarları korunur. Site erişimi değiştirilmez; özel erişim Google taramasını kısıtlar. Mobil 0.5.2 (10) yalnız geliştirme sürümüdür; mağaza veya TestFlight yayını yapılmaz.

GitHub eşitleme kaynağı: `fca5c833dc22304e0de5a2cd3708b1d700da311a`. 23 test, TR/EN görünüm, 320/390 px taşma, Android debug ve iOS simülatör derlemeleri başarılıdır. Fiziksel cihaz testi ve mobil yayın yapılmamıştır.


### Hilalli logo güncellemesi

Amblem hilal ve yeniden çizilmiş açık kitapla yenilendi. Web, paylaşım kartları, PWA ve Android/iOS simgeleri aynı vektörü kullanır. 23 test, web derlemesi ve her iki mobil geliştirme derlemesi başarılıdır. Mobil uygulama yayımlanmamıştır. Kaynak: `6652162f50fa3ef963b29652c215028965119b81`.


### 1.0.0 — Mobil mağaza hazırlığı

Çevrimdışı fontlar ve lisansları, uygulama içi gizlilik/destek bağlantısı, açık gizlilik sayfası ve mağaza görselleri eklendi. Android imzalama bilgileri yalnız yerel, Git tarafından dışlanan dosyadadır. Google Play kaydı oluşturuldu; üretim için 12 kişinin 14 günlük kapalı testi gerekiyor. Bu kayıt yayınlanmış uygulama anlamına gelmez.
