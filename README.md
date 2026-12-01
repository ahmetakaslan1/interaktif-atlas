<h1 align="center">🧭 Atlas</h1>

<p align="center"><strong>Türkiye’nin 81 ilinden Güneş Sistemi’ne uzanan etkileşimli Türkçe atlas.</strong></p>

<p align="center">
  <img alt="Sürüm 1.0.1" src="https://img.shields.io/badge/s%C3%BCr%C3%BCm-1.0.1-475569">
  <img alt="Android ve Web" src="https://img.shields.io/badge/platform-Android%20%2F%20Web-0F766E">
  <img alt="Dil Türkçe" src="https://img.shields.io/badge/dil-T%C3%BCrk%C3%A7e-475569">
</p>

<p align="center">
  <a href="https://atlas.ahmetakaslan.com/"><img alt="Atlas’ı web’de aç" src="https://img.shields.io/badge/Web%E2%80%99de_a%C3%A7-075D60?style=for-the-badge"></a>
  <a href="https://atlas.ahmetakaslan.com/Atlas-Android.apk"><img alt="Android APK’yı indir" src="https://img.shields.io/badge/Android_APK%E2%80%99y%C4%B1_indir-244A78?style=for-the-badge&amp;logo=android&amp;logoColor=white"></a>
</p>

Web sürümü tarayıcıda açılır. 64 bit ARM işlemcili Android telefonlarda APK’yı indirip açman ve kurulumu onaylaman yeterli. Expo Go gerekmez. [GitHub sürümleri](https://github.com/ahmetakaslan1/interaktif-atlas/releases)

## Atlas’ta ne keşfedebilirsin?

| Merak ettiğin soru | Nereden başlamalı? |
| --- | --- |
| **Ankara ile Van arası kaç kilometre?** | 🌍 **Dünya** · Haritada iki il seç, kuş uçuşu ve karayolu mesafelerini karşılaştır. Dünya haritasında bir ülkeye dokunup Türkiye ile saat farkına bak. |
| **Doğduğum gün Ay hangi evredeydi?** | 🌙 **Gökyüzü** · Tarihini ve konumunu seçip o günün gökyüzünü incele. Güneş Sistemi’nde bir gezegene dokunarak onu yakından tanı. |
| **Everest’in yüksekliği mi, Mariana Çukuru’nun derinliği mi daha fazla?** | 🌊 **Ölçek** · Deniz seviyesinden yukarı ve aşağı ilerleyerek ikisini karşılaştır. Evrenin ölçeğinde atomdan galaksiye geç. |
| **Dünya’nın geçmişi bir yıl sürseydi insanlar ne zaman ortaya çıkardı?** | ⏳ **Zaman** · Jeolojik takvimde bir olay seçip yılın hangi gününe denk geldiğini gör. Tarih Atlası’nda Anadolu beyliklerinin merkezlerini bul. |
| **Muğla’da hangi kuşlar gözlenmiş?** | 🌿 **Doğa** · Canlı Atlası’nda ili seçip kuş gözlemlerini süz. Elementler bölümünde periyodik tabloya dokunarak maddelerin özelliklerini incele. |

> **Çevrimdışı keşif** · Android’de il haritasını açabilir, plaka veya adla il arayabilir ve kuş uçuşu mesafe ölçebilirsin. Favorilerin ve görünüm tercihlerin cihazında saklanır. Canlı rota sorgusu internet kullanır.

<details>
<summary><strong>Veri kaynakları ve lisanslar</strong></summary>

İl nüfusları ve temel il bilgileri [Türkiye API](https://github.com/ubeydeozdmr/turkiye-api#data) üzerinden alınır. Merkez koordinatlarının kaynağı © OpenStreetMap katkıcılarıdır. İl sınırları, geoBoundaries gbOpen Türkiye ADM1 (2021) verisinden sadeleştirilmiş ve haritaya yansıtılmıştır. Türetilen sınır ve komşuluk verileri aynı lisansla paylaşılır. [Sınır verisi](https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/TUR/ADM1/geoBoundaries-TUR-ADM1_simplified.geojson) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)

Karayolu mesafelerinde Karayolları Genel Müdürlüğünün iller arası mesafe cetveli, doğal katmanlarda Natural Earth verileri kullanılır. [KGM mesafe cetveli](https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Root/Uzakliklar/ilmesafe.xlsx) · [Natural Earth](https://www.naturalearthdata.com/)

Atlas, Expo, React Native ve TypeScript ile geliştirilmiştir. [Yazılım lisansı](LICENSE)

</details>

<details>
<summary><strong>Geliştiriciler için hızlı başlangıç</strong></summary>

Atlas, Expo ve React Native ile geliştirilmiş bir TypeScript uygulamasıdır. Depoyu klonladıktan sonra proje klasöründe Node.js ve npm ile şu komutları çalıştır:

```sh
npm ci
npm run web
```

Telefonda denemek için `npm start` çalıştır. Telefon ve bilgisayar aynı Wi-Fi ağındayken QR kodunu uyumlu bir Expo Go sürümüyle aç.

</details>

---

## Ben Yaptım

Geliştirici: **Ahmet Akaslan** ([@ahmetakaslan1](https://github.com/ahmetakaslan1))
