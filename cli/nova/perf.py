"""nova perf - ukur jejak (footprint) sistem: RAM, layanan berjalan, waktu boot, proses terberat.

Tujuannya membuktikan "ringan saat dipakai" dengan angka, bukan klaim. Hanya membaca.
"""
import re
import shutil
import subprocess

# Target jejak server kosong (idle). Lihat docs/ROADMAP.md bagian "Ukuran keberhasilan".
TARGET_IDLE_RAM_MB = 150
TARGET_SERVICES = 25


def parse_meminfo(text):
    """/proc/meminfo -> {kunci: kB}"""
    out = {}
    for line in text.splitlines():
        m = re.match(r"(\w+):\s+(\d+)", line)
        if m:
            out[m.group(1)] = int(m.group(2))
    return out


def mem_summary(info):
    """Memori terpakai = total - tersedia (cache tidak dihitung terpakai)."""
    total = info.get("MemTotal", 0)
    avail = info.get("MemAvailable", info.get("MemFree", 0))
    used = max(total - avail, 0)
    swap_total, swap_free = info.get("SwapTotal", 0), info.get("SwapFree", 0)
    return {
        "total_mb": round(total / 1024), "used_mb": round(used / 1024),
        "percent": round(100 * used / total) if total else 0,
        "swap_total_mb": round(swap_total / 1024), "swap_used_mb": round((swap_total - swap_free) / 1024),
    }


def parse_ps(text, top=5):
    """Output `ps -axo rss=,comm=` -> [(rss_mb, nama)] terurut terbesar."""
    rows = []
    for line in text.splitlines():
        parts = line.split(None, 1)
        if len(parts) == 2 and parts[0].isdigit():
            rows.append((int(parts[0]) / 1024, parts[1].strip().split("/")[-1]))
    agg = {}
    for mb, name in rows:
        agg[name] = agg.get(name, 0) + mb
    return sorted(((round(v, 1), k) for k, v in agg.items()), reverse=True)[:top]


def parse_boot_time(text):
    """`systemd-analyze` -> total detik, atau None."""
    m = re.search(r"=\s*(?:(\d+)min\s*)?([\d.]+)s", text)
    if not m:
        m = re.search(r"Startup finished in .*?([\d.]+)s\s*$", text.strip().splitlines()[0] if text.strip() else "")
        return float(m.group(1)) if m else None
    return float(m.group(2)) + 60 * int(m.group(1) or 0)


def _run(cmd):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=8)
        return r.stdout if r.returncode == 0 else None
    except (OSError, subprocess.SubprocessError):
        return None


def collect():
    try:
        with open("/proc/meminfo") as f:
            mem = mem_summary(parse_meminfo(f.read()))
    except OSError:
        mem = None
    ps = _run(["ps", "-axo", "rss=,comm="])
    svc = _run(["systemctl", "list-units", "--type=service", "--state=running", "--no-legend", "--plain"]) \
        if shutil.which("systemctl") else None
    boot = _run(["systemd-analyze"]) if shutil.which("systemd-analyze") else None
    total, used, _ = shutil.disk_usage("/")
    return {
        "memory": mem,
        "top_processes": parse_ps(ps) if ps else [],
        "running_services": len([l for l in svc.splitlines() if l.strip()]) if svc is not None else None,
        "boot_seconds": parse_boot_time(boot) if boot else None,
        "disk_used_gb": round(used / 1e9, 1), "disk_total_gb": round(total / 1e9, 1),
        "targets": {"idle_ram_mb": TARGET_IDLE_RAM_MB, "services": TARGET_SERVICES},
    }
