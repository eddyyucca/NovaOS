#!/usr/bin/env python3
"""Membuat animasi SVG untuk README (assets/banner.svg, assets/demo.svg).

Animasi memakai SMIL sehingga tampil bergerak di GitHub (sebagai <img>) tanpa JavaScript.
Jalankan ulang:  python3 tools/gen_assets.py
"""
import html
import pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / "assets"
FONT = "ui-monospace,SFMono-Regular,Menlo,Consolas,'DejaVu Sans Mono',monospace"
CW = 8.45  # lebar karakter monospace 14px (perkiraan)

# Palet brand Fluxa (dari situs os.fluxa.co.id): cyan #06C4F9, ungu #8F7BFF, latar #03040B
C = dict(fg="#EAF0FF", gray="#8A93AB", green="#3DDC97", red="#ff7b72", yellow="#FFB547",
         blue="#58a6ff", cyan="#06C4F9", magenta="#8F7BFF", bg="#03040B", bar="#0D1222")
LOGO_PNG = OUT / "fluxa-logo-white.png"


def logo_b64():
    import base64
    return base64.b64encode(LOGO_PNG.read_bytes()).decode()


def esc(t):
    return html.escape(t, quote=False).replace(" ", " ")


def banner():
    w, h = 900, 220
    logo = [
        r" _____  _      _   _ __  __    _    ",
        r"|  ___|| |    | | | |\ \/ /   / \   ",
        r"| |_   | |    | | | | \  /   / _ \  ",
        r"|  _|  | |___ | |_| | /  \  / ___ \ ",
        r"|_|    |_____| \___/ /_/\_\/_/   \_\ ",
    ]
    rows = []
    for i, line in enumerate(logo):
        rows.append(f'<text x="60" y="{58 + i * 22}" font-family="{FONT}" font-size="20" fill="url(#g)" '
                    f'xml:space="preserve">{esc(line)}</text>')
    tag = "Linux CLI untuk server DevOps, networking & programmer  ·  codename Nova"
    n = len(tag)
    steps = ";".join(f"{i * 9.6:.1f}" for i in range(n + 1))
    cur = ";".join(f"{62 + i * 9.6 + 1:.1f}" for i in range(n + 1))
    dur = n * 0.05
    # paket jaringan yang bergerak di garis bawah
    packets = "".join(
        f'<circle r="3.5" cy="190" fill="{col}"><animate attributeName="cx" values="60;840" dur="{d}s" '
        f'begin="{b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" '
        f'dur="{d}s" begin="{b}s" repeatCount="indefinite"/></circle>'
        for col, d, b in ((C["cyan"], 3.2, 0), (C["magenta"], 3.2, 1.0), (C["green"], 3.2, 2.1)))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="Fluxa OS Nova - Linux CLI by Fluxa Tritama Indonesia">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox" spreadMethod="reflect">
      <stop offset="0" stop-color="{C["cyan"]}"/><stop offset="0.5" stop-color="{C["magenta"]}"/><stop offset="1" stop-color="{C["cyan"]}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-1 0;1 0" dur="4s" repeatCount="indefinite"/>
    </linearGradient>
    <clipPath id="tc"><rect x="62" y="150" height="24" width="0"><animate attributeName="width" calcMode="discrete" values="{steps}" dur="{dur}s" fill="freeze"/></rect></clipPath>
  </defs>
  <rect width="{w}" height="{h}" rx="14" fill="{C["bg"]}"/>
  <rect x="1" y="1" width="{w - 2}" height="{h - 2}" rx="13" fill="none" stroke="#30363d"/>
  {"".join(rows)}
  <image x="560" y="26" width="150" height="57" xlink:href="data:image/png;base64,{logo_b64()}"/>
  <text x="560" y="108" font-family="{FONT}" font-size="14" fill="{C["blue"]}">fluxa.co.id</text>
  <text x="560" y="130" font-family="{FONT}" font-size="14" fill="{C["cyan"]}">os.fluxa.co.id</text>
  <text x="560" y="152" font-family="{FONT}" font-size="14" fill="{C["green"]}">Ubuntu 24.04 LTS base</text>
  <g clip-path="url(#tc)"><text x="62" y="168" font-family="{FONT}" font-size="16" fill="{C["fg"]}" xml:space="preserve">{esc(tag)}</text></g>
  <rect x="62" y="154" width="9" height="18" fill="{C["cyan"]}"><animate attributeName="x" calcMode="discrete" values="{cur}" dur="{dur}s" fill="freeze"/><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/></rect>
  <line x1="60" y1="190" x2="840" y2="190" stroke="#30363d" stroke-dasharray="4 6"/>
  {packets}
