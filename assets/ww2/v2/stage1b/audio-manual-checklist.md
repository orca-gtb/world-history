# Checklist pemeriksaan audio MANUAL (R2 showcase) — butuh telinga manusia

Yang sudah terukur (objektif, lihat `ww2v2-audioqc.json`): puncak -4,7 dBFS, tanpa clipping, -16,2 LUFS; onset SFX tiap event jatuh tepat pada waktu event (0 ms terhadap `showcase-events.json`);
rasio radio vs SFX saat radio bicara: median 27,0 dB, persentil-10 +3,2 dB, minimum -17,7 dB (beberapa jendela 100 ms saat ledakan).
Yang TIDAK terbukti oleh angka: autentisitas bunyi (semua SFX hasil ElevenLabs/Mixkit, bukan rekaman terverifikasi), kejelasan kata, dan rasa sinkron.

Dengar dengan headphone, centang satu per satu:
| Waktu | Dengar apa | Lulus? |
|---|---|---|
| 0:00–0:01 | Ada ambience (angin) sejak frame 0, tidak sunyi | [ ] |
| 0:00.65–0:06.3 | Radio US: klik buka, suara, klik tutup; kata "Able-One... Over" jelas di atas langkah kaki | [ ] |
| 0:06.3–0:07.4 | Radio silence: hanya desis pembawa halus, tidak mengganggu | [ ] |
| 0:07.4–0:13.65 | Radio Jerman: "Gefechtsstand... Kommen" terbaca meski ada pertempuran | [ ] |
| 0:07.9 | Tembakan Panzer IV bertepatan dengan kilatan moncong (kanan) | [ ] |
| 0:08.55 | Ledakan dekat pasukan US bertepatan dengan semburan tanah | [ ] |
| 0:08.35–0:12.3 | MG42 bunyi seperti senapan mesin Jerman (bukan acak); tracer sejalan | [ ] |
| 0:10.0 | Tembakan Sherman (kiri-tengah), beda karakter dari Panzer IV? | [ ] |
| 0:12.3 | T-34 jauh, redam dan terdengar jauh | [ ] |
| Senapan | Garand (US, kiri) vs Kar 98k (Jerman, kanan) terdengar berbeda | [ ] |
| Keseluruhan | Tidak ada klik/lonjakan, tidak ada bunyi yang terasa "salah era" | [ ] |
## Tambahan (usul Angie + temuan QC R3)
| Pemeriksaan | Dengar apa | Lulus? |
|---|---|---|
| Speaker ponsel | Radio tetap jelas, tembakan tidak berubah jadi desis | [ ] |
| Mono | Putar mono: tidak ada bunyi hilang atau "kosong" (terukur: fold-down -0,06 dB, korelasi L/R 0,975 = hampir mono) | [ ] |
| Volume rendah | Pada volume kecil, kata radio masih terbaca | [ ] |
| Transisi ambience | Tidak ada lompatan saat radio mulai/berhenti (terukur: 1 klik >0,30 di luar event) | [ ] |
| Keseimbangan | Energi: <250 Hz 9,1%, 250-2k 68,4%, 2-8k 22,4%, >8k 0,0%. Treble nyaris hilang: apakah terasa tumpul/teredam? | [ ] |
| Bertumpuk | Radio Jerman 7,4-13,65 dtk saat ledakan: kata terbaca? (min -17,7 dB terukur pada beberapa jendela 100 ms) | [ ] |
Catat temuan di sini lalu kirim ke aku; yang tidak lulus kuperbaiki sebelum tahap berikutnya.
