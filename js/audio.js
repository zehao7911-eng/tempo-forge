// ForgeAudio — Sample-Accurate Japanese Taiko, Shamisen, Tuned Anvil & Steam Quench Synthesizer
// Studio DynamicsCompressor + Smithy Timber-Hall Echo Bus + Bulletproof iOS/Android/WeChat Unlock!

const NOTE = {
  D3: 146.83, E3: 164.81, G3: 196.0, A3: 220.0, B3: 246.94,
  D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
  D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
  D6: 1174.66, E6: 1318.51, A6: 1760.0
};

// Japanese Yo / Pentatonic Scale (D-E-G-A-B) — unmistakably heroic Japanese artisan energy!
const YO_SCALE = [NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.B5, NOTE.D6, NOTE.E6];

export const TRACK_LIST = ['ember', 'iron', 'dragon'];

export const TRACKS = {
  ember: {
    id: 'ember',
    label: 'EMBER PULSE',
    shortLabel: 'EMBER',
    bpm: 112,
    durationBeats: 84, // ~45s brisk dramatic forging symphony!
    scoreMult: 1.0,
    perfectWin: 0.088, // ±88ms crisp precision sweet spot
    greatWin: 0.165,
    goodWin: 0.24,
    next: 'iron',
    // 32 eighth-note shamisen & taiko groove (4 bars of 4/4)
    shamisen: [
      'D5', null, 'E5', 'G5', 'A5', null, 'G5', 'E5',
      'D5', null, 'A4', 'B4', 'D5', null, null, null,
      'G5', null, 'A5', 'B5', 'D6', null, 'B5', 'A5',
      'G5', 'E5', 'D5', null, 'A4', null, 'B4', null
    ],
    bass: [
      'D3', null, null, 'D3', 'A3', null, null, null,
      'G3', null, null, 'G3', 'D3', null, 'A3', null,
      'G3', null, null, 'G3', 'A3', null, 'B3', null,
      'D3', null, 'A3', null, 'D3', null, null, null
    ]
  },
  iron: {
    id: 'iron',
    label: 'IRON DUET',
    shortLabel: 'IRON',
    bpm: 124,
    durationBeats: 92, // ~44.5s
    scoreMult: 1.25,
    perfectWin: 0.080,
    greatWin: 0.15,
    goodWin: 0.22,
    next: 'dragon',
    shamisen: [
      'A5', 'G5', 'E5', null, 'D5', 'E5', 'G5', null,
      'A5', null, 'B5', 'A5', 'G5', 'E5', 'D5', null,
      'D5', 'G5', 'A5', 'B5', 'D6', null, 'B5', 'A5',
      'B5', 'A5', 'G5', 'E5', 'D5', null, 'A4', null
    ],
    bass: [
      'D3', null, 'A3', null, 'D3', null, 'A3', null,
      'G3', null, 'D3', null, 'A3', null, 'E3', null,
      'G3', null, 'B3', null, 'A3', null, 'E3', null,
      'D3', null, 'A3', null, 'D3', null, 'A3', null
    ]
  },
  dragon: {
    id: 'dragon',
    label: 'DRAGON FORGE',
    shortLabel: 'DRAGON',
    bpm: 136,
    durationBeats: 100, // ~44s
    scoreMult: 1.5,
    perfectWin: 0.074,
    greatWin: 0.14,
    goodWin: 0.20,
    next: 'ember',
    shamisen: [
      'D6', 'B5', 'A5', 'G5', 'A5', 'B5', 'D6', null,
      'E6', 'D6', 'B5', 'A5', 'G5', 'E5', 'D5', 'E5',
      'G5', 'A5', 'B5', 'D6', 'E6', null, 'D6', 'B5',
      'A5', 'G5', 'E5', 'G5', 'A5', null, 'D6', null
    ],
    bass: [
      'D3', 'D3', 'A3', null, 'D3', 'D3', 'A3', null,
      'G3', 'G3', 'D3', null, 'A3', 'A3', 'E3', null,
      'G3', 'G3', 'B3', null, 'A3', 'A3', 'B3', null,
      'D3', null, 'A3', null, 'D3', 'A3', 'D3', null
    ]
  }
};

