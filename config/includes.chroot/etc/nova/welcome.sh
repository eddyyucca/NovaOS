# Sambutan Nova: sesi live menawarkan instalasi; sistem terpasang menyapa sekali saat login pertama.
case $- in *i*) ;; *) return 0 2>/dev/null ;; esac
[ -t 1 ] || return 0 2>/dev/null
[ -n "${NOVA_WELCOME_DONE:-}" ] && return 0 2>/dev/null
export NOVA_WELCOME_DONE=1
command -v nova >/dev/null 2>&1 || return 0 2>/dev/null
if grep -q 'boot=casper' /proc/cmdline 2>/dev/null; then
  nova welcome --live
elif [ -n "${HOME:-}" ] && [ ! -e "$HOME/.nova-welcomed" ]; then
  nova welcome && : > "$HOME/.nova-welcomed"
fi
