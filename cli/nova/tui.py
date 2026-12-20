"""Komponen TUI Fluxa OS (kotak, langkah, pilihan, progress). Tanpa dependensi."""
import getpass
import re
import shutil
import sys
import time

from . import ui

_ANSI = re.compile(r"\x1b\[[0-9;]*m")


def width():
    return max(60, min(shutil.get_terminal_size((80, 24)).columns, 92))


def vlen(s):
    return len(_ANSI.sub("", s))


def pad(s, n):
    return s + " " * max(0, n - vlen(s))


def clear():
    if ui.enabled():
        sys.stdout.write("\033[2J\033[H")
        sys.stdout.flush()


def box(lines, title="", color="cyan"):
    w = width() - 2
    top = "╭─ " + title + " " if title else "╭"
    top = ui.paint(top, color, "bold") if title else ui.paint(top, color)
    top = top + ui.paint("─" * (w - vlen(top) - 1) + "╮", color)
    out = [top]
    for ln in lines:
        out.append(ui.paint("│ ", color) + pad(ln, w - 3) + ui.paint("│", color))
    out.append(ui.paint("╰" + "─" * (w - 2) + "╯", color))
    return "\n".join(out)


def header(version, step=None, total=None, title=""):
    clear()
    from . import VENDOR
    print(ui.gradient("  FLUXA OS") + ui.paint(f"  {version}", "gray") +
          ui.paint(f"   by {VENDOR}", "magenta"))
    if step:
        dots = " ".join(ui.paint("●", "cyan") if i <= step else ui.paint("○", "gray")
                        for i in range(1, total + 1))
        print(f"  {dots}  {ui.paint(f'Langkah {step}/{total}', 'gray')}  "
              f"{ui.paint(title, 'bold')}")
    print()


def select(prompt, options, default=0):
    """options: list of (label, deskripsi). Return index."""
    for i, (label, desc) in enumerate(options, 1):
        mark = ui.paint("›", "magenta") if i - 1 == default else " "
        print(f" {mark} {ui.paint(str(i), 'cyan', 'bold')}) {ui.paint(label, 'bold')}"
              + (ui.paint(f"  {desc}", "gray") if desc else ""))
    while True:
        raw = input(f"\n{ui.paint(prompt, 'yellow')} [{default + 1}]: ").strip()
        if not raw:
            return default
        if raw.isdigit() and 1 <= int(raw) <= len(options):
            return int(raw) - 1
        print(ui.paint("  Pilihan tidak valid.", "red"))


def ask(prompt, default=None, validate=None, secret=False):
    """validate(value) -> pesan error (str) atau None bila valid."""
    while True:
        suffix = f" [{default}]" if default else ""
        label = f"{ui.paint(prompt, 'yellow')}{suffix}: "
        raw = getpass.getpass(label) if secret else input(label)
        val = raw.strip() if not secret else raw
        if not val and default is not None:
            val = default
        err = validate(val) if validate else None
        if not err:
            return val
        print(ui.paint(f"  {err}", "red"))


def confirm(prompt, default=True):
    hint = "Y/n" if default else "y/N"
    raw = input(f"{ui.paint(prompt, 'yellow')} [{hint}]: ").strip().lower()
    if not raw:
        return default
    return raw in ("y", "ya", "yes")


class Progress:
    """Bar progres berwarna satu baris."""

    def __init__(self, label=""):
        self.label, self.pct = label, 0

    def update(self, pct, label=None):
        self.pct = max(0, min(100, int(pct)))
        if label:
            self.label = label
        if not ui.enabled():
            return
        n = 30
        filled = round(n * self.pct / 100)
        bar = ui.gradient("█" * filled) + ui.paint("░" * (n - filled), "gray")
        sys.stdout.write(f"\r\033[K  {bar} {ui.paint(f'{self.pct:3d}%', 'bold')}  {self.label}")
        sys.stdout.flush()

    def done(self, label=None):
        self.update(100, label)
        if ui.enabled():
            sys.stdout.write("\n")


def typewrite(text, delay=0.012):
    for ch in text:
        sys.stdout.write(ch)
        if ui.enabled():
            sys.stdout.flush()
            time.sleep(delay)
    sys.stdout.write("\n")
