"""CLI `nova` - perkakas sistem Nova by Fluxa Tritama Indonesia."""
import argparse
import json
import os
import platform
import shutil
import socket
import subprocess
import sys

from . import __version__, DOWNLOAD, SITE, VENDOR, ui, tui

# (nama, perintah versi) - toolchain yang diharapkan ada di Nova
TOOLS = [
    ("git", ["git", "--version"]),
    ("docker", ["docker", "--version"]),
    ("podman", ["podman", "--version"]),
    ("python3", ["python3", "--version"]),
    ("go", ["go", "version"]),
    ("node", ["node", "--version"]),
    ("ansible", ["ansible", "--version"]),
    ("kubectl", ["kubectl", "version", "--client"]),
    ("terraform", ["terraform", "version"]),
    ("tmux", ["tmux", "-V"]),
    ("nvim", ["nvim", "--version"]),
    ("iftop", None),
    ("nload", None),
    ("nethogs", None),
    ("vnstat", ["vnstat", "--version"]),
    ("iperf3", ["iperf3", "--version"]),
    ("tshark", ["tshark", "--version"]),
    ("mtr", ["mtr", "--version"]),
    ("ss", None),
]


def _run(cmd):
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        text = (out.stdout or out.stderr).strip()
        return text.splitlines()[0] if text else ""
    except (OSError, subprocess.SubprocessError):
        return ""


def tool_status():
    result = []
    for name, cmd in TOOLS:
        path = shutil.which(name)
        result.append({"tool": name, "installed": bool(path),
                       "version": _run(cmd) if path and cmd else ""})
    return result


def cmd_version(args):
    print(f"Fluxa OS {__version__} \"Nova\" by {VENDOR} ({SITE})")
    return 0


def cmd_welcome(args):
    """Layar sambutan: login pertama di sistem terpasang, atau sesi live (--live)."""
    print("\n".join(ui.gradient(l) for l in ui.LOGO))
    print()
    prof = ""
    try:
        prof = open("/etc/nova/profile").read().strip()
    except OSError:
        pass
    lines = [
        ui.paint(f"Selamat datang di Fluxa OS {__version__} “Nova”", "bold", "cyan") + ui.paint(f"  -  by {VENDOR}", "magenta"),
        ui.paint(f"Profil: {prof}", "gray") if prof else "",
        "",
        f"{ui.paint('nova doctor', 'cyan')}       cek toolchain dev/DevOps/jaringan",
        f"{ui.paint('nova audit', 'cyan')}        skor keamanan server + saran perbaikan",
        f"{ui.paint('nova net watch', 'cyan')}    dashboard jaringan live",
        f"{ui.paint('nova net check', 'cyan')}    cek DNS + konektivitas TCP",
        f"{ui.paint('nova --help', 'cyan')}       semua perintah",
        "",
        ui.paint(f"Resmi: {SITE}    Unduh & dokumentasi: {DOWNLOAD}", "gray"),
    ]
    print(tui.box([l for l in lines if l is not None], "FLUXA OS", "magenta"))
    if args.live:
        print()
        if tui.confirm("  Pasang Fluxa OS ke disk sekarang?", True):
            os.execvp("sudo", ["sudo", "nova-install"])
        print(ui.paint("  Mode live: ketik 'sudo nova-install' kapan saja untuk memasang.", "gray"))
    return 0


def cmd_install(args):
    from . import installer
    return installer.main(args.rest)


def cmd_audit(args):
    from . import audit
    checks = audit.run_checks()
    pct, grade = audit.score(checks)
    if args.json:
        print(json.dumps(audit.to_dict(checks), indent=2))
    else:
        color = "green" if pct >= 75 else "yellow" if pct >= 50 else "red"
        n = 30
        filled = round(n * pct / 100)
        print(ui.paint("\n  FLUXA OS AUDIT", "bold", "cyan") + ui.paint("  - pemeriksaan keamanan (hanya membaca)\n", "gray"))
        print(f"  Skor  {ui.paint(f'{pct}/100', color, 'bold')}  nilai {ui.paint(grade, color, 'bold')}")
        print("  " + ui.paint("█" * filled, color) + ui.paint("░" * (n - filled), "gray") + "\n")
        icon = {"ok": ui.paint(" OK ", "bold", "green"), "warn": ui.paint("WARN", "bold", "yellow"),
                "fail": ui.paint("FAIL", "bold", "red"), "skip": ui.paint("SKIP", "gray")}
        for c in checks:
            print(f"  [{icon[c.status]}] {ui.paint(f'{c.title:36}', 'bold')} {ui.paint(c.detail, 'gray')}")
            if c.hint and c.status in ("warn", "fail"):
                print(f"         {ui.paint('→ ' + c.hint, 'yellow')}")
        print()
    return 1 if args.min and pct < args.min else 0


