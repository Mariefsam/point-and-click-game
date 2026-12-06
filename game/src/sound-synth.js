// The Last Light — sound-synth.js
// One job: every sound the game makes, synthesized in code — no audio files,
// no network, nothing to load. A click blip, a radio burst, a lamp hum, a
// foghorn for the win. Silent until the first click, as browsers require.

/** The synth: lazy AudioContext, created on the first user gesture. */
export function createSoundSynth() {
  return { context: null, enabled: true };
}

/** Unlock audio on a gesture; safe to call before any sound plays. */
export function unlockSound(synth) {
  if (synth.context) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) synth.context = new AudioContextClass();
  } catch {
    synth.context = null;
  }
}

/** One short tone: frequency, length, shape, and how loud. */
function playTone(synth, frequency, seconds, type, gainValue) {
  if (!synth.context || !synth.enabled) return;
  try {
    const ctx = synth.context;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + seconds);
  } catch {
    // Sound is garnish: a failure here never stops the game.
  }
}

/** The sounds, named for the moment they mark. */
export function soundClick(synth) { playTone(synth, 660, 0.07, 'triangle', 0.12); }
export function soundWalk(synth) { playTone(synth, 220, 0.05, 'sine', 0.05); }
export function soundRepair(synth) {
  playTone(synth, 440, 0.12, 'triangle', 0.14);
  setTimeout(() => playTone(synth, 660, 0.16, 'triangle', 0.14), 110);
}
export function soundRadio(synth) {
  playTone(synth, 180, 0.25, 'sawtooth', 0.05);
  playTone(synth, 920, 0.1, 'square', 0.04);
}
export function soundBlocked(synth) { playTone(synth, 160, 0.15, 'square', 0.08); }
export function soundWin(synth) {
  playTone(synth, 196, 0.9, 'sine', 0.16);
  setTimeout(() => playTone(synth, 294, 0.9, 'sine', 0.14), 250);
}
