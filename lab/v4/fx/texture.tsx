// lab/v4/fx/texture.tsx — efek tekstur untuk animasi vektor (permintaan Nanda 5 Des 2026). LAB SAJA.
// Tujuan: menghilangkan kesan "vektor datar/plastik" tanpa mengganggu keterbacaan. Semua prosedural (feTurbulence), tanpa aset luar.
// Lapisan (urutan atas gambar, sebelum judul/teks):
//   1. noda cat (mottle)  : noise frekuensi rendah, soft-light ±22 %  -> warna permukaan tidak rata seperti cat/guas
//   2. serat kertas       : noise halus statis, multiply ±16 %          -> tekstur kanvas/kertas
//   3. butir film         : noise sangat halus, berganti tiap frame ±8 % -> hidup, tidak beku
//   4. vinyet             : gelap lembut di sudut ±22 %
// Matikan dengan env TEX=0. Teks label/judul digambar SETELAH lapisan ini supaya tetap tajam.
import React from "react";

export const TEX_ON = (globalThis as any).process?.env?.TEX !== "0";

export function TextureDefs({ id = "tx", fps = 30, t = 0 }: { id?: string; fps?: number; t?: number }) {
  const seed = Math.floor(t * fps) % 97;   // butir film berganti tiap frame, berulang tiap ±3 dtk
  return <>
    <filter id={`${id}-mottle`} x="0" y="0" width="100%" height="100%" filterUnits="objectBoundingBox">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves={3} seed={11} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1.6 0 0 0 -0.3" />
    </filter>
    <filter id={`${id}-paper`} x="0" y="0" width="100%" height="100%" filterUnits="objectBoundingBox">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 -1.4 1.0" />
    </filter>
    <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%" filterUnits="objectBoundingBox">
      <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves={1} seed={seed} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <radialGradient id={`${id}-vig`} cx="50%" cy="48%" r="75%">
      <stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#1a140c" stopOpacity={0.22} />
    </radialGradient>
  </>;
}

export function TextureOverlay({ id = "tx", W, H, strength = 1 }: { id?: string; W: number; H: number; strength?: number }) {
  return <g pointerEvents="none">
    <rect width={W} height={H} filter={`url(#${id}-mottle)`} opacity={0.22 * strength} style={{ mixBlendMode: "soft-light" }} />
    <rect width={W} height={H} filter={`url(#${id}-paper)`} opacity={0.16 * strength} style={{ mixBlendMode: "multiply" }} />
    <rect width={W} height={H} filter={`url(#${id}-grain)`} opacity={0.08 * strength} style={{ mixBlendMode: "overlay" }} />
    <rect width={W} height={H} fill={`url(#${id}-vig)`} />
  </g>;
}

/** tekstur permukaan untuk objek (badan pesawat, dll): noda pudar + gores halus, dalam satuan pengguna objek (mis. meter). */
export function SurfaceTexDefs({ id, scale = 1 }: { id: string; scale?: number }) {
  return <>
    <filter id={`${id}-weather`} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency={`${(0.6 / scale).toFixed(4)} ${(1.6 / scale).toFixed(4)}`} numOctaves={4} seed={7} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.11  0 0 0 0 0.09  0 0 0 -2.2 1.25" />
    </filter>
    <filter id={`${id}-chip`} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency={`${(9 / scale).toFixed(3)}`} numOctaves={2} seed={21} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.92  0 0 0 0 0.9  0 0 0 0 0.85  0 0 0 9 -6.6" />
    </filter>
  </>;
}
