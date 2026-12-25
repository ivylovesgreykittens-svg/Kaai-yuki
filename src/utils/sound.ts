import { AmbientSound } from '../types';

let audioCtx: AudioContext | null = null;
let ambientNodes: {
  source?: AudioNode;
  gain?: GainNode;
  intervalId?: number;
  type: AmbientSound;
} | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  options: { type?: OscillatorType; gain?: number; endFreq?: number; delay?: number } = {}
) {
  const ctx = getContext();
  if (!ctx) return;

  const { type = 'sine', gain = 0.08, endFreq, delay = 0 } = options;
  const startAt = ctx.currentTime + delay;

  const osc = ctx.createOscillator();
  const vol = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startAt + duration);
  }

  vol.gain.setValueAtTime(0.0001, startAt);
  vol.gain.exponentialRampToValueAtTime(gain, startAt + 0.014);
  vol.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);

  osc.start(startAt);
  osc.stop(startAt + duration + 0.02);
}

export function playPatSound(enabled: boolean) {
  if (!enabled) return;
  playTone(390, 0.11, { type: 'sine', gain: 0.075, endFreq: 560 });
}

export function playBlushSound(enabled: boolean) {
  if (!enabled) return;
  playTone(520, 0.1, { type: 'triangle', gain: 0.055, endFreq: 640 });
  playTone(680, 0.12, { type: 'sine', gain: 0.05, delay: 0.07, endFreq: 740 });
}

export function playHopSound(enabled: boolean) {
  if (!enabled) return;
  playTone(260, 0.14, { type: 'sine', gain: 0.07, endFreq: 510 });
}

export function playTreatSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.12, { type: 'sine', gain: 0.065 });
  playTone(659.25, 0.13, { type: 'sine', gain: 0.06, delay: 0.08 });
  playTone(783.99, 0.22, { type: 'triangle', gain: 0.05, delay: 0.16 });
}

export function playStampSound(enabled: boolean) {
  if (!enabled) return;
  playTone(150, 0.09, { type: 'triangle', gain: 0.14, endFreq: 62 });
  playTone(310, 0.05, { type: 'sine', gain: 0.05, delay: 0.02, endFreq: 180 });
}

export function playShiftCompleteSound(enabled: boolean) {
  if (!enabled) return;
  playTone(587.33, 0.28, { type: 'sine', gain: 0.08 });
  playTone(880, 0.55, { type: 'triangle', gain: 0.07, delay: 0.14 });
}

export function playShutterSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const bufferSize = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;

  const gain = ctx.createGain();
  gain.gain.value = 0.12;

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
}

export function stopAmbientSound() {
  if (!ambientNodes) return;
  if (ambientNodes.intervalId !== undefined) {
    window.clearInterval(ambientNodes.intervalId);
  }
  if (ambientNodes.source && 'stop' in ambientNodes.source) {
    try {
      (ambientNodes.source as AudioScheduledSourceNode).stop();
    } catch {
      // Ignore already-stopped nodes
    }
  }
  ambientNodes.gain?.disconnect();
  ambientNodes.source?.disconnect();
  ambientNodes = null;
}

export function setAmbientSound(type: AmbientSound, volume: number) {
  if (type === 'off' || volume <= 0) {
    stopAmbientSound();
    return;
  }

  if (ambientNodes && ambientNodes.type === type && ambientNodes.gain) {
    const ctx = getContext();
    if (ctx) {
      ambientNodes.gain.gain.setTargetAtTime(
        type === 'hum' ? volume * 0.05 : volume * 0.08,
        ctx.currentTime,
        0.1
      );
    }
    return;
  }

  stopAmbientSound();
  const ctx = getContext();
  if (!ctx) return;

  if (type === 'rain') {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    const gain = ctx.createGain();
    gain.gain.value = volume * 0.1;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    ambientNodes = { source: noise, gain, type };
  } else if (type === 'hum') {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 110;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    const gain = ctx.createGain();
    gain.gain.value = volume * 0.055;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    ambientNodes = { source: osc, gain, type };
  } else if (type === 'clock') {
    let tickHigh = true;
    const gain = ctx.createGain();
    gain.gain.value = volume * 0.08;
    gain.connect(ctx.destination);

    const intervalId = window.setInterval(() => {
      const activeCtx = getContext();
      if (!activeCtx) return;
      const osc = activeCtx.createOscillator();
      const env = activeCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = tickHigh ? 920 : 720;
      tickHigh = !tickHigh;
      env.gain.setValueAtTime(0.0001, activeCtx.currentTime);
      env.gain.exponentialRampToValueAtTime(0.55, activeCtx.currentTime + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, activeCtx.currentTime + 0.032);
      osc.connect(env);
      env.connect(gain);
      osc.start();
      osc.stop(activeCtx.currentTime + 0.04);
    }, 1000);

    ambientNodes = { gain, intervalId, type };
  }
}
