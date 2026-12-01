# CLAUDE.md — Berrak

Bu dosya Claude Code'un bu repoda nasıl çalışacağını tanımlar. Ürünün ne olduğu ve kapsamı için `docs/SPEC.md`'yi oku; her oturumun başında ikisini de oku.

## Proje özeti

**Berrak**, lucid (berrak) rüya pratiği için bir mobil uygulama. Mağaza adı: "Berrak: Lucid Rüya Günlüğü" (İngilizce: "Berrak: Lucid Dream Journal"). Kodda, paket adlarında ve repo adında `berrak` kullanılır. İlk kullanıcı geliştiricinin kendisi; uygulama önce kişisel kullanım için, Türkçe öncelikli olarak yapılıyor. Amaç: rüya hatırlamayı artırmak, reality check alışkanlığı kazandırmak ve WBTB/MILD pratiğini kolaylaştırmak.

## Teknoloji

- React Native + **Expo** (güncel stabil SDK), **TypeScript** (strict)
- Navigasyon: **Expo Router** (dosya tabanlı)
- Veri: **local-first**, cihazda **expo-sqlite**. Backend yok, hesap yok, analitik yok (Faz 1).
- Bildirimler: **expo-notifications** (yerel, zamanlanmış)
- Ses kaydı: **expo-audio**
- Çoklu dil: i18n altyapısı baştan kurulur; **Türkçe varsayılan**, İngilizce ikinci dil. Arayüz metni koda gömülmez, çeviri dosyalarına yazılır.
- Test: Jest + React Native Testing Library. İş mantığı (zamanlama, istatistik, rüya işareti çıkarımı) saf fonksiyonlar olarak yazılır ve test edilir.

Yeni bir bağımlılık eklemeden önce gerekçesini söyle ve onay iste. Expo ile uyumlu olmayan, native kod gerektiren paketlerden kaçın; gerekiyorsa önce sor.

## Skill'ler

Oturum başında kullanılabilir skill'leri kontrol et ve işe uyanları kullan. Özellikle:

- Arayüz ve görsel tasarım işlerinde (ekranlar, tema, tipografi, boş durumlar) varsa **frontend-design** skill'ini yükle ve ona göre çalış. Hazır şablon görünümünden kaçın.
- Grafik/istatistik ekranlarında varsa **dataviz** skill'ini kullan.
- Uygulama içi metinlerde (onboarding, açıklamalar, bildirim metinleri) varsa yazım/üslup skill'lerini (ör. **unslop**) son kontrol olarak kullan.

Hangi skill'i neden kullandığını kısaca belirt.

## Tasarım yönü

- Gece kullanılan bir uygulama: **koyu tema varsayılan**, düşük parlaklık, göz yormayan kontrast. Sabah kaydı yarı uykulu yapılır: büyük dokunma alanları, en az adım.
- Ton sakin ve dürüst. "Bu gece lucid rüya göreceksin" gibi abartılı vaatler yok; uygulama pratiği destekler, sonucu garanti etmez.
- Mistik/fal estetiğinden uzak dur; bilim temelli ama sıcak.

## Kod kuralları

- Klasör yapısı:
  - `app/` — Expo Router ekranları
  - `src/features/<özellik>/` — özellik bazlı bileşen, hook ve mantık (journal, reality-check, wbtb, stats)
  - `src/db/` — şema, migration'lar, repository fonksiyonları
  - `src/lib/` — ortak yardımcılar (tarih, zamanlama, i18n)
  - `src/i18n/` — `tr.json`, `en.json`
- Bileşenler küçük ve tek amaçlı. İş mantığı bileşenlerin içine yazılmaz.
- Veritabanı şeması değişince migration yaz; mevcut veriyi asla silme.
- Rüya kayıtları mahremdir: loglara rüya içeriği yazma, dışarıya veri gönderme.

## Çalışma şekli

- Bir grup özellik için tek bir plan yaz (özellik başına: etkilenen dosyalar, veri modeli değişikliği, test planı) ve bir kez onay al. Onaydan sonra özellikleri arka arkaya, her özellikten sonra durmadan yap.
- Yalnızca şu durumlarda dur ve sor: yeni bağımlılık, kullanıcının vermesi gereken bir karar (metin, süre, tasarım), kapsam dışı bir şey ya da planın tutmadığı bir durum.
- Her özellik çalışır durumda ve ayrı bir commit olarak bitsin (testler geçmiş). Push'u grubun sonunda yap.
- Telefonda deneme grubun sonunda toplu yapılır.
- Kısa ve az token harcayarak çalış: gereksiz ara rapor yazma.
- Bitirdiğinde: tip kontrolü (`tsc --noEmit`), lint ve testleri çalıştır, sonucu söyle.
- `docs/SPEC.md`'deki **kapsam dışı** listesinde olan bir şeyi kendiliğinden ekleme. Faydalı olacağını düşünüyorsan öner, ekleme.

## Git

- Commit mesajları kısa ve İngilizce, Conventional Commits formatında (`feat:`, `fix:`, `chore:` ...).
- **Commit ve PR'larda Claude'u kredilendirme:** `Co-Authored-By`, "Generated with Claude Code" ya da oturum satırı ekleme. Tek yazar geliştiricinin kendisi olmalı.
- Kullanıcı istemedikçe push yapma.
