#!/usr/bin/env bash
# Dijalankan DI DALAM container (lihat Makefile). Membangun ISO Nova dari Ubuntu 24.04.
set -euo pipefail

SRC=/nova
WORK=/tmp/nova-build
OUT=$SRC/out
VERSION=$(cat "$SRC/VERSION")

rm -rf "$WORK"; mkdir -p "$WORK" "$OUT"
cd "$WORK"

lb config \
  --mode ubuntu \
  --distribution noble \
  --architectures amd64 \
  --binary-images iso \
  --bootloader grub2 \
  --archive-areas "main restricted universe multiverse" \
  --parent-mirror-bootstrap http://archive.ubuntu.com/ubuntu/ \
  --parent-mirror-binary http://archive.ubuntu.com/ubuntu/ \
  --mirror-bootstrap http://archive.ubuntu.com/ubuntu/ \
  --mirror-binary http://archive.ubuntu.com/ubuntu/ \
  --iso-application "Fluxa OS" \
  --iso-publisher "Fluxa Tritama Indonesia; https://fluxa.co.id; download https://os.fluxa.co.id" \
  --iso-volume "FluxaOS-$VERSION" \
  --linux-flavours generic \
  --apt-indices false \
  --apt-recommends false \
  --bootappend-live "boot=casper quiet username=fluxa hostname=fluxa-live console=tty0 console=ttyS0,115200n8" \
  --zsync false \
  --source false \
  --memtest none

# Salin konfigurasi Nova (daftar paket, hooks, file branding)
cp -a "$SRC/config/." config/
# Pasang CLI `nova` ke dalam image
mkdir -p config/includes.chroot/opt/nova
cp -a "$SRC/cli/." config/includes.chroot/opt/nova/
sed "s/@VERSION@/$VERSION/g" -i config/includes.chroot/etc/os-release \
  config/includes.chroot/etc/issue config/includes.chroot/opt/nova/nova/__init__.py

lb build 2>&1 | tee "$OUT/build.log"

# live-build 3.x menamai hasilnya binary.iso (atau binary.hybrid.iso untuk iso-hybrid)
ISO=$(ls -1 binary.iso binary.hybrid.iso live-image-*.iso 2>/dev/null | head -n1 || true)
if [ -z "$ISO" ]; then
  echo "ERROR: file ISO tidak ditemukan. Isi direktori build:" >&2
  ls -la >&2
  exit 1
fi
mv "$ISO" "$OUT/fluxa-os-$VERSION-amd64.iso"
( cd "$OUT" && sha256sum "fluxa-os-$VERSION-amd64.iso" > "fluxa-os-$VERSION-amd64.iso.sha256" )
echo "Selesai: $OUT/fluxa-os-$VERSION-amd64.iso"
