FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
      live-build debootstrap squashfs-tools xorriso grub-pc-bin grub-efi-amd64-bin \
      mtools dosfstools isolinux syslinux-common syslinux-utils ubuntu-keyring ca-certificates \
      git rsync xz-utils \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /nova
ENTRYPOINT ["/nova/build/build.sh"]
