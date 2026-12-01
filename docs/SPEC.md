# SPEC — Berrak (Faz 1 / MVP)

> Uygulama adı: **Berrak**. Mağaza adı: "Berrak: Lucid Rüya Günlüğü" / "Berrak: Lucid Dream Journal". Kodda `berrak`.

## Amaç

Geliştiricinin kendi lucid rüya pratiği için her gün gerçekten açtığı bir uygulama. Başarı ölçütü: 3–4 hafta boyunca günlük kullanım ve rüya hatırlama sayısında artış. Pazar testi bu fazın konusu değil.

## Kullanıcı akışları

1. **Sabah kaydı (en önemli akış):** Uyanınca uygulamayı aç → tek dokunuşla sesli ya da yazılı kayıt → isteğe bağlı: başlık, etiketler, ruh hâli, "lucid'di" işareti, netlik (1–5). Sesli kayıttan sonra metin eklemek isteğe bağlı.
2. **Gün içi reality check:** Kullanıcının seçtiği saat aralığında (ör. 09:00–22:00), günde N adet (varsayılan 6) rastgele zamanlı bildirim. Bildirim metni bir reality check yönergesi içerir ("Burnunu kapatıp nefes almayı dene. Rüyada mısın?").
3. **WBTB alarmı:** Kullanıcı yatış saatini girer, uygulama ~4,5–6 saat sonrasına alarm kurar. Alarmdan sonra kısa bir MILD yönergesi ekranı (niyet cümlesi) gösterilir.
4. **Uyku öncesi niyet:** Yatmadan önce kısa bir ekran: bu geceki niyet cümlesi ve son rüyalardaki rüya işaretleri.
5. **İstatistik:** Son 7/30 günde kaydedilen rüya sayısı, lucid rüya sayısı, kayıt serisi (streak), en sık etiketler.

## Veri modeli (taslak)

- `dreams`: id, created_at, dream_date (rüyanın görüldüğü gece), title, body, audio_uri, is_lucid, clarity (1–5), mood
- `tags`: id, name · `dream_tags`: dream_id, tag_id
- `settings`: anahtar-değer (reality check aralığı ve sayısı, yatış saati, WBTB açık/kapalı, dil)
- `reality_check_log`: id, scheduled_at, opened_at (bildirimin açılıp açılmadığı, isteğe bağlı)

Rüya işaretleri Faz 1'de etiketlerden türetilir (en sık geçen etiketler). Otomatik metin analizi yok.

## Ekranlar

- Bugün / ana ekran: büyük "Rüyanı kaydet" butonu, seri, bu geceki niyet
- Kayıt ekranı (ses + metin)
- Günlük listesi + arama + etiket filtresi
- Rüya detayı / düzenleme
- İstatistik
- Ayarlar (reality check, WBTB, dil, veri dışa aktarma)
- İlk açılış: 3 ekranlık kısa onboarding (lucid rüya nedir, reality check, WBTB) ve bildirim izni

## Kapsam dışı (Faz 1'de YOK)

- Yapay zeka ile rüya yorumu, görsel ya da video üretimi
- Hesap, giriş, bulut senkronizasyonu, backend
- Abonelik, ödeme, reklam
- Sosyal özellikler, paylaşım akışı
- Giyilebilir cihaz entegrasyonu (Zepp OS / Amazfit → Faz 2 adayı)
- REM tespiti
- Sesli kaydın otomatik metne çevrilmesi (Faz 2 adayı)

## Bilinen teknik riskler

- **WBTB alarmının güvenilirliği:** Yerel bildirimler sessiz modda ya da odak modunda çalmayabilir; gerçek bir alarm gibi davranmaz. iOS'ta AlarmKit (iOS 26+) ve Android'de exact alarm izni araştırılmalı. İlk sürümde bildirimle başla, sınırlamayı ayarlarda açıkça yaz.
- **iOS bildirim sınırı:** Bir uygulama aynı anda sınırlı sayıda yerel bildirim planlayabilir (iOS'ta 64). Reality check'ler birkaç günlük pencerelerle planlanmalı ve uygulama her açıldığında yenilenmeli.
- **Ses dosyaları:** Uygulamanın kendi dizininde tutulur; kayıt silinince dosya da silinir.

## Faz 2 adayları (karar verilmedi)

- Zepp OS mini uygulaması ile bilekte titreşimli reality check
- Sesli kaydın cihaz üzerinde metne çevrilmesi
- Rüya metinlerinden otomatik rüya işareti çıkarımı
- İngilizce mağaza sayfası ve yayın
