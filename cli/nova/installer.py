"""Installer Fluxa OS (TUI). Dijalankan dari sesi live: `sudo nova-install`.

Alur: pilih disk -> hostname -> akun -> zona waktu -> profil -> konfirmasi -> instal.
Menyalin sistem dari squashfs live (/rofs) ke disk, lalu memasang GRUB (BIOS).

Keamanan:
  * Menolak disk tempat media live berjalan.
  * Konfirmasi akhir menuntut mengetik nama disk.
  * `--dry-run` hanya mencetak perintah, tidak menyentuh disk.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time

from . import DOWNLOAD, SITE, VENDOR, __version__, tui, ui

TOTAL_STEPS = 7
MIN_DISK_BYTES = 8 * 1024 ** 3
LIVE_SOURCES = ("/rofs", "/run/live/rootfs/filesystem.squashfs", "/lib/live/mount/rootfs/filesystem.squashfs")

TIMEZONES = [
    ("Asia/Jakarta", "WIB  - Sumatera, Jawa, Kalimantan Barat/Tengah"),
    ("Asia/Makassar", "WITA - Kalimantan Timur/Selatan, Sulawesi, Bali, NTB/NTT"),
    ("Asia/Jayapura", "WIT  - Maluku, Papua"),
    ("UTC", "Universal (disarankan untuk server cloud)"),
]
PROFILES = [
    ("full", "Lengkap", "semua tool; Docker menyala saat pertama dipakai (hemat RAM)"),
    ("devops", "DevOps", "container & otomasi; Docker selalu aktif (container auto-start)"),
    ("network", "Jaringan", "diagnostik & monitoring; Docker nonaktif (RAM terhemat)"),
    ("dev", "Programmer", "toolchain pengembangan; Docker menyala saat pertama dipakai"),
]
RESERVED_USERS = {"root", "daemon", "bin", "sys", "sync", "games", "man", "lp", "mail", "news",
                  "uucp", "proxy", "www-data", "backup", "list", "irc", "nobody", "sshd", "ubuntu"}


class InstallError(Exception):
    pass


# ---------- validasi & parsing (murni, mudah diuji) ----------

def validate_hostname(v):
    if not re.fullmatch(r"[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?", v or ""):
        return "Hostname: huruf kecil, angka, tanda '-' (maks 63 karakter, tidak diawali/diakhiri '-')."


def validate_username(v):
    if not re.fullmatch(r"[a-z_][a-z0-9_-]{0,31}", v or ""):
        return "Username: huruf kecil/angka/_/-, diawali huruf (maks 32 karakter)."
    if v in RESERVED_USERS:
        return f"Username '{v}' dicadangkan sistem."


def validate_password(v):
    if len(v or "") < 8:
        return "Password minimal 8 karakter."


def validate_timezone(v):
    if not re.fullmatch(r"[A-Za-z_]+(/[A-Za-z0-9_+-]+)*", v or ""):
        return "Format zona waktu tidak valid (contoh: Asia/Jakarta)."
    if os.path.isdir("/usr/share/zoneinfo") and not os.path.isfile(f"/usr/share/zoneinfo/{v}"):
        return f"Zona waktu '{v}' tidak ditemukan."


def part_path(disk, n=1):
    """/dev/sda -> /dev/sda1 ; /dev/nvme0n1 -> /dev/nvme0n1p1"""
    return f"{disk}p{n}" if disk[-1].isdigit() else f"{disk}{n}"


def human_size(n):
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if n < 1000 or unit == "TB":
            return f"{n:.0f} {unit}" if unit == "B" else f"{n:.1f} {unit}"
        n /= 1000


def _mountpoints(node):
    mps = [m for m in (node.get("mountpoints") or [node.get("mountpoint")]) if m]
    for ch in node.get("children") or []:
        mps += _mountpoints(ch)
    return mps


def parse_lsblk(text):
    """Output `lsblk -J -b` -> daftar disk yang aman dipilih (bukan loop/cdrom/media live)."""
    disks = []
    for d in json.loads(text).get("blockdevices", []):
        if d.get("type") != "disk":
            continue
        mps = _mountpoints(d)
        live = any(m in ("/cdrom", "/run/live/medium", "/lib/live/mount/medium") or m.startswith("/run/live")
                   for m in mps)
        disks.append({
            "path": "/dev/" + d["name"], "size": int(d.get("size") or 0),
            "model": (d.get("model") or "Disk").strip(), "tran": d.get("tran") or "",
            "removable": bool(d.get("rm")), "live": live, "mounted": bool(mps),
        })
    return disks


def netplan_yaml():
    return (
        "network:\n  version: 2\n  renderer: networkd\n  ethernets:\n"
        "    fluxa-en:\n      match: {name: \"en*\"}\n      dhcp4: true\n      optional: true\n"
        "    fluxa-eth:\n      match: {name: \"eth*\"}\n      dhcp4: true\n      optional: true\n"
    )


def grub_default():
    return (
        'GRUB_DEFAULT=0\nGRUB_TIMEOUT=3\nGRUB_DISTRIBUTOR="Fluxa OS"\n'
        'GRUB_CMDLINE_LINUX_DEFAULT="quiet"\nGRUB_CMDLINE_LINUX=""\n'
        'GRUB_COLOR_NORMAL="light-cyan/black"\nGRUB_COLOR_HIGHLIGHT="black/light-magenta"\n'
    )


def docker_units(profile):
    """Perintah systemctl untuk Docker menurut profil (jejak RAM idle vs kebutuhan container)."""
    if profile == "devops":      # container harus auto-start sesudah reboot
        return [["enable", "docker", "containerd"]]
    if profile == "network":     # tidak butuh Docker sama sekali
        return [["disable", "docker", "containerd", "docker.socket"]]
    # full/dev: dockerd baru jalan saat `docker` pertama dipakai (socket activation)
    return [["disable", "docker", "containerd"], ["enable", "docker.socket"]]


def fstab(uuid):
    return (f"# /etc/fstab - dibuat oleh installer Fluxa OS. Swap memakai zram (tanpa partisi swap).\n"
            f"UUID={uuid}  /  ext4  errors=remount-ro,noatime  0  1\n")


def hosts(hostname):
    return (f"127.0.0.1 localhost\n127.0.1.1 {hostname}\n\n"
            "::1 localhost ip6-localhost ip6-loopback\nff02::1 ip6-allnodes\nff02::2 ip6-allrouters\n")


# ---------- eksekusi ----------

class Runner:
    def __init__(self, dry_run=False):
        self.dry_run = dry_run

    def run(self, cmd, input=None, check=True, quiet=True):
        if self.dry_run:
            print(ui.paint("  $ " + " ".join(cmd), "gray"))
            return subprocess.CompletedProcess(cmd, 0, "", "")
        r = subprocess.run(cmd, input=input, text=True, capture_output=True)
        if check and r.returncode != 0:
            raise InstallError(f"Perintah gagal: {' '.join(cmd)}\n{(r.stderr or r.stdout).strip()[-600:]}")
        return r

    def chroot(self, target, cmd, input=None, check=True):
        return self.run(["chroot", target] + cmd, input=input, check=check)

    def write(self, path, content, mode=0o644):
        if self.dry_run:
            print(ui.paint(f"  > tulis {path} ({len(content)} byte)", "gray"))
            return
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w") as f:
            f.write(content)
        os.chmod(path, mode)


def live_source():
    for p in LIVE_SOURCES:
        if os.path.isdir(p):
            return p
    return None


def is_live():
    try:
        return "boot=casper" in open("/proc/cmdline").read() or "boot=live" in open("/proc/cmdline").read()
    except OSError:
        return False


def preflight(dry_run, force):
    problems = []
    if not dry_run:
        if os.geteuid() != 0:
            problems.append("Harus dijalankan sebagai root: sudo nova-install")
        if not is_live() and not force:
            problems.append("Bukan sesi live Fluxa OS. Installer hanya untuk media ISO (gunakan --force bila yakin).")
        if os.path.isdir("/sys/firmware/efi"):
            problems.append("Mode UEFI terdeteksi. ISO Fluxa OS v0.1 hanya mendukung boot BIOS/legacy; "
                            "aktifkan mode BIOS/CSM di VM atau firmware. UEFI ada di roadmap.")
        if live_source() is None:
            problems.append("Sumber sistem live (/rofs) tidak ditemukan.")
        for tool in ("parted", "rsync", "mkfs.ext4", "grub-install", "lsblk", "blkid", "chroot"):
            if not any(os.access(os.path.join(p, tool), os.X_OK) for p in os.environ["PATH"].split(":")):
                problems.append(f"Tool tidak ditemukan: {tool}")
    return problems


def list_disks():
    r = subprocess.run(["lsblk", "-J", "-b", "-d", "-o", "NAME,SIZE,MODEL,TYPE,RM,TRAN"],
                       capture_output=True, text=True)
    # -d menyembunyikan anak; ambil juga mountpoint lewat panggilan kedua
    full = subprocess.run(["lsblk", "-J", "-b", "-o", "NAME,SIZE,MODEL,TYPE,RM,TRAN,MOUNTPOINTS"],
                          capture_output=True, text=True)
    return parse_lsblk(full.stdout if full.returncode == 0 else r.stdout)


# ---------- layar ----------

def screen_welcome():
    tui.header(__version__)
    print("\n".join(ui.gradient(l) for l in ui.LOGO))
    print()
    lines = [
        ui.paint("Selamat datang di Fluxa OS", "bold", "cyan") + ui.paint("  “Nova”", "magenta") + ui.paint(f"  -  by {VENDOR}", "magenta"),
        "",
        ui.paint("Apa yang membuat Fluxa OS berbeda:", "bold"),
        f" {ui.paint('◆', 'magenta')} CLI murni & ringan: tanpa snap, zram + earlyoom, boot cepat",
        f" {ui.paint('◆', 'magenta')} Toolkit DevOps, jaringan & programmer sudah terpasang",
        f" {ui.paint('◆', 'magenta')} {ui.paint('nova audit', 'cyan')}      skor keamanan server 0-100 + saran perbaikan",
        f" {ui.paint('◆', 'magenta')} {ui.paint('nova net watch', 'cyan')}  dashboard jaringan live di terminal",
        f" {ui.paint('◆', 'magenta')} Shell berwarna, tmux, dan tuning jaringan (BBR) bawaan",
        "",
        ui.paint(f"Resmi: {SITE}    Unduh: {DOWNLOAD}", "gray"),
    ]
    print(tui.box(lines, "FLUXA OS", "magenta"))
    print()
    print(ui.paint("  Instalasi ini memakai seluruh disk yang Anda pilih. Hanya perlu ±2 menit.", "gray"))
    input(ui.paint("\n  Tekan ENTER untuk mulai ", "yellow"))


def screen_disk(disks):
    tui.header(__version__, 1, TOTAL_STEPS, "Pilih disk tujuan")
    usable = [d for d in disks if not d["live"] and d["size"] >= MIN_DISK_BYTES]
    for d in disks:
        if d["live"]:
            print(ui.paint(f"  (disembunyikan: {d['path']} - media instalasi)", "gray"))
        elif d["size"] < MIN_DISK_BYTES:
            print(ui.paint(f"  (disembunyikan: {d['path']} - terlalu kecil, minimal {human_size(MIN_DISK_BYTES)})", "gray"))
    if not usable:
        raise InstallError("Tidak ada disk yang cocok (minimal 8 GB).")
    opts = [(f"{d['path']}  {human_size(d['size'])}",
             f"{d['model']}{'  USB' if d['tran'] == 'usb' else ''}{'  (ada partisi terpasang)' if d['mounted'] else ''}")
            for d in usable]
    print(ui.paint("  SEMUA DATA pada disk yang dipilih akan DIHAPUS.\n", "red", "bold"))
    return usable[tui.select("Disk", opts)]


def screen_identity():
    tui.header(__version__, 2, TOTAL_STEPS, "Nama komputer")
    return tui.ask("Hostname", "fluxa", validate_hostname)


def screen_account():
    tui.header(__version__, 3, TOTAL_STEPS, "Akun pengguna")
    user = tui.ask("Username", None, validate_username)
    while True:
        pw = tui.ask("Password", None, validate_password, secret=True)
        if tui.ask("Ulangi password", None, secret=True) == pw:
            return user, pw
        print(ui.paint("  Password tidak sama, ulangi.", "red"))


def screen_timezone():
    tui.header(__version__, 4, TOTAL_STEPS, "Zona waktu")
    opts = [(n, d) for n, d in TIMEZONES] + [("Lainnya", "ketik manual, mis. Asia/Singapore")]
    i = tui.select("Zona waktu", opts)
    if i < len(TIMEZONES):
        return TIMEZONES[i][0]
    return tui.ask("Zona waktu", "UTC", validate_timezone)


def screen_profile():
    tui.header(__version__, 5, TOTAL_STEPS, "Profil penggunaan")
    print(ui.paint("  Semua profil memakai image yang sama; profil menentukan layanan bawaan.\n", "gray"))
    i = tui.select("Profil", [(n, d) for _, n, d in PROFILES])
    return PROFILES[i][0]


def screen_options():
    tui.header(__version__, 6, TOTAL_STEPS, "Keamanan")
    return tui.confirm("Aktifkan firewall (ufw) dengan SSH diizinkan?", True)


def screen_confirm(cfg):
    tui.header(__version__, 7, TOTAL_STEPS, "Konfirmasi")
    d = cfg["disk"]
    rows = [
        ("Disk", f"{d['path']}  ({human_size(d['size'])}, {d['model']})"),
        ("Hostname", cfg["hostname"]), ("Pengguna", cfg["user"] + "  (sudo)"),
        ("Zona waktu", cfg["tz"]), ("Profil", dict((k, n) for k, n, _ in PROFILES)[cfg["profile"]]),
        ("Firewall", "aktif (SSH diizinkan)" if cfg["firewall"] else "tidak diaktifkan"),
    ]
    print(tui.box([f"{ui.paint(f'{k:12}', 'gray')} {ui.paint(v, 'bold')}" for k, v in rows], "RINGKASAN", "cyan"))
    print(ui.paint(f"\n  PERINGATAN: seluruh isi {d['path']} akan dihapus permanen.", "red", "bold"))
    want = os.path.basename(d["path"])
    got = input(ui.paint(f"  Ketik '{want}' untuk melanjutkan (atau ENTER untuk batal): ", "yellow")).strip()
    return got == want


# ---------- proses instalasi ----------

def install(cfg, runner, target="/target"):
    disk, part = cfg["disk"]["path"], part_path(cfg["disk"]["path"])
    prog = tui.Progress()
    mounted = []

    def mount(*args, tgt):
        runner.run(["mount", *args, tgt])
        mounted.append(tgt)

    try:
        prog.update(2, "Menyiapkan disk")
        if not runner.dry_run:
            lsblk = runner.run(["lsblk", "-ln", "-o", "NAME,MOUNTPOINT", disk], check=False).stdout
            for line in lsblk.splitlines():
                p = line.split()
                if len(p) == 2 and p[1] != "/" and not p[1].startswith(("/run/live", "/cdrom")):
                    runner.run(["umount", "-l", p[1]], check=False)
        runner.run(["swapoff", "-a"], check=False)
        runner.run(["parted", "-s", disk, "mklabel", "msdos", "mkpart", "primary", "ext4", "1MiB", "100%",
                    "set", "1", "boot", "on"])
        runner.run(["partprobe", disk], check=False)
        runner.run(["udevadm", "settle"], check=False)
        time.sleep(0 if runner.dry_run else 1)

        prog.update(8, "Membuat filesystem")
        runner.run(["mkfs.ext4", "-F", "-q", "-L", "fluxa-root", part])
        os.makedirs(target, exist_ok=True) if not runner.dry_run else None
        mount(part, tgt=target)

        prog.update(10, "Menyalin sistem Fluxa OS")
        src = live_source() or "/rofs"
        copy_system(runner, src.rstrip("/") + "/", target + "/", prog)

        prog.update(78, "Mengonfigurasi sistem")
        for m, kind in (("/dev", "--bind"), ("/proc", "--bind"), ("/sys", "--bind"), ("/run", "--bind")):
            runner.run(["mount", kind, m, target + m])
            mounted.append(target + m)
        configure(cfg, runner, target)

        prog.update(90, "Memasang bootloader GRUB")
        runner.chroot(target, ["grub-install", "--target=i386-pc", "--recheck", disk])
        runner.chroot(target, ["update-grub"])

        prog.update(97, "Merapikan")
    finally:
        runner.run(["sync"], check=False)
        for m in reversed(mounted):
            runner.run(["umount", "-l", m], check=False)
    prog.done("Instalasi selesai")


def copy_system(runner, src, dst, prog):
    cmd = ["rsync", "-aHAXx", "--info=progress2", "--no-inc-recursive", src, dst]
    if runner.dry_run:
        print(ui.paint("  $ " + " ".join(cmd), "gray"))
        return
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    buf = b""
    while True:
        chunk = p.stdout.read(256)
        if not chunk:
            break
        buf = (buf + chunk)[-200:]
        m = re.findall(rb"(\d+)%", buf)
        if m:
            prog.update(10 + int(m[-1]) * 0.68, "Menyalin sistem Fluxa OS")
    err = p.stderr.read().decode(errors="replace")
    if p.wait() != 0:
        raise InstallError("Penyalinan sistem gagal:\n" + err[-600:])


def configure(cfg, runner, t):
    uuid = ""
    if not runner.dry_run:
        uuid = runner.run(["blkid", "-s", "UUID", "-o", "value", part_path(cfg["disk"]["path"])]).stdout.strip()
        if not uuid:
            raise InstallError("UUID partisi tidak terbaca.")
    runner.write(f"{t}/etc/fstab", fstab(uuid or "<UUID>"))
    runner.write(f"{t}/etc/hostname", cfg["hostname"] + "\n")
    runner.write(f"{t}/etc/hosts", hosts(cfg["hostname"]))
    runner.write(f"{t}/etc/default/grub", grub_default())
    runner.write(f"{t}/etc/netplan/01-fluxa.yaml", netplan_yaml(), 0o600)
    runner.write(f"{t}/etc/timezone", cfg["tz"] + "\n")
    runner.write(f"{t}/etc/nova/profile", cfg["profile"] + "\n")
    runner.write(f"{t}/etc/nova/installed", f"{__version__} {time.strftime('%Y-%m-%d')}\n")
    runner.run(["ln", "-sf", f"/usr/share/zoneinfo/{cfg['tz']}", f"{t}/etc/localtime"])
    runner.write(f"{t}/etc/default/locale", "LANG=C.UTF-8\n")

    # Identitas unik per instalasi
    runner.run(["rm", "-f", f"{t}/etc/machine-id", f"{t}/var/lib/dbus/machine-id"])
    runner.chroot(t, ["systemd-machine-id-setup"])
    runner.run(["sh", "-c", f"rm -f {t}/etc/ssh/ssh_host_*"])
    runner.chroot(t, ["ssh-keygen", "-A"])

    # Akun: pengguna dipilih; root dikunci
    runner.chroot(t, ["useradd", "-m", "-s", "/bin/zsh", "-G", "sudo,docker", cfg["user"]])
    runner.chroot(t, ["chpasswd"], input=f"{cfg['user']}:{cfg['password']}\n")
    runner.chroot(t, ["passwd", "-l", "root"], check=False)

    # Layanan menurut profil
    runner.chroot(t, ["systemctl", "enable", "systemd-networkd", "systemd-resolved"], check=False)
    for cmd in docker_units(cfg["profile"]):
        runner.chroot(t, ["systemctl"] + cmd, check=False)
    if cfg["firewall"]:
        runner.chroot(t, ["ufw", "allow", "22/tcp"], check=False)
        runner.run(["sed", "-i", "s/^ENABLED=.*/ENABLED=yes/", f"{t}/etc/ufw/ufw.conf"], check=False)

    runner.chroot(t, ["update-initramfs", "-u", "-k", "all"])


def screen_done(cfg):
    tui.header(__version__)
    print("\n".join(ui.gradient(l) for l in ui.LOGO))
    print()
    tui.typewrite(ui.paint("  Fluxa OS berhasil dipasang. Selamat datang!", "bold", "green"))
    print(tui.box([
        f"{ui.paint('Login', 'gray')}      {cfg['user']}@{cfg['hostname']}",
        f"{ui.paint('Mulai', 'gray')}      nova doctor  |  nova audit  |  nova net watch",
        f"{ui.paint('Resmi', 'gray')}      {SITE}",
        f"{ui.paint('Unduh', 'gray')}      {DOWNLOAD}",
    ], "SIAP", "green"))
    print(ui.paint("\n  Cabut media instalasi lalu reboot.", "gray"))


def main(argv=None):
    ap = argparse.ArgumentParser(prog="nova-install", description="Installer Fluxa OS")
    ap.add_argument("--dry-run", action="store_true", help="hanya cetak perintah, tidak menyentuh disk")
    ap.add_argument("--force", action="store_true", help="lewati pemeriksaan sesi live")
    ap.add_argument("--target", default="/target")
    args = ap.parse_args(argv)

    problems = preflight(args.dry_run, args.force)
    if problems:
        print(ui.paint("Tidak dapat memulai instalasi:", "red", "bold"))
        for p in problems:
            print(f"  - {p}")
        return 1
    runner = Runner(args.dry_run)
    try:
        screen_welcome()
        disks = list_disks() if not args.dry_run else [{
            "path": "/dev/vda", "size": 20 * 1000 ** 3, "model": "DRY-RUN", "tran": "",
            "removable": False, "live": False, "mounted": False}]
        cfg = {"disk": screen_disk(disks), "hostname": screen_identity()}
        cfg["user"], cfg["password"] = screen_account()
        cfg["tz"], cfg["profile"] = screen_timezone(), screen_profile()
        cfg["firewall"] = screen_options()
        if not screen_confirm(cfg):
            print(ui.paint("\n  Dibatalkan. Tidak ada perubahan pada disk.", "yellow"))
            return 0
        tui.header(__version__)
        print(ui.paint("  Memasang Fluxa OS - jangan matikan komputer.\n", "bold", "cyan"))
        install(cfg, runner, args.target)
        screen_done(cfg)
        if not args.dry_run and tui.confirm("\n  Reboot sekarang?", True):
            subprocess.run(["reboot"])
        return 0
    except InstallError as e:
        print(ui.paint(f"\n  Instalasi gagal: {e}", "red", "bold"))
        return 1
    except (KeyboardInterrupt, EOFError):
        print(ui.paint("\n  Dibatalkan.", "yellow"))
        return 130
