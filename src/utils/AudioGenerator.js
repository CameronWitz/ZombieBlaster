/**
 * Audio Generator
 * 
 * Generates procedural sound effects using the Web Audio API.
 * This allows us to have placeholder sounds without needing audio files.
 * 
 * Replace these with real audio files for production!
 */

export class AudioGenerator {
  constructor(scene) {
    this.scene = scene;
    this.audioContext = null;
    this.initialized = false;
    
    // Try to initialize audio context
    this.init();
  }
  
  /**
   * Initialize the Web Audio API context
   * Must be called after user interaction (browser requirement)
   */
  init() {
    try {
      // Create audio context (with fallback for older browsers)
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioContext = new AudioContext();
        this.initialized = true;
      }
    } catch (e) {
      console.warn('Web Audio API not available:', e);
    }
  }
  
  /**
   * Resume audio context (required after user interaction)
   */
  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
  
  /**
   * Play a gunshot sound
   * Creates a short, punchy noise burst
   */
  playGunshot() {
    if (!this.initialized || !this.audioContext) return;
    this.resume();
    
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    
    // Create noise for the "bang"
    const noiseBuffer = this.createNoiseBuffer(0.1);
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    
    // Filter to shape the sound
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3000, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 0.1);
    
    // Envelope for quick decay
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.5, now);
    envelope.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    // Add a low "thump"
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.1);
    
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.3, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    // Connect noise path
    noise.connect(filter);
    filter.connect(envelope);
    envelope.connect(ctx.destination);
    
    // Connect oscillator path
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    
    // Play
    noise.start(now);
    noise.stop(now + 0.15);
    osc.start(now);
    osc.stop(now + 0.15);
  }
  
  /**
   * Play a reload sound
   * Mechanical click/clack
   */
  playReload() {
    if (!this.initialized || !this.audioContext) return;
    this.resume();
    
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    
    // Click sound
    const clickBuffer = this.createNoiseBuffer(0.02);
    const click = ctx.createBufferSource();
    click.buffer = clickBuffer;
    
    const clickFilter = ctx.createBiquadFilter();
    clickFilter.type = 'highpass';
    clickFilter.frequency.value = 2000;
    
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.2, now);
    clickGain.gain.exponentialRampToValueAtTime(0.01, now + 0.02);
    
    click.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(ctx.destination);
    
    // Clack sound (delayed)
    const clackBuffer = this.createNoiseBuffer(0.03);
    const clack = ctx.createBufferSource();
    clack.buffer = clackBuffer;
    
    const clackFilter = ctx.createBiquadFilter();
    clackFilter.type = 'bandpass';
    clackFilter.frequency.value = 1500;
    
    const clackGain = ctx.createGain();
    clackGain.gain.setValueAtTime(0.3, now + 0.15);
    clackGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    
    clack.connect(clackFilter);
    clackFilter.connect(clackGain);
    clackGain.connect(ctx.destination);
    
    click.start(now);
    click.stop(now + 0.05);
    clack.start(now + 0.15);
    clack.stop(now + 0.25);
  }
  
  /**
   * Play a zombie hit sound (groan + thud)
   */
  playZombieHit() {
    if (!this.initialized || !this.audioContext) return;
    this.resume();
    
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    
    // Thud sound
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.15);
    
    // Add a short groan
    this.playZombieGroan(0.15, 0.3);
  }
  
  /**
   * Play a zombie groan sound
   * @param {number} duration - Duration in seconds
   * @param {number} volume - Volume 0-1
   */
  playZombieGroan(duration = 0.3, volume = 0.2) {
    if (!this.initialized || !this.audioContext) return;
    this.resume();
    
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    
    // Low growling oscillator
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(80 + Math.random() * 30, now);
    osc1.frequency.linearRampToValueAtTime(60 + Math.random() * 20, now + duration);
    
    // Second oscillator for thickness
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(90 + Math.random() * 20, now);
    osc2.frequency.linearRampToValueAtTime(70 + Math.random() * 15, now + duration);
    
    // Noise for breathiness
    const noiseBuffer = this.createNoiseBuffer(duration);
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    
    // Filter the noise to sound more vocal
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 800;
    noiseFilter.Q.value = 2;
    
    // Mix gains
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(volume * 0.5, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(volume * 0.3, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    // Low pass everything for muffled zombie sound
    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 1200;
    
    // Connect oscillators
    osc1.connect(oscGain);
    osc2.connect(oscGain);
    oscGain.connect(masterFilter);
    
    // Connect noise
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterFilter);
    
    masterFilter.connect(ctx.destination);
    
    // Play
    osc1.start(now);
    osc1.stop(now + duration);
    osc2.start(now);
    osc2.stop(now + duration);
    noise.start(now);
    noise.stop(now + duration);
  }
  
  /**
   * Play an ambient zombie moan (longer, quieter)
   */
  playZombieMoan() {
    if (!this.initialized || !this.audioContext) return;
    
    // Random chance to skip (don't moan every time)
    if (Math.random() > 0.4) return;
    
    // Play a longer, quieter groan
    const duration = 0.4 + Math.random() * 0.3;
    const volume = 0.08 + Math.random() * 0.07;
    this.playZombieGroan(duration, volume);
  }
  
  /**
   * Play empty gun click
   */
  playEmptyClick() {
    if (!this.initialized || !this.audioContext) return;
    this.resume();
    
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 1200;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.02);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.03);
  }
  
  /**
   * Play arcade coin/kill sound - satisfying cha-ching!
   */
  playArcadeKill() {
    if (!this.initialized || !this.audioContext) return;
    this.resume();
    
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    
    // High pitched "ding" 
    const ding = ctx.createOscillator();
    ding.type = 'sine';
    ding.frequency.setValueAtTime(1800, now);
    ding.frequency.exponentialRampToValueAtTime(2400, now + 0.05);
    
    const dingGain = ctx.createGain();
    dingGain.gain.setValueAtTime(0.3, now);
    dingGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    ding.connect(dingGain);
    dingGain.connect(ctx.destination);
    
    // Second harmonic for richness
    const ding2 = ctx.createOscillator();
    ding2.type = 'sine';
    ding2.frequency.setValueAtTime(2400, now);
    ding2.frequency.exponentialRampToValueAtTime(3200, now + 0.05);
    
    const ding2Gain = ctx.createGain();
    ding2Gain.gain.setValueAtTime(0.15, now);
    ding2Gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    ding2.connect(ding2Gain);
    ding2Gain.connect(ctx.destination);
    
    // Little sparkle noise
    const noiseBuffer = this.createNoiseBuffer(0.08);
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 4000;
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.05, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    
    ding.start(now);
    ding.stop(now + 0.2);
    ding2.start(now);
    ding2.stop(now + 0.15);
    noise.start(now);
    noise.stop(now + 0.1);
  }
  
  /**
   * Play ammo pickup sound
   */
  playAmmoPickup() {
    if (!this.initialized || !this.audioContext) return;
    this.resume();
    
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    
    // Rising "bloop" sound
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.2);
  }
  
  /**
   * Create a buffer of white noise
   * 
   * @param {number} duration - Duration in seconds
   * @returns {AudioBuffer}
   */
  createNoiseBuffer(duration) {
    const sampleRate = this.audioContext.sampleRate;
    const bufferSize = sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    return buffer;
  }
}

export default AudioGenerator;
