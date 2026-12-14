# Jadwal Sholat TV

Aplikasi **jadwal sholat berbasis Android TV** dengan **notifikasi waktu sholat otomatis**, dibuat dengan **React Native** (Expo + `react-native-tvos`). Dipasang di TV atau TV box sebagai layar informasi masjid: menampilkan jadwal sholat harian, memunculkan layar adzan dan hitung mundur iqamah secara otomatis, dan bisa dioperasikan penuh dengan **remote TV**. Tersedia juga versi web yang berjalan di browser.

![Beranda](docs/screenshots/beranda.jpg)

## Fitur

- **Beranda**: nama dan alamat masjid, tanggal Masehi + Hijriah, jam besar, hitung mundur ke sholat berikutnya, ayat pilihan, slider gambar + ayat, 8 kartu jadwal (Imsak sampai Isya), dan teks berjalan.
- **Jadwal sholat offline**: dihitung langsung di perangkat tanpa internet, memakai parameter Kemenag RI (Subuh −20°, Isya −18°, Ashar Syafi'i, ihtiyat 2 menit, Imsak = Subuh −10 menit). Selisih dengan jadwal resmi Kemenag maksimal ±1 menit.
- **Layar Adzan otomatis**: muncul tepat saat masuk waktu Subuh, Dzuhur, Ashar, Maghrib, dan Isya. Aplikasi tidak memutar suara adzan, karena adzan dikumandangkan langsung oleh muadzin.
- **Hitung mundur Iqamah**: lama jeda bisa diatur; 10 detik terakhir berubah merah, dan 5 detik terakhir disertai bunyi bip. Pada hari Jumat, Dzuhur menjadi "Jumat" tanpa hitung mundur iqamah.
- **Layar hitam saat sholat**: setelah iqamah, layar menjadi hitam dan hanya menampilkan jam selama 5–10 menit (default 7 menit), lalu kembali ke Beranda.
- **Notifikasi otomatis**: dijadwalkan 48 jam ke depan dan diperbarui setiap hari, ditambah pengingat beberapa menit sebelum waktu sholat.
- **Pengaturan lengkap**: slider gambar (gambar bawaan, URL, atau file dari perangkat di versi web), ayat beranda (diambil otomatis dari API), nama dan alamat masjid, teks berjalan, jeda iqamah, lokasi (50+ kota bawaan + pencarian online), notifikasi dan bip, koreksi tanggal Hijriah, serta **simulasi Adzan & Iqamah**.
- **Dioperasikan dengan remote**: navigasi D-pad (panah + OK); tombol Back kembali ke layar sebelumnya dan menutup layar Adzan/Iqamah.
- **Pas di semua layar TV**: tampilan didesain pada kanvas 1280×720 lalu diskalakan otomatis untuk HD, Full HD, maupun 4K.

## Teknologi

| Bagian          | Teknologi                                                                 |
|-----------------|---------------------------------------------------------------------------|
| Framework       | React Native 0.86 (`react-native-tvos`) + Expo SDK 57                     |
| Bahasa          | TypeScript                                                                |
| Jadwal sholat   | Library [`adhan`](https://github.com/batoulapps/adhan-js) dengan parameter Kemenag RI |
| Tanggal Hijriah | Kalender Hijriah tabular + koreksi manual                                 |
| Notifikasi      | `expo-notifications` (Android), Notification API (web)                    |
| Penyimpanan     | AsyncStorage; IndexedDB untuk gambar slider di versi web                  |
| Data online     | API [equran.id](https://equran.id) (ayat & terjemahan Kemenag), [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) (pencarian lokasi) |
| Versi web       | React Native Web, bisa dipasang sebagai aplikasi (PWA)                    |
| Build           | EAS Build → file APK Android TV                                           |

## Tangkapan Layar

| Layar Adzan | Hitung Mundur Iqamah |
|-------------|----------------------|
| ![Layar Adzan](docs/screenshots/adzan.png) | ![Hitung mundur Iqamah](docs/screenshots/iqamah.jpg) |

| 10 Detik Terakhir Iqamah | Layar Hitam Saat Sholat |
|--------------------------|-------------------------|
| ![10 detik terakhir Iqamah](docs/screenshots/iqamah-akhir.jpg) | ![Layar hitam saat sholat](docs/screenshots/layar-hitam.png) |

| Pengaturan | Kelola Konten Slider |
|------------|----------------------|
| ![Pengaturan](docs/screenshots/pengaturan.png) | ![Kelola Konten Slider](docs/screenshots/kelola-slider.jpg) |

## Cara Menjalankan

Butuh **Node.js** versi LTS. Setelah clone repo ini, pasang dependensi:

```bash
npm install
```

### Opsi A: Di browser (paling cepat)

```bash
npm run web
```

Buka alamat yang muncul (biasanya http://localhost:8081). Tombol ⚙️ di kanan atas membuka Pengaturan. Untuk melihat layar Adzan & Iqamah tanpa menunggu waktu sholat, pilih **Pengaturan › Simulasi Adzan & Iqamah**.

### Opsi B: Emulator / perangkat Android TV

Butuh **Android Studio** (untuk Android SDK & emulator).

1. Android Studio › **Device Manager** › *Create Virtual Device* › kategori **TV** (mis. *Television 1080p*) › pilih image Android 14 › jalankan emulatornya.
2. Jalankan:
   ```bash
   npm run prebuild:tv
   npm run android
   ```
   `prebuild:tv` membuat folder `android/` khusus TV (banner Leanback, tanpa layar sentuh).

Untuk TV sungguhan: aktifkan *Developer options* › *USB/ADB debugging* di TV, lalu `adb connect <ip-tv>` sebelum `npm run android`.

### Opsi C: Membuat file APK

Dengan EAS (build di cloud Expo, tidak perlu Android Studio):

```bash
npx eas-cli@latest build -p android --profile preview
```

Profil `preview` di `eas.json` menghasilkan file `.apk` versi TV (`EXPO_TV=1`) yang bisa dipasang langsung ke Android TV / TV box.

## Versi Web

Versi web punya fitur yang sama dengan versi TV, ditambah:

| Fitur web | Keterangan |
|-----------|------------|
| Keyboard = remote TV | ← ↑ → ↓ pindah sorotan, **Enter** pilih, **Esc / Backspace** kembali |
| Layar penuh | Tekan **F** atau klik dua kali di layar. Kursor mouse hilang otomatis setelah 3 detik diam |
| Notifikasi browser | Muncul tiap masuk waktu sholat + pengingat, selama halaman tetap terbuka |
| Gambar slider dari perangkat | Pilih JPG/PNG/WebP dari komputer; diperkecil otomatis (maks. 1920×1080) dan disimpan di browser |
| Layar tetap menyala | Memakai Screen Wake Lock |
| Bisa dipasang sebagai aplikasi | Di Chrome/Edge: ikon *Instal* di address bar |

Membuat versi jadi yang siap di-hosting:

```bash
npm run build:web     # hasil di folder dist/
npm run serve:web     # coba hasil build di http://localhost:8090
```

Isi folder `dist/` bisa diunggah ke hosting statis mana pun (Netlify, Vercel, GitHub Pages, hosting cPanel, dll.).

## Tentang Suara

Aplikasi **tidak memutar suara adzan**: layar Adzan hanya penanda visual, adzan tetap dikumandangkan muadzin. Saat masuk waktu sholat, Android menampilkan notifikasi dengan bunyi notifikasi biasa. Satu-satunya suara dari aplikasi adalah bip pendek di 5 detik terakhir hitung mundur iqamah, yang bisa dimatikan di **Pengaturan › Notifikasi & Suara**.

## Struktur Folder

```
App.tsx                      Root: font, provider, layar aktif, overlay Adzan/Iqamah, penjadwal notifikasi
src/
  lib/prayer.ts              Perhitungan jadwal sholat (adhan + parameter Kemenag)
  lib/hijri.ts               Konversi tanggal Hijriah
  lib/time.ts                Format jam/tanggal per zona WIB/WITA/WIT
  lib/notifications.ts       Notifikasi sistem otomatis (expo-notifications)
  lib/notifications.web.ts   Notifikasi versi browser (Notification API)
  lib/localImages.web.ts     Gambar slider dari file perangkat (versi web, IndexedDB)
  lib/fullscreen.ts          Layar penuh versi web
  lib/locations.ts           Daftar kota bawaan + pencarian lokasi online
  lib/quran.ts               Ambil ayat dari API equran.id
  state/settings.tsx         Pengaturan + penyimpanan (AsyncStorage)
  state/phase.tsx            Alur status Beranda → Adzan → Iqamah → Layar hitam
  state/navigation.tsx       Navigasi antar layar + tombol Back remote
  components/                Kanvas layar, tombol fokus TV, teks berjalan, slider, dll.
  screens/                   Semua layar (Beranda, Adzan, Iqamah, Pengaturan, …)
assets/                      Gambar slider bawaan, latar iqamah, ikon, banner TV, bunyi bip
public/                      Template HTML, manifest PWA, dan ikon versi web
docs/screenshots/            Tangkapan layar untuk README
```

## Catatan

- Di Android TV, notifikasi sistem dari aplikasi pihak ketiga tampil terbatas (tergantung merek/versi Google TV). Karena itu penanda utama di TV adalah **layar Adzan & Iqamah layar penuh** yang muncul otomatis selama aplikasi terbuka.
- Tanggal Hijriah memakai kalender tabular; bila berbeda 1 hari dari keputusan pemerintah, atur di **Pengaturan › Notifikasi & Suara › Koreksi tanggal Hijriah**.
- Pengaturan versi web tersimpan per browser; membuka di browser atau komputer lain berarti mulai dari pengaturan bawaan.

## Rencana Pengembangan

- Aplikasi terbuka otomatis saat TV dinyalakan
- Mengatur beberapa TV masjid sekaligus dari HP lewat internet
- Jadwal imam, khatib Jumat, dan pengumuman kajian
- Hitung mundur menuju Ramadhan dan hari besar Islam

## Pembuat

**Rifqi Kalam Mahardika Fahmi**, IT Support & Network | MTCNA Certified
[LinkedIn](https://www.linkedin.com/in/rifqi-kalam-mahardika-fahmi-87a356456)
