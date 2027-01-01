# Tamİşim geliştirme kopyası

30 Aralık 2026 · Yerel dal `recovery/nex-018-local` · [PR #23](https://github.com/ABMCOMPANY/ustateklif/pull/23) tabanı `c11456b6c974acba8c9dae73c751201bd515beaa`.

## Güncel çalışma

Güncel aday `nex/020-review` dalındadır. GitHub Actions çıktısındaki JSON satırı çalıştırılan Git sürümünü, Node sürümünü, migration sayısını ve son migration adını verir. Aşağıdaki sabit sayılar 30 Aralık kurtarma kaydına aittir. Finans senaryoları `qa/finance-fixture.sql` dosyasından üretilir.

## Başlatma

Bu bilgisayarda TEST.cmd veritabanını bellekte sıfırdan kurar ve Edge testlerini çalıştırır. ONIZLE.cmd çalışırken [misafir önizlemesi](http://127.0.0.1:4178/) açılır. Kapatmak için terminalde Ctrl+C kullanın. Önizleme gerçek oturum, ödeme ve dosya servisine bağlanmaz. Gerçek bilgi girmeyin. Depodaki config.js mevcut Supabase yapılandırmasını içerir. Yerel deneme için kök klasörü doğrudan sunmayın.

Taşınan kaynak paketinde Node.js 22, npm ve Microsoft Edge kullanın. İlk kurulumda `npm install --ignore-scripts`, ardından `npm test` ve `npm start`. Yalnızca veritabanı için `node qa/run.mjs`. Yerel taşınabilir Git ve Node çalıştırıcıları bu Windows çalışma alanında iki üst klasördeki work dizinindedir.

## Kurtarma kapsamı

- PR dalındaki 29 migration korundu. Cloud geçmişinden 10 migration yeniden oluşturuldu. Anonim profil ve ilan izinlerini açıkça kaldıran 1 yeni migration eklendi.
- NEX-016–018 için silme koruması, erişim kapsamı, randevu ve ilan tekrarı kodları eklendi. Profil kartları, sınırlı ilan verisi, fotoğraf yüklemesi ve mesaj tekrarları mevcut PR arayüzüne uyarlandı.
- NEX-007, 009, 010 ve 012 veritabanı değişiklikleri dahil edildi. Önceki Cloud adayının tüm görsel, Android ve TR/AR değişikliklerinin bu arayüzde bulunduğu doğrulanmadı. e8ff3bc orijinal Git nesnesi bu kopyada yok.
- Testlerde örnek hesaplar kullanılır. Sprint 2 dosya testi kullanıcıya ait örnek nesneyle, iş akışı testi PT409 ve engelleme kontrolleriyle güncellendi. qa/bootstrap.sql ve qa/users.sql yalnızca geçici test ortamına aittir.

## Doğrulama ve sıradaki işler

PGlite PostgreSQL 17.5 üzerinde 40 migration ve 6 SQL paketi geçti. Auth ve Storage yerel taklitlerdir. Edge'de 390 ve 1280 pikselde misafir akışı ve taslak kimliği kontrol edildi. İlan gönderimi sahte PT409 yanıtı ile sınandı.

1. Orijinal Cloud ortamı erişilebilir olursa e8ff3bc ile dosya karşılaştırması yapın. Bu dalı koruyun.
2. Ayrı Supabase test projesinde temiz kurulum ile mevcut kurulumdan yükseltmeyi ayrı sınayın. 20260926234731 geçmiş tarihli ön koşuldur. Canlıya otomatik uygulanmamalıdır.
3. İki farklı oturumda aynı isteğin eşzamanlı gönderimini, gerçek Storage ve imzalı URL erişimini, mesaj/randevu ve ödeme kayıtlarını, fiziksel Android ile TR/AR ekranlarını doğrulayın.
4. NEX-019A finans çalışmasında işlem yetkisi, aynı isteğin tekrarı, eşzamanlılık, kuruş hassasiyeti, mutabakat ve iki taraflı fiyat onayını izole verilerle sınayın. Gerçek ödeme veya yayın onayı verilmedi.

Yedekten ayrı dizine dönmek için `git clone -b recovery/nex-018-local TamIsim.bundle TamIsim-restored` kullanın. Kaynak ZIP dosyası Git geçmişini içermez.
