// Semua teks di video ada di sini. Ganti bahasa lewat prop `lang` ("en" | "id").
export type Lang = "en" | "id";

export type Copy = {
  tagline: string;
  badge: string;
  posHeadline: string;
  posPills: [string, string, string];
  termTitle: string;
  termSub: string;
  sample: string;
  auditTitle: string;
  auditSub: string;
  auditScore: string;
  auditGrade: string;
  auditChecks: [string, "ok" | "warn"][];
  auditHint: string;
  netTitle: string;
  netSub: string;
  netIn: string;
  netOut: string;
  installTitle: string;
  installSteps: [string, string][];
  installNote: string;
  outroGet: string;
  outroFree: string;
  outroBy: string;
  outroSoon: string;
};

export const COPY: Record<Lang, Copy> = {
  en: {
    tagline: "Cut through complexity.",
    badge: "ALPHA · CODENAME NOVA",
    posHeadline: "Lightweight Linux for the people who run servers.",
    posPills: ["Command-line only", "DevOps · Networking · Dev", "Ubuntu 24.04 base"],
    termTitle: "A terminal worth reading.",
    termSub: "Colour-coded output from the built-in nova command.",
    sample: "Sample output",
    auditTitle: "A security score, built in.",
    auditSub: "nova audit checks your server and shows exactly what to fix.",
    auditScore: "out of 100",
    auditGrade: "grade",
    auditChecks: [
      ["Firewall (ufw)", "ok"],
      ["Root login over SSH", "ok"],
      ["SSH password login", "warn"],
      ["Automatic security updates", "ok"],
      ["Kernel network hardening", "ok"],
    ],
    auditHint: "add an SSH key, then disable passwords",
    netTitle: "See your network, live.",
    netSub: "nova net watch: traffic and TCP state in one terminal view.",
    netIn: "in",
    netOut: "out",
    installTitle: "Guided install, no guesswork.",
    installSteps: [
      ["Disk", "install media is hidden"],
      ["Name", "hostname and sudo user"],
      ["Time zone", "WIB, WITA, WIT or UTC"],
      ["Profile", "Full, DevOps, Network, Dev"],
      ["Firewall", "ufw with SSH allowed"],
      ["Confirm", "type the disk name"],
    ],
    installNote: "Try it safely: --dry-run touches no disk",
    outroGet: "Get Fluxa OS 0.1 “Nova”",
    outroFree: "Free and open source · MIT · Alpha release",
    outroBy: "Developed by",
    outroSoon: "Official site",
  },
  id: {
    tagline: "Sederhanakan yang rumit.",
    badge: "ALPHA · CODENAME NOVA",
    posHeadline: "Linux ringan untuk mereka yang menjalankan server.",
    posPills: ["Hanya command-line", "DevOps · Jaringan · Dev", "Berbasis Ubuntu 24.04"],
    termTitle: "Terminal yang enak dibaca.",
    termSub: "Keluaran berwarna dari perintah nova bawaan.",
    sample: "Contoh keluaran",
    auditTitle: "Skor keamanan, sudah bawaan.",
    auditSub: "nova audit memeriksa server dan menunjukkan apa yang perlu diperbaiki.",
    auditScore: "dari 100",
    auditGrade: "nilai",
    auditChecks: [
      ["Firewall (ufw)", "ok"],
      ["Login root via SSH", "ok"],
      ["Login SSH dengan password", "warn"],
      ["Update keamanan otomatis", "ok"],
      ["Hardening jaringan kernel", "ok"],
    ],
    auditHint: "pasang kunci SSH, lalu matikan login password",
    netTitle: "Lihat jaringan Anda, langsung.",
    netSub: "nova net watch: lalu lintas dan status TCP dalam satu tampilan terminal.",
    netIn: "masuk",
    netOut: "keluar",
    installTitle: "Instalasi terpandu, tanpa menebak-nebak.",
    installSteps: [
      ["Disk", "media instalasi disembunyikan"],
      ["Nama", "hostname dan user sudo"],
      ["Zona waktu", "WIB, WITA, WIT atau UTC"],
      ["Profil", "Lengkap, DevOps, Jaringan, Dev"],
      ["Firewall", "ufw dengan SSH diizinkan"],
      ["Konfirmasi", "ketik nama disk"],
    ],
    installNote: "Coba dengan aman: --dry-run tidak menyentuh disk",
    outroGet: "Dapatkan Fluxa OS 0.1 “Nova”",
    outroFree: "Gratis dan open source · MIT · Rilis alpha",
    outroBy: "Dikembangkan oleh",
    outroSoon: "Situs resmi",
  },
};
