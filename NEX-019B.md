# NEX-019B · Geçmiş ödemelerle yükseltme provası

Tek başına `node qa/finance-upgrade.mjs` ile çalışır. `npm test` ve `TEST.cmd` aynı testi temiz kurulumdan sonra, tarayıcı kontrollerinden önce çalıştırır.

Test ayrı bir bellek içi PGlite veritabanında 40 eski migration’ı uygular. Sentetik kullanıcılarla altı ödeme oluşturur. Ardından yalnızca `20261230001900_finance_integrity.sql` dosyasını uygular. Ödemeler, ödeme tercihleri, olaylar ve başarısız kart denemesi geçiş öncesiyle birebir karşılaştırılır. Her ödeme için tek açılış satırındaki tutarlar, komisyon oranı ve durum denetlenir.

| Eski nakit kaydı | Geçişten sonra beklenen |
| --- | --- |
| Onaysız, tamamlanmış iş | 153.387 kuruş için iki yeni onayla bir kez kapanır. |
| Yalnızca müşteri onaylı | Her iki tarafın çağrısı da PT409 ile reddedilir. Kayıt değişmez. |
| İki onaylı ve ödenmiş | Ödenmiş kalır. Geçmişe dönük onay üretilmez. Mutabakat raporunda görünür. |

Tek taraflı kayıt da inceleme gerektirir. Mevcut mutabakat görünümü bu örneği listelemez. İnceleme uyarısı onay çağrısında döner.

Bu prova NEX-019A’nın yerel yükseltme kontrolünü kapsar. Bağımsız QA, gerçek Supabase verisi, ödeme sağlayıcısı ve yayın onayı kapsam dışındadır.
