/**
 * StudyHUB Lo-Fi Web Audio Synthesizer Engine
 * 100% procedural soundscapes — zero external MP3 assets, zero load latency.
 * Provides authentic late-90s synthesized lo-fi study audio & real-time FFT spectrum analysis.
 */

export interface LoFiTrack {
  id: number;
  title: string;
  artist: string;
  genre: string;
  bitrate: string;
  description: string;
}

export const LOFI_TRACKS: LoFiTrack[] = [
  {
    id: 1,
    title: 'Late Night Rhodes & Vinyl',
    artist: 'StudyHUB Lo-Fi Club',
    genre: 'Lo-Fi Chillhop',
    bitrate: '128 kbps',
    description: 'Warm electric piano chord progression with gentle vinyl surface warmth',
  },
  {
    id: 2,
    title: 'Windowpane Rain & Cozy Mug',
    artist: 'Rainy Cyber-Desk',
    genre: 'Ambient Rain',
    bitrate: '160 kbps',
    description: 'Soothing pink-noise rainstorm with soft droplet pings & warm low pad',
  },
  {
    id: 3,
    title: '8-Bit Coffee Shop Lullaby',
    artist: 'GameBoy Scholar 99',
    genre: 'Chiptune Study',
    bitrate: '96 kbps',
    description: 'Peaceful retro pulse-wave study arpeggios & cafe atmosphere',
  },
  {
    id: 4,
    title: 'Cyber Focus Alpha Drone',
    artist: 'Netscape Dreamer',
    genre: 'Deep Focus Ambient',
    bitrate: '192 kbps',
    description: 'Hypnotic resonant analog synth sweep with gentle 60-BPM focus pulse',
  },
];

class LoFiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private currentTrackId: number = 1;
  private isPlayingAudio: boolean = false;
  private volume: number = 0.65;
  private intervalTimer: number | null = null;
  private activeNodes: (AudioNode | AudioScheduledSourceNode)[] = [];

  private initContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.8;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      this.analyser.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public getAnalyserData(): Uint8Array {
    if (!this.analyser) {
      return new Uint8Array(16);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getCurrentTrack(): LoFiTrack {
    return LOFI_TRACKS.find((t) => t.id === this.currentTrackId) || LOFI_TRACKS[0];
  }

  public isPlaying(): boolean {
    return this.isPlayingAudio;
  }

  public stop(): void {
    this.isPlayingAudio = false;
    if (this.intervalTimer !== null) {
      window.clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }

    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    });
    this.activeNodes = [];
  }

  public play(trackId?: number): void {
    this.initContext();
    this.stop();

    if (trackId !== undefined) {
      this.currentTrackId = trackId;
    }

    this.isPlayingAudio = true;

    switch (this.currentTrackId) {
      case 1:
        this.playTrack1Rhodes();
        break;
      case 2:
        this.playTrack2Rain();
        break;
      case 3:
        this.playTrack3Chiptune();
        break;
      case 4:
        this.playTrack4CyberDrone();
        break;
      default:
        this.playTrack1Rhodes();
    }
  }

  public nextTrack(): LoFiTrack {
    const idx = LOFI_TRACKS.findIndex((t) => t.id === this.currentTrackId);
    const nextIdx = (idx + 1) % LOFI_TRACKS.length;
    this.currentTrackId = LOFI_TRACKS[nextIdx].id;
    if (this.isPlayingAudio) {
      this.play(this.currentTrackId);
    }
    return this.getCurrentTrack();
  }

  public prevTrack(): LoFiTrack {
    const idx = LOFI_TRACKS.findIndex((t) => t.id === this.currentTrackId);
    const prevIdx = (idx - 1 + LOFI_TRACKS.length) % LOFI_TRACKS.length;
    this.currentTrackId = LOFI_TRACKS[prevIdx].id;
    if (this.isPlayingAudio) {
      this.play(this.currentTrackId);
    }
    return this.getCurrentTrack();
  }

  /* --------------------------------------------------------------------------
     Track 1: Rhodes Electric Piano Chords + Vinyl Noise
     -------------------------------------------------------------------------- */
  private playTrack1Rhodes(): void {
    if (!this.ctx || !this.analyser) return;

    // Chords (Hz frequencies):
    // Cm9: C3 (130.81), Eb3 (155.56), G3 (196.00), Bb3 (233.08), D4 (293.66)
    // Abmaj7: Ab2 (103.83), C3 (130.81), Eb3 (155.56), G3 (196.00)
    // Fm9: F2 (87.31), Ab2 (103.83), C3 (130.81), Eb3 (155.56), G3 (196.00)
    // Bb13: Bb2 (116.54), D3 (146.83), F3 (174.61), Ab3 (207.65), C4 (261.63)
    const chords = [
      [130.81, 155.56, 196.00, 233.08, 293.66],
      [103.83, 130.81, 155.56, 196.00],
      [87.31, 103.83, 130.81, 155.56, 196.00],
      [116.54, 146.83, 174.61, 207.65, 261.63],
    ];

    let chordIndex = 0;

    // Subtle vinyl noise buffer
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Crackle pops
      const isPop = Math.random() < 0.001;
      output[i] = isPop ? (Math.random() * 2 - 1) * 0.15 : (Math.random() * 2 - 1) * 0.015;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1200;
    noiseFilter.Q.value = 0.5;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = 0.25;

    whiteNoise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.analyser);
    whiteNoise.start();

    this.activeNodes.push(whiteNoise, noiseFilter, noiseGain);

    const triggerChord = () => {
      if (!this.isPlayingAudio || !this.ctx || !this.analyser) return;

      const freqs = chords[chordIndex % chords.length];
      chordIndex++;

      const now = this.ctx.currentTime;
      const duration = 3.6;

      freqs.forEach((freq, fIdx) => {
        if (!this.ctx || !this.analyser) return;
        const osc = this.ctx.createOscillator();
        const toneGain = this.ctx.createGain();
        const lowpass = this.ctx.createBiquadFilter();

        osc.type = fIdx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);

        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(1400, now);

        toneGain.gain.setValueAtTime(0.001, now);
        toneGain.gain.linearRampToValueAtTime(0.07 / (freqs.length * 0.5), now + 0.12);
        toneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(lowpass);
        lowpass.connect(toneGain);
        toneGain.connect(this.analyser);

        osc.start(now);
        osc.stop(now + duration);
      });
    };

    triggerChord();
    this.intervalTimer = window.setInterval(triggerChord, 3800);
  }

  /* --------------------------------------------------------------------------
     Track 2: Windowpane Rain + Cozy Ambient Pad
     -------------------------------------------------------------------------- */
  private playTrack2Rain(): void {
    if (!this.ctx || !this.analyser) return;

    // Filtered pink noise for continuous rain sound
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      output[i] = (b0 + b1 + b2 + white * 0.5362) * 0.11;
    }

    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = noiseBuffer;
    rainSrc.loop = true;

    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.value = 1600;

    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0.45;

    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(this.analyser);
    rainSrc.start();

    // Gentle warm background low drone (C2 + G2 + C3)
    [65.41, 98.00, 130.81].forEach((f) => {
      if (!this.ctx || !this.analyser) return;
      const droneOsc = this.ctx.createOscillator();
      const droneGain = this.ctx.createGain();
      droneOsc.type = 'triangle';
      droneOsc.frequency.value = f;
      droneGain.gain.value = 0.035;

      droneOsc.connect(droneGain);
      droneGain.connect(this.analyser);
      droneOsc.start();
      this.activeNodes.push(droneOsc, droneGain);
    });

    this.activeNodes.push(rainSrc, rainFilter, rainGain);

    // Random soothing raindrop pings
    const triggerRaindrop = () => {
      if (!this.isPlayingAudio || !this.ctx || !this.analyser) return;
      const now = this.ctx.currentTime;
      const dropOsc = this.ctx.createOscillator();
      const dropGain = this.ctx.createGain();

      const dropFreq = 1800 + Math.random() * 1200;
      dropOsc.type = 'sine';
      dropOsc.frequency.setValueAtTime(dropFreq, now);
      dropOsc.frequency.exponentialRampToValueAtTime(dropFreq * 0.6, now + 0.15);

      dropGain.gain.setValueAtTime(0.001, now);
      dropGain.gain.linearRampToValueAtTime(0.04, now + 0.02);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      dropOsc.connect(dropGain);
      dropGain.connect(this.analyser);
      dropOsc.start(now);
      dropOsc.stop(now + 0.22);
    };

    this.intervalTimer = window.setInterval(triggerRaindrop, 650);
  }

  /* --------------------------------------------------------------------------
     Track 3: 8-Bit Coffee Shop Lullaby (Chiptune Pulse Waves)
     -------------------------------------------------------------------------- */
  private playTrack3Chiptune(): void {
    if (!this.ctx || !this.analyser) return;

    // Gentle chiptune study sequence: Fmaj7 -> Am -> Dm7 -> C
    const melody = [
      349.23, 440.00, 523.25, 659.25, // F4, A4, C5, E5
      440.00, 523.25, 659.25, 523.25, // A4, C5, E5, C5
      293.66, 349.23, 440.00, 523.25, // D4, F4, A4, C5
      261.63, 329.63, 392.00, 523.25, // C4, E4, G4, C5
    ];

    let noteIndex = 0;

    const playNote = () => {
      if (!this.isPlayingAudio || !this.ctx || !this.analyser) return;
      const freq = melody[noteIndex % melody.length];
      noteIndex++;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      // Softened retro square wave
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.analyser);

      osc.start(now);
      osc.stop(now + 0.4);
    };

    playNote();
    this.intervalTimer = window.setInterval(playNote, 420);
  }

  /* --------------------------------------------------------------------------
     Track 4: Cyber Focus Alpha Drone & Heartbeat
     -------------------------------------------------------------------------- */
  private playTrack4CyberDrone(): void {
    if (!this.ctx || !this.analyser) return;

    // Slow sweeping analog synth pad
    const baseFreqs = [110.00, 164.81, 220.00]; // A2, E3, A3
    baseFreqs.forEach((freq) => {
      if (!this.ctx || !this.analyser) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = freq;

      filter.type = 'lowpass';
      filter.frequency.value = 500;
      filter.Q.value = 4;

      gain.gain.value = 0.04;

      // LFO filter sweep
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.12; // slow 8-second cycle
      lfoGain.gain.value = 280;

      lfo.connect(filter.frequency);
      lfo.start();

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.analyser);

      osc.start();
      this.activeNodes.push(osc, filter, gain, lfo, lfoGain);
    });

    // 60-BPM gentle soft heartbeat pulse
    const triggerHeartbeat = () => {
      if (!this.isPlayingAudio || !this.ctx || !this.analyser) return;
      const now = this.ctx.currentTime;
      const kick = this.ctx.createOscillator();
      const kickGain = this.ctx.createGain();

      kick.type = 'sine';
      kick.frequency.setValueAtTime(90, now);
      kick.frequency.exponentialRampToValueAtTime(35, now + 0.12);

      kickGain.gain.setValueAtTime(0.001, now);
      kickGain.gain.linearRampToValueAtTime(0.06, now + 0.02);
      kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

      kick.connect(kickGain);
      kickGain.connect(this.analyser);

      kick.start(now);
      kick.stop(now + 0.2);
    };

    triggerHeartbeat();
    this.intervalTimer = window.setInterval(triggerHeartbeat, 1000);
  }
}

export const lofiAudioEngine = new LoFiAudioEngine();
