# Tamİşim · NEX-019A

[Görev 23](https://github.com/TamPeak-Core/tampeak-ai-core/issues/23) · F-06 / F-21 · G07 / G08 · PARTIAL

Yerel geliştirme dalı `nex/019a-local`. Taban `e3bada187ad2410f4d721f501d3f859a1d3a6621`. GitHub ve canlı sistem değişmedi. Bu dosya DEVAM.md içindeki 40 migration ve sonraki görev notunu günceller.

## Uygulanan sınırlar

Müşteri ve seçilen uzman tamamlanan işin nakit tutarını kuruş olarak ayrı ayrı onaylar. İlk onay ödeme durumunu kapatmaz. İkinci taraf da aynı tutarı doğruladığında tek bir kapanış oluşur. Bu bir nakit beyanıdır. Banka veya kart tahsilatı değildir. Eski tek parametreli RPC istemcilere kapalıdır. Arayüz ve migration birlikte test edilmelidir.

Fiyat, seçim anındaki teklif kaydıyla karşılaştırılır. Mevcut komisyon oranı korunur. Sonradan farklı oranla güncelleme reddedilir. Yeni komisyon politikası yoktur. Plan ve nakit hareketleri eklemeli iç günlüğe kaydedilir. Bu kayıtlar çift taraflı muhasebe defteri veya sağlayıcı mutabakatı yerine geçmez. İç kontrol sorgusu yetkili test yöneticisi için `select * from finance_internal.reconciliation_errors`. Eski kayıtlar için açılış satırı üretilir. Önceki çift onayın kanıtları varsayılmaz. Eski kısmi kayıtlar inceleme gerektirir.

## Testler

- TEST.cmd veya npm test ile PGlite 17.5 üzerinde sıfırdan 41 migration, 6 önceki SQL paketi, finans testi ve Edge kontrolleri çalışır. Auth ve Storage taklitleri kullanılır.
- PostgreSQL 17.12 ile 8 oturum testi ayrıca çalışır. Yalnızca bu test için ayrılmış yerel bir küme gerekir. qa/race.mjs 127.0.0.1 üzerinde 55439 portunda postgres hesabıyla çalışır. NEX_LOCAL_TEST_PASSWORD ortam değişkeni oturuma özel olmalıdır. `node qa/race.mjs` geçici bir veritabanı oluşturup siler. Test rolleri kümede kalır. Canlı bağlantı kullanmayın.
- 1.750 TL ve yüzde 12,35 sentetik indirimde mevcut SQL indirimi 216,13 TL olarak yuvarlar. Kalan 153.387 kuruştur. Müşteri ve uzman tekrarları, farklı tutar, erken onay, üçüncü kişi, eski RPC, geçmişi değiştirme, fiyat tutarsızlığı ve mutabakat farkı test edilir.
- Edge 390 ve 1280 pikselde tutar gösterimi ve onay çağrısı sahte sunucu yanıtı ile sınanır.

## Açık kabul maddeleri

Bağımsız QA ve geçmiş verilerle yükseltme provası bekliyor. Gerçek Supabase, fiziksel Android, sağlayıcı ve dış mutabakat test edilmedi. Ek hizmet veya fiyat değişikliğine iki taraflı onay akışı (A44), komisyon borcu ve ters kayıtlar ile sağlayıcı işlemleri bu pakete dahil değil. Kapora için nakit onayı açılmaz. Kart ve gerçek para kilidi korunur. G07/G08 ve Public Beta için yayın onayı verilmedi.
