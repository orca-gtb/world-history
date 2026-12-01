# VOICE PERFORMANCE ANALYSIS

Phase 1B · World History Faction Voice Library · referensi internal Road to Valor: WWII (bukan materi produksi; dialog World History wajib orisinal).

Label sumber: **VISUAL** = dibaca dari frame video · **AUDIO** = diukur dari sinyal audio (bukan didengar) · **TRANSCRIPT** = Scribe/katalog Phase 1 · **INFERENCE** = klasifikasi/kesimpulan saya.

Versi **redaksi**: teks game diganti `[redaksi]`; versi lengkap ada lokal (gitignored).

## Batas kemampuan (dibaca dulu)

- Saya **tidak bisa mendengarkan** audio. Yang bisa saya lakukan adalah **mengukur** sinyal: durasi, level (RMS/peak), nada dasar (F0) dan rentangnya, proksi laju suku kata, jeda, warna spektrum.
- Karena itu **tempo yang dirasakan, intonasi, tekanan kata, emosi, pola penyampaian perintah, dan perbedaan peran (prajurit/pemimpin regu/operator radio/komandan) = NEEDS HUMAN AUDIO REVIEW.** Bagian ini tidak diisi dari asumsi visual.
- Peran pembicara tidak dapat diidentifikasi dari data: kartu menunjukkan unit, bukan siapa yang berbicara; label speaker Scribe bukan identitas.
- Audio adalah mix kompilasi YouTube (ada musik/efek di bawah suara). Level mencerminkan mastering video, bukan suara aktor. F0 bisa meleset satu oktaf pada teriakan/musik; dipakai untuk perbandingan relatif saja.
- Fitur diambil dari katalog 219 segmen Phase 1 (`metadata/reference-segments.json`); tiap caption dipasangkan dengan segmen akustik terpanjang di jendela [awal caption − 2 dtk, akhir caption].

## A. Observasi AUDIO per faksi (median [Q1–Q3])

| metrik [AUDIO] | Wehrmacht (n=36) | Ostheer (n=39) | US (n=41) | Soviet / Russian (n=38) | Active Skill (n=18) |
|---|---|---|---|---|---|
| durasi segmen (dtk) | 1.91 [1.32–2.59] | 3.14 [1.18–3.70] | 2.98 [1.59–6.22] | 2.21 [1.45–2.55] | 3.36 [2.47–4.44] |
| RMS (dBFS) | -21.1 [-24.3–-19.3] | -23.7 [-26.2–-21.4] | -26.5 [-31.2–-21.6] | -29.6 [-33.4–-26.7] | -15.3 [-20.3–-12.9] |
| peak (dBFS) | 1.5 [-3.2–1.9] | -0.8 [-1.9–0.1] | -1.7 [-4.5–0.3] | -7.9 [-11.1–-5.0] | 0.7 [0.3–1.1] |
| F0 median (Hz) | 192 [148–241] | 172 [146–207] | 267 [219–314] | 204 [176–258] | 225 [178–251] |
| rentang F0 p10–p90 (semiton) | 9.6 [7.2–13.7] | 6.8 [5.0–11.1] | 13.7 [8.8–15.1] | 6.8 [4.8–10.2] | 9.9 [7.0–15.3] |
| porsi bersuara | 0.41 [0.15–0.69] | 0.40 [0.20–0.70] | 0.31 [0.11–0.45] | 0.41 [0.25–0.62] | 0.29 [0.21–0.45] |
| proksi laju suku kata (/dtk) | 3.0 [1.9–3.9] | 2.7 [1.9–3.7] | 1.6 [1.2–2.8] | 2.6 [2.1–3.3] | 2.0 [1.4–2.8] |
| jeda internal (jumlah) | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] | 0 [0–0] |
| centroid spektrum (Hz) | 832 [696–1022] | 877 [662–1152] | 955 [756–1059] | 700 [610–799] | 928 [864–1090] |

Uji Kruskal-Wallis antar lima video (AUDIO): rms_dbfs p=5.54e-15, f0_med_hz p=1.58e-05, f0_span_st p=0.000211, syl_per_s_proxy p=0.00599, dur_s p=0.000424.

Interpretasi yang boleh [INFERENCE]: perbedaan antar video itu nyata secara statistik, tetapi **tidak bisa dipisahkan** dari perbedaan mixing, bahasa, dan aktor per video. Ini tidak cukup untuk mendefinisikan "karakter vokal faksi".

## B. Fungsi komunikasi vs sinyal (semua faksi)

Kelompok 1 = baris COMBAT/CMD/UF tanpa ACK/PREP; Kelompok 2 = ACK/PREP tanpa COMBAT/CMD/UF. Kategori = INFERENCE; metrik = AUDIO.

