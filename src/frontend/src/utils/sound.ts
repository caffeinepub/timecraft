let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (
      window.AudioContext || (window as any).webkitAudioContext
    )();
  }
  return audioContext;
}

export function playBeep(frequency = 880, duration = 0.1, volume = 0.3): void {
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + duration,
    );
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // AudioContext not available
  }
}

export type AlarmSoundType = "beep" | "bell" | "digital";

export const ALARM_SOUND_OPTIONS: { value: AlarmSoundType; label: string }[] = [
  { value: "beep", label: "Default Beep" },
  { value: "bell", label: "Classic Bell" },
  { value: "digital", label: "Digital" },
];

export function playAlarmSound(type: AlarmSoundType = "beep"): void {
  try {
    const ctx = getAudioContext();
    if (type === "beep") {
      // Simple repeating beep
      const times = [0, 0.2, 0.4, 0.6, 0.8, 1.0];
      for (const t of times) {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        oscillator.frequency.value = t % 0.4 === 0 ? 1000 : 800;
        oscillator.type = "square";
        gainNode.gain.setValueAtTime(0.15, ctx.currentTime + t);
        gainNode.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + t + 0.18,
        );
        oscillator.start(ctx.currentTime + t);
        oscillator.stop(ctx.currentTime + t + 0.18);
      }
    } else if (type === "bell") {
      // Classic bell tone using multiple harmonics
      const harmonics = [
        { freq: 440, gain: 0.3 },
        { freq: 880, gain: 0.2 },
        { freq: 1320, gain: 0.1 },
      ];
      const ringTimes = [0, 0.6, 1.2];
      for (const t of ringTimes) {
        for (const { freq, gain } of harmonics) {
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();
          osc.connect(gainNode);
          gainNode.connect(ctx.destination);
          osc.frequency.value = freq;
          osc.type = "sine";
          gainNode.gain.setValueAtTime(gain, ctx.currentTime + t);
          gainNode.gain.exponentialRampToValueAtTime(
            0.001,
            ctx.currentTime + t + 0.5,
          );
          osc.start(ctx.currentTime + t);
          osc.stop(ctx.currentTime + t + 0.5);
        }
      }
    } else if (type === "digital") {
      // Digital alarm - fast alternating high-low
      const pattern = [900, 700, 900, 700, 900, 700, 900, 700];
      for (let i = 0; i < pattern.length; i++) {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.frequency.value = pattern[i];
        osc.type = "sawtooth";
        const t = ctx.currentTime + i * 0.12;
        gainNode.gain.setValueAtTime(0.1, t);
        gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.start(t);
        osc.stop(t + 0.1);
      }
    }
  } catch {
    // AudioContext not available
  }
}

export function playTimerDoneSound(): void {
  try {
    const ctx = getAudioContext();
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    for (let i = 0; i < notes.length; i++) {
      const freq = notes[i];
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.frequency.value = freq;
      oscillator.type = "sine";
      const start = ctx.currentTime + i * 0.18;
      gainNode.gain.setValueAtTime(0.3, start);
      gainNode.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      oscillator.start(start);
      oscillator.stop(start + 0.35);
    }
  } catch {
    // AudioContext not available
  }
}