</svg>
'''


def demo():
    # (segmen[(teks, warna)], tipe, jeda_setelah)  tipe: 'cmd' diketik, 'out' muncul
    p = [("eddy", C["cyan"]), ("@", C["gray"]), ("fluxa", C["magenta"]), (" ~ ", C["yellow"]), ("❯ ", C["green"])]
    ok = [(" OK ", C["green"])]
    lines = [
        ("cmd", p, "nova doctor", 0.9),
        ("out", [("[", C["gray"]), (" OK ", C["green"]), ("] ", C["gray"]), ("git      ", C["fg"]), ("git version 2.43.0", C["gray"])], None, 0.15),
        ("out", [("[", C["gray"]), (" OK ", C["green"]), ("] ", C["gray"]), ("docker   ", C["fg"]), ("Docker version 27.x", C["gray"])], None, 0.15),
        ("out", [("[", C["gray"]), (" OK ", C["green"]), ("] ", C["gray"]), ("tshark   ", C["fg"]), ("TShark 4.2", C["gray"])], None, 0.15),
        ("out", [("[", C["gray"]), ("MISS", C["red"]), ("] ", C["gray"]), ("kubectl  ", C["fg"]), ("", C["gray"])], None, 0.9),
        ("cmd", p, "nova net check", 0.9),
        ("out", [("[", C["gray"]), (" OK ", C["green"]), ("] ", C["gray"]), ("1.1.1.1:443  ", C["fg"]), ("12.4 ms", C["green"])], None, 0.15),
        ("out", [("[", C["gray"]), (" OK ", C["green"]), ("] ", C["gray"]), ("8.8.8.8:53   ", C["fg"]), ("14.1 ms", C["green"])], None, 0.15),
        ("out", [("[", C["gray"]), (" OK ", C["green"]), ("] ", C["gray"]), ("fluxa.co.id:443  ", C["fg"]), ("21.7 ms", C["green"])], None, 0.9),
        ("cmd", p, "nova net ports", 0.9),
        ("out", [("PROTO ", C["cyan"]), ("STATE     ", C["cyan"]), ("ADDRESS             ", C["cyan"]), ("PORT", C["cyan"])], None, 0.12),
        ("out", [("tcp   ", C["blue"]), ("LISTEN    ", C["fg"]), ("0.0.0.0             ", C["yellow"]), ("22", C["fg"])], None, 0.12),
        ("out", [("tcp   ", C["blue"]), ("LISTEN    ", C["fg"]), ("127.0.0.1           ", C["green"]), ("5432", C["fg"])], None, 0.9),
        ("cmd", p, "nova audit", 0.9),
        ("out", [("Skor  ", C["fg"]), ("82/100", C["green"]), ("  nilai ", C["fg"]), ("B", C["green"])], None, 0.12),
        ("out", [("[", C["gray"]), (" OK ", C["green"]), ("] ", C["gray"]), ("Firewall (ufw)    ", C["fg"]), ("aktif", C["gray"])], None, 0.12),
        ("out", [("[", C["gray"]), ("WARN", C["yellow"]), ("] ", C["gray"]), ("Login SSH dengan password", C["fg"])], None, 0.12),
        ("out", [("       → Pasang kunci SSH lalu set PasswordAuthentication no", C["yellow"])], None, 1.4),
    ]
    lh, top, left = 24, 56, 24
    h = top + lh * len(lines) + 24
    w = 760
    t = 0.6
    body, cycle_events = [], []
    for i, (kind, segs, cmd, gap) in enumerate(lines):
        y = top + i * lh
        if kind == "cmd":
            prefix_n = sum(len(s) for s, _ in segs)
            n = len(cmd)
            typ = n * 0.07
            tspans = "".join(f'<tspan fill="{c}">{esc(s)}</tspan>' for s, c in segs)
            body.append((t, typ, y, prefix_n, n, tspans, cmd))
            t += typ + gap
        else:
            tspans = "".join(f'<tspan fill="{c}">{esc(s)}</tspan>' for s, c in segs)
            body.append((t, 0, y, 0, 0, tspans, None))
            t += gap
    cycle = round(t + 2.5, 2)
    out = []
    for k, (t0, typ, y, pn, n, tspans, cmd) in enumerate(body):
        vis = f'<set attributeName="opacity" to="1" begin="loop.begin+{t0:.2f}s" dur="{cycle - t0:.2f}s"/>'
        if cmd is None:
            out.append(f'<text x="{left}" y="{y}" font-family="{FONT}" font-size="14" opacity="0" xml:space="preserve">{tspans}{vis}</text>')
        else:
            px = left + pn * CW
            cid = f"c{k}"
            vals = ";".join([f"{px - left + i * CW:.1f}" for i in range(n + 1)] + [f"{px - left + n * CW:.1f}"])
            kts = ";".join([f"{i * (typ / n) / (cycle - t0):.4f}" for i in range(n + 1)] + ["1"])
            out.append(
                f'<clipPath id="{cid}"><rect x="{left}" y="{y - 16}" height="22" width="0">'
                f'<animate attributeName="width" calcMode="discrete" values="{vals}" keyTimes="{kts}" '
                f'begin="loop.begin+{t0:.2f}s" dur="{cycle - t0:.2f}s"/></rect></clipPath>'
                f'<g clip-path="url(#{cid})"><text x="{left}" y="{y}" font-family="{FONT}" font-size="14" xml:space="preserve">'
                f'{tspans}<tspan fill="{C["fg"]}">{esc(cmd)}</tspan></text></g>')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="Demo terminal Fluxa OS: nova doctor, nova net check, nova net ports">
  <rect width="{w}" height="{h}" rx="12" fill="{C["bg"]}"/>
  <path d="M0 12a12 12 0 0 1 12-12h{w - 24}a12 12 0 0 1 12 12v24H0z" fill="{C["bar"]}"/>
  <circle cx="22" cy="18" r="6" fill="#ff5f56"/><circle cx="42" cy="18" r="6" fill="#ffbd2e"/><circle cx="62" cy="18" r="6" fill="#27c93f"/>
  <text x="{w / 2}" y="23" text-anchor="middle" font-family="{FONT}" font-size="12" fill="{C["gray"]}">eddy@fluxa: ~</text>
  <rect width="0" height="0"><animate id="loop" attributeName="x" from="0" to="0" begin="0s;loop.end+0.5s" dur="{cycle}s"/></rect>
  {"".join(out)}
</svg>
'''


