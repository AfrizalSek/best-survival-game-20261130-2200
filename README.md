# Pulau Senja — Survival Nelayan

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/AfrizalSek/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/AfrizalSek/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**Bounty:** [Make the best survival game — best-survival-game-20261130-2200](https://make.fun/bounty/best-survival-game-20261130-2200)

Bertahanlah sebagai nelayan di sebuah pulau tropis. Siang hari aman: tebang palem,
pancing ikan, pecah batu. Malam hari penunggu pulau bangkit dari gelap dan hiu
berpatroli di laut — nyalakan api unggun atau bangun pagar, atau lari.

## Cara main

Buka `game/index.html` di browser desktop (atau `play.html` di root — satu file,
tanpa server). Klik / tekan tombol apa saja untuk mulai.

| Kontrol | Aksi |
|---|---|
| WASD / panah | Bergerak |
| Klik mouse | Tebang / pancing / pecah batu / serang |
| E | Kumpul resource terdekat |
| 1–4 / C | Craft: 1 Api Unggun, 2 Pagar Kayu, 3 Tombak, 4 Makan Ikan (C buka/tutup menu) |
| P | Jeda |
| M | Mute |
| R | Main lagi (setelah game over) |

## Sistem: gather → craft → danger

- **Gather:** palem → kayu (3/tebang), batu → batu (2/pecah), laut → ikan (2/pancing),
  semak → buah. Angka pickup melayang (+1 Kayu, +10 Makanan).
- **Craft:** Api Unggun (5 kayu — cahaya + mengusir penunggu), Pagar Kayu (3 kayu —
  menahan penunggu), Tombak (2 kayu + 1 batu — serangan +8), Makan Ikan (+25 lapar, +8 HP).
- **Danger:** siklus siang/malam ~75 detik/hari. Malam = penunggu mendekat; hiu
  berpatroli di laut; badai hujan mengurangi visibilitas. Lapar terus turun dan
  menggerus health saat kosong.
- **Trade-off nyata:** kayu yang sama untuk api ATAU pagar; ikan untuk dimakan
  ATAU disimpan; siang yang aman harus dipakai menimbun sebelum malam tiba.
- **Feel:** damage number, screen shake saat diserang, transisi siang→malam yang
  dramatis, indikator tepi layar ke arah ancaman, SFX WebAudio tersintesis
  (tanpa file audio). Seeded RNG: `?seed=N`. Staging screenshot: `?shot=cover|gather|build|threat`.

## Struktur

```
game/src/config.js   konstanta dunia, resep, biaya
game/src/random.js   RNG seeded (mulberry32)
game/src/world.js    bangun pulau: palem, batu, titik pancing, semak
game/src/player.js   gerak, lapar, makan, kena serang
game/src/gather.js   tebang, pancing, pecah batu, serang
game/src/craft.js    resep craft api/pagar/tombak/makan
game/src/threats.js  hiu, penunggu malam, hujan/badai
game/src/input.js    keyboard + mouse
game/src/render.js   gambar dunia, karakter, ancaman, hujan
game/src/hud.js      bar health/hunger, hari, inventory, menu craft
game/src/audio.js    SFX WebAudio tersintesis
game/src/shots.js    staging deterministik 4 screenshot
game/src/main.js     loop game, siklus siang/malam
```

Lisensi: MIT.
