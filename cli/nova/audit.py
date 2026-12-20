"""nova audit (Fluxa OS) - skor keamanan server (0-100) dengan saran perbaikan.

Semua pemeriksaan membaca berkas lewat `root` sehingga mudah diuji dan aman:
perintah ini hanya MEMBACA, tidak mengubah sistem apa pun.
"""
import glob
import os
import re
import subprocess
from dataclasses import dataclass, asdict

OK, WARN, FAIL, SKIP = "ok", "warn", "fail", "skip"


@dataclass
class Check:
    id: str
    title: str
    weight: int
    status: str
    detail: str = ""
    hint: str = ""


def _read(root, path):
    try:
        with open(os.path.join(root, path.lstrip("/")), errors="replace") as f:
            return f.read()
    except OSError:
        return None


def sshd_option(root, key, default=None):
    """Nilai opsi sshd: kemunculan pertama menang (sshd_config.d/*.conf dibaca lebih dulu)."""
    files = sorted(glob.glob(os.path.join(root, "etc/ssh/sshd_config.d/*.conf")))
    files.append(os.path.join(root, "etc/ssh/sshd_config"))
    for f in files:
        try:
            with open(f, errors="replace") as fh:
                for line in fh:
                    parts = line.split(None, 1)
                    if len(parts) == 2 and parts[0].lower() == key.lower() and not line.lstrip().startswith("#"):
                        return parts[1].strip().lower()
        except OSError:
            continue
    return default


def check_ssh_root(root):
    if _read(root, "/etc/ssh/sshd_config") is None:
        return Check("ssh_root", "Login root via SSH", 15, SKIP, "sshd tidak terpasang")
    v = sshd_option(root, "PermitRootLogin", "prohibit-password")
    if v == "yes":
        return Check("ssh_root", "Login root via SSH", 15, FAIL, "PermitRootLogin yes",
                     "Set 'PermitRootLogin no' di /etc/ssh/sshd_config")
    return Check("ssh_root", "Login root via SSH", 15, OK, f"PermitRootLogin {v}")


def check_ssh_password(root):
    if _read(root, "/etc/ssh/sshd_config") is None:
        return Check("ssh_pw", "Login SSH dengan password", 10, SKIP, "sshd tidak terpasang")
    v = sshd_option(root, "PasswordAuthentication", "yes")
    if v == "yes":
        return Check("ssh_pw", "Login SSH dengan password", 10, WARN, "PasswordAuthentication yes",
                     "Pasang kunci SSH lalu set 'PasswordAuthentication no'")
    return Check("ssh_pw", "Login SSH dengan password", 10, OK, "hanya kunci SSH")


def check_firewall(root):
    conf = _read(root, "/etc/ufw/ufw.conf")
    if conf is None:
        return Check("firewall", "Firewall (ufw)", 15, SKIP, "ufw tidak terpasang")
    if re.search(r"^ENABLED=yes", conf, re.M):
        return Check("firewall", "Firewall (ufw)", 15, OK, "aktif")
    return Check("firewall", "Firewall (ufw)", 15, FAIL, "tidak aktif",
                 "sudo ufw allow ssh && sudo ufw enable")


def check_fail2ban(root):
    if not os.path.exists(os.path.join(root, "usr/bin/fail2ban-client")):
        return Check("fail2ban", "Proteksi brute-force (fail2ban)", 10, SKIP, "tidak terpasang")
    if os.path.exists(os.path.join(root, "etc/systemd/system/multi-user.target.wants/fail2ban.service")):
        return Check("fail2ban", "Proteksi brute-force (fail2ban)", 10, OK, "aktif saat boot")
    return Check("fail2ban", "Proteksi brute-force (fail2ban)", 10, WARN, "terpasang tapi tidak aktif",
                 "sudo systemctl enable --now fail2ban")


def check_autoupdate(root):
    conf = _read(root, "/etc/apt/apt.conf.d/20auto-upgrades") or ""
    if re.search(r'Unattended-Upgrade\s+"1"', conf):
        return Check("autoupdate", "Update keamanan otomatis", 10, OK, "aktif")
    return Check("autoupdate", "Update keamanan otomatis", 10, WARN, "tidak aktif",
                 "sudo dpkg-reconfigure -plow unattended-upgrades")


