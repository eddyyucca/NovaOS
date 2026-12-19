"""CLI `nova` - perkakas sistem Nova by Fluxa Tritama Indonesia."""
import argparse
import json
import os
import platform
import shutil
import socket
import subprocess
import sys

from . import __version__, SITE, VENDOR, ui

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
    print(f"Nova {__version__} by {VENDOR} ({SITE})")
    return 0


def cmd_banner(args):
    text = ui.banner(__version__, VENDOR, SITE)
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
    p = argparse.ArgumentParser(prog="nova", description="Nova - OS CLI untuk programmer & DevOps")
    sub = p.add_subparsers(dest="command", metavar="<perintah>")

    sub.add_parser("version", help="tampilkan versi Nova").set_defaults(func=cmd_version)

    b = sub.add_parser("banner", help="tampilkan logo Nova (animasi)")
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

    u = sub.add_parser("update", help="update sistem (apt)")
    u.add_argument("--dry-run", action="store_true")
    u.set_defaults(func=cmd_update)
    return p


def main(argv=None):
    parser = build_parser()
    args = parser.parse_args(argv)
    if not getattr(args, "func", None):
        print(ui.banner(__version__, VENDOR, SITE))
        print()
        parser.print_help()
        return 0
    return args.func(args)