export class ForgeAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.muted = false;
    this.unlocked = false;
    this.playing = false;
    this.trackId = 'ember';
    this.bpm = TRACKS.ember.bpm;
    this.phaseLevel = 1; // 1..4 escalates drums & shamisen energy!
    this.comboTier = 0;

    this.songStartTime = 0;
    this.previewBeat = 0;
    this.lastPreviewTs = performance.now() / 1000;
    this.nextStepIndex = 0;
    this.schedulerId = null;
    this.quenchNode = null;
  }

  getTrack() {
    return TRACKS[this.trackId] || TRACKS.ember;
  }

  setTrack(id) {
    const tr = TRACKS[id] || TRACKS.ember;
    this.trackId = tr.id;
    this.bpm = tr.bpm;
  }

  setIntensity(phaseLevel, combo) {
    this.phaseLevel = phaseLevel;
    this.comboTier = combo >= 12 ? 2 : combo >= 5 ? 1 : 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.84;
      this.master.connect(this.ctx.destination);

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -13;
      this.compressor.knee.value = 16;
      this.compressor.ratio.value = 4.5;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.13;
      this.compressor.connect(this.master);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.36;
      this.musicGain.connect(this.compressor);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.90;
      this.sfxGain.connect(this.compressor);

      // Resonant wooden smithy-hall echo send for ringing anvil strikes & katana shears!
      this.echoDelay = this.ctx.createDelay(0.4);
      this.echoDelay.delayTime.value = 0.118;
      this.echoFilter = this.ctx.createBiquadFilter();
      this.echoFilter.type = 'lowpass';
      this.echoFilter.frequency.value = 3600;
      this.echoFb = this.ctx.createGain();
      this.echoFb.gain.value = 0.18;
      this.echoWet = this.ctx.createGain();
      this.echoWet.gain.value = 0.24;

      this.sfxGain.connect(this.echoDelay);
      this.echoDelay.connect(this.echoFilter);
      this.echoFilter.connect(this.echoFb);
      this.echoFb.connect(this.echoDelay);
      this.echoFilter.connect(this.echoWet);
      this.echoWet.connect(this.compressor);

      this.noiseBuffer = this._createNoiseBuffer();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this._iosPrimed && this.ctx) {
      this._iosPrimed = true;
      try {
        const b = this.ctx.createBuffer(1, 1, 22050);
        const s = this.ctx.createBufferSource();
        s.buffer = b;
        s.connect(this.ctx.destination);
        s.start(0);
      } catch (_) {}
    }
    this.unlocked = true;
  }

  _createNoiseBuffer() {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 1.2);
    const buf = this.ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  suspendForBackground() {
    this.stopQuenchHiss();
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
  }

  resumeFromBackground() {
    if (this.ctx && this.ctx.state === 'suspended' && this.unlocked) this.ctx.resume().catch(() => {});
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stopQuenchHiss();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.84, this.ctx.currentTime, 0.03);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  getSongBeat() {
    const spb = 60 / this.bpm;
    if (this.playing && this.ctx && this.ctx.state === 'running') {
      return Math.max(0, (this.ctx.currentTime - this.songStartTime) / spb);
    }
    const now = performance.now() / 1000;
    const dt = Math.max(0, Math.min(now - this.lastPreviewTs, 0.06));
    this.lastPreviewTs = now;
    this.previewBeat += dt / spb;
    return this.previewBeat;
  }

  getBeatInfo() {
    const beatFloat = this.getSongBeat();
    const beatIndex = Math.floor(beatFloat);
    const beatPhase = beatFloat - beatIndex;
    const secPerBeat = 60 / this.bpm;
    const beatPulse = Math.pow(Math.max(0, 1.0 - beatPhase * 2.4), 2.0);
    return { beatFloat, beatIndex, beatPhase, secPerBeat, beatPulse };
  }

  startSong() {
    this.unlock();
    if (!this.ctx) return;
    this.stopSong();
    this.songStartTime = this.ctx.currentTime + 0.04;
    this.nextStepIndex = 0;
    this.playing = true;
    this.schedulerId = window.setInterval(() => this._schedule(), 25);
    this._schedule();
  }

  stopSong() {
    this.playing = false;
    this.stopQuenchHiss();
    if (this.schedulerId !== null) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.lastPreviewTs = performance.now() / 1000;
  }

  _schedule() {
    if (!this.ctx || !this.playing || this.ctx.state !== 'running') return;
    const tr = this.getTrack();
    const stepDur = 60 / this.bpm / 2;
    const now = this.ctx.currentTime;
    const lookAhead = 0.14;

    let guard = 0;
    while (guard < 8) {
      const stepTime = this.songStartTime + this.nextStepIndex * stepDur;
      if (stepTime > now + lookAhead) break;
      guard++;

      if (stepTime >= now - 0.05) {
        const idx = this.nextStepIndex % tr.shamisen.length;
        const isQuarter = idx % 2 === 0;
        const beatInBar = (idx / 2) % 4;
        const t = Math.max(now + 0.004, stepTime);

        // Thunderous Taiko Drum Heartbeat!
        if (isQuarter) {
          this._playTaiko(t, beatInBar === 0 ? 0.42 : beatInBar === 2 ? 0.34 : 0.22, beatInBar === 0 ? 115 : 138);
          if (beatInBar === 1 || beatInBar === 3) {
            this._playHyoshigiClap(t, 0.16 + this.phaseLevel * 0.02);
          }
        } else if (this.phaseLevel >= 2 || this.comboTier >= 1) {
          // Brisk festival taiko rim-click on offbeats as forge heats up!
          this._playTaikoRim(t, this.phaseLevel >= 3 ? 0.16 : 0.10);
        }

        // Sharp Plucked Japanese Shamisen Melody!
        const sn = tr.shamisen[idx];
        if (sn && NOTE[sn]) {
          this._playShamisen(NOTE[sn], t, stepDur * 1.4, 0.23, this.musicGain);
          if (this.comboTier >= 2) {
            this._playShamisen(NOTE[sn] * 2, t + 0.01, stepDur * 0.85, 0.07, this.musicGain);
          }
        }

        // Deep Resonance Shamisen / Odaiko Bassline
        const bn = tr.bass[idx];
        if (bn && NOTE[bn]) {
          this._playDeepBass(NOTE[bn], t, stepDur * 1.65, 0.28, this.musicGain);
        }
      }
      this.nextStepIndex++;
    }
  }

  // ---- Instruments ----
  _playTaiko(t, vol, startHz = 125) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(startHz, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.20);
  }

  _playTaikoRim(t, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(2400, t);
    f.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    src.start(t);
    src.stop(t + 0.06);
  }

  _playHyoshigiClap(t, vol) {
    // Crisp Japanese wooden clappers (iconic samurai theater percussive snap!)
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1680, t);
    o.frequency.exponentialRampToValueAtTime(1120, t + 0.032);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.055);
  }

  _playShamisen(freq, t, dur, vol, dest) {
    // Twangy percussive sawtooth-through-pluck-filter shamisen tone!
    const o = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, t);
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq * 6.5, t);
    f.frequency.exponentialRampToValueAtTime(freq * 1.6, t + Math.min(dur, 0.16));
    f.Q.value = 2.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  _playDeepBass(freq, t, dur, vol, dest) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  _playMetallicRing(freq, t, dur, vol) {
    // Authentic forged anvil / tempered steel ring (fundamental + 2.76x metallic bar overtone!)
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();

    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2.756, t);

    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(vol, t + 0.003);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(vol * 0.42, t + 0.002);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);

    o1.connect(g1);
    o2.connect(g2);
    g1.connect(this.sfxGain);
    g2.connect(this.sfxGain);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.03);
    o2.stop(t + dur * 0.5 + 0.03);
  }

  // ---- Interactive Physical Forge SFX ----
  playUiClick() {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._playMetallicRing(1180, t, 0.14, 0.16);
  }

  playTrackPreview(id) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const tr = TRACKS[id] || TRACKS.ember;
    const t = this.ctx.currentTime;
    const notes = tr.shamisen.filter(Boolean).slice(0, 4);
    notes.forEach((n, i) => {
      if (NOTE[n]) this._playShamisen(NOTE[n], t + i * 0.085, 0.24, 0.24, this.sfxGain);
    });
  }

  // Master Blacksmith's Call Cue on the upbeat!
  playMasterCue(type = 'strike') {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    if (type === 'swipe') {
      // Crisp whetstone steel scrape cue
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const f = this.ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(2200, t);
        f.frequency.exponentialRampToValueAtTime(4800, t + 0.12);
        f.Q.value = 4.0;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        src.connect(f);
        f.connect(g);
        g.connect(this.sfxGain);
        src.start(t);
        src.stop(t + 0.16);
      }
      this._playMetallicRing(1480, t, 0.12, 0.12);
    } else if (type === 'quench') {
      this._playMetallicRing(880, t, 0.18, 0.14);
      this._playMetallicRing(1174, t + 0.06, 0.22, 0.14);
    } else {
      // Iconic small blacksmith tongs-tap ("tink!") telling you where to strike!
      this._playMetallicRing(1760, t, 0.09, 0.11);
    }
  }

  // HEAVY, RINGING, VISCERAL ANVIL HAMMER STRIKE!
  playAnvilStrike(grade = 'PERFECT', combo = 1) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const pitch = YO_SCALE[Math.min(Math.max(combo - 1, 0), YO_SCALE.length - 1)];

    // 1. Heavy iron mass impact punch (physical weight!)
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(165, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.085);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(grade === 'PERFECT' ? 0.42 : 0.28, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g);
    g.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.14);

    // 2. Singing forged anvil bell tuned to Japanese Yo scale!
    if (grade === 'PERFECT') {
      this._playMetallicRing(pitch, t, 0.56, 0.34);
      this._playMetallicRing(pitch * 1.5, t + 0.022, 0.48, 0.20);
      // White-hot spark crackle burst
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const f = this.ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.setValueAtTime(4200, t);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.linearRampToValueAtTime(0.18, t + 0.005);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
        src.connect(f);
        f.connect(ng);
        ng.connect(this.sfxGain);
        src.start(t);
        src.stop(t + 0.15);
      }
    } else if (grade === 'GREAT') {
      this._playMetallicRing(pitch, t, 0.42, 0.26);
    } else {
      this._playMetallicRing(pitch * 0.85, t, 0.26, 0.20);
    }
  }

  // RAZOR-SHARP HORIZONTAL EDGE-SHEAR SWIPE ("SHING—!!")
  playEdgeSwipe(grade = 'PERFECT', combo = 1) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const base = YO_SCALE[Math.min(Math.max(combo, 0), YO_SCALE.length - 1)];

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(1400, t);
      f.frequency.exponentialRampToValueAtTime(6800, t + 0.22);
      f.Q.value = 3.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      src.connect(f);
      f.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.28);
    }

    // Gleaming ascending katana steel ring!
    this._playMetallicRing(base * 1.5, t, 0.52, grade === 'PERFECT' ? 0.30 : 0.22);
    this._playMetallicRing(base * 2.0, t + 0.04, 0.58, grade === 'PERFECT' ? 0.24 : 0.15);
  }

  // ROARING WATER-TROUGH STEAM QUENCH ("FSHHHHHHH—")
  startQuenchHiss() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    this.stopQuenchHiss();
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1800, t);
    f.frequency.exponentialRampToValueAtTime(4200, t + 0.75);
    f.Q.value = 0.9;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.06);

    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    this.quenchNode = { src, gain: g };
  }

  stopQuenchHiss() {
    if (!this.quenchNode || !this.ctx) return;
    const { src, gain } = this.quenchNode;
    this.quenchNode = null;
    try {
      const t = this.ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0.0001, t, 0.03);
      src.stop(t + 0.14);
    } catch (_) {}
  }

  playQuenchRelease(grade = 'PERFECT') {
    this.stopQuenchHiss();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // Crystal-clear tempered blade resonance chord!
    [NOTE.D5, NOTE.A5, NOTE.D6, NOTE.E6].forEach((f, i) => {
      this._playMetallicRing(f, t + i * 0.032, 0.72, grade === 'PERFECT' ? 0.26 : 0.18);
    });
  }

  // Heavy dull iron miss clank (instantly communicates denting the blade!)
  playClankMiss() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(215, t);
    o.frequency.exponentialRampToValueAtTime(78, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    o.connect(g);
    g.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.21);
  }

  playSwordReveal(isMasterwork = true) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    if (isMasterwork) {
      this._playTaiko(t, 0.48, 105);
      this.playEdgeSwipe('PERFECT', 5);
      [NOTE.D5, NOTE.E5, NOTE.A5, NOTE.D6, NOTE.E6].forEach((f, i) => {
        this._playShamisen(f, t + 0.14 + i * 0.07, 0.65, 0.25, this.sfxGain);
      });
    } else {
      // Hilarious solemn sad wooden clonk for forging a Bent Butter Knife!
      this._playHyoshigiClap(t, 0.25);
      this._playDeepBass(NOTE.E3, t + 0.14, 0.45, 0.26, this.sfxGain);
      this._playDeepBass(NOTE.D3, t + 0.38, 0.65, 0.26, this.sfxGain);
    }
  }
}
