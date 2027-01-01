# Tamİşim · Deneme ortamı işletim kararı

Bu kurallar yalnız sentetik verilerle izole deneme için seçildi. Gerçek kullanıcı, belge, ödeme ve yasal saklama kararları için yayın izni vermez.

## Yetki ve hesaplar

- Müşteri ve uzman aynı kişinin oturumu içinde iki görünüm olabilir. Yetkiyi RLS ve ilgili RPC belirler. Platform yöneticisi taraf olduğu randevuya müdahale edemez.
- E-posta kimliğiyle kurtarmada Auth tarafından doğrulanan hesap değişirse işlem durur. Şifre değişikliğinde diğer yenileme oturumları kapatılır. Korumalı tablolarda ve özel nesnelerde oturum kimliği Auth kaydıyla eşleşmelidir. Mevcut imzalı URL süre sonuna kadar kullanılabilir. Şüpheli erişimde hesabı askıya al ve oturumları iptal et.
- SMS ve kişisel belge alımı kapalı. Kayıp numara veya ihtilaflı hesap için destek kaydı açılır. İnceleme tamamlanmadan bir hesaptan diğerine kimlik, belge veya geçmiş taşınmaz.
- Her ilan için en fazla 5, hesap başına toplam 25 açık veya saklanan fotoğraf. Dosya başına 8 MiB. Tarayıcı görseli en uzun kenarı 1280 piksel olan JPEG biçiminde yeniden üretir. Denemede check-listing-photo dosyayı açarak biçim, boyut, özet, oturum ve sahipliği doğrular. Bu işlev olmadan yeni görsel yayınlanamaz. İmzalı adres 10 dakika geçerlidir. Paylaşma. Bağlantı süresinin bitmesi önceden indirilmiş veriyi silmez.

## Randevu ve itiraz

1. Yalnız taraflar, onaylanmış güncel randevu için gerekçeli talep açabilir. Aynı konu ve revizyonda aynı kişinin ikinci açık talebi kabul edilmez.
2. Başlamamış işte görevli tarafların yanıtını inceler. Saat iptali gerekiyorsa yönetici destek satırındaki iptal işlemini kullanır. Yalnızca yanıt yazmak saati kaldırmaz. Yeni saati müşteri önerir, uzman yanıtlar.
3. Gelmeme gerekçesiyle erken iptal yapılmaz. Yola çıkılan veya başlanan işte otomatik geri dönüş yoktur. İtirazı destek sorumlusu inceler. Güvenlik ihbarını önceliklendirir. Taraf bilgisi sadece yetkili görevliye gösterilir. Mali sonuç doğuran karar alınmaz.
4. Hedef ilk yanıt güvenlikte 1 saat, diğer konularda 1 iş günü. Hafta sonu normal başvurular pazartesi aynı saate taşınır. Saat dilimi Europe/Istanbul, resmi tatiller hesaba katılmaz. Önce en erken yanıt tarihi gösterilir. Cevaplanmamış dosyayı çözülmüş sayma. Çakışan karar veya eski randevu sürümünde güncel kaydı yeniden incele.

## Veri yaşam döngüsü ve kurtarma

- Sentetik dosyaları çalışma sonunda kaldır. Oturum başlangıcında yalnız hesap sahibinin 24 saati aşan bağlantısız beta JPEG yüklemeleri Storage API ile temizlenir. Geri dönmeyen hesapların yetim nesnelerini günlük incele. Veritabanı bağlantısı ve devam eden yükleme olmadığını doğrulamadan silme. Örnek hesapları erişime kapat. Şema geçmişi ve örnek iş kanıtlarını 30. günde yeniden değerlendir. Bu süre üretim için yasal saklama süresi değildir.
- Silme işlemini yalnız ayrı yetkili operatör yürütür. Oturumlar, nesneler, profil, Auth ve saklama değerlendirmesi için bağımsız referanslar gerekir. Referanslara hassas veri yazma. Kapanış ekranı bu işlemleri gerçekleştirmez. Aktif iş, delil koruması veya bağlı kayıt varsa otomatik silme durur.
- Deneme hedefi en fazla 24 saatlik veri kaybı ve 4 saatlik kesinti. Günde bir katalog ve veritabanı yedeği, ayrı nesne kopyası ve içerik özeti gerekir. Ayrı ortama geri yükle, rol erişimini, nesne özetlerini, iş ve mutabakat kayıtlarını karşılaştır. Gerçek zamanlayıcı ve harici alarm teslimi kurulmadan hedefler karşılanmış sayılmaz.
- İlk sorumlu depo sahibi. GitHub Actions başarısızlıkları için bildirimleri izler. Operasyon alarmı için harici alıcı ve nöbet planı ayrıca doğrulanmalıdır. Kayıt sızıntısı, oturum karışması, mükerrer işlem veya mutabakat farkında denemeyi durdur. İçerik ve parola paylaşmadan olay kaydı aç.
- Başlangıç yük bütçesi 10 eşzamanlı sentetik kullanıcı, 15 dakika, p95 okuma 2 saniye altında ve hata oranı %1 altında. Onaysız dış yük oluşturma. Bu değerler hedeflerdir.

