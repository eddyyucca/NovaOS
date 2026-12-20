"""nova net watch - dashboard jaringan live di terminal (membaca /proc, tanpa dependensi)."""
import os
import sys
import time
from collections import Counter, deque

BARS = "▁▂▃▄▅▆▇█"
TCP_STATES = {"01": "ESTABLISHED", "02": "SYN_SENT", "03": "SYN_RECV", "04": "FIN_WAIT1",
              "05": "FIN_WAIT2", "06": "TIME_WAIT", "07": "CLOSE", "08": "CLOSE_WAIT",
              "09": "LAST_ACK", "0A": "LISTEN", "0B": "CLOSING"}


def parse_net_dev(text):
    """/proc/net/dev -> {iface: (rx_bytes, tx_bytes)} (tanpa loopback)."""
    out = {}
    for line in text.splitlines()[2:]:
        if ":" not in line:
            continue
        name, data = line.split(":", 1)
        f = data.split()
        if len(f) >= 9 and name.strip() != "lo":
            out[name.strip()] = (int(f[0]), int(f[8]))
    return out


def parse_tcp_states(*texts):
    """/proc/net/tcp & tcp6 -> Counter nama-state."""
    c = Counter()
    for text in texts:
        for line in text.splitlines()[1:]:
            f = line.split()
            if len(f) > 3:
                c[TCP_STATES.get(f[3].upper(), f[3])] += 1
    return c


def sparkline(values, width=30):
    vals = list(values)[-width:]
    if not vals:
        return ""
    hi = max(vals) or 1
    return "".join(BARS[min(len(BARS) - 1, int(v / hi * (len(BARS) - 1)))] for v in vals)


def human_rate(bps):
    for unit in ("B/s", "KB/s", "MB/s", "GB/s"):
        if bps < 1024 or unit == "GB/s":
            return f"{bps:7.1f} {unit}" if unit != "B/s" else f"{bps:7.0f} {unit}"
        bps /= 1024


def _read(path):
    try:
        with open(path) as f:
            return f.read()
    except OSError:
        return ""


def watch(interval=1.0, once=False, proc="/proc", out=sys.stdout):
    from . import ui
    first = parse_net_dev(_read(f"{proc}/net/dev"))
    if not first:
        print("Tidak ada data jaringan (/proc/net/dev). Perintah ini hanya untuk Linux.", file=sys.stderr)
        return 1
    hist = {i: (deque(maxlen=60), deque(maxlen=60)) for i in first}
    prev, t_prev = first, time.monotonic()
    try:
        if not once and ui.enabled():
            out.write("\033[?25l")
        while True:
            time.sleep(interval)
            now = parse_net_dev(_read(f"{proc}/net/dev"))
            t = time.monotonic()
            dt = max(t - t_prev, 1e-6)
            lines = [ui.gradient("  FLUXA OS · NET WATCH") + ui.paint("   Ctrl-C untuk keluar", "gray"), ""]
            for iface, (rx, tx) in now.items():
                p = prev.get(iface, (rx, tx))
                rxr, txr = max(rx - p[0], 0) / dt, max(tx - p[1], 0) / dt
                h = hist.setdefault(iface, (deque(maxlen=60), deque(maxlen=60)))
                h[0].append(rxr)
                h[1].append(txr)
                lines.append(ui.paint(f"  {iface}", "bold", "cyan"))
                lines.append(f"    {ui.paint('↓ masuk ', 'green')} {human_rate(rxr)}  {ui.paint(sparkline(h[0]), 'green')}")
                lines.append(f"    {ui.paint('↑ keluar', 'magenta')} {human_rate(txr)}  {ui.paint(sparkline(h[1]), 'magenta')}")
                lines.append("")
            st = parse_tcp_states(_read(f"{proc}/net/tcp"), _read(f"{proc}/net/tcp6"))
            lines.append(ui.paint("  Koneksi TCP", "bold", "cyan"))
            lines.append("    " + "   ".join(
                f"{ui.paint(k, 'gray')} {ui.paint(str(st.get(k, 0)), color, 'bold')}"
                for k, color in (("ESTABLISHED", "green"), ("LISTEN", "yellow"),
                                 ("TIME_WAIT", "blue"), ("SYN_RECV", "red"))))
            if not once and ui.enabled():
                out.write("\033[H\033[J")
            out.write("\n".join(lines) + "\n")
            out.flush()
            if once:
                return 0
            prev, t_prev = now, t
    except KeyboardInterrupt:
        return 0
    finally:
        if not once and ui.enabled():
            out.write("\033[?25h")
