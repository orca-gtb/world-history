// lab/v4/artillery/specs.ts — spec parametrik 18 meriam (+ BM-13 bonus). LAB SAJA.
// Satuan cm, tampak samping, asal = tanah di bawah as roda, x ke arah moncong.
// Angka "dims" = dari Wikipedia (infobox, diakses 5 Des 2026) atau "n/a" kalau tidak ada di halaman.
// Geometri lain (tinggi trunnion, panjang trail, bentuk perisai, roda) = PERKIRAAN ±10% dari proporsi foto referensi Nanda
// (foto tidak dijiplak, tidak di-commit). Elevasi tampilan dipilih supaya siluet terbaca, bukan klaim posisi tembak tertentu.
import type { Spec, Side, WheelType } from "./gun";
import { BM_PIVOT_CM, BM_MUZZLE, BM_BOX } from "./bm13";

const W = (r: number, type: WheelType, n = 8, x = 0) => ({ r, type, n, x });
const wiki = (slug: string) => `https://en.wikipedia.org/wiki/${slug}`;
const EST = "perkiraan ±10% dari proporsi referensi foto; dimensi utama dari Wikipedia";

// perisai standar: miring sedikit ke belakang, bawah terpotong untuk roda
const shield = (x: number, y0: number, y1: number, w = 8, lean = 10): number[][] => [[x - lean, y1], [x + w - lean, y1], [x + w, y0], [x, y0]];

const base = (o: Partial<Spec> & Pick<Spec, "id" | "name" | "side" | "cal" | "role" | "carriage" | "trunnion" | "cradle" | "barrel" | "elev" | "elevMax" | "recoil" | "dims" | "src">): Spec => ({ prov: EST, ...o } as Spec);

