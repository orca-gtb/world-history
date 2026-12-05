// lab/v4/audio/StukaAudioEngine.ts — sintesis suara Ju 87 (mesin Jumo 211 + sirene "Jericho Trumpet") dengan Web Audio API. LAB SAJA.
// Dibuat 5 Des 2026 atas brief Nanda. Prosedural penuh: tidak ada file audio luar (lisensi aman, milik sendiri).
//
// Dipakai dua cara:
//   1. Real-time (AudioContext) — panggil update(state) tiap frame animasi.
//   2. Offline (OfflineAudioContext) — schedule(track) memasang kurva parameter dari data lintasan, lalu startRendering().
//      Pipeline video lab memakai cara ini lewat render_stuka.mjs (Chromium headless, Playwright).
//
// Parameter fisika yang menggerakkan suara (per pesawat):
//   airspeed (m/s), diveAngle (°, positif = hidung ke bawah), roll (°), posisi relatif kamera (x, y, z meter).
// Karakter suara = PERKIRAAN sintetis; belum dibandingkan dengan rekaman asli.

export type StukaState = { t: number; airspeed: number; diveAngle: number; roll: number; x: number; y: number; z: number };
export type StukaTrack = { t: number[]; airspeed: number[]; diveAngle: number[]; roll: number[]; x: number[]; y: number[]; z: number[] };

const C = 343;                                   // kecepatan suara (m/s)
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const sstep = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

/** pemetaan fisika -> parameter suara (dipakai real-time & offline supaya identik) */
export const mapState = (s: { airspeed: number; diveAngle: number; roll: number }) => {
  // RPM: jelajah ±0,62, naik saat kecepatan bertambah (baling-baling ikut terdorong angin), penuh saat kabur rendah (kecepatan tinggi, tidak menukik)
  const rpmN = clamp(0.55 + 0.45 * sstep(85, 150, s.airspeed), 0, 1);
  const engF = 45 + (110 - 45) * rpmN;                                    // fundamental deru (Hz), 45–110 Hz
  // sirene: digerakkan baling-baling kecil di kaki roda -> hanya bunyi saat menukik cepat
  const drive = sstep(100, 150, s.airspeed) * sstep(18, 60, s.diveAngle);
  const sirF = 350 * Math.pow(1600 / 350, drive);                         // 350 Hz -> 1.600 Hz, eksponensial
  const sirG = Math.pow(drive, 1.4);
  const wind = Math.pow(clamp(s.airspeed / 150, 0, 1.3), 3);              // deru angin
  return { rpmN, engF, sirF, sirG, wind, trem: 15 + 10 * drive };         // tremolo 15–25 Hz
};

function noiseBuffer(ctx: BaseAudioContext, kind: "brown" | "pink", seed: number, sec = 4) {
  const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 * 2 - 1; };
  if (kind === "brown") { let last = 0; for (let i = 0; i < n; i++) { last = (last + 0.02 * rnd()) / 1.02; d[i] = last * 3.5; } }
  else { let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < n; i++) { const w = rnd(); b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11; } }
  return b;
}

/** gema langit: impuls konvolusi prosedural (noise meluruh 3,2 dtk, makin redup di frekuensi tinggi) */
export function skyReverb(ctx: BaseAudioContext, sec = 3.2) {
  const n = Math.floor(ctx.sampleRate * sec), ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let s = 17 + ch * 31, lp = 0;
    for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const w = s / 233280 * 2 - 1, k = i / n; lp += (w - lp) * (0.5 - 0.42 * k); d[i] = lp * Math.pow(1 - k, 2.2) * (i < ctx.sampleRate * 0.012 ? i / (ctx.sampleRate * 0.012) : 1); } }
  const conv = ctx.createConvolver(); conv.buffer = ir; return conv;
}

export class StukaAudioEngine {
  readonly ctx: BaseAudioContext; readonly out: GainNode;
  private oscE1: OscillatorNode; private oscE2: OscillatorNode; private fire: OscillatorNode; private fireAmt: GainNode; private engLP: BiquadFilterNode; private engG: GainNode;
  private exh: AudioBufferSourceNode; private exhG: GainNode; private prop: AudioBufferSourceNode; private propBP: BiquadFilterNode; private propG: GainNode;
  private sirA: OscillatorNode; private sirB: OscillatorNode; private sirBP: BiquadFilterNode; private trem: OscillatorNode; private tremAmt: GainNode; private sirG: GainNode;
  private delay: DelayNode; private dist: GainNode; private air: BiquadFilterNode; private pan: StereoPannerNode; private send: GainNode;