def cmd_perf(args):
    from . import perf
    d = perf.collect()
    if args.json:
        print(json.dumps(d, indent=2))
        return 0
    print(ui.paint("\n  FLUXA OS PERF", "bold", "cyan") + ui.paint("  - jejak sistem (hanya membaca)\n", "gray"))
    m = d["memory"]
    if m:
        color = "green" if m["used_mb"] <= perf.TARGET_IDLE_RAM_MB else "yellow" if m["used_mb"] <= 2 * perf.TARGET_IDLE_RAM_MB else "red"
        n = 30
        filled = max(1, round(n * m["percent"] / 100)) if m["used_mb"] else 0
        print(f"  RAM terpakai   {ui.paint(str(m['used_mb']) + ' MB', color, 'bold')} / {m['total_mb']} MB ({m['percent']}%)"
              + ui.paint(f"   target idle < {perf.TARGET_IDLE_RAM_MB} MB", "gray"))
        print("  " + ui.paint("█" * filled, color) + ui.paint("░" * (n - filled), "gray"))
        if m["swap_total_mb"]:
            print(f"  Swap (zram)    {m['swap_used_mb']} / {m['swap_total_mb']} MB")
    sv = d["running_services"]
    if sv is not None:
        c = "green" if sv <= perf.TARGET_SERVICES else "yellow"
        print(f"  Layanan jalan  {ui.paint(str(sv), c, 'bold')}" + ui.paint(f"   target < {perf.TARGET_SERVICES}", "gray"))
    boot = d["boot_seconds"]
    if boot is not None:
        print(f"  Waktu boot     {ui.paint(f'{boot:.1f} s', 'bold')}")
    print(f"  Disk terpakai  {d['disk_used_gb']} / {d['disk_total_gb']} GB")
    if d["top_processes"]:
        print(ui.paint("\n  Proses terberat (RAM)", "bold", "cyan"))
        for mb, name in d["top_processes"]:
            print(f"    {mb:8.1f} MB  {name}")
    print()
    return 0


def cmd_net_watch(args):
    from . import netwatch
    return netwatch.watch(args.interval, args.once)


def cmd_banner(args):
    text = ui.banner(__version__, VENDOR, SITE, DOWNLOAD)
    if args.static:
        print(text)
    else:
        ui.animate(text)
    return 0


def cmd_info(args):
    total, used, free = shutil.disk_usage("/")
    info = {
        "nova": __version__,
        "kernel": platform.release(),
        "arch": platform.machine(),
        "hostname": platform.node(),
        "cpus": os.cpu_count(),
        "disk_free_gb": round(free / 1e9, 1),
    }
    if args.json:
        print(json.dumps(info, indent=2))
    else:
        for k, v in info.items():
            print(f"{ui.paint(f'{k:14}', 'cyan')} {ui.paint(v, 'bold')}")
    return 0


def cmd_doctor(args):
    status = tool_status()
    if args.json:
        print(json.dumps(status, indent=2))
    else:
        for s in status:
            name = ui.paint(f"{s['tool']:10}", "bold")
            ver = ui.paint(s["version"], "gray")
            print(f"[{ui.badge(s['installed'])}] {name} {ver}")
    missing = [s["tool"] for s in status if not s["installed"]]
    if missing and not args.json:
        print(ui.paint(f"\nBelum terpasang: {', '.join(missing)}", "yellow"))
        print("Pasang dengan: nova install <tool>  (segera hadir)")
    return 1 if missing and args.strict else 0


def cmd_update(args):
    if os.geteuid() != 0:
        print("nova update butuh root. Jalankan: sudo nova update", file=sys.stderr)
        return 1
    steps = [["apt-get", "update"], ["apt-get", "-y", "upgrade"]]
    for step in steps:
        if args.dry_run:
            print("[dry-run]", " ".join(step))
        elif subprocess.call(step) != 0:
            return 1
    return 0


def parse_ss(text):
    """Parse output `ss -H -tuln` menjadi list dict."""
    rows = []
    for line in text.splitlines():
        f = line.split()
        if len(f) < 5:
            continue
        addr, _, port = f[4].rpartition(":")
        rows.append({"proto": f[0], "state": f[1], "address": addr or "*", "port": port})
    return rows


def cmd_net_ports(args):
    if not shutil.which("ss"):
        print("perintah 'ss' tidak ditemukan (paket iproute2)", file=sys.stderr)
        return 1
    out = subprocess.run(["ss", "-H", "-tuln"], capture_output=True, text=True).stdout
    rows = parse_ss(out)
    if args.json:
        print(json.dumps(rows, indent=2))
    else:
        print(ui.paint(f"{'PROTO':6}{'STATE':10}{'ADDRESS':28}PORT", "bold", "cyan"))
        for r in rows:
            color = "yellow" if r["address"] in ("0.0.0.0", "*", "[::]") else "green"
            proto = ui.paint(f"{r['proto']:6}", "blue")
            addr = ui.paint(f"{r['address']:28}", color)
            print(f"{proto}{r['state']:10}{addr}{ui.paint(r['port'], 'bold')}")
    return 0


