# Jadwal Sholat TV

Aplikasi **jadwal sholat berbasis Android TV dengan notifikasi waktu sholat otomatis**,
dibuat dengan **React Native** (Expo SDK 57 + `react-native-tvos`). Cocok untuk layar
informasi masjid dan bisa dioperasikan penuh dengan **remote TV (D-pad)**.

## Fitur

| Fitur | Keterangan |
|---|---|
| Beranda | Nama & alamat masjid, tanggal Masehi + Hijriah, jam besar, hitung mundur ke sholat berikutnya, ayat pilihan, slider gambar + ayat, 8 kartu jadwal (Imsak–Isya), teks berjalan |
| Jadwal sholat **offline** | Dihitung di perangkat (tanpa internet) dengan parameter Kemenag RI: Subuh −20°, Isya −18°, Ashar Syafi'i, ihtiyat 2 menit, Imsak = Subuh −10 menit. Sudah dibandingkan dengan jadwal resmi Kemenag (Jakarta & Makassar): selisih maksimal ±1 menit |
| Layar **Adzan** otomatis | Muncul tepat saat masuk waktu Subuh/Dzuhur/Ashar/Maghrib/Isya. **Tanpa suara adzan** — adzan dikumandangkan langsung oleh muadzin |
| Layar **Iqamah** otomatis | Hitung mundur setelah adzan (jeda bisa diatur), 10 detik terakhir berubah merah + bunyi bip. Hari Jumat: Dzuhur menjadi "Jumat" dan hitung mundur iqamah dilewati |
| **Layar hitam saat sholat** | Setelah iqamah selesai, layar menjadi hitam dan hanya menampilkan jam:menit:detik putih di tengah selama 5–10 menit (default 7 menit, atur di *Notifikasi & Suara*), lalu kembali ke Beranda |
| **Notifikasi sistem** otomatis | Dijadwalkan di Android (48 jam ke depan, diperbarui tiap hari) + pengingat N menit sebelum waktu sholat. Hanya bunyi notifikasi biasa, bukan suara adzan |
| Pengaturan | Slider (tambah/edit/hapus, gambar bawaan, dari perangkat (web) atau URL, ambil ayat otomatis), Ayat beranda, Nama & alamat masjid, Teks berjalan, Jeda iqamah, Lokasi (50+ kota bawaan + pencarian online), Notifikasi & bip iqamah, Koreksi Hijriah, **Simulasi Adzan & Iqamah** |
| Data tersimpan | Semua pengaturan disimpan di perangkat (AsyncStorage) |

## Menjalankan di VS Code

1. Buka folder `jadwal-sholat-tv` di VS Code (**File › Open Folder…**).
2. Buka terminal VS Code (**Terminal › New Terminal**), lalu pasang dependensi:
   ```bash
   npm install
   ```
