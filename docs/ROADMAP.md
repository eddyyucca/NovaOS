# Fluxa OS “Nova” — Analisis dan Rencana

Dokumen ini adalah **analisis jujur kondisi sekarang** dan **rencana bertahap** agar Fluxa OS benar-benar
kuat, relevan untuk kebutuhan DevOps/jaringan/programmer, dan berbeda dari distro Linux lain.
Semua klaim di sini dipisahkan antara **fakta (sudah terbukti)** dan **rencana (belum)**.

---

## 1. Kondisi sekarang (fakta)

| Area | Status | Bukti |
|---|---|---|
| CLI `nova` (doctor, info, net, audit, welcome, update) | Berjalan | 19 unit test lulus, CI hijau |
| Installer `nova-install` | Logika teruji, **belum pernah menyentuh disk** | Hanya `--dry-run` + unit test |
| Build ISO | **Berjalan** (1,4 GB), 11 percobaan CI untuk sampai sini | Run CI hijau |
| Boot ISO (BIOS, QEMU) | **Terbukti**: login, `nova *` berjalan, boot systemd 5,9 s, 16 layanan | `tests/boot_test.py` di CI |
| ISO hybrid (USB) + boot UEFI | ISO dibuat dengan `grub-mkrescue` (BIOS+UEFI hybrid); **belum diuji** di UEFI/USB | Hanya BIOS yang diuji |
| RAM idle | 327 MB di sesi live (target 150); belum diukur di sistem terpasang | `nova perf` |
| Halaman `os.fluxa.co.id` | Siap di `site/`, **belum dipublikasikan** | Perlu aktivasi Pages + DNS |

### Temuan terpenting dari proses build

0. **Image boot bawaan live-build 3 macet** (“Booting from DVD/CD…” tanpa menu GRUB). Diperbaiki dengan membuat ISO akhir
   lewat `grub-mkrescue`. Ditemukan lewat tangkapan layar VGA otomatis dari QEMU, bukan tebakan.

1. **Fondasi build kita usang.** Ubuntu 24.04 membawa `live-build 3.0~a57` (fork era 2012). Hampir semua
   kegagalan (opsi tak dikenal, tema syslinux hilang, `isohybrid`, initramfs tertunda, tanpa UEFI) berasal dari
   sini. Setiap tambalan membuka masalah baru. **Ini risiko teknis nomor satu.**
2. **ISO besar (1,4 GB) adalah keputusan sadar, bukan masalah.** Toolkit lengkap tersedia offline. Yang harus ringan adalah
   **jejak saat berjalan** (RAM idle, layanan aktif, waktu boot). Temuan nyata: `docker` + `containerd` aktif sejak boot
   memakan RAM walau tidak dipakai; sudah diubah menjadi socket activation.
3. **Penulis dan pengujinya sama.** Selama belum ada tes boot otomatis, setiap klaim tentang ISO dan installer
   hanyalah hipotesis.
4. **Mayoritas DevOps tidak menginstal dari ISO.** Mereka memakai image cloud, template Proxmox, container,
   atau WSL. ISO + installer penting, tetapi bukan jalur utama adopsi.

---

## 2. Posisi: apa yang membuat Fluxa OS berbeda

Distro server yang ada (Ubuntu Server, Debian, Rocky/Alma, Alpine, NixOS, Flatcar) sudah sangat baik.
“Ubuntu + paket tambahan” **bukan** pembeda. Pembeda harus berupa **perilaku yang tidak ada bawaan di tempat lain**.

> **Posisi:** *Fluxa OS adalah Linux untuk orang yang menjaga server dan jaringan: setiap mesin bisa
> menjelaskan dirinya sendiri (audit), melindungi dirinya sendiri (hardening + rollback), dan dikelola sebagai
> kode (deklaratif), tanpa memasang apa pun.*

Tiga pilar (urut dari dampak terbesar):

| Pilar | Janji | Pembeda nyata |
|---|---|---|
| **1. Aman dan bisa dibuktikan** | Instalasi baru langsung skor audit tinggi; rilis bertanda tangan + SBOM | `nova audit/harden`, ISO tertanda, bawaan tanpa konfigurasi |
| **2. Dikelola sebagai kode** | Satu berkas menjelaskan seluruh mesin | `nova apply` deklaratif di atas apt, tanpa belajar bahasa baru seperti Nix |
| **3. Jaringan sebagai warga kelas satu** | Diagnosa jaringan tanpa merakit 10 tool | `nova net` (watch, dns, path, bench, scan) + riwayat latensi lokal |

