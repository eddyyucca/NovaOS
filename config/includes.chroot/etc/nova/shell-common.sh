# Nova - pengaturan shell bersama (bash & zsh). Dibuat oleh Fluxa Tritama Indonesia.
# Nonaktifkan warna: export NO_COLOR=1

export EDITOR=nvim VISUAL=nvim PAGER=less
export LESS='-R --use-color -Dd+r$Du+b$'
export LS_COLORS='di=1;38;5;75:ln=38;5;45:ex=1;38;5;82:so=38;5;105:pi=38;5;220:bd=38;5;220:cd=38;5;220:su=1;38;5;203:sg=1;38;5;203:*.tar=38;5;203:*.gz=38;5;203:*.zip=38;5;203:*.yml=38;5;220:*.yaml=38;5;220:*.json=38;5;220:*.log=38;5;244:*.md=38;5;105'
export GCC_COLORS='error=01;31:warning=01;33:note=01;36:caret=01;32:locus=01:quote=01'
# man berwarna
export LESS_TERMCAP_md=$'\e[1;38;5;45m' LESS_TERMCAP_us=$'\e[4;38;5;105m' LESS_TERMCAP_so=$'\e[7;38;5;220m'
export LESS_TERMCAP_me=$'\e[0m' LESS_TERMCAP_ue=$'\e[0m' LESS_TERMCAP_se=$'\e[0m'

if [ -z "${NO_COLOR:-}" ]; then
  alias ls='ls --color=auto -h --group-directories-first'
  alias grep='grep --color=auto'
  alias diff='diff --color=auto'
  alias ip='ip -color=auto'
  alias dmesg='dmesg --color=always'
fi
alias ll='ls -lA' la='ls -A' ..='cd ..' ...='cd ../..'
alias ports='nova net ports' netcheck='nova net check'
alias g='git' gs='git status -sb' gl='git log --oneline --graph --decorate -15'
alias d='docker' dps='docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"'
command -v batcat >/dev/null 2>&1 && alias bat='batcat' cat='batcat -pp'
command -v fdfind >/dev/null 2>&1 && alias fd='fdfind'

# Cabang git untuk prompt (ringan, tanpa dependensi)
__nova_git() {
  local b
  b=$(git symbolic-ref --short -q HEAD 2>/dev/null || git rev-parse --short HEAD 2>/dev/null) || return
  printf ' (%s)' "$b"
}