export const SPECS: Spec[] = [
  // ───────────── JERMAN (abu-abu) ─────────────
  base({ id: "lefh18_40", name: "10,5 cm leFH 18/40", side: "de", cal: "105 mm", role: "howitzer ringan divisi",
    wheel: W(57, "holes", 6), carriage: "split", trail: { x0: -20, h0: 70, x1: -330, th: 16, spade: 22 },
    lower: [[-40, 58], [45, 62], [50, 92], [-35, 92]], trunnion: [10, 105], cradle: { x0: -60, x1: 110, h: 26 },
    barrel: { bk: 70, L: 294, d0: 22, d1: 15, breech: 40, bh: 30, brake: { l: 32, d: 22 } },
    cyls: [{ off: -16, x0: -40, len: 150, d: 12 }], shield: shield(20, 50, 150, 6, 8),
    elev: 18, elevMax: 40, recoil: 100, dims: { barrel_m: 2.941, weight_kg: 1955, elev: "-6..+40" }, src: [wiki("10.5_cm_leFH_18/40")] }),

  base({ id: "sfh18", name: "15 cm sFH 18", side: "de", cal: "149,1 mm", role: "howitzer berat",
    wheel: W(65, "cast", 6), carriage: "split", trail: { x0: -30, h0: 85, x1: -440, th: 22, spade: 28 },
    lower: [[-50, 65], [60, 70], [65, 108], [-45, 108]], trunnion: [-10, 125], cradle: { x0: -90, x1: 120, h: 30 },
    barrel: { bk: 110, L: 444, d0: 30, d1: 20, breech: 55, bh: 40 },
    cyls: [{ off: 22, x0: -70, len: 210, d: 14 }, { off: 36, x0: -60, len: 190, d: 12 }],
    elev: 22, elevMax: 45, recoil: 120, recoilTau: 0.55,
    dims: { length_m: 7.849, barrel_m: 4.44, width_m: 2.225, height_m: 1.707, elev: "0..45" }, src: [wiki("15_cm_sFH_18")] }),

  base({ id: "leig18", name: "7,5 cm leIG 18", side: "de", cal: "75 mm", role: "meriam infanteri ringan",
    wheel: W(40, "spoke", 12), carriage: "box", trail: { x0: -10, h0: 45, x1: -200, th: 14, spade: 14 },
    lower: [[-30, 36], [30, 38], [32, 58], [-28, 58]], trunnion: [0, 62], cradle: { x0: -45, x1: 25, h: 34, y: 2 },
    barrel: { bk: 40, L: 88, d0: 20, d1: 14, breech: 30, bh: 30 }, shield: shield(18, 30, 110, 5, 6),
    elev: 30, elevMax: 75, recoil: 25, hop: 6, recoilTau: 0.35, dims: { barrel_m: 0.884, elev: "-10..75" }, src: [wiki("7.5_cm_leichtes_Infanteriegeschütz_18")] }),

  base({ id: "sig33", name: "15 cm sIG 33", side: "de", cal: "149,1 mm", role: "meriam infanteri berat",
    wheel: W(65, "spoke", 12), carriage: "box", trail: { x0: -20, h0: 70, x1: -330, th: 20, spade: 22 },
    lower: [[-40, 62], [50, 66], [52, 100], [-38, 100]], trunnion: [5, 95], cradle: { x0: -70, x1: 60, h: 40 },
    barrel: { bk: 60, L: 165, d0: 32, d1: 26, breech: 40, bh: 42 }, shield: shield(30, 55, 175, 6, 10),
    elev: 25, elevMax: 73, recoil: 60, recoilTau: 0.5, dims: { length_m: 4.42, barrel_m: 1.65, width_m: 2.06 }, src: [wiki("15_cm_sIG_33")] }),

  base({ id: "sk18", name: "10 cm schwere Kanone 18", side: "de", cal: "105 mm", role: "meriam berat jarak jauh",
    wheel: W(65, "cast", 6), carriage: "split", trail: { x0: -30, h0: 85, x1: -440, th: 22, spade: 28 },
    lower: [[-50, 65], [60, 70], [65, 108], [-45, 108]], trunnion: [-10, 125], cradle: { x0: -90, x1: 130, h: 28 },
    barrel: { bk: 120, L: 546, d0: 26, d1: 15, breech: 55, bh: 36 },
    cyls: [{ off: 20, x0: -80, len: 230, d: 13 }, { off: 33, x0: -70, len: 210, d: 11 }],
    elev: 20, elevMax: 48, recoil: 130, recoilTau: 0.55, dims: { barrel_m: 5.46, elev: "0..48" }, src: [wiki("10_cm_schwere_Kanone_18")] }),

  base({ id: "k18", name: "17 cm Kanone 18", side: "de", cal: "172,5 mm", role: "meriam super berat (kereta Mörserlafette)",
    wheel: W(70, "spoke", 12, 40), carriage: "platform", trail: { x0: -60, h0: 110, x1: -700, th: 30, spade: 30 },
    base: { x0: -220, x1: 220, h: 32, feet: [-180, 180] },
    lower: [[-300, 36], [200, 36], [225, 78], [175, 132], [-90, 132], [-300, 76]], trunnion: [-40, 175], cradle: { x0: -200, x1: 160, h: 40 },
    barrel: { bk: 250, L: 862, d0: 42, d1: 22, breech: 80, bh: 52 },
    cyls: [{ off: -28, x0: -190, len: 330, d: 18 }],
    elev: 25, elevMax: 50, recoil: 150, recoilTau: 0.7, dims: { barrel_m: 8.625, elev: "0..50" }, src: [wiki("17_cm_Kanone_18")] }),

  base({ id: "mrs18", name: "21 cm Mörser 18", side: "de", cal: "210,9 mm", role: "mortir/howitzer super berat",
    wheel: W(70, "spoke", 12, 40), carriage: "platform", trail: { x0: -60, h0: 110, x1: -700, th: 30, spade: 30 },
    base: { x0: -220, x1: 220, h: 32, feet: [-180, 180] },
    lower: [[-300, 36], [200, 36], [225, 78], [175, 132], [-90, 132], [-300, 76]], trunnion: [-40, 175], cradle: { x0: -200, x1: 160, h: 46 },
    barrel: { bk: 220, L: 651, d0: 50, d1: 30, breech: 80, bh: 60 },
    cyls: [{ off: -32, x0: -190, len: 330, d: 20 }],
    elev: 35, elevMax: 70, recoil: 130, recoilTau: 0.7, dims: { barrel_m: 6.51, elev: "-6..70" }, src: [wiki("21_cm_Mörser_18")] }),

  base({ id: "pak40", name: "7,5 cm PaK 40", side: "de", cal: "75 mm", role: "meriam anti-tank",
    // refcheck 7 Des (2 ref Nanda: 759ff7dc + b4c4b786, satuan = diameter roda D): as→sekop 3,60/3,61 D (spec lama 4,4 D, +22%),
    // as→moncong 3,1–3,2 D (lama 3,57 D), sumbu laras 1,15 D (1 ref jelas). Panjang total kini ±5,9 m vs Wikipedia 6,2 m (−5%, masih ±10%).
    wheel: W(42, "holes", 6), carriage: "split", trail: { x0: -20, h0: 50, x1: -300, th: 12, spade: 16 },
    lower: [[-30, 40], [35, 42], [38, 80], [-25, 80]], trunnion: [10, 92], cradle: { x0: -55, x1: 90, h: 20 },
    barrel: { bk: 85, L: 345, d0: 17, d1: 9, breech: 35, bh: 24, brake: { l: 30, d: 17 } },
    cyls: [{ off: -12, x0: -40, len: 130, d: 10 }],
    shield: [[5, 40], [40, 40], [42, 112], [12, 120], [-2, 112]],
    elev: 3, elevMax: 22, recoil: 80, hop: 9, recoilTau: 0.35,
    dims: { length_m: 6.2, barrel_m: 3.45, width_m: 2.08, height_m: 1.2, elev: "-5..22" }, src: [wiki("7.5_cm_Pak_40")] }),

  base({ id: "pak43", name: "8,8 cm PaK 43", side: "de", cal: "88 mm", role: "meriam anti-tank berat (kereta silang)",
    carriage: "cruciform", base: { x0: -230, x1: 230, h: 22, feet: [-215, 215] },
    lower: [[-70, 22], [70, 22], [55, 130], [-55, 130]], trunnion: [0, 150], cradle: { x0: -100, x1: 120, h: 30 },
    barrel: { bk: 130, L: 628, d0: 24, d1: 12, breech: 50, bh: 32, brake: { l: 38, d: 20 } },
    cyls: [{ off: -18, x0: -90, len: 200, d: 12 }],
    shield: [[30, 95], [70, 95], [72, 190], [40, 200], [26, 190]],
    extras: [[[-215, 0], [-195, 0], [-195, 30], [-215, 30]], [[195, 0], [215, 0], [215, 30], [195, 30]]],
    elev: 4, elevMax: 40, recoil: 110, recoilTau: 0.45, dims: { barrel_m: 6.28, elev: "-8..40" }, src: [wiki("8.8_cm_Pak_43")] }),

  base({ id: "flak36", name: "8,8 cm FlaK 36/37", side: "de", cal: "88 mm", role: "meriam anti-pesawat (juga anti-tank)",
    carriage: "cruciform", base: { x0: -260, x1: 260, h: 24, feet: [-245, 245] },
    lower: [[-80, 24], [80, 24], [60, 145], [-60, 145]], trunnion: [-10, 165], cradle: { x0: -130, x1: 110, h: 34 },
    barrel: { bk: 140, L: 494, d0: 26, d1: 14, breech: 60, bh: 38 },
    cyls: [{ off: 22, x0: -110, len: 200, d: 14 }],
    shield: [[25, 100], [60, 100], [62, 200], [32, 210], [22, 200]],
    elev: 25, elevMax: 85, recoil: 100, recoilTau: 0.4,
    dims: { length_m: 5.791, barrel_m: 4.938, width_m: 2.3, height_m: 2.1, elev: "-3..85" }, src: [wiki("8.8_cm_Flak_18/36/37/41")] }),

  base({ id: "nbw41", name: "15 cm Nebelwerfer 41", side: "de", cal: "158,5 mm", role: "peluncur roket 6 tabung",
    wheel: W(37, "tyre", 6), carriage: "split", trail: { x0: -15, h0: 45, x1: -280, th: 12, spade: 14 },
    lower: [[-25, 36], [25, 38], [28, 62], [-22, 62]], trunnion: [0, 75], cradle: { x0: -40, x1: 40, h: 14 },
    barrel: { bk: 60, L: 130, d0: 16, d1: 16, breech: 0, bh: 0 }, tubes: { n: 3, d: 17, len: 130 },
    elev: 30, elevMax: 45, recoil: 0, recoilTau: 0.3,
    dims: { length_m: 3.6, tubes_m: 1.3, width_m: 1.6, height_m: 1.4, elev: "5..45" }, src: [wiki("15_cm_Nebelwerfer_41")] }),

  base({ id: "nbw42", name: "21 cm Nebelwerfer 42", side: "de", cal: "210 mm", role: "peluncur roket 5 tabung",
    wheel: W(37, "tyre", 6), carriage: "split", trail: { x0: -15, h0: 45, x1: -280, th: 12, spade: 14 },
    lower: [[-25, 36], [25, 38], [28, 62], [-22, 62]], trunnion: [0, 78], cradle: { x0: -40, x1: 40, h: 16 },
    barrel: { bk: 60, L: 130, d0: 22, d1: 22, breech: 0, bh: 0 }, tubes: { n: 3, d: 23, len: 130 },
    elev: 30, elevMax: 45, recoil: 0, recoilTau: 0.3,
    dims: { length_m: 3.6, tubes_m: 1.3, width_m: 1.6, height_m: 1.5, elev: "-5..45" }, src: [wiki("21_cm_Nebelwerfer_42")],
    prov: "TANPA foto referensi (belum dikirim); turunan dari NbW 41 + dimensi Wikipedia, tampak samping 3 dari 5 tabung" }),

  // ───────────── SOVIET (merah) ─────────────
  base({ id: "zis3", name: "76 mm ZiS-3", side: "su", cal: "76,2 mm", role: "meriam divisi",
    wheel: W(40, "tyre", 6), carriage: "split", trail: { x0: -20, h0: 42, x1: -340, th: 12, spade: 16 },
    lower: [[-30, 38], [30, 40], [34, 62], [-26, 62]], trunnion: [5, 72], cradle: { x0: -50, x1: 80, h: 20 },
    barrel: { bk: 55, L: 340, d0: 17, d1: 10, breech: 32, bh: 24, brake: { l: 26, d: 17 } },
    cyls: [{ off: -12, x0: -40, len: 120, d: 10 }], shield: [[8, 38], [36, 38], [38, 108], [12, 112], [4, 104]],
    elev: 6, elevMax: 37, recoil: 75, hop: 9, recoilTau: 0.35,
    dims: { barrel_m: 3.4, width_m: 1.6, height_m: 1.37, elev: "-5..37" }, src: [wiki("76_mm_divisional_gun_M1942_(ZiS-3)")] }),

  base({ id: "zis2", name: "57 mm ZiS-2", side: "su", cal: "57 mm", role: "meriam anti-tank",
    wheel: W(40, "tyre", 6), carriage: "split", trail: { x0: -20, h0: 42, x1: -340, th: 12, spade: 16 },
    lower: [[-30, 38], [30, 40], [34, 62], [-26, 62]], trunnion: [5, 72], cradle: { x0: -50, x1: 80, h: 18 },
    barrel: { bk: 55, L: 416, d0: 14, d1: 8, breech: 32, bh: 22 },
    cyls: [{ off: -11, x0: -40, len: 120, d: 9 }], shield: [[8, 38], [36, 38], [38, 108], [12, 112], [4, 104]],
    elev: 4, elevMax: 25, recoil: 75, hop: 8, recoilTau: 0.35,
    dims: { length_m: 7.03, barrel_m: 4.16, width_m: 1.7, height_m: 1.37, elev: "-5..25" }, src: [wiki("57_mm_anti-tank_gun_M1943_(ZiS-2)")] }),

  base({ id: "m42", name: "45 mm M-42", side: "su", cal: "45 mm", role: "meriam anti-tank ringan",
    wheel: W(36, "tyre", 6), carriage: "split", trail: { x0: -15, h0: 36, x1: -300, th: 10, spade: 12 },
    lower: [[-25, 32], [25, 34], [28, 50], [-22, 50]], trunnion: [5, 58], cradle: { x0: -40, x1: 60, h: 14 },
    barrel: { bk: 45, L: 309, d0: 12, d1: 7, breech: 26, bh: 18 }, shield: [[6, 32], [30, 32], [32, 100], [10, 104], [2, 96]],
    elev: 3, elevMax: 25, recoil: 60, hop: 7, recoilTau: 0.3, dims: { barrel_m: 3.087, width_m: 1.6, height_m: 1.2, elev: "-8..25" }, src: [wiki("45_mm_anti-tank_gun_M1942_(M-42)")] }),

  base({ id: "m30", name: "122 mm M-30", side: "su", cal: "121,92 mm", role: "howitzer divisi",
    wheel: W(55, "disc", 6), carriage: "split", trail: { x0: -25, h0: 60, x1: -430, th: 16, spade: 22 },
    lower: [[-40, 54], [45, 58], [48, 86], [-36, 86]], trunnion: [0, 95], cradle: { x0: -70, x1: 90, h: 24 },
    barrel: { bk: 75, L: 280, d0: 24, d1: 19, breech: 40, bh: 32 },
    cyls: [{ off: 18, x0: -55, len: 170, d: 12 }, { off: -16, x0: -55, len: 150, d: 12 }],
    shield: [[20, 50], [48, 50], [50, 160], [26, 168], [16, 158]],
    elev: 20, elevMax: 63, recoil: 90, recoilTau: 0.45, dims: { length_m: "5.9 (dgn limber)", barrel_m: 2.8, width_m: 1.98, height_m: 1.82, elev: "-3..63.5" }, src: [wiki("122_mm_howitzer_M1938_(M-30)")] }),

  base({ id: "ml20", name: "152 mm ML-20", side: "su", cal: "152,4 mm", role: "gun-howitzer korps",
    // refcheck 7 Des (2 ref Nanda: 5aa7addb posisi tembak + 99c312ae posisi jalan): sumbu laras 1,57 / 1,56 D (= ±205 cm; spec lama 125 cm),
    // cocok dengan tinggi Wikipedia 2,27 m (sumbu 205 + jari-jari laras). As→ujung trail 3,80 D = ±510 cm (lama 560, +10%).
    wheel: W(67, "spoke", 12), carriage: "split", trail: { x0: -30, h0: 110, x1: -510, th: 22, spade: 26 },
    lower: [[-50, 68], [60, 72], [64, 160], [-46, 160]], trunnion: [-5, 205], cradle: { x0: -100, x1: 120, h: 30 },
    barrel: { bk: 120, L: 441, d0: 30, d1: 20, breech: 55, bh: 40, brake: { l: 40, d: 32 } },
    cyls: [{ off: -22, x0: -80, len: 210, d: 15 }, { off: 22, x0: -70, len: 190, d: 12 }],
    shield: [[30, 70], [60, 70], [62, 175], [36, 182], [26, 172]],
    elev: 22, elevMax: 65, recoil: 140, recoilTau: 0.6, dims: { length_m: "8.18 (dgn limber)", barrel_m: 4.412, width_m: 2.35, height_m: 2.27, elev: "-2..65" }, src: [wiki("152_mm_howitzer-gun_M1937_(ML-20)")] }),

  base({ id: "a19", name: "122 mm A-19", side: "su", cal: "121,92 mm", role: "meriam korps",
    wheel: W(67, "spoke", 12), carriage: "split", trail: { x0: -30, h0: 85, x1: -560, th: 22, spade: 26 },
    lower: [[-50, 68], [60, 72], [64, 112], [-46, 112]], trunnion: [-5, 125], cradle: { x0: -100, x1: 130, h: 28 },
    barrel: { bk: 125, L: 565, d0: 26, d1: 16, breech: 55, bh: 36 },
    cyls: [{ off: -20, x0: -80, len: 220, d: 14 }, { off: 20, x0: -70, len: 200, d: 12 }],
    shield: [[30, 70], [60, 70], [62, 175], [36, 182], [26, 172]],
    elev: 18, elevMax: 65, recoil: 140, recoilTau: 0.6, dims: { length_m: 8.725, barrel_m: 5.65, width_m: 2.345, height_m: 2.27, elev: "-2..65" }, src: [wiki("122_mm_gun_M1931/37_(A-19)")] }),

  base({ id: "b4", name: "203 mm B-4", side: "su", cal: "203 mm", role: "howitzer super berat (kereta rantai)",
    carriage: "tracked", track: { x0: -230, x1: 230, h: 60, n: 6 },
    lower: [[-200, 55], [200, 55], [150, 175], [-150, 175]], trunnion: [-20, 210], cradle: { x0: -200, x1: 150, h: 46 },
    barrel: { bk: 230, L: 509, d0: 52, d1: 36, breech: 70, bh: 62 },
    cyls: [{ off: -34, x0: -190, len: 300, d: 20 }],
    elev: 35, elevMax: 60, recoil: 120, recoilTau: 0.75, dims: { length_m: "11.15 (perjalanan)", barrel_m: 5.087, width_m: "2.7 (perjalanan)", height_m: "2.5 (perjalanan)", elev: "0..60" }, src: [wiki("203_mm_howitzer_M1931_(B-4)")] }),

  base({ id: "pm38", name: "120 mm PM-38", side: "su", cal: "120 mm", role: "mortir resimen",
    carriage: "platform", base: { x0: -95, x1: -55, h: 6 },
    lower: [[-100, 0], [-50, 0], [-60, 10], [-95, 10]], trunnion: [-75, 8], cradle: { x0: 0, x1: 0, h: 0 },
    barrel: { bk: 0, L: 186, d0: 15, d1: 13, breech: 8, bh: 18 },
    extras: [[[8, 0], [16, 0], [-20, 96], [-28, 96]], [[-34, 90], [-14, 90], [-14, 98], [-34, 98]]],
    elev: 60, elevMax: 80, recoil: 6, recoilTau: 0.2, dims: { barrel_m: "1.862 (n/a di halaman yg dicek)", elev: "45..80" }, src: [wiki("M1938_mortar")],
    prov: "TANPA foto referensi (belum dikirim); panjang laras perlu dicek di halaman M1938 mortar sebelum dipakai" }),

  base({ id: "mt13", name: "160 mm MT-13 (M1943)", side: "su", cal: "160 mm", role: "mortir berat divisi (isi sungsang)",
    wheel: W(55, "tyre", 6), carriage: "platform", base: { x0: -220, x1: -150, h: 10 },
    lower: [[-200, 10], [10, 40], [20, 70], [-10, 76], [-200, 22]], trunnion: [0, 80], cradle: { x0: -30, x1: 40, h: 24 },
    barrel: { bk: 40, L: 303, d0: 24, d1: 20, breech: 40, bh: 32 },
    elev: 50, elevMax: 80, recoil: 20, recoilTau: 0.3, dims: { barrel_m: 3.03, elev: "45..80" }, src: [wiki("160_mm_mortar_M1943")],
    prov: "TANPA foto referensi (belum dikirim); bentuk dari deskripsi umum + panjang laras Wikipedia" }),

  // ───────────── BONUS (tidak di daftar) ─────────────
  base({ id: "bm13", name: "BM-13N Katyusha (Studebaker US6)", side: "su", cal: "132 mm", role: "peluncur roket 16 rel di truk",
    carriage: "platform", custom: "bm13", trunnion: BM_PIVOT_CM, cradle: { x0: 0, x1: 0, h: 0 },
    barrel: { bk: 0, L: BM_MUZZLE.L, my: BM_MUZZLE.my, d0: 14, d1: 14, breech: 0, bh: 0 }, tubes: { n: 2, d: 14, len: 0 },
    extras: [[[BM_BOX.x0, 0], [BM_BOX.x1, 0], [BM_BOX.x1, BM_BOX.top], [BM_BOX.x0, BM_BOX.top]]],
    elev: 25, elevMax: 45, recoil: 0, recoilTau: 0.3,
    dims: { rails: 16, rail_m: "5 (manual BM-13NM); terukur 5,06", wheelbase_m: "3.76 (US6 148 in)", tyre: "7.50-20", length_m: "≈6.6 terukur", elev: "0..45" },
    src: [wiki("Katyusha_rocket_launcher"), wiki("Studebaker_US6_2½-ton_6×6_truck"), "https://en.valka.cz/topic/view/85996"],
    prov: "DIUKUR dari gambar teknik tampak samping (ref Nanda #224), skala dari ban 7.50-20 + wheelbase 148 in; detail kecil ±5%" }),
];

export const BY_ID: Record<string, Spec> = Object.fromEntries(SPECS.map((s) => [s.id, s]));
export const SIDE_LABEL: Record<Side, string> = { de: "Jerman", su: "Soviet", al: "Sekutu (US)", uk: "Inggris" };