Ditambah satu pembeda lokal yang tidak bisa ditiru distro global: **dokumentasi dua bahasa
(Indonesia/Inggris), mirror paket di Indonesia, dan default WIB/WITA/WIT**.

---

## 3. Fitur yang direncanakan (dengan penilaian jujur)

Skala: dampak (1-5) dan upaya (S/M/L). Tidak semua fitur layak dikerjakan; yang rendah dampaknya sengaja ditunda.

### A. Fondasi (wajib sebelum fitur lain)

| # | Item | Dampak | Upaya | Catatan |
|---|---|---|---|---|
| A1 | **Ganti mesin build** dari live-build 3.0 ke pipeline modern (lihat 4.1) | 5 | M | Membuka UEFI dan hybrid USB |
| A2 | **Tes boot otomatis di CI** (QEMU + OVMF) | 5 | M | Mengubah “mungkin jalan” menjadi “terbukti jalan” |
| A3 | **Tes E2E installer** di QEMU: boot ISO, `nova-install --config`, reboot, login, `nova doctor` | 5 | M | Satu-satunya cara aman menguji perintah yang menghapus disk |
| A4 | Mode **tanpa pengawasan**: `nova-install --config install.yaml` | 5 | S | Juga memungkinkan A3 dan otomasi fleet |
| A5 | **UEFI + BIOS**, GPT, partisi ESP | 5 | M | Wajib untuk perangkat modern |
| A6 | **Anggaran runtime**: RAM idle < 150 MB, layanan < 25, waktu boot; gagal CI bila terlampaui (`nova perf`) | 4 | S | Membuat “ringan” menjadi angka. Ukuran ISO tidak dibatasi (praktisnya < 2 GB agar muat di GitHub Releases) |
| A7 | **ISO hybrid** untuk USB | 4 | S | Datang dari A1 |

### B. Pembeda inti

| # | Item | Dampak | Upaya | Mengapa berbeda |
|---|---|---|---|---|
| B1 | **`nova apply`**: `/etc/fluxa/system.yaml` (paket, layanan, firewall, user, kunci SSH, sysctl) dengan `nova diff` dan `--dry-run` | 5 | L | cloud-init hanya sekali saat boot; Ansible butuh mesin kontrol. Ini deklaratif **di dalam** host |
| B2 | **Snapshot + rollback**: root btrfs, snapshot otomatis sebelum `nova update`, entri GRUB untuk kembali | 5 | L | Update server yang bisa dibatalkan; Ubuntu standar tidak punya |
| B3 | **`nova harden`**: terapkan perbaikan hasil `nova audit` dengan pratinjau diff, profil (dasar, CIS-like) | 5 | M | Audit saja memberi tahu; harden memperbaiki, aman dan dapat dibatalkan |
| B4 | **`nova fleet`**: jalankan `audit`/`doctor` ke banyak host via SSH paralel, tabel skor gabungan | 4 | S | Tanpa agen. `--json` sudah ada, tinggal agregasi |
| B5 | **`nova net` diperluas**: `dns` (rantai resolver + waktu), `path` (mtr + MTU path), `bench` (iperf3 terpandu), `history` (latensi/packet-loss disimpan lokal) | 4 | M | “Cockpit” jaringan; ceruk yang jelas untuk engineer jaringan |
| B6 | **Repo APT Fluxa** + `nova get <tool>` (kubectl, helm, terraform, k9s, dan lainnya, hash dipin dan ditandatangani) | 4 | L | Tool vendor yang tidak ada di Ubuntu, terverifikasi |
| B7 | **Rilis bertanda tangan + SBOM** (cosign/minisign, syft) + upaya build reproducible | 4 | M | Rantai pasok jadi fitur, bukan klaim |

### C. Jangkauan (adopsi)

| # | Item | Dampak | Upaya |
|---|---|---|---|
| C1 | **Image cloud** (qcow2 + cloud-init): Proxmox, AWS, GCP, Azure | 5 | M |
| C2 | **Image container** `fluxa/os` dan rootfs **WSL** | 4 | S |
| C3 | ARM64 (server ARM, Raspberry Pi 5, Apple Silicon VM) | 3 | M |
| C4 | Dokumentasi dua bahasa + situs docs | 4 | M |
| C5 | Mirror apt di Indonesia | 3 | M (biaya hosting) |