| metrik | n1 | n2 | median K1 | median K2 | Cliff δ (K1−K2) | p Holm |
|---|---|---|---|---|---|---|
| rms_dbfs | 74 | 56 | -23.1 | -24.3 | +0.07 | 1 |
| peak_dbfs | 74 | 56 | 0.1 | -3.4 | +0.19 | 0.239 |
| f0_med_hz | 74 | 56 | 237.1 | 178.8 | +0.41 | 0.000355 |
| f0_span_st | 74 | 56 | 9.1 | 7.7 | +0.07 | 1 |
| syl_per_s_proxy | 74 | 56 | 2.5 | 2.8 | -0.10 | 1 |
| dur_s | 74 | 56 | 2.6 | 2.0 | +0.32 | 0.0108 |

Observasi AUDIO: baris perintah/tempur punya **F0 median lebih tinggi** (efek sedang, bertahan koreksi Holm) dan **segmen sedikit lebih panjang**; level, rentang F0, dan proksi laju tidak berbeda bermakna.
Interpretasi [INFERENCE, perlu dikonfirmasi telinga]: nada lebih tinggi pada perintah/seruan konsisten dengan penyampaian berseru/berteriak, tetapi bisa juga artefak pelacak F0 pada teriakan. **NEEDS HUMAN AUDIO REVIEW** sebelum dipakai sebagai aturan desain suara.

## C. Tipe kartu vs sinyal (eksploratif, BUKAN peran pembicara)

| tipe kartu [VISUAL] | n | F0 med | rentang F0 | RMS | proksi laju | durasi |
|---|---|---|---|---|---|---|
| infanteri/regu | 64 | 219.9 | 8.8 | -23.4 | 3.4 | 1.6 |
| kendaraan | 60 | 165.9 | 9.3 | -26.6 | 1.7 | 2.7 |
| meriam/senjata tarik/pos senjata | 11 | 271.2 | 7.7 | -22.6 | 2.8 | 1.3 |
| bangunan/tenda/bunker | 7 | 200.0 | 6.9 | -24.1 | 2.6 | 3.5 |
| kartu potret bingkai ungu | 15 | 231.9 | 9.1 | -21.8 | 2.8 | 3.0 |
| ikon skill aktif | 15 | 225.4 | 9.2 | -14.8 | 2.0 | 3.6 |

Tidak ada uji statistik di sini: kelompok tidak seimbang, faksi tercampur, dan kartu bukan identitas pembicara.

## D. Yang harus didengar manusia (NEEDS HUMAN AUDIO REVIEW)

| aspek | status | cara cek yang diusulkan |
|---|---|---|
| Tempo yang dirasakan | NEEDS HUMAN AUDIO REVIEW | dengar 5 baris ACK + 5 baris CMD per faksi; nilai lambat/sedang/cepat |
| Intonasi (naik/turun/datar) | NEEDS HUMAN AUDIO REVIEW | tandai kontur akhir kalimat per baris |
| Tekanan kata | NEEDS HUMAN AUDIO REVIEW | garis bawahi kata yang ditekan pada baris perintah |
| Intensitas yang dirasakan | sebagian terukur (RMS/peak di atas); persepsi = NEEDS HUMAN AUDIO REVIEW | skala 1–5 |
| Emosi | NEEDS HUMAN AUDIO REVIEW | label bebas: tenang/tegang/marah/semangat/lelah |
| Pola penyampaian perintah | NEEDS HUMAN AUDIO REVIEW | bandingkan baris CMD lintas faksi: berseru vs datar, satu kata vs kalimat |
| Perbedaan prajurit / pemimpin regu / radio / komandan | TIDAK TERIDENTIFIKASI dari data; NEEDS HUMAN AUDIO REVIEW | catat jika terdengar efek radio (band sempit), jarak, atau gaya pidato |

Usulan sampel dengar per faksi (ID, dipilih dari kategori berbeda):

- Wehrmacht: wehrmacht-vS14, wehrmacht-vS07, wehrmacht-vS09, wehrmacht-vS10, wehrmacht-vS08, wehrmacht-vS17
- Ostheer: ostheer-vS02, ostheer-vS08, ostheer-vS04, ostheer-vS11, ostheer-vS09, ostheer-vS07
- US: us-vS33, us-vS04, us-vS05, us-vS11, us-vS02, us-vS10
- Soviet / Russian: soviet-vS04, soviet-vS05, soviet-vS09, soviet-vS17, soviet-vS08, soviet-vS14
- Active Skill: active-vS10, active-vS03, active-vS02, active-vS07, active-vS04
