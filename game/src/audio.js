export function createSound() {
  let context;
  let muted = false;
  const notes = { shard: [660, 880, 1320], mirror: [830, 1244], gate: [261.63, 329.63, 392, 523.25], thorn: [110, 82], chalk: [440, 550], checkpoint: [392, 587] };
  return {
    get muted() { return muted; },
    unlock() {
      if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') context.resume();
    },
    toggle() { muted = !muted; return muted; },
    play(kind) {
      if (!context || muted) return;
      const time = context.currentTime;
      (notes[kind] ?? notes.mirror).forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = kind === 'thorn' ? 'triangle' : 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.045, time + 0.012 + index * 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + (kind === 'gate' ? 1.3 : 0.45));
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(time + index * 0.035);
        oscillator.stop(time + 1.4);
      });
    },
  };
}
