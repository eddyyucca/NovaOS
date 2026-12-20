__version__ = "@VERSION@"
if "@" in __version__:  # belum di-render oleh build.sh (mode pengembangan)
    __version__ = "dev"
VENDOR = "Fluxa Tritama Indonesia"
SITE = "https://fluxa.co.id"          # situs resmi Fluxa Tritama Indonesia
DOWNLOAD = "https://os.fluxa.co.id"   # situs unduhan Nova
