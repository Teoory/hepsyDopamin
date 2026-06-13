># [https://hepsydopamin.kofu.com.tr/](https://hepsydopamin.kofu.com.tr/)

---

# [🛍️ HepsyDopamin](https://hepsydopamin.kofu.com.tr/)

> **Tamamen frontend tabanlı bir alışveriş simülasyon oyunu.**
> Gerçek para harcamadan alışveriş deneyimini yaşa — sanal kredi kazan, ürün topla, seviye atla!

---

## 🎮 Ne Bu?

FakeShop Simulator; AliExpress'ten ilham alınarak tasarlanmış, tamamen tarayıcıda çalışan bir alışveriş simülasyonu oyunudur. Backend yok, gerçek ödeme yok, veritabanı yok — sadece eğlence.

Sanal kredinle ürün satın al, nakliye süreçlerini takip et, görevler tamamla, başarımlar kazan ve koleksiyonunu büyüt!

---

## ✨ Özellikler

### 🏬 Alışveriş Deneyimi
- AliExpress tarzı ana sayfa (hero banner, promosyon alanları, trend ürünler)
- Ürün arama, filtreleme ve sıralama
- Ürün detay sayfası (galeri, yorumlar, puanlar, stok bilgisi)
- Sepet yönetimi ve sanal kredi ile ödeme
- Sipariş geçmişi ve detayları

## 📦 Gerçekçi Kargo Simülasyonu
 
Her sipariş verildikten sonra kargo, gerçek dünya lojistiğini simüle eden çok aşamalı bir süreçten geçer. Süreler gerçek zamanlı olarak işler — oyunu kapatsanız bile ilerleme devam eder.
 
### Kargo Aşamaları
 
```
Sipariş Verildi
      │
      ▼
┌─────────────────────────────────────────┐
│  1. 📋 İşleme                           │
│     Süre: 1 gün (sabit)                 │
│     Sipariş sisteme alınır, hazırlanır  │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  2. 🏭 Depo                             │
│     Süre: 1–5 saat (rastgele)           │
│     Ürün depoda paketlenir              │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  3. 🚢 İhracat Merkezi                  │
│     Süre: 1–5 saat (rastgele)           │
│     Ürün gümrük çıkış noktasına gelir   │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  4. ✈️ Uçuş Transferi                   │
│     Süre: 2–5 gün (rastgele)            │
│     Ürün hedef ülkeye uçuşta            │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  5. 🛃 Gümrük                           │
│     Süre: 1–5 saat (rastgele)           │
│     Hedef ülke gümrüğünde inceleme      │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  6. 🚐 Yerel Dağıtım                    │
│     Süre: 1–3 gün (rastgele)            │
│     Yerel kargo şirketine devredildi    │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  7. ✅ Teslim Edildi                    │
│     Sipariş tamamlandı!                 │
│     +XP ve koleksiyon ödülü verilir     │
└─────────────────────────────────────────┘
```
 
### Süre Özeti
 
| Aşama | Minimum | Maksimum | Tip |
|-------|---------|----------|-----|
| İşleme | 24 saat | 24 saat | Sabit |
| Depo | 1 saat | 5 saat | Rastgele |
| İhracat Merkezi | 1 saat | 5 saat | Rastgele |
| Uçuş Transferi | 48 saat | 120 saat | Rastgele |
| Gümrük | 1 saat | 5 saat | Rastgele |
| Yerel Dağıtım | 24 saat | 72 saat | Rastgele |
| **Toplam (min)** | **~4 gün** | | |
| **Toplam (maks)** | **~10 gün** | | |
 
