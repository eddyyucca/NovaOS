<p align="center">
  <img src="assets/banner.svg" alt="Fluxa OS Nova - Linux CLI by Fluxa Tritama Indonesia" width="900">
</p>

<p align="center">
  <img alt="Base" src="https://img.shields.io/badge/base-Ubuntu%2024.04%20LTS-E95420?style=flat-square">
  <img alt="Arch" src="https://img.shields.io/badge/arch-amd64-00d7ff?style=flat-square">
  <img alt="Mode" src="https://img.shields.io/badge/mode-CLI%20only-ff5fd7?style=flat-square">
  <img alt="Status" src="https://img.shields.io/badge/status-alpha-e3b341?style=flat-square">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-3fb950?style=flat-square">
  <img alt="CI" src="https://github.com/eddyyucca/NovaOS/actions/workflows/build.yml/badge.svg">
</p>

<p align="center">
  <b>Fluxa OS</b> (codename <b>Nova</b>) adalah distro Linux <b>CLI-only</b> yang ringan dan berwarna,<br>
  dibuat untuk <b>server DevOps</b>, <b>engineer jaringan</b>, dan <b>programmer</b>.<br>
  Karya orisinal <a href="https://fluxa.co.id"><b>Fluxa Tritama Indonesia</b></a>.
</p>

<p align="center">
  <a href="https://os.fluxa.co.id"><b>⬇ Unduh Fluxa OS: os.fluxa.co.id</b></a>
  &nbsp;·&nbsp;
  <a href="https://fluxa.co.id">Situs resmi: fluxa.co.id</a>
</p>

---

## Demo

> Video brand 3D (Remotion + three.js, 41 detik, Inggris dan Indonesia): kode sumbernya ada di [`video/`](video/README.md).

<p align="center">
  <img src="assets/demo.svg" alt="Demo terminal Fluxa OS" width="760">
</p>

> Animasi di atas dibuat dari SVG (tanpa GIF, tanpa JavaScript) oleh [`tools/gen_assets.py`](tools/gen_assets.py).

## Unduh dan instal

> **Fluxa OS** adalah nama produk; **Nova** adalah codename rilis 1.x. Perintah di terminal tetap `nova`
> (mis. `nova doctor`, `nova audit`).

| | |
|---|---|
| **Unduh ISO** | **https://os.fluxa.co.id** |
| Situs resmi Fluxa Tritama Indonesia | https://fluxa.co.id |
| Rilis di GitHub | https://github.com/eddyyucca/NovaOS/releases |

