# NEX-019B · Geçmiş ödemelerle yükseltme provası

Tek başına `node qa/finance-upgrade.mjs` ile çalışır. `npm test` ve `TEST.cmd` aynı testi temiz kurulumdan sonra, tarayıcı kontrollerinden önce çalıştırır.

Test ayrı bir bellek içi PGlite veritabanında 40 eski migration’ı uygular. Sentetik kullanıcılarla sekiz ödeme oluşturur. Ardından `20261230001900_finance_integrity.sql` dosyasını uygular. Ödemeler, ödeme tercihleri, olaylar ve başarısız kart denemesi geçiş öncesiyle birebir karşılaştırılır. Her ödeme için tek açılış satırındaki tutarlar, komisyon oranı ve durum denetlenir.

| Eski nakit kaydı | Geçişten sonra beklenen |
| --- | --- |
| Onaysız, tamamlanmış iş | 153.387 kuruş için iki yeni onayla bir kez kapanır. |
| Yalnızca müşteri veya yalnızca uzman onaylı | Her iki tarafın çağrısı da PT409 ile reddedilir. Kayıt değişmez. |
| İki onaylı ve ödenmiş | Ödenmiş kalır. Geçmişe dönük onay üretilmez. Mutabakat raporunda görünür. |

## NEX-019C · Kısmi nakit onayları

NEX-019A aşamasında tek taraflı eski onaylar yalnızca onay çağrısında inceleme uyarısı verir. `20261231001900_reconcile_partial_cash.sql` sonrasında `finance_internal.reconciliation_errors` bu kayıtları da listeler. Bekleyen nakit ödemede onay zamanı bulunan taraf için kişi ve tutarla eşleşen günlük satırı aranır. Geçerli ilk onaydan sonra diğer tarafı bekleyen ödemeler bu nedenle rapora girmez. Rapor ödeme durumunu değiştirmez.

Bu prova NEX-019A’nın yerel yükseltme kontrolünü kapsar. Bağımsız QA, gerçek Supabase verisi, ödeme sağlayıcısı ve yayın onayı kapsam dışındadır.
