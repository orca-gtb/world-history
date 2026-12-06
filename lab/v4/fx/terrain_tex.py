"""lab/v4/fx/terrain_tex.py — bake tekstur tanah stepa musim dingin (tileable) untuk terrain.tsx. LAB SAJA, prosedural murni.
Kenapa dibake: filter lighting SVG (feDiffuseLighting) rusak bila elemennya diskalakan anisotropik untuk perspektif
(normal dihitung per piksel layar -> garis-garis). Jadi shading dihitung di sini sekali, di ruang dunia isotropik, lalu
SVG hanya menempel gambar ini per pita kedalaman (resampling gambar aman untuk skala tak seragam).

Isi (semua periodik/tileable, dari noise FFT 1/f^beta):
  * peta tinggi multi-skala (gundukan salju, alur lumpur, gumpal tanah) -> normal,
  * material: salju kotor (albedo tinggi, kasar), tanah/debu kering (gelap, matte), lumpur basah (gelap, roughness rendah),
  * shading: ambient langit mendung + difus Lambert matahari rendah (kanan-jauh, elevasi 16°) + specular GGX-kasar
    (Blinn-Phong dgn eksponen dari roughness) dilihat dari kamera rendah-belakang -> lumpur basah berkilau, salju/debu matte.
Keluaran: lab/v4/fx/tex/steppe_macro.jpg (512 m, 0,5 m/px), steppe_detail.jpg (16 m, ±1,6 cm/px, netral utk soft-light).
Pakai: python3 lab/v4/fx/terrain_tex.py"""
import os
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex")
SUN_AZ, SUN_EL = 325.0, 16.0          # sama dengan terrain.tsx SUN (azimut layar: 0 = kanan, 270 = jauh/atas)


def fbm(n, beta, seed, fmin=1, fmax=None):
    """noise periodik spektrum 1/f^beta, dinormalisasi ke [-1,1] kira-kira (std 0,33)"""
    g = np.random.default_rng(seed); w = g.standard_normal((n, n))
    fx = np.fft.fftfreq(n) * n; f = np.hypot(*np.meshgrid(fx, fx)); f[0, 0] = 1
    amp = f ** (-beta / 2); amp[f < fmin] = 0
    if fmax: amp[f > fmax] = 0
    y = np.real(np.fft.ifft2(np.fft.fft2(w) * amp)); return y / (3 * y.std())


def smoothstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def shade(h, mpp, alb, rough, wet, amb=0.52):
    """h: tinggi (m), mpp: meter per piksel. Sumbu: x = kanan, v = baris (atas = jauh). Normal dari gradien periodik."""
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * mpp); dv = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * mpp)
    fwd = dv                                         # baris naik ke bawah = mendekat; jadi turunan ke arah "jauh" = -dv... tanda dipakai di L
    n = np.stack([-dx, fwd, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    az, el = np.radians(SUN_AZ), np.radians(SUN_EL)
    L = np.array([np.cos(az) * np.cos(el), -np.sin(az) * np.cos(el), np.sin(el)])   # az 325 -> kanan (+x) & jauh (+fwd)
    L = np.array([L[0], L[1], L[2]]); L /= np.linalg.norm(L)
    V = np.array([0.0, -np.cos(np.radians(14)), np.sin(np.radians(14))])           # kamera rendah di belakang (dekat), menunduk 14°
    Hh = (L + V) / np.linalg.norm(L + V)
    ndl = np.clip(n @ L, 0, 1); ndh = np.clip(n @ Hh, 0, 1)
    shp = 2 / np.maximum(rough, 0.04) ** 2 - 2                                       # roughness -> eksponen Blinn-Phong
    spec = wet * ndh ** shp * (shp + 8) / (8 * np.pi) * 0.09
    sky = np.array([0.80, 0.84, 0.90]); sun = np.array([1.0, 0.93, 0.80])
    col = alb * (amb * sky * (0.75 + 0.25 * n[..., 2:3]) + 0.75 * sun * ndl[..., None]) + spec[..., None] * np.array([0.86, 0.9, 0.96])
    return col


def macro(n=1024, mpp=0.5):
    h = 0.7 * fbm(n, 3.2, 1, 2) + 0.22 * fbm(n, 2.4, 2, 8) + 0.05 * fbm(n, 1.6, 3, 40)   # meter
    m = fbm(n, 3.4, 11, 2, 120)                      # masker material frekuensi rendah
    d = fbm(n, 2.6, 13, 4, 300)
    mud = smoothstep(0.12, 0.42, m - 0.6 * h)        # lumpur menggenang di cekungan
    dry = smoothstep(0.15, 0.5, d) * (1 - mud)
    snow = 1 - np.maximum(mud, dry)
    grit = 0.93 + 0.07 * fbm(n, 1.0, 17)
    alb = (snow[..., None] * np.array([0.80, 0.81, 0.80]) + dry[..., None] * np.array([0.36, 0.32, 0.26]) + mud[..., None] * np.array([0.17, 0.14, 0.11])) * grit[..., None]
    rough = snow * 0.85 + dry * 0.95 + mud * 0.18
    wet = mud * 1.0 + snow * 0.05
    h = h - 0.15 * mud                                # lumpur sedikit cekung
    return shade(h, mpp, alb, rough, wet)


def detail(n=1024, mpp=16 / 1024):
    """detail dekat: kerak salju, gumpal tanah, batang rumput kering stepa; netral 0,5 (dipakai soft-light)"""
    h = 0.012 * fbm(n, 2.6, 21, 2) + 0.004 * fbm(n, 1.4, 22, 30)
    g = np.random.default_rng(23); stalk = np.zeros((n, n))
    for _ in range(900):                              # rumput kering: garis pendek miring
        x, y = g.integers(0, n, 2); L = g.integers(10, 40); a = np.radians(80 + g.normal(0, 18))
        for s in range(L):
            stalk[(y - int(s * np.sin(a))) % n, (x + int(s * np.cos(a))) % n] = 1
    clod = smoothstep(0.25, 0.5, fbm(n, 2.2, 24, 6))
    alb = np.ones((n, n, 3)) * 0.78 - clod[..., None] * np.array([0.35, 0.38, 0.4]) - stalk[..., None] * np.array([0.35, 0.36, 0.45])
    col = shade(h, mpp, alb, np.full((n, n), 0.8), clod * 0.6)
    col = col / col.mean() * 0.5                     # netral rata-rata 0,5 utk soft-light
    return col


def save(col, name, q=88):
    os.makedirs(OUT, exist_ok=True); im = Image.fromarray((np.clip(col, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
    im.save(os.path.join(OUT, name), quality=q); return os.path.getsize(os.path.join(OUT, name))


if __name__ == "__main__":
    a = macro(); print("macro", save(a, "steppe_macro.jpg"), "B", "mean", a.mean().round(3))
    # LOD jauh: diperkecil + diblur sedikit supaya tidak berkedip (aliasing) saat sangat terminifikasi
    im = Image.open(os.path.join(OUT, "steppe_macro.jpg")).resize((256, 256), Image.LANCZOS); im.save(os.path.join(OUT, "steppe_far.jpg"), quality=88)
    b = detail(); print("detail", save(b, "steppe_detail.jpg"), "B")
