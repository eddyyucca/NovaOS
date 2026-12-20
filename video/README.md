# Video Fluxa OS "Nova"

Video brand ~41 detik (1920x1080, 30 fps) dengan Remotion + three.js (3D). Teks hanya memuat fitur yang benar-benar ada.

| Adegan | Isi | 3D |
|---|---|---|
| Intro | Logo Fluxa 3D tersusun dari 8 segitiga | three.js |
| Positioning | Pesan utama + logo 3D | three.js |
| Terminal | `nova doctor` dan `nova net check` (keluaran asli dari tes boot CI) | CSS 3D |
| Audit | Gauge skor keamanan, segmen 3D menyala satu per satu | three.js |
| Network | Dashboard `nova net watch` sebagai batang 3D bergulir | three.js |
| Install | Langkah installer menyala berurutan | CSS 3D |
| Outro | `os.fluxa.co.id` + logo Fluxa Tritama Indonesia | three.js |

## Pakai

```bash
cd video
npm install
npm run dev                                   # Remotion Studio (pratinjau + edit)
npx remotion render FluxaOS-EN out/fluxa-os-nova-en.mp4   # Inggris
npx remotion render FluxaOS-ID out/fluxa-os-nova-id.mp4   # Indonesia
npx remotion still Intro out/intro.png --frame=100        # satu frame
```

- Semua teks ada di `src/copy.ts` (dua bahasa). Ganti kata di sana, bukan di komponen.
- Warna brand di `src/theme.ts`. Durasi adegan di `src/FluxaVideo.tsx`.
- Font dimuat dari `public/fonts` (Space Grotesk, Inter, JetBrains Mono, lisensi SIL OFL), jadi render tidak butuh internet.
- Angka di adegan Audit dan Network adalah **contoh** (diberi label "Sample output"), bukan hasil ukur.
- Tidak ada audio. Tambahkan musik dengan `<Audio src={staticFile("musik.mp3")} />` di `FluxaVideo.tsx`.

## Versi vertikal 9:16 (Reels / TikTok / Shorts)

Tema galaksi (seperti os.fluxa.co.id), 13 slide, 8 jenis transisi 3D (warp, cube, flip, swing, fall, iris), 1080×1920, ±50 detik.
Latar galaksi berganti pose dan warna aksen per slide (`src/vertical/theme3d.ts`); transisi ada di `src/vertical/transitions.tsx`.

```bash
npx remotion render FluxaOS-Vertical-EN out/fluxa-os-nova-vertical-en.mp4 --codec=h264 --crf=18
npx remotion render FluxaOS-Vertical-ID out/fluxa-os-nova-vertical-id.mp4 --codec=h264 --crf=18
```

Kode di `src/vertical/` (galaksi 3D `Galaxy.tsx`, slide `slidesA/B/C.tsx`, teks `copyV.ts`) dan `src/FluxaVertical.tsx`
(daftar slide + durasi + transisi). Angka audit dan jaringan adalah contoh dan diberi label di layar.