- Deneme için hesap başına 60 saniyede en çok 10 ilan, 20 teklif, 30 iş mesajı, 20 teklif mesajı, 5 destek ve 5 şikâyet kaydı oluşturulur. Ağ ve oturum açma sınırları ayrı değerlendirilir.
- Yerel kapasite profili için yalnız ayrılmış 127.0.0.1 port 55439 PostgreSQL 17 kümesinde NEX_LOCAL_TEST_PASSWORD ile node qa/capacity.mjs çalıştırılır. CI kısa profili kullanır. Sağlayıcı kapasitesi hakkında sonuç çıkarılmaz.

## Silme taleplerinin devri

1. İşleme alınan talep için yetkili operatör expert_security.deletion_progress görünümünden bekleyen adımları inceler. Aynı anda hesap başına tek açık talep olabilir. Geçmişte çakışan kayıt varsa yükseltme öncesi yetkili kararını bekle.
2. Saklama yükümlülüğü, açık ihtilaf, devam eden iş veya korunan geçmiş varsa silmeyi durdur. Bağlı kayıtları zorla kaldırma. Oturumlar, özel dosyalar ve kimlik işlemleri yalnız ilgili sağlayıcının yetkili arayüzüyle yürütülür. Her adımda doğrulanmış ayrı işlem referansını kaydet. Yeniden başlarken önce sağlayıcı sonucunu kontrol et.
3. Auth kaydı kaldırıldığında talep korunur, kullanıcı bağlantısı, talep açıklaması ve eski not temizlenir. Beş işlem kaydı ve ayrılmış kimlik olmadan işlem tamamlanamaz. Kapanışta kişisel veri içermeyen 3–80 karakterlik harf, sayı, alt çizgi veya kısa çizgi içeren kod kullan. Operatör beyanları otomatik sağlayıcı teyidi sayılmaz.

## Sürümleme

- 57 kaynak sürümünü temsil eden ayrı staging projesi birleştirilmiş başlangıç migration'ı ve devamındaki değişikliklerle kuruldu. Bu ortamda kaynak envanteri için qa/catalog.sql içindeki supabase_migrations.schema_migrations yerine expert_security.staging_sources kullan. Bu tablo kaynak sırasını gösterir. Sağlayıcı geçmişini değiştirme. Mevcut projede her zaman gerçek migration geçmişini incele. Deneme paketini doğrudan canlı projeye uygulama.
- qa/catalog.sql tek JSON değerini dışarı aktarır. node qa/catalog.mjs inventory.json --final eksik sürüm, RLS, kova ve mesaj kapsamını denetler. Ayrı bir kopyada yükseltme ve geri alma provası yapılmadan mevcut veritabanını değiştirme.
- Web paketi yalnız deneme projesinin yayınlanabilir anahtarıyla qa/staging.mjs tarafından üretilir. Depo kökünü sunma. Yerel alan adı localhost, port 4184. Yayın için doğrulanmış alan adı ve HTTPS gerekir. Başka bir alana yönlendirme yapma.
- Tarayıcıda sürüm geri dönüşü için son bilinen çalışan statik paketi yeni bir worker sürümüyle sun. Şemayı geriye almak yerine önce yazıları durdur ve ayrı ortamdaki geri yüklemeyi değerlendir. Açık taslakları otomatik yenileme.
