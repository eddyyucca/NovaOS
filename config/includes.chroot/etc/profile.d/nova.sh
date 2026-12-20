# Dimuat untuk bash login/interaktif
[ -r /etc/nova/shell-common.sh ] && . /etc/nova/shell-common.sh
if [ -n "${BASH_VERSION:-}" ] && [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  __nova_ps1() {
    local rc=$?
    local arrow=$'\[\e[38;5;82m\]'; [ $rc -ne 0 ] && arrow=$'\[\e[38;5;203m\]'
    local user=$'\[\e[1;38;5;45m\]'; [ "$(id -u)" -eq 0 ] && user=$'\[\e[1;38;5;203m\]'
    PS1="${user}\u\[\e[0m\]@\[\e[38;5;105m\]\h\[\e[0m\] \[\e[38;5;220m\]\w\[\e[38;5;244m\]\$(__nova_git)\[\e[0m\]\n${arrow}❯\[\e[0m\] "
  }
  PROMPT_COMMAND=__nova_ps1
fi
[ -r /etc/nova/welcome.sh ] && . /etc/nova/welcome.sh
