#!/usr/bin/env python3
"""Tes boot ISO di QEMU (BIOS): boot -> login lewat serial -> jalankan perintah nova -> laporan.

Pemakaian: boot_test.py <iso> [report.txt] [boot_timeout_detik]
Exit 0 hanya bila ISO benar-benar boot, login berhasil, dan `nova version` menampilkan "Fluxa OS".
"""
import json
import os
import re
import select
import socket
import struct
import subprocess
import sys
import time
import zlib

iso = sys.argv[1]
report_path = sys.argv[2] if len(sys.argv) > 2 else "boot-report.txt"
boot_timeout = int(sys.argv[3]) if len(sys.argv) > 3 else 900

kvm = os.path.exists("/dev/kvm") and os.access("/dev/kvm", os.R_OK | os.W_OK)
SHOT_DIR = os.environ.get("SHOT_DIR", "shots")
MON = "/tmp/qemu-mon.sock"
os.makedirs(SHOT_DIR, exist_ok=True)
if os.path.exists(MON):
    os.remove(MON)
cmd = ["qemu-system-x86_64", "-m", "2048", "-smp", "2", "-cdrom", iso, "-boot", "d", "-vga", "std",
       "-display", "none", "-serial", "stdio", "-monitor", f"unix:{MON},server,nowait", "-no-reboot"]
cmd += ["-enable-kvm", "-cpu", "host"] if kvm else ["-cpu", "max"]

t0 = time.time()
log = []
def out(msg):
    print(msg, flush=True)
    log.append(msg)

out(f"== QEMU {'KVM' if kvm else 'TCG (tanpa KVM, lambat)'} | ISO {iso} ==")
p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
raw = bytearray()
ANSI = re.compile(rb"\x1b\[[0-9;?]*[A-Za-z]|\r")

def ppm_to_png(src, dst):
    d = open(src, "rb").read()
    toks, i = [], 0
    while len(toks) < 4:                      # P6 <w> <h> <max>
        while d[i:i + 1].isspace():
            i += 1
        if d[i:i + 1] == b"#":
            while d[i:i + 1] != b"\n":
                i += 1
            continue
        j = i
        while not d[j:j + 1].isspace():
            j += 1
        toks.append(d[i:j]); i = j
    w, h = int(toks[1]), int(toks[2]); pix = d[i + 1:]
    rows = b"".join(b"\x00" + pix[y * w * 3:(y + 1) * w * 3] for y in range(h))
    def chunk(t, c):
        return struct.pack(">I", len(c)) + t + c + struct.pack(">I", zlib.crc32(t + c) & 0xffffffff)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) \
          + chunk(b"IDAT", zlib.compress(rows, 6)) + chunk(b"IEND", b"")
    open(dst, "wb").write(png)

_last_shot = [0.0]
def screenshot(tag):
    """Tangkapan layar VGA lewat monitor QEMU (untuk melihat GRUB/kernel yang tidak ke serial)."""
    try:
        sk = socket.socket(socket.AF_UNIX); sk.settimeout(5); sk.connect(MON)
        sk.recv(4096); ppm = f"/tmp/{tag}.ppm"
        sk.send(f"screendump {ppm}\n".encode()); time.sleep(1.5); sk.close()
        ppm_to_png(ppm, f"{SHOT_DIR}/{tag}.png")
        out(f"[screenshot] {SHOT_DIR}/{tag}.png")
    except Exception as e:
        out(f"[screenshot gagal: {e}]")

def text():
    return ANSI.sub(b"", bytes(raw)).decode("utf-8", "replace")

def send(s):
    p.stdin.write(s.encode()); p.stdin.flush()

def wait(pattern, timeout, start=0):
    """Tunggu regex muncul di output serial setelah posisi `start`. Return (match, posisi)."""
    end, rx = time.time() + timeout, re.compile(pattern)
    while time.time() < end:
        if p.poll() is not None:
            break
        r, _, _ = select.select([p.stdout], [], [], 1.0)
        if r:
            chunk = os.read(p.stdout.fileno(), 65536)
            if not chunk:
                break
            raw.extend(chunk)
        if time.time() - _last_shot[0] > 25 and len(os.listdir(SHOT_DIR)) < 14:
            _last_shot[0] = time.time()
            screenshot(f"t{int(time.time() - t0):04d}s")
        t = text()
        m = rx.search(t, start)
        if m:
            return m, len(t)
    return None, len(text())

def finish(code, why):
    out(f"\n== HASIL: {'LULUS' if code == 0 else 'GAGAL'} - {why} ==")
    try:
        p.kill()
    except Exception:
        pass
    with open(report_path, "w") as f:
        f.write("\n".join(log) + "\n\n--- SERIAL (ekor) ---\n" + text()[-6000:])
    sys.exit(code)

m, pos = wait(r"login: ", boot_timeout)
if not m:
    tail = text()[-1500:]
    finish(1, f"tidak ada prompt login dalam {boot_timeout}s. Panic? {'Kernel panic' in text()}\n{tail}")
out(f"boot sampai login: {time.time() - t0:.0f}s (wall-clock; di TCG jauh lebih lambat dari nyata)")

send("fluxa\n")
m, pos = wait(r"\[Y/n\]|❯ |[$#] |Password:", 90, pos)
if m and m.group(0) == "Password:":
    send("\n"); m, pos = wait(r"\[Y/n\]|❯ |[$#] ", 60, pos)
if m and "[Y/n]" in m.group(0):
    send("n\n"); m, pos = wait(r"❯ |[$#] ", 60, pos)
if not m:
    finish(1, "login gagal / tidak ada prompt shell\n" + text()[-1200:])
out("login berhasil sebagai 'fluxa'")

def run(command, timeout=120):
    global pos
    send(f"{command}; echo __DONE__$?\n")
    m, newpos = wait(r"__DONE__(\d+)", timeout, pos)
    if not m:
        return None, text()[pos:][-800:]
    body = text()[pos:m.start()]
    pos = newpos
    body = body.split("\n", 1)[1] if "\n" in body else body    # buang echo perintah
    return int(m.group(1)), body.strip()

results = {}
for name, c in [("version", "nova version"), ("osrel", "head -3 /etc/os-release"),
                ("kernel", "uname -r"), ("perf", "nova perf --json"),
                ("audit", "nova audit --json"), ("doctor", "nova doctor | head -20"),
                ("installer", "nova-install --dry-run </dev/null | head -5")]:
    rc, body = run(c)
    results[name] = (rc, body)
    out(f"\n$ {c}   [exit {rc}]\n{body[:1500]}")

problems = []
ver = results["version"]
if ver[0] != 0 or "Fluxa OS" not in ver[1]:
    problems.append("`nova version` tidak menampilkan 'Fluxa OS'")
if results["perf"][0] != 0:
    problems.append("`nova perf` gagal")
else:
    try:
        d = json.loads(re.search(r"\{.*\}", results["perf"][1], re.S).group(0))
        mem = d.get("memory") or {}
        out(f"\n>>> UKURAN JEJAK (sesi live, QEMU 2 GB): RAM terpakai {mem.get('used_mb')} MB, "
            f"layanan berjalan {d.get('running_services')}, boot {d.get('boot_seconds')} s")
    except Exception as e:
        out(f"(perf JSON tidak terbaca: {e})")

send("poweroff\n")
finish(1 if problems else 0, "; ".join(problems) or "ISO boot, login, dan perintah nova berjalan")