  /** dest = bus kering, wet = bus gema (ConvolverNode + delay) */
  constructor(ctx: BaseAudioContext, dest: AudioNode, wet: AudioNode, seed = 1) {
    this.ctx = ctx; const g = (v = 1) => { const n = ctx.createGain(); n.gain.value = v; return n; };
    const mix = g(1); this.out = mix;
    // ── mesin V12 Jumo 211: 2 osilator rendah -> lowpass 250 Hz (resonansi ringan), dimodulasi denyut pengapian ──
    this.oscE1 = ctx.createOscillator(); this.oscE1.type = "sawtooth";
    this.oscE2 = ctx.createOscillator(); this.oscE2.type = "triangle"; this.oscE2.detune.value = 9 + seed % 5;
    this.engLP = ctx.createBiquadFilter(); this.engLP.type = "lowpass"; this.engLP.frequency.value = 250; this.engLP.Q.value = 2.2;
    this.engG = g(0.55); const pre = g(1);
    this.fire = ctx.createOscillator(); this.fire.type = "square"; this.fireAmt = g(0.35); this.fire.connect(this.fireAmt).connect(pre.gain);   // denyut 12 silinder
    this.oscE1.connect(pre); const e2 = g(0.7); this.oscE2.connect(e2).connect(pre); pre.connect(this.engLP).connect(this.engG).connect(mix);
    // noise coklat (letupan knalpot) + noise pink berfilter (desis baling-baling / angin)
    this.exh = ctx.createBufferSource(); this.exh.buffer = noiseBuffer(ctx, "brown", seed); this.exh.loop = true;
    const exhBP = ctx.createBiquadFilter(); exhBP.type = "bandpass"; exhBP.frequency.value = 160; exhBP.Q.value = 0.7; this.exhG = g(0.9);
    this.exh.connect(exhBP).connect(this.exhG).connect(mix);
    this.prop = ctx.createBufferSource(); this.prop.buffer = noiseBuffer(ctx, "pink", seed + 7); this.prop.loop = true;
    this.propBP = ctx.createBiquadFilter(); this.propBP.type = "bandpass"; this.propBP.frequency.value = 900; this.propBP.Q.value = 0.8; this.propG = g(0.2);
    this.prop.connect(this.propBP).connect(this.propG).connect(mix);
    // ── sirene Jericho: 2 osilator di-detune +4..8 Hz (disonan) -> penekanan formant -> tremolo 15–25 Hz -> amplop ──
    this.sirA = ctx.createOscillator(); this.sirA.type = "sawtooth"; this.sirB = ctx.createOscillator(); this.sirB.type = "sawtooth";
    const sA = g(0.5), sB = g(0.4); this.sirA.connect(sA); this.sirB.connect(sB);
    this.sirBP = ctx.createBiquadFilter(); this.sirBP.type = "peaking"; this.sirBP.frequency.value = 1100; this.sirBP.Q.value = 1.2; this.sirBP.gain.value = 9;
    const sirLP = ctx.createBiquadFilter(); sirLP.type = "lowpass"; sirLP.frequency.value = 5200;
    const tremNode = g(0.7); this.trem = ctx.createOscillator(); this.trem.type = "sine"; this.tremAmt = g(0.3); this.trem.connect(this.tremAmt).connect(tremNode.gain);
    this.sirG = g(0); sA.connect(this.sirBP); sB.connect(this.sirBP); this.sirBP.connect(sirLP).connect(tremNode).connect(this.sirG).connect(mix);
    // ── ruang: Doppler fisik (delay = jarak/c), redaman jarak, serapan udara, pan, kirim ke gema ──
    this.delay = ctx.createDelay(30); this.dist = g(0); this.air = ctx.createBiquadFilter(); this.air.type = "lowpass"; this.air.frequency.value = 12000;
    this.pan = ctx.createStereoPanner(); this.send = g(0.35);
    mix.connect(this.delay).connect(this.air).connect(this.dist).connect(this.pan).connect(dest); this.dist.connect(this.send).connect(wet);
    for (const n of [this.oscE1, this.oscE2, this.fire, this.exh, this.prop, this.sirA, this.sirB, this.trem]) n.start(0);
  }

  /** real-time: set parameter sekarang (dihaluskan 50 ms) */
  update(s: StukaState) {
    const t = this.ctx.currentTime, m = mapState(s), r = Math.hypot(s.x, s.y, s.z), k = 0.05;
    this.oscE1.frequency.setTargetAtTime(m.engF, t, k); this.oscE2.frequency.setTargetAtTime(m.engF * 0.5, t, k); this.fire.frequency.setTargetAtTime(m.engF * 6 / 2.2, t, k);
    this.exhG.gain.setTargetAtTime(0.5 + 0.5 * m.rpmN, t, k); this.propG.gain.setTargetAtTime(0.12 + 0.6 * m.wind, t, k); this.propBP.frequency.setTargetAtTime(500 + 900 * m.wind, t, k);
    this.sirA.frequency.setTargetAtTime(m.sirF, t, k); this.sirB.frequency.setTargetAtTime(m.sirF + 4 + 4 * m.sirG, t, k); this.sirBP.frequency.setTargetAtTime(m.sirF * 1.6, t, k);
    this.trem.frequency.setTargetAtTime(m.trem, t, k); this.sirG.gain.setTargetAtTime(0.9 * m.sirG, t, k);
    this.delay.delayTime.setTargetAtTime(r / C, t, 0.1); this.dist.gain.setTargetAtTime(40 / Math.max(r, 40), t, k);
    this.air.frequency.setTargetAtTime(12000 * Math.exp(-r / 900) + 600, t, k); this.pan.pan.setTargetAtTime(clamp(s.x / Math.max(r, 1), -0.95, 0.95), t, k);
  }

