# Atlas

**[Atlas’ı web’de aç](https://atlas.ahmetakaslan.com/) · [Android APK’yı indir](https://github.com/ahmetakaslan1/interaktif-atlas/releases/latest/download/Atlas-Android.apk)**

Atlas, haritaya dokunarak keşfedebileceğin Türkçe bir coğrafya ve bilim uygulaması. İki il arasındaki mesafeyi ölçebilir, bir ülkenin Türkiye ile saat farkına bakabilir ya da doğduğun günün gökyüzünü inceleyebilirsin.

| Bölüm | Neler yapabilirsin? |
| --- | --- |
| Dünya | Türkiye’nin 81 ilini ve dünya ülkelerini keşfet. İlleri yüz ölçümlerine göre karşılaştır, kuş uçuşu ve karayolu mesafelerini gör. |
| Gökyüzü | Güneş Sistemi’ni gez, gezegenlere dokun ve seçtiğin konum için Ay ile Güneş takvimini incele. |
| Ölçek | Atomdan galaksiye farklı büyüklükleri karşılaştır. Deniz seviyesinin üstündeki yükseklikleri ve okyanus derinliklerini keşfet. |
| Zaman | Anadolu beyliklerinin merkezlerini haritada bul ve Dünya’nın geçmişini bir yıla sığdıran jeolojik takvimi gez. |
| Doğa | İl bazında canlı gözlemlerine bak. Periyodik tablodan bir element seçerek özelliklerini incele. |

**Telefonda kullanım.** Android APK’sını indirip aç ve Android’in kurulum adımlarını izle. Bu sürüm 64 bit ARM işlemcili telefonlar içindir ve Expo Go gerektirmez. Tarayıcıdan kullanmak için web bağlantısını açman yeterli.

**Çevrimdışı kullanım.** Android uygulamasında il haritası, il araması ve kuş uçuşu mesafe ölçümü çevrimdışı çalışır. Favoriler ve görünüm tercihleri cihazda saklanır. Çevrimiçi rota sorgusu internet bağlantısı kullanır.

## Veriler ve lisans

İl nüfusları ve temel il bilgileri [Türkiye API](https://github.com/ubeydeozdmr/turkiye-api#data) üzerinden alınır. Merkez koordinatlarının kaynağı © OpenStreetMap katkıcılarıdır. İl sınırları, geoBoundaries gbOpen Türkiye ADM1 (2021) verisinden sadeleştirilmiş ve haritaya yansıtılmıştır. Türetilen sınır ve komşuluk verileri aynı lisansla paylaşılır. [Sınır verisi](https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/TUR/ADM1/geoBoundaries-TUR-ADM1_simplified.geojson) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)

Karayolu mesafelerinde Karayolları Genel Müdürlüğünün iller arası mesafe cetveli, doğal katmanlarda Natural Earth verileri kullanılır. [KGM mesafe cetveli](https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Root/Uzakliklar/ilmesafe.xlsx) · [Natural Earth](https://www.naturalearthdata.com/)

Atlas, Expo, React Native ve TypeScript ile geliştirilmiştir. [Yazılım lisansı](LICENSE)