def check_target(host, port, timeout=3):
    """Cek DNS + koneksi TCP ke host:port. Return dict hasil."""
    res = {"host": host, "port": port, "dns": False, "tcp": False, "ms": None, "error": ""}
    try:
        ip = socket.gethostbyname(host)
        res["dns"] = True
        import time
        t = time.monotonic()
        with socket.create_connection((ip, port), timeout=timeout):
            res["tcp"] = True
            res["ms"] = round((time.monotonic() - t) * 1000, 1)
    except OSError as e:
        res["error"] = str(e)
    return res


def cmd_net_check(args):
    targets = args.targets or ["1.1.1.1:443", "8.8.8.8:53", "fluxa.co.id:443"]
    results = []
    for t in targets:
        host, _, port = t.partition(":")
        with ui.Spinner(f"mengecek {t} ..."):
            results.append(check_target(host, int(port or 443)))
    if args.json:
        print(json.dumps(results, indent=2))
    else:
        for r in results:
            status = ui.paint(" OK ", "bold", "green") if r["tcp"] else ui.paint("FAIL", "bold", "red")
            ms = ui.paint(f"{r['ms']} ms", "green") if r["ms"] is not None else ui.paint(r["error"], "red")
            print(f"[{status}] {ui.paint(r['host'], 'bold')}:{r['port']:<5} {ms}")
    return 0 if all(r["tcp"] for r in results) else 1


def cmd_net_top(args):
    """Jalankan monitor interaktif yang tersedia."""
    tool = {"bandwidth": "nload", "process": "nethogs", "connections": "iftop",
            "packets": "iptraf-ng"}[args.mode]
    path = shutil.which(tool)
    if not path:
        print(f"{tool} belum terpasang", file=sys.stderr)
        return 1
    os.execvp(path, [tool])


def build_parser():
    p = argparse.ArgumentParser(prog="nova", description="Fluxa OS “Nova” - OS CLI untuk programmer & DevOps")
    sub = p.add_subparsers(dest="command", metavar="<perintah>")

    sub.add_parser("version", help="tampilkan versi Fluxa OS").set_defaults(func=cmd_version)

    b = sub.add_parser("banner", help="tampilkan logo Fluxa OS (animasi)")
    b.add_argument("--static", action="store_true", help="tanpa animasi")
    b.set_defaults(func=cmd_banner)

    i = sub.add_parser("info", help="ringkasan sistem")
    i.add_argument("--json", action="store_true")
    i.set_defaults(func=cmd_info)

    d = sub.add_parser("doctor", help="cek toolchain dev/devops")
    d.add_argument("--json", action="store_true")
    d.add_argument("--strict", action="store_true", help="exit 1 bila ada tool hilang")
    d.set_defaults(func=cmd_doctor)

    n = sub.add_parser("net", help="monitoring & diagnostik jaringan")
    ns = n.add_subparsers(dest="net_command", metavar="<aksi>", required=True)
    p1 = ns.add_parser("ports", help="daftar port yang listen")
    p1.add_argument("--json", action="store_true")
    p1.set_defaults(func=cmd_net_ports)
    p2 = ns.add_parser("check", help="cek DNS & konektivitas TCP (host[:port] ...)")
    p2.add_argument("targets", nargs="*")
    p2.add_argument("--json", action="store_true")
    p2.set_defaults(func=cmd_net_check)
    p3 = ns.add_parser("top", help="monitor interaktif (butuh root untuk beberapa mode)")
    p3.add_argument("mode", choices=["bandwidth", "process", "connections", "packets"], nargs="?", default="bandwidth")
    p3.set_defaults(func=cmd_net_top)

    p4 = ns.add_parser("watch", help="dashboard jaringan live (Ctrl-C untuk keluar)")
    p4.add_argument("--interval", type=float, default=1.0)
    p4.add_argument("--once", action="store_true", help="satu sampel lalu keluar")
    p4.set_defaults(func=cmd_net_watch)

    a = sub.add_parser("audit", help="skor keamanan server (0-100) + saran")
    a.add_argument("--json", action="store_true")
    a.add_argument("--min", type=int, default=0, help="exit 1 bila skor di bawah nilai ini")
    a.set_defaults(func=cmd_audit)

    pf = sub.add_parser("perf", help="ukur jejak sistem: RAM, layanan, boot")
    pf.add_argument("--json", action="store_true")
    pf.set_defaults(func=cmd_perf)

    w = sub.add_parser("welcome", help="layar sambutan Fluxa OS")
    w.add_argument("--live", action="store_true", help="tawarkan instalasi (sesi live)")
    w.set_defaults(func=cmd_welcome)

    i2 = sub.add_parser("install", help="pasang Fluxa OS ke disk (dari sesi live)")
    i2.add_argument("rest", nargs=argparse.REMAINDER)
    i2.set_defaults(func=cmd_install)

    u = sub.add_parser("update", help="update sistem (apt)")
    u.add_argument("--dry-run", action="store_true")
    u.set_defaults(func=cmd_update)
    return p


def main(argv=None):
    parser = build_parser()
    args = parser.parse_args(argv)
    if not getattr(args, "func", None):
        print(ui.banner(__version__, VENDOR, SITE, DOWNLOAD))
        print()
        parser.print_help()
        return 0
    return args.func(args)