def check_sysctl(root):
    bad = []
    for key, want in (("net/ipv4/tcp_syncookies", "1"), ("net/ipv4/conf/all/rp_filter", "1")):
        v = _read(root, f"/proc/sys/{key}")
        if v is None:
            return Check("sysctl", "Hardening jaringan kernel", 5, SKIP, "/proc/sys tidak terbaca")
        if v.strip() != want:
            bad.append(key.split("/")[-1])
    if bad:
        return Check("sysctl", "Hardening jaringan kernel", 5, WARN, "belum: " + ", ".join(bad),
                     "Terapkan /etc/sysctl.d/99-nova.conf: sudo sysctl --system")
    return Check("sysctl", "Hardening jaringan kernel", 5, OK, "syncookies + rp_filter aktif")


def check_empty_passwords(root):
    shadow = _read(root, "/etc/shadow")
    if shadow is None:
        return Check("emptypw", "Akun tanpa password", 20, SKIP, "butuh root untuk membaca /etc/shadow")
    empty = [l.split(":")[0] for l in shadow.splitlines() if l.count(":") >= 1 and l.split(":")[1] == ""]
    if empty:
        return Check("emptypw", "Akun tanpa password", 20, FAIL, ", ".join(empty),
                     "sudo passwd <user> atau sudo passwd -l <user>")
    return Check("emptypw", "Akun tanpa password", 20, OK, "tidak ada")


def check_sudo_nopasswd(root):
    files = [os.path.join(root, "etc/sudoers")] + sorted(glob.glob(os.path.join(root, "etc/sudoers.d/*")))
    found, readable = [], False
    for f in files:
        try:
            with open(f, errors="replace") as fh:
                for line in fh:
                    readable = True
                    if "NOPASSWD" in line and not line.lstrip().startswith("#"):
                        found.append(os.path.basename(f))
        except OSError:
            continue
    if not readable:
        return Check("nopasswd", "sudo tanpa password", 5, SKIP, "butuh root untuk membaca sudoers")
    if found:
        return Check("nopasswd", "sudo tanpa password", 5, WARN, "di: " + ", ".join(sorted(set(found))),
                     "Hapus NOPASSWD kecuali untuk akun otomasi")
    return Check("nopasswd", "sudo tanpa password", 5, OK, "tidak ada")


def exposed_ports(ss_text):
    ports = set()
    for line in ss_text.splitlines():
        f = line.split()
        if len(f) >= 5:
            addr, _, port = f[4].rpartition(":")
            if addr in ("0.0.0.0", "*", "[::]", "::") and port.isdigit():
                ports.add(int(port))
    return sorted(ports)


def check_ports(ss_text):
    if ss_text is None:
        return Check("ports", "Port terbuka ke semua interface", 10, SKIP, "'ss' tidak tersedia")
    extra = [p for p in exposed_ports(ss_text) if p != 22]
    if len(extra) > 3:
        return Check("ports", "Port terbuka ke semua interface", 10, WARN,
                     f"{len(extra)} port selain SSH: " + ", ".join(map(str, extra[:8])),
                     "Batasi dengan firewall atau bind ke 127.0.0.1 (lihat: nova net ports)")
    return Check("ports", "Port terbuka ke semua interface", 10, OK,
                 f"{len(extra)} port selain SSH" if extra else "hanya SSH / tidak ada")


def check_reboot(root):
    if os.path.exists(os.path.join(root, "var/run/reboot-required")):
        return Check("reboot", "Reboot setelah update", 5, WARN, "reboot diperlukan", "sudo reboot")
    return Check("reboot", "Reboot setelah update", 5, OK, "tidak diperlukan")


def _ss():
    try:
        return subprocess.run(["ss", "-H", "-tuln"], capture_output=True, text=True, timeout=5).stdout
    except (OSError, subprocess.SubprocessError):
        return None


def run_checks(root="/", ss_text="__auto__"):
    if ss_text == "__auto__":
        ss_text = _ss()
    return [check_ssh_root(root), check_ssh_password(root), check_firewall(root),
            check_fail2ban(root), check_autoupdate(root), check_sysctl(root),
            check_empty_passwords(root), check_sudo_nopasswd(root),
            check_ports(ss_text), check_reboot(root)]


def score(checks):
    """ok=penuh, warn=setengah, fail=0; 'skip' tidak dihitung. Return (0-100, huruf)."""
    total = sum(c.weight for c in checks if c.status != SKIP)
    if total == 0:
        return 0, "-"
    got = sum(c.weight * {OK: 1, WARN: 0.5, FAIL: 0}[c.status] for c in checks if c.status != SKIP)
    pct = round(100 * got / total)
    grade = "A" if pct >= 90 else "B" if pct >= 75 else "C" if pct >= 60 else "D" if pct >= 40 else "F"
    return pct, grade


def to_dict(checks):
    pct, grade = score(checks)
    return {"score": pct, "grade": grade, "checks": [asdict(c) for c in checks]}
