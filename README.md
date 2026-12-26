# FitTrack

FitTrack, egzersiz sürecini tek ekrandan takip etmek için geliştirdiğim Türkçe bir antrenman günlüğü. Her kayıtta egzersiz adı, kas grubu, tarih, set, tekrar ve ağırlık bilgisi bulunur.

![FitTrack antrenman günlüğü](screenshots/FitTrack.jpg)

## Kullanım

- İlk açılışta 12 örnek kayıt görünür. Örnekleri temizle düğmesi yalnızca değiştirilmemiş örnekleri siler.
- Egzersiz ekle düğmesiyle kayıt oluşturabilir, kalem simgesiyle düzenleyebilir ve çöp kutusu simgesiyle silebilirsiniz.
- Egzersiz adına göre arama ve kas grubu filtresi birlikte çalışır. Her sayfada en fazla altı kayıt görünür.
- Özet kartları tüm kayıtları kapsar. Masaüstündeki küçük grafikler son yedi günün günlük değerlerini gösterir.
- Antrenman hacmi her kaydın set × tekrar × ağırlık değerlerinin toplamıdır. Örneğin 4 set, 10 tekrar ve 80 kg için hacim 3.200 kg olur.

Veriler tarayıcının LocalStorage alanında tutulur. Hesap veya sunucu gerekmez. Tarayıcı verileri temizlenirse kayıtlar kaybolur. Farklı cihazlar, tarayıcılar ve site adresleri kayıtları paylaşmaz.

## Teknolojiler

React, Vite, JavaScript, HTML, CSS, LocalStorage ve Lucide React. Inter yazı tipini Fontsource üzerinden yerel olarak kullandım.

## Kurulum

Node.js 22.12 veya üzeri ve npm ile proje klasöründe çalıştırın.

```bash
npm ci
npm run dev
```

Terminaldeki yerel adresi tarayıcıda açın.

## Yayına hazırlık

```bash
npm run build
npm run preview
```

Vite, uygulamayı dist klasörüne tek HTML dosyası olarak derler. Vercel veya Netlify için derleme komutu `npm run build`, çıktı klasörü `dist` olur.

## Yapay zekâ desteği

ChatGPT ile ekran düzenini ve kayıt alanlarını planladım. React bileşenlerini oluştururken, CSS ile küçük ekranlara uyarlarken ve LocalStorage kayıt mantığını kurarken kod desteği aldım. ChatGPT tarayıcıda örnek kayıt ekleme, sayfayı yenileme, arama, filtreleme, güncelleme ve silme adımlarını kontrol etti. README taslağını da ChatGPT ile hazırladım.