### D. Sengaja ditunda atau tidak dilakukan

| Item | Alasan |
|---|---|
| Tulis ulang CLI ke Go | Python 3 sudah ada di sistem dan cukup cepat. Biaya besar, manfaat kecil sekarang. Tinjau lagi bila perlu satu binary statis untuk host non-Fluxa |
| Edisi desktop (seperti di desain situs awal) | Tidak ada satu pun komponennya. Ini produk berbeda. Putuskan terpisah, jangan dijanjikan di situs |
| Distro dari nol (LFS/Yocto) | Menanggung patch keamanan sendiri. Basis Ubuntu memberi update keamanan gratis |
| Package manager sendiri (`flx`) | Memecah ekosistem. Pakai apt + repo Fluxa (B6) |

---

## 4. Keputusan teknis yang perlu diambil

### 4.1 Mesin build (keputusan terbesar)

| Opsi | Kelebihan | Kekurangan | Rekomendasi |
|---|---|---|---|
| Tetap `live-build 3.0` + tambalan | Tidak ada pekerjaan baru | UEFI, hybrid, ukuran: semuanya jalan buntu | **Tidak** |
| `live-build` modern (Debian 12/13) membangun noble | Alat terawat, UEFI, hybrid, bootloader modern | Memakai `live-boot` (bukan `casper`); perlu uji | Kandidat |
| **Pipeline sendiri**: `debootstrap` + `mksquashfs` + `grub-mkrescue`/`xorriso` | Kontrol penuh, sederhana, mudah diuji, UEFI+BIOS+hybrid satu perintah | Kita memegang skripnya | **Rekomendasi** |
| Remaster ISO Ubuntu Server (Cubic-style) | Cepat | Ikut installer subiquity, sulit memberi identitas sendiri | Tidak |

Alasan memilih pipeline sendiri: instalasi kita sudah menyalin rootfs sendiri (`rsync`), jadi kita
**tidak memerlukan** fitur yang dijanjikan live-build. Yang kita butuhkan hanya: rootfs yang bersih, squashfs,
initramfs yang tahu cara mount squashfs live, dan GRUB. Itu bisa dibuat dalam ±150 baris shell yang dapat diuji.

### 4.2 Strategi installer

Menulis installer sendiri adalah **risiko tertinggi** karena menghapus disk. Mitigasi:

1. Semua langkah dapat dijalankan tanpa interaksi (`--config`) sehingga bisa diuji otomatis (A3, A4).
2. Tes E2E di QEMU pada **setiap** perubahan installer, tanpa pengecualian.
3. Pengaman yang sudah ada dipertahankan: tolak disk media live, ketik nama disk, `--dry-run`.
4. Setelah UEFI dan btrfs (B2) masuk, tambahkan pilihan LVM/LUKS (enkripsi disk) sebagai langkah berikutnya.

### 4.3 Bahasa dan antarmuka

CLI/installer sekarang berbahasa Indonesia, situs berbahasa Inggris. Untuk jangkauan global, siapkan
**katalog string** (i18n) sejak sekarang: kode tetap, teks dipisah (`id`, `en`). Biayanya kecil bila dilakukan awal
dan mahal bila ditunda.

---

## 5. Peta jalan bertahap

Setiap tahap berakhir dengan sesuatu yang **dapat didemonstrasikan dan diuji otomatis**.

### v0.1.x — “Terbukti boot” (stabilkan)
- [x] ISO pertama selesai dibangun dan **boot di QEMU** (BIOS)
- [ ] Rilis alpha pertama di GitHub Releases + `os.fluxa.co.id` aktif
- [x] Tes boot otomatis di CI (A2)
- [ ] Tes boot UEFI (OVMF) di CI
- [ ] Hemat RAM idle: tinjau `fail2ban`, `unattended-upgrades`, `networkd-dispatcher` (daemon Python ±90 MB total)
- [ ] Ukur dan publikasikan jejak runtime dengan `nova perf`: RAM idle, layanan berjalan, waktu boot (A6)

**Kriteria selesai:** CI menyatakan “ISO boot dan menampilkan prompt login” di setiap push ke `main`.

