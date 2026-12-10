"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

export type SfxType =
  | "blip"
  | "coin"
  | "powerup"
  | "start"
  | "jump"
  | "laser"
  | "gameover";

interface AudioContextType {
  isPlaying: boolean;
  soundEnabled: boolean;
  toggleAudio: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  playSfx: (type: SfxType) => void;
}

const AudioContext = createContext<AudioContextType>({
  isPlaying: false,
  soundEnabled: false,
  toggleAudio: () => {},
  setSoundEnabled: () => {},
  playSfx: () => {},
});

export const useRetroAudio = () => useContext(AudioContext);

const synthwaveBass = [
  110, 110, 130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 110, 110, 130.81,
  130.81, 196.0, 196.0, 164.81, 146.83,
];
const synthwaveLead = [
  440, 523.25, 659.25, 587.33, 523.25, 440, 392, 440, 523.25, 659.25, 783.99,
  880, 783.99, 659.25, 587.33, 523.25,
];

export function RetroAudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [soundEnabled, setSoundEnabledState] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const noteIndexRef = useRef(0);
  const gainNodeRef = useRef<GainNode | null>(null);

  const getAudioContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
        const masterGain = audioCtxRef.current.createGain();
        masterGain.gain.setValueAtTime(0.14, audioCtxRef.current.currentTime);
        masterGain.connect(audioCtxRef.current.destination);
        gainNodeRef.current = masterGain;
      }
    }
    if (audioCtxRef.current?.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playChiptuneStep = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !gainNodeRef.current) return;

    const t = ctx.currentTime;
    const step = noteIndexRef.current % 16;
    noteIndexRef.current++;

    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = "sawtooth";
    bassOsc.frequency.setValueAtTime(synthwaveBass[step] / 2, t);
    bassGain.gain.setValueAtTime(0.09, t);
    bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    bassOsc.connect(bassGain);
    bassGain.connect(gainNodeRef.current);
    bassOsc.start(t);
    bassOsc.stop(t + 0.2);

    if (step % 2 === 0 || step % 3 === 0) {
      const leadOsc = ctx.createOscillator();
      const leadGain = ctx.createGain();
      leadOsc.type = "square";
      leadOsc.frequency.setValueAtTime(synthwaveLead[step], t);
      leadGain.gain.setValueAtTime(0.06, t);
      leadGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      leadOsc.connect(leadGain);
      leadGain.connect(gainNodeRef.current);
      leadOsc.start(t);
      leadOsc.stop(t + 0.15);
    }
  }, []);

  const startMusicLoop = useCallback(() => {
    getAudioContext();
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = window.setInterval(playChiptuneStep, 125);
    setIsPlaying(true);
  }, [getAudioContext, playChiptuneStep]);

  const stopMusicLoop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const setSoundEnabled = useCallback(
    (enabled: boolean) => {
      setSoundEnabledState(enabled);
      if (!enabled) {
        stopMusicLoop();
      }
    },
    [stopMusicLoop]
  );

  const toggleAudio = useCallback(() => {
    if (soundEnabled) {
      setSoundEnabledState(false);
      stopMusicLoop();
    } else {
      setSoundEnabledState(true);
      startMusicLoop();
    }
  }, [soundEnabled, startMusicLoop, stopMusicLoop]);

  const playSfx = useCallback(
    (type: SfxType) => {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx || !gainNodeRef.current) return;
      const t = ctx.currentTime;

      if (type === "blip") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(760, t);
        osc.frequency.exponentialRampToValueAtTime(1120, t + 0.05);
        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(gain);
        gain.connect(gainNodeRef.current);
        osc.start(t);
        osc.stop(t + 0.06);
      } else if (type === "coin") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(987.77, t);
        osc.frequency.setValueAtTime(1318.51, t + 0.07);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(gainNodeRef.current);
        osc.start(t);
        osc.stop(t + 0.29);
      } else if (type === "jump") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(280, t);
        osc.frequency.exponentialRampToValueAtTime(640, t + 0.14);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(gain);
        gain.connect(gainNodeRef.current);
        osc.start(t);
        osc.stop(t + 0.16);
      } else if (type === "laser") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(160, t + 0.12);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        osc.connect(gain);
        gain.connect(gainNodeRef.current);
        osc.start(t);
        osc.stop(t + 0.14);
      } else if (type === "powerup") {
        const freqs = [330, 392, 659, 523, 587, 784];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(f, t + idx * 0.045);
          gain.gain.setValueAtTime(0.07, t + idx * 0.045);
          gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.045 + 0.08);
          osc.connect(gain);
          gain.connect(gainNodeRef.current!);
          osc.start(t + idx * 0.045);
          osc.stop(t + idx * 0.045 + 0.09);
        });
      } else if (type === "start") {
        const freqs = [523.25, 659.25, 783.99, 1046.5];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, t + idx * 0.07);
          gain.gain.setValueAtTime(0.12, t + idx * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.07 + 0.16);
          osc.connect(gain);
          gain.connect(gainNodeRef.current!);
          osc.start(t + idx * 0.07);
          osc.stop(t + idx * 0.07 + 0.17);
        });
      } else if (type === "gameover") {
        // Classic retro descending Game Over jingle (G4 -> F#4 -> F4 -> E4 -> C4)
        const notes = [
          { f: 392.0, d: 0.16, at: 0 },
          { f: 369.99, d: 0.16, at: 0.18 },
          { f: 349.23, d: 0.16, at: 0.36 },
          { f: 329.63, d: 0.24, at: 0.54 },
          { f: 261.63, d: 0.42, at: 0.8 },
        ];
        notes.forEach((n) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(n.f, t + n.at);
          osc.frequency.exponentialRampToValueAtTime(n.f * 0.92, t + n.at + n.d);
          gain.gain.setValueAtTime(0.11, t + n.at);
          gain.gain.exponentialRampToValueAtTime(0.001, t + n.at + n.d);
          osc.connect(gain);
          gain.connect(gainNodeRef.current!);
          osc.start(t + n.at);
          osc.stop(t + n.at + n.d + 0.02);
        });
      }
    },
    [soundEnabled, getAudioContext]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <AudioContext.Provider
      value={{
        isPlaying,
        soundEnabled,
        toggleAudio,
        setSoundEnabled,
        playSfx,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}
