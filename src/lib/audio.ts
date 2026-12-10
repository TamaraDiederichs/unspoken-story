// Minimalistische, atmosphärische Audio-Helfer auf Basis der Web Audio API.
// Keine externen Audio-Dateien nötig – alle Klänge werden prozedural erzeugt.

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
  return ctx;
}

export interface DroneOptions {
  /** Grundfrequenzen der Oszillatoren in Hz. */
  freqs?: number[];
  /** Endlautstärke (0..1). */
  volume?: number;
  /** Einblendzeit in Sekunden. */
  fadeIn?: number;
  /** Wellenform. */
  type?: OscillatorType;
  /** Tiefpass-Cutoff. */
  cutoff?: number;
}

/**
 * Startet einen ambienten Drone und gibt eine Stop-Funktion zurück,
 * die das Pad sanft ausblendet.
 */
export function playAmbientDrone(opts: DroneOptions = {}): () => void {
  const c = getCtx();
  if (!c) return () => {};
  const {
    freqs = [110, 164.8, 220],
    volume = 0.07,
    fadeIn = 3,
    type = "sine",
    cutoff = 700,
  } = opts;

  const now = c.currentTime;
  const master = c.createGain();
  master.gain.setValueAtTime(0, now);
  master.gain.linearRampToValueAtTime(volume, now + fadeIn);
  master.connect(c.destination);

  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = cutoff;
  filter.Q.value = 0.6;
  filter.connect(master);

  const nodes: AudioScheduledSourceNode[] = [];

  freqs.forEach((f, i) => {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = f;

    // langsame Detuning-LFO für lebendiges Pad
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = 0.08 + i * 0.05;
    lfoGain.gain.value = 1.8;
    lfo.connect(lfoGain);
    lfoGain.connect(o.detune);
    lfo.start();

    const og = c.createGain();
    og.gain.value = 1 / Math.max(1, freqs.length);
    o.connect(og);
    og.connect(filter);
    o.start();
    nodes.push(o, lfo);
  });

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    const t = c.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(0, t + 2);
    setTimeout(() => {
      nodes.forEach((n) => {
        try {
          n.stop();
        } catch {}
      });
      try {
        master.disconnect();
      } catch {}
    }, 2200);
  };
}

/** Kurzer Schlüssel-Sound: Kratzen im Schloss + metallischer Klick. */
export function playKeyUnlock(): void {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;

  // 1. Kratzen / Rauschen
  const bufferSize = Math.floor(c.sampleRate * 0.5);
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const t = i / c.sampleRate;
    const env = Math.exp(-t * 6) * (t < 0.05 ? t / 0.05 : 1);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const noise = c.createBufferSource();
  noise.buffer = buffer;
  const nf = c.createBiquadFilter();
  nf.type = "bandpass";
  nf.frequency.value = 2400;
  nf.Q.value = 1.2;
  const ng = c.createGain();
  ng.gain.value = 0.35;
  noise.connect(nf);
  nf.connect(ng);
  ng.connect(c.destination);
  noise.start(now);

  // 2. metallisches Klacken (zwei harmonische Töne)
  [880, 1320].forEach((f, i) => {
    const t0 = now + 0.22 + i * 0.06;
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.22, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + 0.5);
  });
}

// Voreingestellte Akkorde für die drei Stimmungen
export const INTRO_DRONE: DroneOptions = {
  freqs: [98, 146.83, 196], // G / D / G – tief, schwer
  volume: 0.08,
  cutoff: 620,
};

export const GAME_DRONE: DroneOptions = {
  freqs: [110, 164.81], // A / E – minimalistisch, offen
  volume: 0.045,
  fadeIn: 5,
  cutoff: 520,
};

export const OUTRO_DRONE: DroneOptions = {
  freqs: [130.81, 196, 261.63, 329.63], // C-Dur, hoffnungsvoll, abschließend
  volume: 0.09,
  fadeIn: 4,
  cutoff: 900,
  type: "triangle",
};
