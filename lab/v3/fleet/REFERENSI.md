# Cara kirim referensi unit lab baru (per topik)

Istilahnya: **spec + siluet terukur + rig 2D prosedural**. Gambar referensi diukur, angkanya jadi spec (JSON), lalu kode lab menggambar dan menganimasikan unitnya (roda, rantai, recoil, debu, asap). Gambarnya sendiri tidak pernah masuk video atau repo.

## Yang dikirim per kendaraan
| Wajib | Isi |
|---|---|
| 2–5 gambar tampak samping | Gambar garis/profil berlatar polos paling bagus. Foto museum dari samping lurus juga bisa. |
| Nama varian + tahun | Contoh: "Tiger I Ausf. E, pertengahan 1944". Varian menentukan detail (roda, kubah, zimmerit). |
| Sumber/lisensi | Link atau keterangan asal gambar. |

Opsional tapi menaikkan kualitas: tampak atas/depan (3-view), foto detail roda/sproket, foto warna cat.

## Yang Claude kerjakan
1. Gambar disimpan di scratchpad saja (tidak di-commit).
2. Siluet diukur dari semua gambar, digabung (konsensus), diuji leave-one-out (IoU).
3. Ukuran resmi (panjang, tinggi) dipakai sebagai skala; tiap angka diberi kode S/D/F/H.
4. Unit dirender lewat `FleetVehicle` (cat faksi, lambang, rig fisika) dan dicek 3-view sebelum QG5.

## Status unit Villers-Bocage
Tiger I, Cromwell, Firefly, Universal Carrier saat ini **lab-spec** (tanpa referensi gambar, lihat `specs_vb/README.md`).
Kirim gambar samping keempatnya untuk naik ke status terukur.
