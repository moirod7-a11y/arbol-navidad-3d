const NOTES = {
  C3: 130.81, F3: 174.61, G3: 196.0,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
  G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46,
  G5: 783.99, C6: 1046.5
};

const MELODY = [
  [NOTES.G4, 1.5, NOTES.C3], [NOTES.A4, 0.5], [NOTES.G4, 1],
  [NOTES.E4, 3, NOTES.C3],
  [NOTES.G4, 1.5, NOTES.C3], [NOTES.A4, 0.5], [NOTES.G4, 1],
  [NOTES.E4, 3, NOTES.C3],
  [NOTES.D5, 2, NOTES.G3], [NOTES.D5, 1],
  [NOTES.B4, 3, NOTES.G3],
  [NOTES.C5, 2, NOTES.C3], [NOTES.C5, 1],
  [NOTES.G4, 3, NOTES.C3],
  [NOTES.A4, 2, NOTES.F3], [NOTES.A4, 1],
  [NOTES.C5, 1.5, NOTES.F3], [NOTES.B4, 0.5], [NOTES.A4, 1],
  [NOTES.G4, 1.5, NOTES.C3], [NOTES.A4, 0.5], [NOTES.G4, 1],
  [NOTES.E4, 3, NOTES.C3],
  [NOTES.A4, 2, NOTES.F3], [NOTES.A4, 1],
  [NOTES.C5, 1.5, NOTES.F3], [NOTES.B4, 0.5], [NOTES.A4, 1],
  [NOTES.G4, 1.5, NOTES.C3], [NOTES.A4, 0.5], [NOTES.G4, 1],
  [NOTES.E4, 3, NOTES.C3],
  [NOTES.D5, 2, NOTES.G3], [NOTES.D5, 1],
  [NOTES.F5, 1.5, NOTES.G3], [NOTES.D5, 0.5], [NOTES.B4, 1],
  [NOTES.C5, 3, NOTES.C3],
  [NOTES.E5, 3, NOTES.C3],
  [NOTES.C5, 1.5, NOTES.C3], [NOTES.G4, 0.5], [NOTES.E4, 1],
  [NOTES.G4, 1.5, NOTES.G3], [NOTES.F4, 0.5], [NOTES.D4, 1],
  [NOTES.C4, 3, NOTES.C3],
  [0, 2.5]
];

const BEAT_SECONDS = 0.56;

export function createMusicBoxAudio() {
  let ctx = null;
  let bus = null;
  let isPlaying = false;
  let noteIndex = 0;
  let timerId = null;

  function ensureContext() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.24;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 2800;

    const delay = ctx.createDelay(0.6);
    delay.delayTime.value = 0.29;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.24;
    const wet = ctx.createGain();
    wet.gain.value = 0.18;

    lowpass.connect(master);
    lowpass.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(master);
    master.connect(ctx.destination);

    bus = lowpass;
  }

  function playBell(freq, startTime, duration = 1.5, gainLevel = 0.28) {
    if (!ctx || !bus || !freq) return;

    const fundamental = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();

    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.value = 0.16;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainLevel, startTime + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    fundamental.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(bus);

    fundamental.start(startTime);
    overtone.start(startTime);
    fundamental.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }

  function scheduleNext() {
    if (!isPlaying || !ctx) return;

    const [freq, beats, bassFreq] = MELODY[noteIndex];
    const now = ctx.currentTime + 0.02;
    const stepMs = beats * BEAT_SECONDS * 1000;

    if (freq > 0) {
      playBell(freq, now, Math.max(1.2, beats * BEAT_SECONDS * 1.6), 0.28);
    }
    if (bassFreq) {
      playBell(bassFreq, now, 2.4, 0.14);
    }

    noteIndex = (noteIndex + 1) % MELODY.length;
    timerId = window.setTimeout(scheduleNext, stepMs);
  }

  async function toggle() {
    ensureContext();
    if (!ctx) return false;

    if (isPlaying) {
      isPlaying = false;
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      return false;
    }

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    isPlaying = true;
    scheduleNext();
    return true;
  }

  function playStarChime() {
    if (!isPlaying || !ctx || ctx.state !== 'running') return;
    const chord = [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6];
    const now = ctx.currentTime;
    chord.forEach((f, idx) => {
      playBell(f, now + idx * 0.055, 1.9, 0.18);
    });
  }

  return {
    toggle,
    playStarChime,
    isEnabled: () => isPlaying
  };
}