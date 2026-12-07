# Me 262 "Schwalbe" · POC + cue sheet + resep suara (draf 7 Des 2026)

Skill: `.claude/skills/living-archive-2d`. Kode POC: `lab/v4/scenes/me262poc.tsx`
Render: `BSC=poc_me262 node lab/v4/scenes/bagsc.mjs --demo --encode` → `lab/v4/out/scenes/poc_me262/poc_me262_silent.mp4` (tidak di-commit).

## 1. POC 10 detik (sudah dirender, v1)
| Detik | Isi | Kurva |
|---|---|---|
| 0,0–0,6 | kertas arsip gelap, noda, lipatan, kisi muncul | fade |
| 0,25–2,8 | garis putih: badan → kanopi → sayap → nasel Jumo → ekor; sumbu + stasiun 0–10 m | ease in-out per garis |
| 0,3–3,2 | data diketik huruf per huruf (bukan cap) + garis ukur "10.6 m" | 34 huruf/dtk |
| 4,0–5,5 | warna dasar menyapu hidung → ekor: atas RLM 82, bawah RLM 76 | ease in-out |
| 5,0–6,3 | bercak semprot 81/82 (lembut, blur) + mottle samping | ease in-out |
| 6,0–7,0 | panel line, rivet, kaca kanopi, 2 lubang laras terlihat, intake & kerucut knalpot, Balkenkreuz (sirip polos) | ease out |
| 7,6–8,4 | mesin hidup: shimmer panas, kilau tipis, asap tipis Jumo | ease out |
| 7,8–8,4 | teks & garis ukur memudar | ease out |
| 8,0–10,0 | latar tersapu ke kiri (kecepatan naik, ease-in), speedline, getar mikro naik-reda, pitch 2D −1,6° | ease-in / sin |
| 9,25–10,0 | pesawat melesat keluar kanan | ease-in kubik |

Angka di layar:
| Teks | Status | Sumber |
|---|---|---|
| 2 × Jumo 004 B, ≈ 8,8 kN per mesin | V (beda tipis antar sumber) | aerospaceweb, warbirdsresourcegroup |
| ≈ 870 km/h (540 mph) | K: sebagian sumber ±900 km/h → tetap pakai "≈" | aerospaceweb, historyofwar |
| 4 × 30 mm MK 108 | V | banyak sumber |
| Panjang 10,6 m | V | aerospaceweb, warbirdsresourcegroup |

Catatan visual jujur:
- Api: brief minta "api berdenyut". Jumo 004 di siang hari lebih tampak sebagai **panas bergelombang + asap tipis** daripada api. POC pakai kilau oranye tipis + shimmer. Kalau mau api lebih terang, khusus adegan malam/senja.
- Tampak samping hanya memperlihatkan **2 dari 4 laras** (pasangan atas & bawah tumpang tindih). Itu benar secara ortografis.
- **Risiko geometri:** profil `me262` di `src/aces/Profiles.tsx` digambar dari proporsi. Dugaanku kanopi ±0,5–1 m terlalu ke depan dan sirip agak besar. WAJIB dibandingkan dengan 3-view sebelum publish (aturan CLAUDE.md). Kalau Nanda punya gambar 3-view domain publik, kirim, aku kalibrasi.

## 2. Cue sheet: kapan blueprint → aksi (rancangan segmen)
| # | Segmen | Visual | Audio | Transisi keluar |
|---|---|---|---|---|
| C1 | Cold open | layar gelap → formasi B-17 dari samping (siluet, awan multiplane) | radio B-17 (DRAMATISATION), drone 4 mesin piston | cut keras saat "no propellers" |
| C2 | Arsip | Ghost Blueprint Assemble (POC ini) | ketikan mesin tik pelan, narator | **breakout** = POC detik 8–10 |
| C3 | Lintasan | orthographic flyby: Me 262 lewat B-17 (skala px/m sama!) | desis → dengung rotor → raungan jet | speedline |
| C4 | Serangan | serangan dari belakang, kanon MK 108 (2–3 dtk saja) | radio Jerman (DRAMATISATION) + kanon | redup perlahan |
| C5 | Konteks | kembali ke kertas: angka produksi, bahan bakar, jam mesin | narator | dissolve ke hangar |
| C6 | Ghost hangar | kabut, satu lampu; siluet pekerja = **pekerja paksa** (REIMAHG Kahla, setelah diverifikasi) | sunyi + gema | — |
Aturan: dialog berlabel DRAMATISATION di layar; zoom hanya di C2 angka kunci; Me 262 dan B-17 satu skala (10,6 m vs 22,7 m panjang B-17, cek sumber).

## 3. Resep suara
### SFX (ElevenLabs sound effects, 1 take, belum di-generate)
| Cue | Prompt | Catatan |
|---|---|---|
| Jumo 004 start/pass | "early 1940s axial turbojet: rising high-pressure air hiss, fast turbine whine spooling up, then a hollow heavy jet roar, no propeller sound, distant aerial pass" | 6–8 dtk |
| MK 108 burst | "four heavy 30mm aircraft cannons firing a short burst together, deep rapid pounding, about 10 rounds per second per gun, airy echo at altitude" | koreksi brief: tiap kanon ±600 rpm (±10/dtk), 4 kanon bareng = dentuman berat **cepat beruntun**, bukan "thump… thump" lambat. Angka rpm dari sumber game → status K |
| Hantaman | "heavy metal impacts tearing thin aluminium skin, debris rattling" | |

### Dialog (DRAMATISATION; suara dipilih dari creative_list_voices saat generate, tanpa kloning)
**A. Kru B-17 (8th AF)**, aksen Amerika. Filter pasca: band-pass 300–3.400 Hz + derau radio + drone mesin piston (ffmpeg `highpass=f=300,lowpass=f=3400,acompressor`).
> "Bandits, six o'clock high... wait, what is that? No props! It's got no propellers! It went through the formation like we were standing still!"

**B. Pilot Me 262**, bahasa Jerman. Filter: throat mic (band-pass 400–3.000 Hz, saturasi ringan) + angin kanopi.
| Brief asli | Masalah | Versi koreksi |
|---|---|---|
| "Viktor, Viktor!" sebagai pembuka serangan | "Viktor" = "dimengerti/roger" (jawaban). Seruan serangan Luftwaffe = **"Pauke, Pauke!"** | "Pauke, Pauke!" |
| "Vierlinge entsichert" | "Vierling" = laras empat pada flak (mis. Flakvierling), bukan istilah kanon Me 262 | "Kanonen entsichert" |
| "auf zehntausend Meter" | formasi B-17 umumnya terbang ±7.500–8.000 m; 10.000 m terlalu tinggi (perlu cek sumber) | "auf achttausend Meter" |
Versi pakai:
> "Pauke, Pauke! Schwalbe Eins greift an. Viermot-Pulk voraus, achttausend Meter. Kanonen entsichert... Feuer!"
Subtitle: "Attacking! Swallow One going in. Four-engine bomber formation ahead, eight thousand metres. Guns armed... Fire!"
("Viermot" = sebutan Luftwaffe untuk pengebom bermesin empat; "Schwalbe Eins" = call sign karangan, aman karena berlabel dramatisasi.)

Status fakta dialog: "Pauke/Viktor" dari daftar sekunder (Bickers, via forum) → K, cek buku sebelum final. Ketinggian B-17 → M, wajib cek.
