"""Tampilan terminal Fluxa OS: warna ANSI, gradasi, banner, dan spinner.

Menghormati NO_COLOR, FORCE_COLOR, dan otomatis mati bila output bukan TTY
(aman untuk pipe, CI, dan skrip). Tanpa dependensi eksternal.
"""
import os
import sys
import threading
import time

STYLES = {
    "bold": "1", "dim": "2",
    # Palet brand Fluxa: cyan #06C4F9, ungu #8F7BFF ("magenta" = ungu brand)
    "red": "38;5;203", "green": "38;2;61;220;151", "yellow": "38;2;255;181;71",
    "blue": "38;5;75", "magenta": "38;2;143;123;255", "cyan": "38;2;6;196;249",
    "gray": "38;5;244", "orange": "38;5;209",
}

LOGO = [
    r" _____  _      _   _ __  __    _    ",
    r"|  ___|| |    | | | |\ \/ /   / \   ",
    r"| |_   | |    | | | | \  /   / _ \  ",
    r"|  _|  | |___ | |_| | /  \  / ___ \ ",
    r"|_|    |_____| \___/ /_/\_\/_/   \_\ ",
]
GRADIENT = ((6, 196, 249), (143, 123, 255))  # cyan -> ungu (brand Fluxa)


def enabled(stream=None):
    stream = stream or sys.stdout
    if os.environ.get("NO_COLOR"):
        return False
    if os.environ.get("FORCE_COLOR"):
        return True
    return stream.isatty() and os.environ.get("TERM") != "dumb"


def paint(text, *styles):
    if not enabled():
        return str(text)
    codes = ";".join(STYLES[s] for s in styles)
    return f"\033[{codes}m{text}\033[0m"


def gradient(text, start=GRADIENT[0], end=GRADIENT[1]):
    if not enabled():
        return text
    n = max(len(text) - 1, 1)
    out = []
    for i, ch in enumerate(text):
        r, g, b = (round(s + (e - s) * i / n) for s, e in zip(start, end))
        out.append(f"\033[1;38;2;{r};{g};{b}m{ch}")
    return "".join(out) + "\033[0m"


def badge(ok):
    return paint(" OK ", "bold", "green") if ok else paint("MISS", "bold", "red")


def banner(version, vendor, site, download="https://os.fluxa.co.id"):
    lines = [gradient(line) for line in LOGO]
    lines.append("")
    lines.append(paint(f"  Fluxa OS {version}", "bold", "cyan") + paint(" “Nova”", "magenta") + paint("  |  ", "gray")
                 + paint(f"by {vendor}", "magenta") + paint("  |  ", "gray") + paint(site, "blue"))
    lines.append(paint("  OS CLI ringan untuk server DevOps, networking & programmer", "gray"))
    lines.append(paint("  Unduh: ", "gray") + paint(download, "blue"))
    return "\n".join(lines)


def animate(text, delay=0.06):
    """Cetak teks baris demi baris (efek reveal). Tanpa animasi bila bukan TTY."""
    for line in text.split("\n"):
        print(line)
        if enabled():
            sys.stdout.flush()
            time.sleep(delay)


class Spinner:
    FRAMES = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"

    def __init__(self, label):
        self.label, self._stop, self._t = label, threading.Event(), None

    def __enter__(self):
        if enabled():
            self._t = threading.Thread(target=self._spin, daemon=True)
            self._t.start()
        return self

    def _spin(self):
        i = 0
        while not self._stop.is_set():
            frame = paint(self.FRAMES[i % len(self.FRAMES)], "cyan")
            sys.stdout.write(f"\r{frame} {self.label}")
            sys.stdout.flush()
            i += 1
            time.sleep(0.08)

    def __exit__(self, *exc):
        self._stop.set()
        if self._t:
            self._t.join()
            sys.stdout.write("\r\033[K")
            sys.stdout.flush()
