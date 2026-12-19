# Nova

Distro Linux berbasis **Ubuntu 24.04 LTS** untuk programmer dan DevOps.
Dibuat oleh **Fluxa Tritama Indonesia** (https://fluxa.co.id).

## Struktur
- `build/` – Dockerfile + `build.sh` (live-build) untuk membuat ISO
- `config/` – daftar paket, hooks, dan file branding (`os-release`, MOTD, issue)
- `cli/` – perintah `nova` (`version`, `info`, `doctor`, `update`)
- `VERSION` – versi rilis

## Build ISO
Butuh Docker. Di Mac Apple Silicon build berjalan lewat emulasi amd64 (lambat, bisa >1 jam).

    make iso      # hasil: out/nova-<versi>-amd64.iso

## Tes CLI

    make test
    PYTHONPATH=cli python3 cli/bin/nova doctor

## Catatan keamanan
User default `nova:nova` dipaksa ganti password saat login pertama. Untuk rilis publik,
ganti dengan cloud-init / pembuatan user saat instalasi.
