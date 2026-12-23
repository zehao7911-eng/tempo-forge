// ForgeAudio V2 — Cinematic Japanese Odaiko, Shime-Daiko, Koto/Shamisen, Shakuhachi Flute & Harmonic Forged Steel!
// Studio DynamicsCompressor + Timber Smithy-Hall Stereo Delay + Escalating 4-Phase Arrangement + Overdrive Layer!

const NOTE = {
  D2: 73.42, A2: 110.0, B2: 123.47,
  D3: 146.83, E3: 164.81, G3: 196.0, A3: 220.0, B3: 246.94,
  D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
  D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
  D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760.0
};

// Heroic Japanese Yo Pentatonic (D-E-G-A-B) for tuned singing anvil hits
const YO_SCALE = [NOTE.D5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.B5, NOTE.D6, NOTE.E6, NOTE.G6];

export const TRACK_LIST = ['ember', 'iron', 'dragon'];

export const TRACKS = {
  ember: {
    id: 'ember',
    label: 'EMBER PULSE',
    shortLabel: 'EMBER',
    bpm: 114,
    durationBeats: 84,
    scoreMult: 1.0,
    perfectWin: 0.092,
    greatWin: 0.17,
    goodWin: 0.25,
    next: 'iron',
    shamisen: [
      'D5', null, 'E5', 'G5', 'A5', null, 'G5', 'E5',
      'D5', 'E5', 'A4', 'B4', 'D5', null, 'A4', null,
      'G5', null, 'A5', 'B5', 'D6', null, 'B5', 'A5',
      'G5', 'E5', 'D5', 'E5', 'A4', null, 'B4', null
    ],
    kotoArp: [
      'D4', 'A4', 'D5', 'E5', 'A4', 'E5', 'G5', 'A5',
      'G4', 'D5', 'G5', 'A5', 'D4', 'A4', 'D5', 'A4',
      'G4', 'B4', 'D5', 'G5', 'A4', 'E5', 'A5', 'B5',
      'D4', 'A4', 'D5', 'E5', 'D5', 'A4', 'G4', 'E4'
    ],
    flute: [
      'A5', null, null, null, null, null, 'G5', null,
      'E5', null, null, null, 'D5', null, null, null,
      'D6', null, null, null, 'B5', null, 'A5', null,
      'G5', null, 'E5', null, 'D5', null, null, null
    ],
    bass: [
      'D2', null, null, 'D3', 'A2', null, null, 'A2',
      'G2', null, null, 'G3', 'D2', null, 'A2', null,
      'G2', null, null, 'G3', 'A2', null, 'B2', null,
      'D2', null, 'A2', null, 'D2', null, 'A2', null
    ]
  },
  iron: {
    id: 'iron',
    label: 'IRON DUET',
    shortLabel: 'IRON',
    bpm: 126,
    durationBeats: 92,
    scoreMult: 1.25,
    perfectWin: 0.084,
    greatWin: 0.155,
    goodWin: 0.23,
    next: 'dragon',
    shamisen: [
      'A5', 'G5', 'E5', null, 'D5', 'E5', 'G5', 'A5',
      'B5', null, 'A5', 'G5', 'E5', 'D5', 'E5', null,
      'D5', 'G5', 'A5', 'B5', 'D6', null, 'B5', 'A5',
      'B5', 'A5', 'G5', 'E5', 'D5', null, 'A4', 'B4'
    ],
    kotoArp: [
      'D4', 'A4', 'E5', 'A5', 'D4', 'A4', 'G5', 'E5',
      'G4', 'D5', 'G5', 'B5', 'A4', 'E5', 'A5', 'E5',
      'G4', 'D5', 'A5', 'B5', 'A4', 'E5', 'B5', 'D6',
      'D4', 'A4', 'D5', 'E5', 'A4', 'G4', 'E4', 'A4'
    ],
    flute: [
      'E6', null, null, null, 'D6', null, 'B5', null,
      'A5', null, null, null, 'G5', null, null, null,
      'A5', null, 'B5', null, 'D6', null, null, null,
      'E6', null, 'D6', null, 'A5', null, null, null
    ],
    bass: [
      'D2', null, 'A2', null, 'D2', null, 'A2', null,
      'G2', null, 'D3', null, 'A2', null, 'E3', null,
      'G2', null, 'B2', null, 'A2', null, 'E3', null,
      'D2', null, 'A2', null, 'D2', 'A2', 'D3', null
    ]
  },
  dragon: {
    id: 'dragon',
    label: 'DRAGON FORGE',
    shortLabel: 'DRAGON',
    bpm: 138,
    durationBeats: 100,
    scoreMult: 1.5,
    perfectWin: 0.078,
    greatWin: 0.145,
    goodWin: 0.21,
    next: 'ember',
    shamisen: [
      'D6', 'B5', 'A5', 'G5', 'A5', 'B5', 'D6', 'E6',
      'D6', 'B5', 'A5', 'G5', 'E5', 'G5', 'A5', null,
      'G5', 'A5', 'B5', 'D6', 'E6', null, 'D6', 'B5',
      'A5', 'G5', 'E5', 'G5', 'A5', 'B5', 'D6', null
    ],
    kotoArp: [
      'D5', 'A5', 'D6', 'A5', 'E5', 'B5', 'E6', 'B5',
      'G5', 'D6', 'B5', 'G5', 'A5', 'E6', 'D6', 'A5',
      'G5', 'B5', 'D6', 'G6', 'A5', 'D6', 'E6', 'A5',
      'D5', 'A5', 'B5', 'D6', 'E6', 'D6', 'A5', 'D5'
    ],
    flute: [
      'D6', null, null, 'E6', 'G6', null, null, null,
      'E6', null, 'D6', null, 'B5', null, 'A5', null,
      'D6', null, 'E6', null, 'G6', null, 'E6', null,
      'D6', null, null, null, 'A5', null, null, null
    ],
    bass: [
      'D2', 'D2', 'A2', null, 'D2', 'D2', 'A2', null,
      'G2', 'G2', 'D3', null, 'A2', 'A2', 'E3', null,
      'G2', 'G2', 'B2', null, 'A2', 'A2', 'B2', null,
      'D2', null, 'A2', 'D2', 'D2', 'A2', 'D3', null
    ]
  }
};