  /** offline: pasang kurva dari lintasan (sampel seragam, laju `rate` Hz). Potongan kamera (lompatan jarak) tidak memutar ulang / meng-glide Doppler. */
  schedule(tr: StukaTrack, rate: number, t0 = 0, siren = true) {
    const n = tr.t.length, mk = () => new Float32Array(n), A = { e1: mk(), e2: mk(), fire: mk(), exh: mk(), propG: mk(), propF: mk(), sA: mk(), sB: mk(), sBP: mk(), trem: mk(), sG: mk(), dl: mk(), dist: mk(), air: mk(), pan: mk() };
    let dPrev = 0;
    for (let i = 0; i < n; i++) {
      const m = mapState({ airspeed: tr.airspeed[i], diveAngle: tr.diveAngle[i], roll: tr.roll[i] }), r = Math.hypot(tr.x[i], tr.y[i], tr.z[i]);
      // sirene di kaki roda: sedikit terhalang badan saat pesawat terbalik terhadap kamera (roll ~180°)
      const occl = 0.8 + 0.2 * Math.cos(tr.roll[i] * Math.PI / 180) ** 2;
      A.e1[i] = m.engF; A.e2[i] = m.engF * 0.5; A.fire[i] = m.engF * 6 / 2.2; A.exh[i] = 0.5 + 0.5 * m.rpmN; A.propG[i] = 0.12 + 0.6 * m.wind; A.propF[i] = 500 + 900 * m.wind;
      A.sA[i] = m.sirF; A.sB[i] = m.sirF + 4 + 4 * m.sirG; A.sBP[i] = m.sirF * 1.6; A.trem[i] = m.trem; A.sG[i] = siren ? 0.9 * m.sirG * occl : 0;
      // Doppler: delay = r/c, laju ubah dibatasi |dd/dt| <= 0,35 (pitch maks ±35 %), KECUALI lompatan karena cut kamera (langsung pindah)
      const d = r / C, jump = i > 0 && Math.abs(d - dPrev) > 25 / C;
      const dd = i === 0 || jump ? d : dPrev + clamp(d - dPrev, -0.35 / rate, 0.35 / rate); A.dl[i] = dd; dPrev = dd;
      A.dist[i] = 40 / Math.max(r, 40); A.air[i] = 12000 * Math.exp(-r / 900) + 600; A.pan[i] = clamp(tr.x[i] / Math.max(r, 1), -0.95, 0.95);
    }
    const dur = n / rate, set = (p: AudioParam, a: Float32Array) => p.setValueCurveAtTime(a, t0, dur);
    set(this.oscE1.frequency, A.e1); set(this.oscE2.frequency, A.e2); set(this.fire.frequency, A.fire); set(this.exhG.gain, A.exh); set(this.propG.gain, A.propG); set(this.propBP.frequency, A.propF);
    set(this.sirA.frequency, A.sA); set(this.sirB.frequency, A.sB); set(this.sirBP.frequency, A.sBP); set(this.trem.frequency, A.trem); set(this.sirG.gain, A.sG);
    set(this.delay.delayTime, A.dl); set(this.dist.gain, A.dist); set(this.air.frequency, A.air); set(this.pan.pan, A.pan);
  }
}

/** render offline seluruh Staffel dari audio_scene.json (dipanggil di Chromium). Hasil: kanal kiri/kanan Float32. */
export async function renderStaffel(scene: { dur: number; tracks: { id: string; s: number[][] }[] }, sr = 48000, opts: { siren?: boolean } = {}) {
  const ctx = new OfflineAudioContext(2, Math.ceil(scene.dur * sr), sr), master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
  const wet = ctx.createGain(); wet.gain.value = 0.5; const rev = skyReverb(ctx); wet.connect(rev).connect(master);
  // gema tambahan: pantulan tunda 0,42 dtk dengan umpan balik (kesan "dari langit")
  const echo = ctx.createDelay(2); echo.delayTime.value = 0.42; const fb = ctx.createGain(); fb.gain.value = 0.28; const eLP = ctx.createBiquadFilter(); eLP.type = "lowpass"; eLP.frequency.value = 2500;
  wet.connect(echo).connect(eLP).connect(fb).connect(echo); eLP.connect(master);
  scene.tracks.forEach((tr, k) => { if (tr.id !== "ju87d5") return;
    const S = tr.s, rate = 50, f = (j: number) => S.map((r) => r[j]);
    const e = new StukaAudioEngine(ctx, master, wet, k + 1);
    e.schedule({ t: S.map((_, i) => i / rate), x: f(0), y: f(1), airspeed: f(2), z: f(3), diveAngle: f(4).map((h) => -h), roll: f(5) }, rate, 0, opts.siren !== false); });
  const buf = await ctx.startRendering(); return [buf.getChannelData(0), buf.getChannelData(1)];
}
(globalThis as any).StukaAudio = { StukaAudioEngine, renderStaffel, mapState };
