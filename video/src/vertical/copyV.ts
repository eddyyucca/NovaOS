// Teks video vertikal (9:16). Dua bahasa; semua klaim harus benar-benar ada di proyek.
import { Lang } from "../copy";

export type CopyV = {
  tagline: string;
  badge: string;
  posHeadline: string;
  posPills: [string, string, string];
  bootKicker: string;
  bootTitle: string;
  bootNote: string;
  bootLive: string;
  diffKicker: string;
  diffTitle: string;
  diffRows: [string, string][];
  toolKicker: string;
  toolTitle: string;
  toolGroups: { name: string; color: "cyan" | "violet" | "green"; items: string[] }[];
  cmdKicker: string;
  cmdTitle: string;
  cmdRows: [string, string][];
  termKicker: string;
  termTitle: string;
  auditKicker: string;
  netKicker: string;
  perfKicker: string;
  perfTitle: string;
  perfRows: [string, string][];
  perfTargets: [string, string][];
  perfNote: string;
  installKicker: string;
  profKicker: string;
  profTitle: string;
  profCards: [string, string][];
  statusKicker: string;
  statusTitle: string;
  statusDone: string[];
  statusDoneLabel: string;
  statusNext: string[];
  statusNextLabel: string;
  outroKicker: string;
};

export const COPY_V: Record<Lang, CopyV> = {
  en: {
    tagline: "Cut through complexity.",
    badge: "ALPHA · CODENAME NOVA",
    posHeadline: "Lightweight Linux for the people who run servers.",
    posPills: ["Command-line only", "DevOps · Networking · Dev", "Ubuntu 24.04 base"],
    bootKicker: "FIRST BOOT",
    bootTitle: "The first screen you see.",
    bootNote: "Real output of nova welcome. The interface text is Indonesian.",
    bootLive: "Pasang Fluxa OS ke disk sekarang?",
    diffKicker: "WHY FLUXA OS",
    diffTitle: "Not just another Ubuntu.",
    diffRows: [
      ["Guided installer", "Six steps, disk-safe, with a dry-run mode"],
      ["One command: nova", "doctor, net, audit, perf, update"],
      ["Security score built in", "nova audit rates your server out of 100"],
      ["Nothing you did not ask for", "snapd removed, Docker starts on demand"],
    ],
    toolKicker: "PREINSTALLED",
    toolTitle: "Your toolkit, ready on first boot.",
    toolGroups: [
      { name: "Dev", color: "cyan", items: ["git", "neovim", "python3", "go", "node", "tmux", "ripgrep", "fzf"] },
      { name: "DevOps", color: "violet", items: ["docker", "compose", "ufw", "fail2ban", "rsync", "jq", "htop"] },
      { name: "Network", color: "green", items: ["nmap", "tcpdump", "tshark", "mtr", "iperf3", "iftop", "nethogs"] },
    ],
    cmdKicker: "ONE COMMAND",
    cmdTitle: "Everything starts with nova.",
    cmdRows: [
      ["nova doctor", "check your dev toolchain"],
      ["nova info", "system summary at a glance"],
      ["nova net", "ports, checks, live watch"],
      ["nova audit", "security score and advice"],
      ["nova perf", "measure RAM and services"],
      ["nova update", "update the whole system"],
      ["nova install", "install Fluxa OS to disk"],
    ],
    termKicker: "NOVA DOCTOR · NET CHECK",
    termTitle: "A terminal worth reading.",
    auditKicker: "NOVA AUDIT",
    netKicker: "NOVA NET WATCH",
    perfKicker: "LIGHT WHERE IT COUNTS",
    perfTitle: "A heavy ISO, a light system.",
    perfRows: [
      ["zram + earlyoom", "compressed swap and an out-of-memory guard"],
      ["Docker on demand", "socket activation: starts on first use"],
      ["snapd removed", "one less background service"],
    ],
    perfTargets: [
      ["≤ 150 MB", "idle RAM"],
      ["≤ 25", "services"],
    ],
    perfNote: "Design targets · nova perf measures them on your machine",
    installKicker: "SUDO NOVA-INSTALL",
    profKicker: "PICK A PROFILE",
    profTitle: "Four profiles, one system.",
    profCards: [
      ["Full", "All tools. Docker starts on first use."],
      ["DevOps", "Docker always on. Containers auto-start."],
      ["Network", "Diagnostics. Docker off, leanest RAM."],
      ["Dev", "Programmer toolchains. Docker on first use."],
    ],
    statusKicker: "ALPHA, HONESTLY",
    statusTitle: "What is proven today.",
    statusDone: ["ISO boots in QEMU (BIOS)", "Automated boot test and unit tests in CI", "Installer verified in dry-run"],
    statusDoneLabel: "Done",
    statusNext: ["UEFI boot test", "Install on real disks and USB", "Public release v0.1.0"],
    statusNextLabel: "Next",
    outroKicker: "FREE · OPEN SOURCE · MIT",
  },
  id: {
    tagline: "Sederhanakan yang rumit.",
    badge: "ALPHA · CODENAME NOVA",
    posHeadline: "Linux ringan untuk mereka yang menjalankan server.",
    posPills: ["Hanya command-line", "DevOps · Jaringan · Dev", "Berbasis Ubuntu 24.04"],
    bootKicker: "BOOT PERTAMA",
    bootTitle: "Layar pertama yang Anda lihat.",
    bootNote: "Keluaran asli nova welcome dari sesi live Fluxa OS.",
    bootLive: "Pasang Fluxa OS ke disk sekarang?",
    diffKicker: "KENAPA FLUXA OS",
    diffTitle: "Bukan sekadar Ubuntu lain.",
    diffRows: [
      ["Installer terpandu", "Enam langkah, aman untuk disk, ada mode dry-run"],
      ["Satu perintah: nova", "doctor, net, audit, perf, update"],
      ["Skor keamanan bawaan", "nova audit menilai server Anda dari 100"],
      ["Tanpa yang tidak diminta", "snapd dihapus, Docker menyala saat dibutuhkan"],
    ],
    toolKicker: "SUDAH TERPASANG",
    toolTitle: "Toolkit siap pakai sejak boot pertama.",
    toolGroups: [
      { name: "Dev", color: "cyan", items: ["git", "neovim", "python3", "go", "node", "tmux", "ripgrep", "fzf"] },
      { name: "DevOps", color: "violet", items: ["docker", "compose", "ufw", "fail2ban", "rsync", "jq", "htop"] },
      { name: "Jaringan", color: "green", items: ["nmap", "tcpdump", "tshark", "mtr", "iperf3", "iftop", "nethogs"] },
    ],
    cmdKicker: "SATU PERINTAH",
    cmdTitle: "Semua dimulai dari nova.",
    cmdRows: [
      ["nova doctor", "cek toolchain pengembangan"],
      ["nova info", "ringkasan sistem sekilas"],
      ["nova net", "port, cek koneksi, pantau live"],
      ["nova audit", "skor keamanan dan saran"],
      ["nova perf", "ukur RAM dan layanan"],
      ["nova update", "update seluruh sistem"],
      ["nova install", "pasang Fluxa OS ke disk"],
    ],
    termKicker: "NOVA DOCTOR · NET CHECK",
    termTitle: "Terminal yang enak dibaca.",
    auditKicker: "NOVA AUDIT",
    netKicker: "NOVA NET WATCH",
    perfKicker: "RINGAN DI TEMPAT YANG PENTING",
    perfTitle: "ISO besar, sistem ringan.",
    perfRows: [
      ["zram + earlyoom", "swap terkompresi dan penjaga kehabisan memori"],
      ["Docker sesuai kebutuhan", "socket activation: menyala saat pertama dipakai"],
      ["snapd dihapus", "satu layanan latar belakang lebih sedikit"],
    ],
    perfTargets: [
      ["≤ 150 MB", "RAM saat idle"],
      ["≤ 25", "layanan"],
    ],
    perfNote: "Target desain · nova perf mengukurnya di mesin Anda",
    installKicker: "SUDO NOVA-INSTALL",
    profKicker: "PILIH PROFIL",
    profTitle: "Empat profil, satu sistem.",
    profCards: [
      ["Lengkap", "Semua tool. Docker menyala saat pertama dipakai."],
      ["DevOps", "Docker selalu aktif. Container auto-start."],
      ["Jaringan", "Diagnostik. Docker mati, RAM paling hemat."],
      ["Dev", "Toolchain programmer. Docker saat pertama dipakai."],
    ],
    statusKicker: "ALPHA, APA ADANYA",
    statusTitle: "Yang sudah terbukti hari ini.",
    statusDone: ["ISO boot di QEMU (BIOS)", "Tes boot otomatis dan unit test di CI", "Installer terverifikasi lewat dry-run"],
    statusDoneLabel: "Selesai",
    statusNext: ["Tes boot UEFI", "Instal di disk nyata dan USB", "Rilis publik v0.1.0"],
    statusNextLabel: "Berikutnya",
    outroKicker: "GRATIS · OPEN SOURCE · MIT",
  },
};