// Patch missing G2 safely into NOTE table
NOTE.G2 = 98.0;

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
    this.phaseLevel = 1;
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
    this.comboTier = combo >= 8 ? 2 : combo >= 4 ? 1 : 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.88;
      this.master.connect(this.ctx.destination);

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -12;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4.2;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.14;
      this.compressor.connect(this.master);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.42;
      this.musicGain.connect(this.compressor);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.94;
      this.sfxGain.connect(this.compressor);

      // Resonant wooden smithy-hall cathedral echo bus
      this.echoDelay = this.ctx.createDelay(0.45);
      this.echoDelay.delayTime.value = 0.132;
      this.echoFilter = this.ctx.createBiquadFilter();
      this.echoFilter.type = 'lowpass';
      this.echoFilter.frequency.value = 3400;
      this.echoFb = this.ctx.createGain();
      this.echoFb.gain.value = 0.22;
      this.echoWet = this.ctx.createGain();
      this.echoWet.gain.value = 0.28;

      this.sfxGain.connect(this.echoDelay);
      this.musicGain.connect(this.echoDelay);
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
    const len = Math.floor(sr * 1.4);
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
      this.master.gain.setTargetAtTime(muted ? 0 : 0.88, this.ctx.currentTime, 0.03);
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
    this.schedulerId = window.setInterval(() => this._schedule(), 22);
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

        // 1. Massive Chest-Thumping Odaiko War Drum + Shime-Daiko Rim Syncopation!
        if (isQuarter) {
          const isAccent = beatInBar === 0 || beatInBar === 2;
          this._playOdaiko(t, isAccent ? 0.54 : 0.30, beatInBar === 0 ? 118 : 142);
          if (beatInBar === 1 || beatInBar === 3) {
            this._playHyoshigiClap(t, 0.18 + this.phaseLevel * 0.025);
          }
        } else if (this.phaseLevel >= 2 || this.comboTier >= 1) {
          this._playTaikoRim(t, this.phaseLevel >= 3 ? 0.18 : 0.11);
          if (this.phaseLevel >= 3 && (idx % 4 === 3)) {
            this._playOdaiko(t, 0.24, 155);
          }
        }

        // 2. Flowing Plucked Japanese Koto Arpeggio Bed (enters Phase 2 or Forge Spirit!)
        const kn = tr.kotoArp[idx];
        if (kn && NOTE[kn] && (this.phaseLevel >= 2 || this.comboTier >= 1)) {
          this._playKoto(NOTE[kn], t, stepDur * 1.85, this.comboTier >= 2 ? 0.16 : 0.11);
        }

        // 3. Sharp Percussive Shamisen Lead!
        const sn = tr.shamisen[idx];
        if (sn && NOTE[sn]) {
          this._playShamisen(NOTE[sn], t, stepDur * 1.45, 0.24, this.musicGain);
          if (this.comboTier >= 2) {
            // Radiant octave sparkle during FORGE SPIRIT overdrive!
            this._playKoto(NOTE[sn] * 2, t + 0.008, stepDur * 1.2, 0.09);
          }
        }

        // 4. Atmospheric Breathy Shakuhachi Bamboo Flute Melody (soars in Phase 3 & 4!)
        const fn = tr.flute[idx];
        if (fn && NOTE[fn] && (this.phaseLevel >= 3 || this.comboTier >= 2)) {
          this._playShakuhachi(NOTE[fn], t, stepDur * 3.2, 0.13);
        }

        // 5. Deep Sub-Harmonic Taiko/Shamisen Bass
        const bn = tr.bass[idx];
        if (bn && NOTE[bn]) {
          this._playDeepBass(NOTE[bn], t, stepDur * 1.8, 0.34, this.musicGain);
        }
      }
      this.nextStepIndex++;
    }
  }

  // ---- Studio Instruments ----
  _playOdaiko(t, vol, startHz = 122) {
    // Sub-punch membrane + leather attack snap!
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(startHz, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.13);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.26);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(680, t);
      f.Q.value = 1.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(vol * 0.28, t + 0.003);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
      src.connect(f);
      f.connect(ng);
      ng.connect(this.musicGain);
      src.start(t);
      src.stop(t + 0.055);
    }
  }

  _playTaikoRim(t, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(2600, t);
    f.Q.value = 3.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    src.start(t);
    src.stop(t + 0.055);
  }

  _playHyoshigiClap(t, vol) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1780, t);
    o.frequency.exponentialRampToValueAtTime(1180, t + 0.03);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.058);
  }

  _playKoto(freq, t, dur, vol) {
    const o = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o2.type = 'sine';
    o.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2.003, t); // Silk-string shimmering detune
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq * 7, t);
    f.frequency.exponentialRampToValueAtTime(freq * 1.4, t + Math.min(dur, 0.25));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f);
    o2.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o2.start(t);
    o.stop(t + dur + 0.03);
    o2.stop(t + dur + 0.03);
  }

  _playShamisen(freq, t, dur, vol, dest) {
    const o = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, t);
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq * 6.8, t);
    f.frequency.exponentialRampToValueAtTime(freq * 1.5, t + Math.min(dur, 0.16));
    f.Q.value = 2.4;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  _playShakuhachi(freq, t, dur, vol) {
    // Expressive bamboo flute swell with subtle pitch bend & breathy air resonance!
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 0.96, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.11);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + dur + 0.04);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq * 2.0, t);
      bp.Q.value = 5.5;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(vol * 0.35, t + 0.08);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.8);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.musicGain);
      src.start(t);
      src.stop(t + dur + 0.04);
    }
  }

  _playDeepBass(freq, t, dur, vol, dest) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  _playMetallicRing(freq, t, dur, vol) {
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();

    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2.756, t);

    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(vol, t + 0.002);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(vol * 0.44, t + 0.002);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.48);

    o1.connect(g1);
    o2.connect(g2);
    g1.connect(this.sfxGain);
    g2.connect(this.sfxGain);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.03);
    o2.stop(t + dur * 0.52 + 0.03);
  }

  // ---- Interactive Physical Forge SFX ----
  playUiClick() {
    this.unlock();
    if (!this.ctx || this.muted) return;
    this._playMetallicRing(1180, this.ctx.currentTime, 0.14, 0.16);
  }

  playTrackPreview(id) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const tr = TRACKS[id] || TRACKS.ember;
    const t = this.ctx.currentTime;
    const notes = tr.shamisen.filter(Boolean).slice(0, 4);
    notes.forEach((n, i) => {
      if (NOTE[n]) this._playShamisen(NOTE[n], t + i * 0.08, 0.25, 0.24, this.sfxGain);
    });
  }

  playMasterCue(type = 'strike') {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    if (type === 'swipe') {
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const f = this.ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(2400, t);
        f.frequency.exponentialRampToValueAtTime(5200, t + 0.12);
        f.Q.value = 3.8;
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
      this._playMetallicRing(1560, t, 0.11, 0.11);
    } else if (type === 'quench') {
      this._playMetallicRing(880, t, 0.18, 0.14);
      this._playMetallicRing(1318, t + 0.055, 0.22, 0.14);
    } else {
      this._playMetallicRing(1760, t, 0.08, 0.10);
    }
  }

  // VISCERAL, HARMONIC, VELOCITY-LAYERED ANVIL HAMMER IMPACT!
  playAnvilStrike(grade = 'PERFECT', combo = 1) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const pitch = YO_SCALE[Math.min(Math.max(combo - 1, 0), YO_SCALE.length - 1)];

    // 1. Sub-chest iron mass crunch!
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(185, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.095);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(grade === 'PERFECT' ? 0.50 : 0.32, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g);
    g.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.16);

    // 2. Singing Forged Steel Harmonic Chord (makes player feel like the star instrument!)
    if (grade === 'PERFECT') {
      this._playMetallicRing(pitch, t, 0.64, 0.36);
      this._playMetallicRing(pitch * 1.5, t + 0.018, 0.52, 0.22);
      this._playMetallicRing(pitch * 2.0, t + 0.036, 0.42, 0.12);
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const f = this.ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.setValueAtTime(4600, t);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.linearRampToValueAtTime(0.22, t + 0.004);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        src.connect(f);
        f.connect(ng);
        ng.connect(this.sfxGain);
        src.start(t);
        src.stop(t + 0.16);
      }
    } else if (grade === 'GREAT') {
      this._playMetallicRing(pitch, t, 0.45, 0.28);
      this._playMetallicRing(pitch * 1.5, t + 0.02, 0.34, 0.12);
    } else {
      this._playMetallicRing(pitch * 0.85, t, 0.28, 0.20);
    }
  }

  // RAZOR KATANA EDGE-SHEAR SWIPE ("SHINGGG—!!")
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
      f.frequency.exponentialRampToValueAtTime(7600, t + 0.24);
      f.Q.value = 3.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.36, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      src.connect(f);
      f.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + 0.30);
    }

    this._playMetallicRing(base * 1.5, t, 0.56, grade === 'PERFECT' ? 0.32 : 0.24);
    this._playMetallicRing(base * 2.0, t + 0.038, 0.62, grade === 'PERFECT' ? 0.26 : 0.16);
  }

  startQuenchHiss() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    this.stopQuenchHiss();
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1600, t);
    f.frequency.exponentialRampToValueAtTime(4800, t + 0.80);
    f.Q.value = 0.85;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.05);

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
    // Huge triumphant Taiko + tempered crystalline Damascus chord!
    this._playOdaiko(t, 0.45, 110);
    [NOTE.D5, NOTE.A5, NOTE.D6, NOTE.E6].forEach((f, i) => {
      this._playMetallicRing(f, t + i * 0.028, 0.80, grade === 'PERFECT' ? 0.28 : 0.20);
    });
  }

  playClankMiss() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(210, t);
    o.frequency.exponentialRampToValueAtTime(72, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.006);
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
      this._playOdaiko(t, 0.56, 102);
      this.playEdgeSwipe('PERFECT', 6);
      [NOTE.D5, NOTE.E5, NOTE.A5, NOTE.D6, NOTE.E6].forEach((f, i) => {
        this._playShamisen(f, t + 0.12 + i * 0.068, 0.72, 0.26, this.sfxGain);
      });
    } else {
      this._playHyoshigiClap(t, 0.28);
      this._playDeepBass(NOTE.E3, t + 0.14, 0.46, 0.28, this.sfxGain);
      this._playDeepBass(NOTE.D3, t + 0.38, 0.68, 0.28, this.sfxGain);
    }
  }
}