def badge():
    """Badge 'Dibuat oleh' berlatar gelap (logo Fluxa berwarna putih, tidak terlihat di latar terang)."""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="360" height="96" viewBox="0 0 360 96" role="img" aria-label="Dibuat oleh Fluxa Tritama Indonesia">
  <rect width="360" height="96" rx="14" fill="{C["bg"]}"/><rect x="1" y="1" width="358" height="94" rx="13" fill="none" stroke="#1b2238"/>
  <text x="24" y="40" font-family="{FONT}" font-size="12" fill="{C["gray"]}">Dibuat oleh</text>
  <text x="24" y="64" font-family="{FONT}" font-size="12" fill="{C["cyan"]}">fluxa.co.id</text>
  <text x="24" y="80" font-family="{FONT}" font-size="12" fill="{C["magenta"]}">os.fluxa.co.id</text>
  <image x="170" y="14" width="170" height="65" xlink:href="data:image/png;base64,{logo_b64()}"/>
</svg>
'''


def installer():
    w, h = 760, 392
    cyc = 16.0
    items = [("Menyiapkan disk", 0.9), ("Membuat filesystem", 2.2), ("Menyalin sistem Nova", 3.4),
             ("Mengonfigurasi sistem", 9.4), ("Memasang bootloader GRUB", 11.2)]
    rows = []
    for i, (label, t0) in enumerate(items):
        y = 168 + i * 26
        rows.append(f'<text x="48" y="{y}" font-family="{FONT}" font-size="14" fill="{C["gray"]}" opacity="0">{esc("○ " + label)}'
                    f'<set attributeName="opacity" to="1" begin="loop.begin+{t0}s" dur="{cyc - t0}s"/></text>')
        rows.append(f'<text x="48" y="{y}" font-family="{FONT}" font-size="14" fill="{C["green"]}" opacity="0">{esc("● " + label)}'
                    f'<set attributeName="opacity" to="1" begin="loop.begin+{t0 + 1.6 if i < 2 else t0 + (5.8 if i == 2 else 1.6)}s" dur="{cyc - t0}s"/></text>')
    bar_w = 560
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="Installer Fluxa OS">
  <defs><linearGradient id="bar" x1="0" x2="1"><stop offset="0" stop-color="{C["cyan"]}"/><stop offset="1" stop-color="{C["magenta"]}"/></linearGradient></defs>
  <rect width="{w}" height="{h}" rx="12" fill="{C["bg"]}"/>
  <rect x="0" y="0" width="{w}" height="36" rx="12" fill="{C["bar"]}"/><rect x="0" y="20" width="{w}" height="16" fill="{C["bar"]}"/>
  <circle cx="22" cy="18" r="6" fill="#ff5f56"/><circle cx="42" cy="18" r="6" fill="#ffbd2e"/><circle cx="62" cy="18" r="6" fill="#27c93f"/>
  <text x="{w / 2}" y="23" text-anchor="middle" font-family="{FONT}" font-size="12" fill="{C["gray"]}">nova-install</text>
  <rect width="0" height="0"><animate id="loop" attributeName="x" from="0" to="0" begin="0s;loop.end+0.8s" dur="{cyc}s"/></rect>
  <text x="48" y="74" font-family="{FONT}" font-size="22" font-weight="bold" fill="url(#bar)">FLUXA OS</text>
  <text x="190" y="74" font-family="{FONT}" font-size="13" fill="{C["magenta"]}">by Fluxa Tritama Indonesia</text>
  <text x="48" y="104" font-family="{FONT}" font-size="14" fill="{C["fg"]}">Memasang Fluxa OS - jangan matikan komputer.</text>
  <text x="48" y="128" font-family="{FONT}" font-size="12" fill="{C["gray"]}">disk /dev/vda  ·  profil DevOps  ·  host fluxa01</text>
  <rect x="48" y="{168 + 5 * 26 + 6}" width="{bar_w}" height="14" rx="7" fill="#21262d"/>
  <rect x="48" y="{168 + 5 * 26 + 6}" width="0" height="14" rx="7" fill="url(#bar)">
    <animate attributeName="width" values="0;0;{bar_w * .08:.0f};{bar_w * .15:.0f};{bar_w * .72:.0f};{bar_w * .88:.0f};{bar_w * .97:.0f};{bar_w}" keyTimes="0;0.05;0.14;0.22;0.58;0.7;0.82;0.9" begin="loop.begin" dur="{cyc}s" fill="freeze"/>
  </rect>
  {"".join(rows)}
  <text x="48" y="{h - 22}" font-family="{FONT}" font-size="14" font-weight="bold" fill="{C["green"]}" opacity="0">Fluxa OS berhasil dipasang. Selamat datang!<set attributeName="opacity" to="1" begin="loop.begin+13.2s" dur="2.8s"/></text>
</svg>
'''


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    (OUT / "banner.svg").write_text(banner(), encoding="utf-8")
    (OUT / "demo.svg").write_text(demo(), encoding="utf-8")
    (OUT / "installer.svg").write_text(installer(), encoding="utf-8")
    (OUT / "fluxa-badge.svg").write_text(badge(), encoding="utf-8")
    print("assets/banner.svg, assets/demo.svg, assets/installer.svg dibuat")
