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

# --- ISO akhir dibuat dengan grub-mkrescue, BUKAN image El Torito bawaan live-build 3 ---
# Image bawaan (cdboot.img + core.img tanpa prefix) macet di "Booting from DVD/CD..." pada GRUB 2.12.
# grub-mkrescue menghasilkan ISO hybrid yang boot di BIOS dan UEFI, dan bisa ditulis ke USB.
if [ ! -d binary/casper ]; then
  echo "ERROR: folder binary/casper tidak ada. Isi direktori build:" >&2; ls -la binary >&2 || ls -la >&2; exit 1
fi
echo "== isi binary/casper =="; ls -la binary/casper
KERNEL=$(basename "$(ls binary/casper/vmlinuz* | sort | tail -n1)")
INITRD=$(basename "$(ls binary/casper/initrd* | sort | tail -n1)")
echo "kernel=$KERNEL initrd=$INITRD"

CMDLINE="boot=casper username=fluxa hostname=fluxa-live console=tty0 console=ttyS0,115200n8"
mkdir -p binary/boot/grub
cat > binary/boot/grub/grub.cfg <<GRUBCFG
set default=0
set timeout=3
serial --unit=0 --speed=115200
terminal_input console serial
terminal_output console serial
set menu_color_normal=light-cyan/black
set menu_color_highlight=black/light-magenta

menuentry "Fluxa OS $VERSION \"Nova\" (live)" {
    linux /casper/$KERNEL $CMDLINE quiet ---
    initrd /casper/$INITRD
}
menuentry "Fluxa OS $VERSION \"Nova\" (live, tampilan aman / nomodeset)" {
    linux /casper/$KERNEL $CMDLINE nomodeset ---
    initrd /casper/$INITRD
}
GRUBCFG
echo "== grub.cfg =="; cat binary/boot/grub/grub.cfg

ISO_OUT="$OUT/fluxa-os-$VERSION-amd64.iso"
grub-mkrescue -o "$ISO_OUT" binary -- -volid "FLUXA_OS_$(echo "$VERSION" | tr . _)"
ls -la "$ISO_OUT"
( cd "$OUT" && sha256sum "fluxa-os-$VERSION-amd64.iso" > "fluxa-os-$VERSION-amd64.iso.sha256" )
echo "Selesai: $ISO_OUT"