### Teknik Notlar
- Kargo süreleri sipariş oluşturulduğunda `timestamp + randomDuration` ile hesaplanır ve `orderStore`'a kaydedilir
- Sayfa her yenilendiğinde `Date.now()` ile karşılaştırılarak aktif aşama belirlenir
- Tarayıcı kapalı olsa bile süre ilerler (LocalStorage'daki timestamp değişmez)
- Tracking sayfasında aktif aşama animasyonlu progress bar ile gösterilir
- Teslim sonrası sipariş "Arşiv" bölümüne taşınır
---

### 💰 Sanal Kredi Sistemi
- Başlangıç bakiyesi: **10.000 Kredi**
- Navbar'da her zaman görünür
- LocalStorage ile kalıcı

### 🎯 Görev Sistemi
- Günlük ve haftalık görevler
- Tamamlanan görevlerden kredi ve deneyim puanı kazan
- Görev ilerlemesi takip edilebilir

### 🎁 Günlük Ödüller
- Her gün giriş yaparak ödül kazan
- Ardışık giriş bonusları
- Özel günlük mücadeleler

### 🏆 Başarım Sistemi
- Alışveriş alışkanlıklarına göre kazanılabilir başarımlar
- Nadir, destansı ve efsanevi başarım seviyeleri
- Profil sayfasında sergileme

### ⭐ Seviye Sistemi
- Deneyim puanı (XP) biriktirerek seviye atla
- Her seviye yeni içerikler ve ödüller açar
- Liderlik sıralaması için altyapı hazır

### 🗃️ Koleksiyon & Envanter Sistemi
- Nadir ürünleri koleksiyonuna ekle
- Envanterde sahip olduğun ürünleri görüntüle
- Ürün nadirlik seviyeleri (Common, Rare, Epic, Legendary)

### 🎪 Event Sistemi
- Sınırlı süreli alışveriş etkinlikleri
- Özel event ödülleri ve görevleri
- Flash indirimler ve özel promosyonlar

## 💹 Dinamik Ekonomi Sistemi
 
FakeShop Simulator, tarih ve kategori bazlı olarak fiyatları otomatik etkileyen canlı bir ekonomi motoru içerir. Oyun her açıldığında ve her sipariş verildiğinde ekonomi durumu yeniden hesaplanır.
 
---
 
### 🖥️ Teknoloji Festivali
 
| Özellik | Değer |
|---------|-------|
| Tetikleyici | Her ayın **1–14. günleri** |
| Kapsam | `electronics` kategorisindeki tüm ürünler |
| İndirim Aralığı | **%5 – %15** (rastgele, ürün başına) |
| Görsel | 🎉 Festival banner + ürün kartında rozet |
 
**Mantık:**
```
Eğer currentDay >= 1 && currentDay <= 14:
  electronicsProducts.forEach → fiyat * (1 - random(0.05, 0.15))
```
 
---
 
### 🛍️ Black Friday
 
| Özellik | Değer |
|---------|-------|
| Tetikleyici | Her yıl **9, 10, 11 Kasım** |
| Kapsam | **Tüm ürünler** |
| İndirim Aralığı | **%10 – %20** (rastgele, ürün başına) |
| Görsel | 🖤 Siyah tema banner + özel rozet |
 
**Mantık:**
```
Eğer currentMonth === 11 && [9, 10, 11].includes(currentDay):
  allProducts.forEach → fiyat * (1 - random(0.10, 0.20))
```
 
---
 
### 👗 Moda Festivali
 
| Özellik | Değer |
|---------|-------|
| Tetikleyici | Her ayın **18, 19, 20. günleri** |
| Kapsam | `fashion` kategorisindeki tüm ürünler |
| İndirim Aralığı | **%5 – %20** (rastgele, ürün başına) |
| Görsel | 👗 Festival banner + ürün kartında rozet |
 
**Mantık:**
```
Eğer [18, 19, 20].includes(currentDay):
  fashionProducts.forEach → fiyat * (1 - random(0.05, 0.20))
```
 
---
 
### 📉 Ekonomik Kriz
 
| Özellik | Değer |
|---------|-------|
| Tetikleyici | **Her 5 günde bir** (%50 ihtimalle aktif olur) |
| Kapsam | **Tüm ürünler** |
| Fiyat Değişimi | **%25 artış** |
| Görsel | ⚠️ Kriz uyarı banner'ı |
 
**Mantık:**
```
Eğer currentDay % 5 === 0:
  krizAktifMi = random() < 0.5  // %50 ihtimal
  Eğer krizAktifMi:
    allProducts.forEach → fiyat * 1.25
```
 
> 💡 Birden fazla etkinlik aynı anda aktif olabilir. Uygulama sırası: önce indirimler, sonra kriz fiyat artışı. Böylece kriz sırasında bile festival ürünleri indirimli başlangıç fiyatı üzerinden pahalanır.
 
---
 
## 💎 Nadirlik & Loot Box Sistemi
 
### Nadirlik Seviyeleri
 
Her ürünün bir nadirlik (rarity) seviyesi vardır. Bu seviye ürünün görsel sunumunu, koleksiyon değerini ve loot box drop ihtimalini belirler.
 
| Seviye | Renk | Drop İhtimali | Açıklama |
|--------|------|---------------|----------|
| ⚪ **Common** | Gri | %60 | Sıradan ürünler |
| 🔵 **Rare** | Mavi | %25 | Az bulunan ürünler |
| 🟣 **Epic** | Mor | %12 | Nadir, değerli ürünler |
| 🟡 **Legendary** | Altın | %3 | Son derece nadir koleksiyon parçaları |
 
- Her ürün kartında nadirlik rozeti gösterilir
- Ürün detay sayfasında parlama / glow efekti nadirliğe göre değişir
- Koleksiyon sayfasında nadirliğe göre filtreleme yapılabilir
---
 
### 🎁 Loot Box Sistemi
 
Loot Box'lar sanal kredi ile satın alınabilen ve içinden rastgele nadirlikte ürünler çıkan sürpriz kutulardır.

### 📢 Reklam Sistemi
- Gerçekçi reklam deneyimi simülasyonu
- Banner, sidebar, feed-içi ve büyük promosyon reklamları
- JSON tabanlı veri sistemi

---

## 🛠️ Teknoloji Yığını

| Katman | Teknoloji |
|--------|-----------|
| Frontend | React 19 |
| Bundler | Vite |
| Stil | TailwindCSS |
| State Yönetimi | Zustand |
| Routing | React Router |
| Depolama | LocalStorage |

---

## 🗂️ Klasör Yapısı

```
src/
├── components/        # Yeniden kullanılabilir bileşenler
│   ├── ui/            # Temel UI bileşenleri
│   ├── layout/        # Navbar, Footer, Sidebar
│   └── shared/        # ProductCard, BannerCarousel, vb.
├── pages/             # Sayfa bileşenleri
│   ├── Home/
│   ├── Store/
│   ├── ProductDetail/
│   ├── Cart/
│   ├── Orders/
│   ├── Tracking/
│   └── Profile/
├── stores/            # Zustand store'ları
│   ├── userStore.js
│   ├── cartStore.js
│   ├── productStore.js
│   ├── orderStore.js
│   └── advertisementStore.js
├── data/              # JSON veri dosyaları
│   ├── products.json
│   ├── categories.json
│   ├── advertisements.json
│   ├── achievements.json
│   └── events.json
├── layouts/           # Sayfa layout sarmalayıcıları
├── hooks/             # Özel React hook'ları
└── utils/             # Yardımcı fonksiyonlar
```

---

## 📄 Sayfalar

| Sayfa | Route | Açıklama |
|-------|-------|----------|
| Ana Sayfa | `/` | Hero banner, trend ürünler, kategoriler |
| Mağaza | `/store` | Ürün grid'i, arama, filtreler |
| Ürün Detayı | `/product/:id` | Galeri, yorumlar, sepete ekle |
| Sepet | `/cart` | Sepet yönetimi, kredi ile satın alma |
| Siparişlerim | `/orders` | Sipariş geçmişi ve detayları |
| Kargo Takibi | `/tracking/:id` | Adım adım kargo simülasyonu |
| Profil | `/profile` | Kredi, koleksiyon, istatistikler |


---

## 📸 Ekran Görüntüleri

> <img width="1409" height="1274" alt="Ekran görüntüsü 2026-06-13 024411" src="https://github.com/user-attachments/assets/a2e5bb6d-89c0-4119-8504-a914f3460f65" />
> <img width="1322" height="1249" alt="Ekran görüntüsü 2026-06-13 024424" src="https://github.com/user-attachments/assets/88091b5e-0e0c-469e-a1b7-796f4e3ade74" />
> <img width="1291" height="1266" alt="Ekran görüntüsü 2026-06-13 024433" src="https://github.com/user-attachments/assets/14ef3e86-3940-4c82-9cc2-a27b0fda547d" />
> <img width="1276" height="246" alt="Ekran görüntüsü 2026-06-13 024440" src="https://github.com/user-attachments/assets/9d3fa5ae-4255-491d-a6ee-86f6a9e0b13e" />
> <img width="1039" height="1250" alt="Ekran görüntüsü 2026-06-13 024452" src="https://github.com/user-attachments/assets/81e081c7-d487-4c56-a6de-64af659fd149" />
> <img width="1281" height="1013" alt="Ekran görüntüsü 2026-06-13 024509" src="https://github.com/user-attachments/assets/c3c519e5-127c-4bec-b0f9-fb2a0d0e8e0e" />
> <img width="1300" height="1086" alt="Ekran görüntüsü 2026-06-13 024515" src="https://github.com/user-attachments/assets/d8190b1a-1e08-493f-a227-96b9418366d1" />
> <img width="797" height="920" alt="Ekran görüntüsü 2026-06-13 024518" src="https://github.com/user-attachments/assets/5be4e45a-29ce-47b5-bfc7-a04c084451bf" />
> <img width="1248" height="1104" alt="Ekran görüntüsü 2026-06-13 024523" src="https://github.com/user-attachments/assets/37345e78-48f3-4636-a8cc-430b18529772" />
> <img width="1360" height="1274" alt="Ekran görüntüsü 2026-06-13 024527" src="https://github.com/user-attachments/assets/75f99ce4-a3b0-496e-90ed-28498fa1a1b8" />
> <img width="1306" height="1019" alt="Ekran görüntüsü 2026-06-13 024537" src="https://github.com/user-attachments/assets/f3874187-8c8c-4f27-bb0f-c4ca01f94e80" />
> <img width="1241" height="1248" alt="Ekran görüntüsü 2026-06-13 024543" src="https://github.com/user-attachments/assets/8decbc48-36ac-4e76-8d95-cefb2aa076d9" />
> <img width="1298" height="1258" alt="Ekran görüntüsü 2026-06-13 024553" src="https://github.com/user-attachments/assets/394d1919-cd46-4fee-8e7d-cd4fd57ccc71" />
> <img width="1266" height="1259" alt="Ekran görüntüsü 2026-06-13 024601" src="https://github.com/user-attachments/assets/e93bcc3e-3129-4a5c-a196-faf7097d8614" />
> <img width="1317" height="1268" alt="Ekran görüntüsü 2026-06-13 024604" src="https://github.com/user-attachments/assets/dccf7874-74e7-4a99-8890-b753a64d9293" />
> <img width="1301" height="1284" alt="Ekran görüntüsü 2026-06-13 024621" src="https://github.com/user-attachments/assets/e258936f-617d-4d18-8786-a41d99902c9e" />
> <img width="1315" height="1276" alt="Ekran görüntüsü 2026-06-13 024638" src="https://github.com/user-attachments/assets/67ab3dbf-6630-40a3-a6b3-77d44a9f0848" />
> <img width="1343" height="1094" alt="Ekran görüntüsü 2026-06-13 024650" src="https://github.com/user-attachments/assets/f41516f0-f729-44f4-977c-819f099c53a0" />
> <img width="1308" height="827" alt="Ekran görüntüsü 2026-06-13 024652" src="https://github.com/user-attachments/assets/393a1ca5-e3ab-4821-b05c-f73be3abf51f" />
> <img width="1369" height="1233" alt="Ekran görüntüsü 2026-06-13 024714" src="https://github.com/user-attachments/assets/d3e98d33-3f72-4834-9d3e-9caa09a6a339" />
> <img width="1388" height="1224" alt="Ekran görüntüsü 2026-06-13 024720" src="https://github.com/user-attachments/assets/b7e53875-1d4d-43f2-847b-1593f1040978" />

---

## 🔮 Yakında

- [ ] Season Pass
- [ ] Marketplace sıralaması
- [ ] Kupon ve indirim kodları
- [ ] Dilek listesi
- [ ] Çok oyunculu sıralama tablosu

---

## 📜 Lisans

MIT License — dilediğin gibi kullanabilirsin.

---

<div align="center">
  <strong>🛒 Gerçek para harcama. Sanal kredi harca. Eğlen!</strong>
</div>