1. Unduh ISO dan verifikasi: `sha256sum -c fluxa-os-<versi>-amd64.iso.sha256`
2. Pasang di VM (QEMU, VirtualBox, UTM, VMware). ISO dibuat dengan `grub-mkrescue` (hybrid), sehingga **seharusnya** bisa ditulis ke USB dan boot di BIOS maupun UEFI. Ini belum diuji di perangkat nyata (lihat [Status](#status-dan-roadmap)).
3. Boot dalam mode **BIOS/legacy** (UEFI belum didukung di v0.1).
4. Sistem live langsung menyapa dan menawarkan instalasi. Jawab `Y`, atau jalankan kapan saja:

```bash
sudo nova-install
```

<p align="center">
  <img src="assets/installer.svg" alt="Installer Fluxa OS" width="760">
</p>

**Installer Fluxa OS** (TUI berwarna, bahasa Indonesia, hanya ±7 langkah):

| Langkah | Isi |
|---|---|
| 1. Disk | Memilih disk tujuan. Media instalasi dan disk terlalu kecil disembunyikan otomatis |
| 2. Hostname | Nama komputer |
| 3. Akun | Username dan password (min. 8 karakter), akun mendapat `sudo`; akun `root` dikunci |
| 4. Zona waktu | WIB, WITA, WIT, UTC, atau ketik manual |
| 5. Profil | Lengkap, DevOps, Jaringan, atau Programmer |
| 6. Keamanan | Firewall `ufw` dengan SSH diizinkan |
| 7. Konfirmasi | Ringkasan, lalu **ketik nama disk** untuk melanjutkan |

Yang dilakukan installer: membuat satu partisi ext4 di disk (tanpa partisi swap, memakai zram), menyalin
sistem dari media live, membuat `machine-id` dan kunci SSH host **baru per instalasi**, mengonfigurasi
jaringan DHCP (netplan), lalu memasang GRUB. Uji tanpa risiko dengan `nova-install --dry-run`
(hanya mencetak perintah, tidak menyentuh disk).

> **Perhatian:** installer menghapus seluruh isi disk yang dipilih dan belum pernah diuji pada
> mesin nyata. Cobalah di VM dulu. Status lengkapnya ada di [Status dan roadmap](#status-dan-roadmap).

## Yang membuat Fluxa OS berbeda

Fluxa OS bukan Ubuntu yang ditambah paket. Fluxa OS adalah distro CLI dengan alat dan perilaku bawaan sendiri:

| | Fluxa OS | Ubuntu Server standar |
|---|---|---|
| Fokus | Server DevOps, jaringan, programmer | Serba guna |
| `snap` | Tidak ada | Terpasang |
| Memori | zram (zstd) + earlyoom; Docker menyala hanya saat dipakai; `nova perf` mengukur jejaknya | Tidak diatur khusus |
| Jaringan | BBR + tuning server, toolkit diagnostik lengkap | Bawaan kernel; tool tambahan dipasang manual |
| Tools | git, docker, tmux, tshark, mtr, iperf3, dan lainnya sudah ada | Dipasang manual |
| Audit keamanan | `nova audit`: skor 0-100 + saran | Tidak ada perintah setara |
| Dashboard jaringan | `nova net watch`: live di terminal | Tidak ada perintah setara |
| Shell | Berwarna: prompt, `ls`, `man`, tmux, MOTD | Polos |

Kolom Ubuntu menggambarkan instalasi *server* standar; bagian yang saya tulis "Tidak ada perintah setara"
berarti tidak ada **satu perintah bawaan** yang melakukannya (tool pihak ketiga seperti `lynis` atau `btop` ada).

### `nova audit`: skor keamanan server

Satu perintah, hanya membaca (tidak mengubah apa pun), memberi skor **0-100** dan saran konkret:

```text
  Skor  82/100  nilai B
  [ OK ] Firewall (ufw)                  aktif
  [WARN] Login SSH dengan password       PasswordAuthentication yes
         → Pasang kunci SSH lalu set 'PasswordAuthentication no'
```

Memeriksa: login root dan password SSH, firewall, fail2ban, update keamanan otomatis, hardening jaringan
kernel, akun tanpa password, `sudo NOPASSWD`, port yang terbuka ke semua interface, dan status reboot.
`nova audit --json` untuk pipeline; `nova audit --min 80` mengembalikan exit code 1 bila skor lebih rendah (cocok untuk CI/cron).

### `nova net watch`: dashboard jaringan live

Kecepatan masuk/keluar per interface dengan grafik sparkline, plus jumlah koneksi TCP (ESTABLISHED, LISTEN,
TIME_WAIT, SYN_RECV). Membaca `/proc` langsung, tanpa dependensi dan hampir tanpa beban.

## Daftar isi

- [Unduh dan instal](#unduh-dan-instal)
- [Yang membuat Fluxa OS berbeda](#yang-membuat-fluxa-os-berbeda)
- [Kenapa Fluxa OS](#kenapa-fluxa-os)
- [Fitur utama](#fitur-utama)
- [Tampilan berwarna](#tampilan-berwarna)
- [Ringan: besar di disk, kecil saat berjalan](#ringan-besar-di-disk-kecil-saat-berjalan)
- [Tools bawaan](#tools-bawaan)
- [Perintah `nova`](#perintah-nova)
- [Tuning sistem bawaan](#tuning-sistem-bawaan)
- [Keamanan](#keamanan)
- [Build ISO](#build-iso)
- [Rilis lewat GitHub Actions](#rilis-lewat-github-actions)
- [Struktur proyek](#struktur-proyek)
- [Kustomisasi](#kustomisasi)
- [Status dan roadmap](#status-dan-roadmap)
- [Hak cipta](#hak-cipta)

## Kenapa Fluxa OS

Server dan mesin kerja engineer jarang butuh desktop. Yang dibutuhkan: shell yang enak dibaca,
toolchain yang siap pakai, dan alat diagnostik jaringan di tempat yang tepat saat insiden terjadi.

| Masalah umum | Jawaban Fluxa OS |
|---|---|
| Setelah install server, harus memasang 30 tool satu per satu | Toolchain dev, DevOps, dan jaringan sudah ada |
| Terminal polos, sulit membedakan error dari output biasa | Prompt, `ls`, `grep`, `man`, `ip`, `diff`, dan tmux semuanya berwarna |
| Distro server terasa berat | Tanpa GUI, tanpa snap, tanpa paket *Recommends*, swap terkompresi (zram) |
| Cek cepat jaringan butuh banyak perintah | `nova net check`, `nova net ports`, `nova net top` |

## Fitur utama

- **CLI-only**: tidak ada desktop environment, tidak ada display server.
- **Berbasis Ubuntu 24.04 LTS (noble)**: repositori apt Ubuntu, kernel `generic`, dukungan jangka panjang.
- **Berwarna di mana-mana**: logo gradasi, prompt, MOTD, output `nova`, tmux, `man`, `ls`.
- **Perintah `nova`** sendiri: `audit`, `doctor`, `info`, `net` (`ports`, `check`, `watch`, `top`), `update`, `banner` (opsi `--json` untuk skrip dan CI).
- **Installer sendiri** (`nova-install`): TUI berwarna, 7 langkah, aman dengan konfirmasi dan `--dry-run`.
- **Toolkit jaringan lengkap**: dari `ss` dan `mtr` sampai `tshark` dan `iperf3`.
- **Siap container**: Docker dan Compose v2 terpasang, user `nova` sudah masuk grup `docker`.
- **Dapat dibuat ulang**: seluruh ISO dibangun dari repo ini lewat `make iso` atau GitHub Actions.

## Tampilan berwarna

Palet Fluxa OS mengikuti brand Fluxa: cyan (`#06C4F9`) dan ungu (`#8F7BFF`) di atas biru gelap (`#03040B`),
hijau untuk sukses, kuning untuk peringatan, dan merah untuk gagal.

| Komponen | Warna |
|---|---|
| Logo dan `nova banner` | Gradasi truecolor cyan ke ungu (brand Fluxa) (animasi reveal per baris) |
| Prompt | `user` cyan, `host` magenta, path kuning, cabang git abu-abu, panah **hijau** bila perintah terakhir sukses dan **merah** bila gagal |
| `nova doctor`, `nova net` | `OK` hijau, `MISS` / `FAIL` merah, spinner saat menunggu |
| `nova net ports` | Port yang terbuka ke semua interface (`0.0.0.0`, `[::]`) **kuning**, yang hanya lokal **hijau** |
| `ls`, `grep`, `diff`, `ip`, `dmesg` | Warna otomatis lewat alias |
| `man`, `less` | Judul cyan, teks tebal magenta, pencarian kuning |
| `tmux` | Status bar berwarna dengan hostname, jam, dan load average |
| zsh | Auto-suggestion (abu-abu) dan syntax highlighting |

**Menghormati standar warna:**

- `NO_COLOR=1` mematikan semua warna ([no-color.org](https://no-color.org)).
- `FORCE_COLOR=1` memaksa warna walau output bukan terminal.
- Otomatis polos saat output dipipe atau dialihkan ke file, jadi aman untuk skrip dan CI.

## Ringan: besar di disk, kecil saat berjalan

Fluxa OS sengaja membawa toolkit lengkap, jadi **ISO dan instalasinya besar**. Itu pilihan sadar: semua tool
sudah ada tanpa perlu internet. Yang kami jaga ringan adalah **jejak saat dipakai**: RAM idle, jumlah layanan
yang berjalan, dan waktu boot. Paket yang terpasang tetapi tidak berjalan tidak memakan RAM.

Prinsip: **tool tersedia, layanan hanya menyala bila dibutuhkan.**

- **Docker menyala sesuai kebutuhan.** `docker.io` menarik `containerd`; bila dibiarkan aktif sejak boot keduanya
  memakan RAM walau tidak dipakai. Fluxa OS memakai *socket activation*: `dockerd` baru berjalan saat perintah
  `docker` pertama dipakai. Profil **DevOps** membuatnya selalu aktif (agar container auto-start), profil
  **Jaringan** mematikannya sama sekali.
- `ubuntu-minimal`, bukan `ubuntu-standard`, dan `APT::Install-Recommends "false"`.
- `snapd`, `lxd-installer`, dan `ubuntu-advantage-tools` dihapus; `motd-news` dimatikan.
- **zram** (zstd) menggantikan swap di disk, **earlyoom** mencegah server membeku saat kehabisan memori.
- Log systemd-journald dibatasi 200 MB.
- Tidak ada GUI, tidak ada browser, tidak ada paket multimedia.

**Ukur sendiri, jangan percaya klaim:**

```bash
nova perf            # RAM terpakai, layanan berjalan, waktu boot, proses terberat
nova perf --json     # untuk dibandingkan di CI atau antar-versi
```

Target server kosong (idle): RAM terpakai **< 150 MB**, layanan berjalan **< 25**. Angka resmi akan dipublikasikan
setelah build pertama diukur di VM; sampai saat itu ini target, bukan hasil pengukuran.

## Tools bawaan

<details open>
<summary><b>Shell dan terminal</b></summary>

`zsh` (+ autosuggestions, syntax-highlighting), `tmux`, `fzf`, `ripgrep`, `fd`, `bat`, `jq`, `htop`, `ncdu`, `tree`, `neovim`, `less`
</details>

<details open>
<summary><b>Programmer</b></summary>

`git`, `build-essential`, `make`, `python3` (+ `pip`, `venv`), `golang-go`, `nodejs`
</details>

<details open>
<summary><b>DevOps dan container</b></summary>

`docker.io`, `docker-compose-v2`, `rsync`, `chrony` (sinkronisasi waktu), `ufw` (firewall), `fail2ban`, `zip` / `unzip`
</details>

<details open>
<summary><b>Monitoring dan diagnostik jaringan</b></summary>

| Kebutuhan | Tool |
|---|---|
| Bandwidth realtime | `nload`, `iftop`, `vnstat` (riwayat) |
| Bandwidth per proses | `nethogs` |
| Koneksi dan port | `ss` / `ip` (`iproute2`), `lsof`, `net-tools` |
| Jalur dan latensi | `mtr`, `traceroute`, `ping` |
| Tangkap paket | `tcpdump`, `tshark`, `iptraf-ng` |
| Uji throughput | `iperf3` |
| Pemindaian | `nmap`, `arp-scan` |
| DNS dan whois | `dig` / `nslookup` (`dnsutils`), `whois` |
| Antarmuka | `ethtool` |
| Utilitas | `netcat-openbsd`, `sysstat` (`iostat`, `sar`) |
</details>

> `kubectl` dan `terraform` **belum** ikut karena tidak ada di repositori Ubuntu.
> Pemasang tool tambahan (`nova get`) ada di [roadmap](#status-dan-roadmap). `nova doctor` melaporkannya sebagai `MISS`.

Gunakan `nmap`, `arp-scan`, dan `tcpdump` hanya pada jaringan yang Anda miliki atau yang izinnya Anda pegang.

## Perintah `nova`

```text
nova                       logo + bantuan
nova banner [--static]     logo gradasi (animasi reveal)
nova version               versi Fluxa OS
nova info [--json]         ringkasan sistem (kernel, arch, CPU, disk)
nova perf [--json]         jejak sistem: RAM, layanan berjalan, waktu boot, proses terberat
nova doctor [--json] [--strict]
                           cek toolchain dev/devops/jaringan
nova audit [--json] [--min N]
                           skor keamanan server 0-100 + saran perbaikan
nova welcome               layar sambutan
nova install               installer (sama dengan sudo nova-install)
nova net ports [--json]    port yang sedang listen
nova net check [host[:port] ...] [--json]
                           cek DNS + koneksi TCP + latensi
nova net watch [--interval S] [--once]
                           dashboard jaringan live (sparkline + status TCP)
nova net top [bandwidth|process|connections|packets]
                           buka monitor interaktif
nova update [--dry-run]    update sistem (apt), butuh root
```

**Contoh:**

```bash
# Apakah server ini sehat untuk deploy?
nova doctor --strict && echo "siap"       # exit 1 bila ada tool hilang

# Cek konektivitas ke dependensi aplikasi
nova net check db.internal:5432 api.example.com:443

# Siapa yang membuka port ke dunia?
nova net ports

# Hasil dalam JSON untuk pipeline
nova net ports --json | jq '.[] | select(.address=="0.0.0.0")'

# Siapa yang menghabiskan bandwidth?
sudo nova net top process
```

`nova net check` tanpa argumen mengecek `1.1.1.1:443`, `8.8.8.8:53`, dan `fluxa.co.id:443`.
Exit code `0` bila semua berhasil, `1` bila ada yang gagal, cocok untuk health check dan cron.

## Tuning sistem bawaan

Berkas `/etc/sysctl.d/99-nova.conf`:

| Parameter | Nilai | Tujuan |
|---|---|---|
| `net.ipv4.tcp_congestion_control` | `bbr` | Throughput lebih baik di jaringan lossy / WAN |
| `net.core.default_qdisc` | `fq` | Pasangan BBR |
| `net.core.somaxconn` | `4096` | Antrian koneksi lebih panjang untuk server |
| `net.ipv4.tcp_fastopen` | `3` | Mempercepat koneksi berulang |
| `net.ipv4.tcp_syncookies` | `1` | Perlindungan SYN flood |
| `vm.swappiness` | `20` | Lebih jarang swap |
| `fs.inotify.max_user_watches` | `524288` | Editor dan file watcher besar |

zram: `zstd`, 40% dari RAM (`/etc/default/zramswap`). Modul `tcp_bbr` dimuat saat boot.

## Keamanan

- **Tidak ada akun dengan password bawaan di sistem terpasang.** Akun dibuat installer (password min. 8 karakter),
  `root` dikunci, dan `machine-id` serta kunci SSH host dibuat baru untuk setiap instalasi.
- **Sesi live** memakai user `nova` tanpa password (seperti live ISO pada umumnya). Jangan membuka SSH ke jaringan
  tidak tepercaya saat menjalankan sesi live.
- `ufw`, `fail2ban`, dan `openssh-server` terpasang dan diaktifkan.
  Installer dapat mengaktifkan `ufw` dengan SSH diizinkan. Cek kapan saja dengan `nova audit`.
- Fluxa OS tidak mengirim telemetri apa pun.

## Build ISO

Butuh Docker. Build dilakukan di dalam container Ubuntu 24.04 memakai `live-build`.

```bash
git clone https://github.com/eddyyucca/NovaOS.git
cd NovaOS
make test      # tes CLI
make iso       # hasil: out/fluxa-os-<versi>-amd64.iso (+ .sha256)
```

- Di Mac Apple Silicon, build berjalan lewat emulasi amd64 dan **lambat** (bisa lebih dari 1 jam).
  Di mesin Linux x86_64 atau GitHub Actions jauh lebih cepat.
- `make shell` membuka shell di container builder untuk debugging.
- Coba ISO di VM (QEMU, VirtualBox, UTM) sebelum dipasang ke perangkat nyata.

Verifikasi hasil unduhan:

```bash
sha256sum -c fluxa-os-<versi>-amd64.iso.sha256
```

## Rilis lewat GitHub Actions

Workflow [`build.yml`](.github/workflows/build.yml):

| Pemicu | Yang berjalan |
|---|---|
| Push ke `main` dan Pull Request | Tes CLI + shellcheck |
| Tag `v*` | Tes, build ISO, lalu buat GitHub Release otomatis |
| Manual (*Run workflow*) | Tes + build ISO sebagai artifact |

```bash
git tag v0.1.0 && git push origin v0.1.0
```

## Struktur proyek

```text
NovaOS/
├── assets/                  animasi SVG untuk README
├── build/                   Dockerfile + build.sh (live-build)
├── cli/
│   ├── bin/nova             entrypoint
│   ├── nova/cli.py          perintah (doctor, info, net, update, banner)
│   ├── nova/ui.py, tui.py   warna, gradasi, spinner, komponen TUI
│   ├── nova/installer.py    installer Fluxa OS (nova-install)
│   ├── nova/audit.py        nova audit
│   ├── nova/netwatch.py     nova net watch
│   ├── nova/perf.py         nova perf
│   └── tests/               unit test
├── config/
│   ├── package-lists/       daftar paket (nova.list.chroot)
│   ├── hooks/               skrip setup di dalam image (*.chroot)
│   └── includes.chroot/     file yang disalin ke / (os-release, zsh, tmux, sysctl, MOTD ...)
├── tools/gen_assets.py      pembuat animasi SVG
├── .github/workflows/       CI/CD
├── Makefile
└── VERSION
```

## Kustomisasi

| Ingin mengubah | Edit |
|---|---|
| Paket terpasang | `config/package-lists/nova.list.chroot` |
| Prompt, alias, warna | `config/includes.chroot/etc/nova/shell-common.sh`, `etc/zsh/zshrc`, `etc/profile.d/nova.sh` |
| Tema tmux | `config/includes.chroot/etc/tmux.conf` |
| Tuning kernel | `config/includes.chroot/etc/sysctl.d/99-nova.conf` |
| Langkah setup image | `config/hooks/0100-nova-setup.chroot` |
| Versi rilis | `VERSION` |
| Animasi README | `tools/gen_assets.py`, lalu `python3 tools/gen_assets.py` |

Mengembangkan CLI tanpa membangun ISO:

```bash
PYTHONPATH=cli python3 cli/bin/nova doctor
NO_COLOR=1 PYTHONPATH=cli python3 cli/bin/nova info
```

## Status dan roadmap

Analisis lengkap, prioritas, dan keputusan terbuka ada di **[docs/ROADMAP.md](docs/ROADMAP.md)**.

**Status: alpha.**

| Terbukti (CI otomatis) | Belum terbukti |
|---|---|
| ISO dibangun dari repo ini | Installer menulis ke disk (hanya `--dry-run` dan unit test) |
| ISO **boot di QEMU (BIOS)** sampai prompt login | Boot di UEFI, di perangkat fisik, dan dari USB |
| Login, `nova version/doctor/perf/audit` dan `nova-install --dry-run` berjalan di sistem yang boot | Instalasi lalu reboot ke sistem terpasang |
| 24 unit test lulus | Jejak RAM sistem **terpasang** (yang diukur baru sesi live) |

**Pengukuran pertama** (`nova perf` di dalam ISO live, QEMU + KVM, RAM 2 GB; dibuat oleh `tests/boot_test.py`):

| Metrik | Hasil | Target idle | Catatan |
|---|---|---|---|
| Waktu boot (systemd) | 5,9 detik | - | VM dengan KVM |
| Layanan berjalan | 16 | < 25 | Lolos |
| RAM terpakai | 327 MB | < 150 MB | **Belum memenuhi target**, lihat di bawah |

RAM 327 MB diukur pada **sesi live**, yang menyimpan lapisan tulis di RAM dan menjalankan `udev-worker`
sementara saat boot, sehingga bukan angka sistem terpasang. Tetapi data ini sudah menunjukkan kandidat
penghematan nyata: `fail2ban` (±40 MB), `unattended-upgrades` (±27 MB), dan `networkd-dispatcher` (±26 MB)
semuanya daemon Python. Pengoptimalan ini ada di [rencana](docs/ROADMAP.md); angka sistem terpasang akan
diukur setelah tes instalasi E2E ada.

- [x] Kerangka build ISO (live-build di Docker)
- [x] Perintah `nova`: `doctor`, `info`, `net` (ports, check, watch, top), `audit`, `update`, `banner`
- [x] Installer TUI (`nova-install`) dengan `--dry-run` dan konfirmasi ketik-nama-disk
- [x] Tampilan berwarna: CLI, prompt, MOTD, tmux
- [x] CI: tes, shellcheck, build, dan rilis otomatis
- [x] ISO boot di QEMU (BIOS), dibuktikan otomatis di CI
- [ ] Uji installer end-to-end di VM, lalu di mesin nyata 
- [ ] Ukur jejak runtime (`nova perf`) di VM, lalu publikasikan
- [ ] Dukungan UEFI (ISO dan installer)
- [ ] Pilihan partisi manual / LVM / enkripsi disk
- [ ] Halaman unduhan di os.fluxa.co.id
- [ ] `nova get <tool>` (kubectl, terraform, dan lainnya dari sumber resmi)
- [ ] Image cloud (cloud-init) dan WSL
- [ ] Repositori paket APT milik Fluxa
- [ ] Dukungan ARM64
- [ ] Penulisan ulang CLI ke Go (satu binary statis)

## Hak cipta

<p align="center">
  <a href="https://fluxa.co.id"><img src="assets/fluxa-badge.svg" alt="Dibuat oleh Fluxa Tritama Indonesia" width="360"></a>
</p>

© 2026 **Fluxa Tritama Indonesia** ([fluxa.co.id](https://fluxa.co.id)). Fluxa OS (codename Nova), termasuk perintah `nova`,
konfigurasi, tampilan, dan animasinya, adalah karya orisinal Fluxa.

Kode, konfigurasi, dan dokumentasi Fluxa OS dirilis **gratis** di bawah [Lisensi MIT](LICENSE):
bebas dipakai, diubah, dan didistribusikan (termasuk komersial) selama pemberitahuan hak cipta disertakan.

Fluxa OS dibangun di atas Ubuntu 24.04 LTS. Paket-paket Ubuntu dan perangkat lunak pihak ketiga
yang disertakan tetap berada di bawah lisensi masing-masing (lihat `/usr/share/doc/<paket>/copyright`
di dalam sistem). "Ubuntu" adalah merek dagang Canonical Ltd.; Fluxa OS adalah proyek independen dan
tidak berafiliasi dengan atau didukung oleh Canonical.
