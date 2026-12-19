<p align="center">
  <img src="assets/banner.svg" alt="Nova - Linux CLI by Fluxa Tritama Indonesia" width="900">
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
  <b>Nova</b> adalah distro Linux <b>CLI-only</b> yang ringan dan berwarna,<br>
  dibuat untuk <b>server DevOps</b>, <b>engineer jaringan</b>, dan <b>programmer</b>.<br>
  Karya orisinal <a href="https://fluxa.co.id"><b>Fluxa Tritama Indonesia</b></a>.
</p>

---

## Demo

<p align="center">
  <img src="assets/demo.svg" alt="Demo terminal Nova" width="760">
</p>

> Animasi di atas dibuat dari SVG (tanpa GIF, tanpa JavaScript) oleh [`tools/gen_assets.py`](tools/gen_assets.py).

## Daftar isi

- [Kenapa Nova](#kenapa-nova)
- [Fitur utama](#fitur-utama)
- [Tampilan berwarna](#tampilan-berwarna)
- [Ringan: apa yang dibuang dan dipasang](#ringan-apa-yang-dibuang-dan-dipasang)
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

## Kenapa Nova

Server dan mesin kerja engineer jarang butuh desktop. Yang dibutuhkan: shell yang enak dibaca,
toolchain yang siap pakai, dan alat diagnostik jaringan di tempat yang tepat saat insiden terjadi.

| Masalah umum | Jawaban Nova |
|---|---|
| Setelah install server, harus memasang 30 tool satu per satu | Toolchain dev, DevOps, dan jaringan sudah ada |
| Terminal polos, sulit membedakan error dari output biasa | Prompt, `ls`, `grep`, `man`, `ip`, `diff`, dan tmux semuanya berwarna |
| Distro server terasa berat | Tanpa GUI, tanpa snap, tanpa paket *Recommends*, swap terkompresi (zram) |
| Cek cepat jaringan butuh banyak perintah | `nova net check`, `nova net ports`, `nova net top` |

## Fitur utama

- **CLI-only**: tidak ada desktop environment, tidak ada display server.
- **Berbasis Ubuntu 24.04 LTS (noble)**: repositori apt Ubuntu, kernel `generic`, dukungan jangka panjang.
- **Berwarna di mana-mana**: logo gradasi, prompt, MOTD, output `nova`, tmux, `man`, `ls`.
- **Perintah `nova`** sendiri: `doctor`, `info`, `net`, `update`, `banner` (opsi `--json` untuk skrip dan CI).
- **Toolkit jaringan lengkap**: dari `ss` dan `mtr` sampai `tshark` dan `iperf3`.
- **Siap container**: Docker dan Compose v2 terpasang, user `nova` sudah masuk grup `docker`.
- **Dapat dibuat ulang**: seluruh ISO dibangun dari repo ini lewat `make iso` atau GitHub Actions.

## Tampilan berwarna

Palet Nova memakai cyan (`#00d7ff`) dan magenta (`#ff5fd7`) sebagai warna merek,
hijau untuk sukses, kuning untuk peringatan, dan merah untuk gagal.

| Komponen | Warna |
|---|---|
| Logo dan `nova banner` | Gradasi truecolor cyan ke magenta (animasi reveal per baris) |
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

## Ringan: apa yang dibuang dan dipasang

Prinsip: **pasang hanya yang dipakai, buang yang tidak.**

- `ubuntu-minimal`, bukan `ubuntu-standard`.
- `APT::Install-Recommends "false"` agar apt tidak menarik paket tambahan.
- `snapd`, `lxd-installer`, dan `ubuntu-advantage-tools` dihapus.
- `motd-news` dimatikan (tidak ada panggilan jaringan saat login).
- **zram** (zstd) menggantikan swap di disk, **earlyoom** mencegah server membeku saat kehabisan memori.
- Log systemd-journald dibatasi 200 MB.
- Tidak ada GUI, tidak ada browser, tidak ada paket multimedia.

> Angka ukuran ISO dan pemakaian RAM akan dipublikasikan setelah build pertama diukur.
> Belum ada angka resmi, supaya klaim "ringan" di sini tidak berupa tebakan.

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
> Pemasang `nova install` ada di [roadmap](#status-dan-roadmap). `nova doctor` melaporkannya sebagai `MISS`.

Gunakan `nmap`, `arp-scan`, dan `tcpdump` hanya pada jaringan yang Anda miliki atau yang izinnya Anda pegang.

## Perintah `nova`

```text
nova                       logo + bantuan
nova banner [--static]     logo gradasi (animasi reveal)
nova version               versi Nova
nova info [--json]         ringkasan sistem (kernel, arch, CPU, disk)
nova doctor [--json] [--strict]
                           cek toolchain dev/devops/jaringan
nova net ports [--json]    port yang sedang listen
nova net check [host[:port] ...] [--json]
                           cek DNS + koneksi TCP + latensi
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

- **User default `nova` (password `nova`) hanya untuk percobaan.** Password dipaksa diganti saat login pertama.
  Jangan menjalankan image ini di jaringan publik sebelum diganti. Untuk rilis produksi, gunakan cloud-init atau installer.
- `ufw`, `fail2ban`, dan `openssh-server` terpasang dan diaktifkan.
  **Aturan `ufw` belum dikonfigurasi**; atur sendiri, misalnya `sudo ufw allow ssh && sudo ufw enable`.
- Nova tidak mengirim telemetri apa pun.

## Build ISO

Butuh Docker. Build dilakukan di dalam container Ubuntu 24.04 memakai `live-build`.

```bash
git clone https://github.com/eddyyucca/NovaOS.git
cd NovaOS
make test      # tes CLI
make iso       # hasil: out/nova-<versi>-amd64.iso (+ .sha256)
```

- Di Mac Apple Silicon, build berjalan lewat emulasi amd64 dan **lambat** (bisa lebih dari 1 jam).
  Di mesin Linux x86_64 atau GitHub Actions jauh lebih cepat.
- `make shell` membuka shell di container builder untuk debugging.
- Coba ISO di VM (QEMU, VirtualBox, UTM) sebelum dipasang ke perangkat nyata.

Verifikasi hasil unduhan:

```bash
sha256sum -c nova-<versi>-amd64.iso.sha256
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
│   ├── nova/ui.py           warna, gradasi, spinner (tanpa dependensi)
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

**Status: alpha.** CLI dan unit test sudah berjalan. ISO **belum pernah dibangun dan diuji end-to-end**,
jadi nama paket dan opsi `live-build` masih perlu diverifikasi pada build pertama.

- [x] Kerangka build ISO (live-build di Docker)
- [x] Perintah `nova`: `doctor`, `info`, `net`, `update`, `banner`
- [x] Tampilan berwarna: CLI, prompt, MOTD, tmux
- [x] CI: tes, shellcheck, build, dan rilis otomatis
- [ ] Build ISO pertama dan boot-test di VM (build sedang diperbaiki; saat ini hanya boot BIOS/legacy, UEFI menyusul)
- [ ] Ukur ukuran ISO dan pemakaian RAM, lalu publikasikan
- [ ] `nova install <tool>` (kubectl, terraform, dan lainnya dari sumber resmi)
- [ ] Image cloud (cloud-init) dan WSL
- [ ] Repositori paket APT milik Fluxa
- [ ] Dukungan ARM64
- [ ] Penulisan ulang CLI ke Go (satu binary statis)

## Hak cipta

© 2026 **Fluxa Tritama Indonesia** ([fluxa.co.id](https://fluxa.co.id)). Nova, termasuk perintah `nova`,
konfigurasi, tampilan, dan animasinya, adalah karya orisinal Fluxa.

Kode, konfigurasi, dan dokumentasi Nova dirilis **gratis** di bawah [Lisensi MIT](LICENSE):
bebas dipakai, diubah, dan didistribusikan (termasuk komersial) selama pemberitahuan hak cipta disertakan.

Nova dibangun di atas Ubuntu 24.04 LTS. Paket-paket Ubuntu dan perangkat lunak pihak ketiga
yang disertakan tetap berada di bawah lisensi masing-masing (lihat `/usr/share/doc/<paket>/copyright`
di dalam sistem). "Ubuntu" adalah merek dagang Canonical Ltd.; Nova adalah proyek independen dan
tidak berafiliasi dengan atau didukung oleh Canonical.