### v0.2 — “Fondasi” (A1, A3–A5, A7, C1, C2, B7)
- [ ] Pipeline build sendiri (UEFI + BIOS + hybrid)
- [ ] Installer: UEFI/GPT, mode `--config`, tes E2E di QEMU
- [ ] Image cloud qcow2 + image container + rootfs WSL
- [ ] Rilis bertanda tangan + SBOM
- [ ] Pindah ke katalog string i18n (4.3)

**Kriteria selesai:** tes E2E lulus untuk BIOS **dan** UEFI; image cloud boot dengan cloud-init.

### v0.3 — “Pembeda” (B1–B4)
- [ ] `nova apply` / `nova diff` (deklaratif) + skema YAML terdokumentasi
- [ ] Root btrfs + snapshot otomatis + rollback dari GRUB
- [ ] `nova harden` dengan pratinjau, profil dasar
- [ ] `nova fleet`

**Kriteria selesai:** instalasi baru + `nova harden` ⇒ skor audit ≥ 90; `nova update` yang rusak bisa di-rollback
dalam satu reboot, diuji otomatis.

### v0.4 — “Jaringan dan ekosistem” (B5, B6, C3, C4)
- [ ] `nova net dns/path/bench/history`
- [ ] Repo APT Fluxa + `nova get`
- [ ] ARM64
- [ ] Situs dokumentasi dua bahasa

### v1.0 “Nova” — rilis stabil
- Siklus rilis tetap (ikut Ubuntu LTS), kebijakan dukungan tertulis, jalur upgrade antarversi diuji.

---

## 6. Ukuran keberhasilan

| Metrik | Target | Cara ukur |
|---|---|---|
| Ukuran ISO | Tidak dibatasi (praktis < 2 GB untuk GitHub Releases) | Hanya dicatat per rilis |
| RAM idle (server kosong) | < 150 MB | `nova perf` di QEMU, CI gagal bila lebih |
| Layanan berjalan saat idle | < 25 | `nova perf` di QEMU |
| Waktu boot sampai login | < 15 detik (VM) | `systemd-analyze` di CI |
| Skor `nova audit` instalasi baru | ≥ 90 | tes E2E |
| Tes installer E2E | 100% lulus (BIOS dan UEFI) | CI |
| Waktu instalasi | < 5 menit di VM | tes E2E |
| Cakupan tes unit | naik tiap rilis | CI |

---

## 7. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Installer merusak data pengguna | Sangat tinggi | Tes E2E wajib, pengaman ketik-nama-disk, `--dry-run`, label “alpha” jelas |
| Lingkup terlalu besar untuk satu pengembang | Tinggi | Urutan di atas: fondasi dulu; fitur D ditunda; satu pembeda matang lebih baik daripada lima setengah jadi |
| Beban patch keamanan | Tinggi | Tetap di atas Ubuntu LTS dan ikuti update-nya; `unattended-upgrades` aktif bawaan |
| Klaim yang melebihi kenyataan (mis. situs menjanjikan desktop) | Reputasi | Dokumen dan situs hanya memuat yang sudah ada; tandai “alpha” dan “roadmap” |
| Merek dagang “Ubuntu” | Hukum | Tidak memakai nama/logo Ubuntu; disclaimer sudah ada di README |
| Pembuat tunggal (bus factor) | Tinggi | Dokumentasi, CI ketat, kontribusi terbuka di GitHub |

---

## 8. Keputusan yang dibutuhkan dari pemilik proyek

1. **Setuju mengganti mesin build** (4.1) ke pipeline sendiri? Ini yang membuka UEFI, USB, dan ukuran kecil.
2. **Target pengguna utama:** server cloud/VM (C1 lebih dulu) atau mesin fisik/on-prem (installer + UEFI lebih dulu)?
3. **Hosting:** siapa yang menjalankan `os.fluxa.co.id`, repo APT (B6), dan mirror (C5)? Domain dan server perlu pihak Fluxa.
4. **Edisi desktop:** dipisah sebagai produk lain atau dihapus dari komunikasi publik? Situs awal menjanjikannya.
5. **Bahasa utama** dokumentasi dan antarmuka: Indonesia, Inggris, atau keduanya sejak awal (disarankan: keduanya)?
6. Perlu **lisensi/merek**: nama “Fluxa OS”, logo, dan “Nova” sebagai merek dagang terdaftar?
