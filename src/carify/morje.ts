/** Šum morja, sestavljen v brskalniku. Ko bo naložen pravi posnetek, ga lahko zamenja. */
export function predvajajMorje(): (() => void) | null {
  const w = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AC = window.AudioContext || w.webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  void ctx.resume?.();
  const n = ctx.sampleRate * 7;
  const z = ctx.currentTime;
  const glas = ctx.createGain();
  const sum = (rjav: boolean) => {
    const buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = buf.getChannelData(k);
      let l = 0;
      for (let i = 0; i < n; i++) {
        const x = Math.random() * 2 - 1;
        l = (l + 0.02 * x) / 1.02;
        d[i] = rjav ? l * 3.4 : x * 0.5;
      }
      const m = Math.floor(ctx.sampleRate * 0.5);
      for (let i = 0; i < m; i++) d[i] = (d[i]! * i) / m + d[n - m + i]! * (1 - i / m);
    }
    const v = ctx.createBufferSource();
    v.buffer = buf;
    v.loop = true;
    v.loopEnd = (n - ctx.sampleRate * 0.5) / ctx.sampleRate;
    v.start();
    return v;
  };
  const filter = (tip: BiquadFilterType, f: number, q: number) => {
    const x = ctx.createBiquadFilter();
    x.type = tip;
    x.frequency.value = f;
    x.Q.value = q;
    return x;
  };
  const g1 = ctx.createGain();
  const g2 = ctx.createGain();
  const lp = filter("lowpass", 420, 0.3);
  const bp = filter("bandpass", 1500, 0.45);
  const hp = filter("lowpass", 4200, 0.2);
  g1.gain.value = 0.5;
  g2.gain.value = 0.012;
  sum(true).connect(lp).connect(g1).connect(glas);
  sum(false).connect(bp).connect(hp).connect(g2).connect(glas);
  glas.connect(ctx.destination);
  for (let t = z + 0.2, i = 0; t < z + 30; t += 7.4 + (i % 3) * 0.9, i++) {
    const m = [1, 0.78, 0.9, 0.7, 0.95][i % 5]!;
    g1.gain.setTargetAtTime(1.05 * m, t, 1.3);
    g1.gain.setTargetAtTime(0.42, t + 3.1, 1.7);
    lp.frequency.setTargetAtTime(900 * m, t, 1.2);
    lp.frequency.setTargetAtTime(380, t + 3, 1.6);
    g2.gain.setTargetAtTime(0.12 * m, t + 1.5, 0.7);
    g2.gain.setTargetAtTime(0.012, t + 3.3, 1.5);
    bp.frequency.setTargetAtTime(2300, t + 1.5, 0.8);
    bp.frequency.setTargetAtTime(1100, t + 3.4, 1.4);
  }
  glas.gain.setValueAtTime(0, z);
  glas.gain.linearRampToValueAtTime(0.62, z + 1.6);
  glas.gain.setValueAtTime(0.62, z + 26.5);
  glas.gain.linearRampToValueAtTime(0, z + 30);
  return () => {
    const t = ctx.currentTime;
    glas.gain.cancelScheduledValues(t);
    glas.gain.setTargetAtTime(0, t, 0.25);
    window.setTimeout(() => void ctx.close().catch(() => undefined), 1400);
  };
}
