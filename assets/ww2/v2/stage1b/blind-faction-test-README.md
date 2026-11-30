# Uji buta faksi (persepsi manusia) — jangan buka KEY.json dulu
`blind-faction-test.png`: 24 siluet monokrom (tanpa warna faksi), tinggi 70 px, kabut 35%, nomor #1–#24. 8 US, 8 Wehrmacht, 8 Soviet, acak.
Tugas: tulis tebakan per nomor (US / Wehrmacht / Soviet) lalu kirim ke Claude. Claude yang menghitung akurasi terhadap `blind-faction-test-KEY.json`.
Ini satu-satunya uji "dapat dikenali tanpa label" yang melibatkan persepsi manusia; angka kNN di `result-*.json` bukan penggantinya. Acak murni = 33%.