3. Coba cepat di browser (tanpa emulator):
   ```bash
   npm run web
   ```
   Buka alamat yang muncul (biasanya http://localhost:8081). Tombol ⚙️ di kanan atas membuka
   Pengaturan. Untuk melihat layar Adzan & Iqamah tanpa menunggu waktu sholat, pilih
   **Pengaturan › Simulasi Adzan & Iqamah**.

> Ekstensi VS Code yang disarankan: **Expo Tools**, **ESLint**, **Prettier**.

## Versi web (browser)

Versi web punya fitur yang sama dengan versi TV, ditambah:

| Fitur web | Keterangan |
|---|---|
| **Keyboard = remote TV** | ← ↑ → ↓ pindah sorotan, **Enter** pilih, **Esc / Backspace** kembali (juga menutup layar Adzan/Iqamah/hitam) |
| **Layar penuh** | Tekan tombol **F** di keyboard atau klik dua kali di layar (tekan lagi / Esc untuk keluar). Kursor mouse otomatis hilang setelah 3 detik diam |
| **Notifikasi browser** | Muncul tiap masuk waktu sholat + pengingat. Izin diminta saat klik/tekan tombol pertama kali. Halaman harus tetap terbuka (boleh di tab lain / diminimalkan). Status izin & notifikasi berikutnya terlihat di *Pengaturan › Notifikasi & Suara* |
| **Gambar slider dari perangkat** | *Kelola Konten Slider › Tambah/Edit › Pilih dari Perangkat*: pilih JPG/PNG/WebP dari file/folder komputer. Gambar diperkecil otomatis (maks. 1920×1080) dan disimpan di browser (IndexedDB) |
| **Layar tetap menyala** | Memakai Screen Wake Lock, aktif lagi otomatis saat tab kembali tampil |
| **Bisa dipasang sebagai aplikasi** | Di Chrome/Edge: ikon *Instal* di address bar → terbuka layar penuh seperti aplikasi |

Menjalankan versi pengembangan: `npm run web`. Membuat versi jadi (siap di-hosting):

```bash
npm run build:web     # hasil di folder dist/
npm run serve:web     # coba hasil build di http://localhost:8090
```

Isi folder `dist/` bisa diunggah ke hosting statis mana pun (Netlify, Vercel, GitHub Pages,
hosting cPanel, dll.). Jadwal sholat dihitung di browser, jadi tetap jalan walau internet putus
setelah halaman terbuka (internet hanya perlu untuk *Ambil Ayat* dan pencarian lokasi online).

> Pengaturan & gambar tersimpan per browser dan per alamat situs. Membuka di browser/komputer
> lain berarti mulai dari pengaturan bawaan.

## Menjalankan di emulator / perangkat Android TV

Butuh **Android Studio** (untuk Android SDK & emulator).

1. Android Studio › **Device Manager** › *Create Virtual Device* › kategori **TV**
   (mis. *Television 1080p*) › pilih image Android 14 › jalankan emulatornya.
2. Di terminal VS Code:
   ```bash
   npm run prebuild:tv
   npm run android
   ```
   `prebuild:tv` membuat folder `android/` khusus TV (banner Leanback, tanpa layar sentuh).
3. Navigasi memakai tombol panah + OK di remote/emulator. Tombol **Back** kembali ke layar
   sebelumnya dan juga menutup layar Adzan/Iqamah.

Perangkat TV sungguhan: aktifkan *Developer options* › *USB/ADB debugging* di TV, lalu
`adb connect <ip-tv>` sebelum `npm run android`.

## Membuat file APK

Dengan EAS (build di cloud Expo, tidak perlu Android Studio):

```bash
npx eas-cli@latest build -p android --profile preview
```

Profil `preview` di `eas.json` menghasilkan file `.apk` versi TV (`EXPO_TV=1`) yang bisa
dipasang langsung ke Android TV / TV box.

## Tentang suara

Aplikasi **tidak memutar suara adzan**: adzan dikumandangkan langsung oleh muadzin, layar
Adzan hanya penanda visual. Saat masuk waktu sholat, Android menampilkan notifikasi dengan
bunyi notifikasi biasa. Satu-satunya suara dari aplikasi adalah bip pendek di 5 detik terakhir
hitung mundur iqamah, yang bisa dimatikan di **Pengaturan › Notifikasi & Suara**.

Durasi layar adzan juga diatur di **Pengaturan › Notifikasi & Suara** (default 3 menit).

## Struktur kode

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
  components/WebEnhancements Keyboard = remote, layar penuh, kursor, wake lock (khusus web)
  lib/locations.ts           Daftar kota bawaan + pencarian lokasi online
  lib/quran.ts               Ambil ayat dari API equran.id
  state/settings.tsx         Pengaturan + penyimpanan (AsyncStorage)
  state/phase.tsx            Mesin status Beranda → Adzan → Iqamah → Layar hitam
  state/navigation.tsx       Navigasi stack + tombol Back remote
  components/                Stage (skala 1280x720), tombol fokus TV, teks berjalan, dll.
  screens/                   Semua layar (Beranda, Adzan, Iqamah, Pengaturan, …)
assets/images, assets/sounds Gambar slider bawaan, latar iqamah, ikon, banner TV, bunyi bip
```

Seluruh tampilan didesain pada kanvas **1280×720** lalu diskalakan otomatis agar pas di
layar TV mana pun (HD, Full HD, 4K).

## Sumber data

- Jadwal sholat: dihitung offline dengan library [`adhan`](https://github.com/batoulapps/adhan-js).
- Ayat Al-Qur'an & terjemahan Kemenag: API [equran.id](https://equran.id) (butuh internet saat mengganti ayat).
- Pencarian lokasi online: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) (gratis, tanpa API key).

## Catatan

- Di Android TV, notifikasi sistem dari aplikasi pihak ketiga tampil terbatas (tergantung
  merek/versi Google TV). Karena itu "notifikasi" utama di TV adalah **layar Adzan & Iqamah
  layar penuh yang muncul otomatis** selama aplikasi terbuka; notifikasi sistem menjadi
  cadangan saat aplikasi di latar belakang (dan tampil normal di HP/tablet Android).
- Tanggal Hijriah memakai kalender tabular; bila berbeda 1 hari dari keputusan pemerintah,
  atur di **Pengaturan › Notifikasi & Suara › Koreksi tanggal Hijriah**.
