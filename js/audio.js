/* Sons sintetizados com a Web Audio API (sem arquivos de áudio). */

// ============================================================================
// ÁUDIO SINTETIZADO (WEB AUDIO API)
// ============================================================================
class SoundManager {
    constructor() {
        this.enabled = true;
        this.ctx = null;
    }
    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    }
    beep(freq, type, dur, vol = 0.1, delay = 0) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        const t = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + dur);
    }
    move() { this.beep(320, 'sine', 0.04, 0.05); }
    rotate() { this.beep(480, 'triangle', 0.07, 0.07); }
    drop() { this.beep(180, 'sine', 0.1, 0.12); }
    reaction(combo = 1) {
        const f = 440 + (combo - 1) * 90;
        this.beep(f, 'triangle', 0.16, 0.12, 0);
        this.beep(f * 1.25, 'sine', 0.2, 0.12, 0.07);
        this.beep(f * 1.5, 'triangle', 0.28, 0.14, 0.14);
    }
    lineClear() {
        this.beep(392, 'sine', 0.14, 0.11, 0);
        this.beep(523, 'sine', 0.14, 0.11, 0.08);
        this.beep(659, 'sine', 0.28, 0.13, 0.16);
    }
    // Som grave e tremido, que desce de tom
    fart(delay = 0) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        const t = this.ctx.currentTime + delay;
        const duration = 1.1;
        const osc = this.ctx.createOscillator();
        const flutter = this.ctx.createOscillator();
        const flutterDepth = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, t);
        osc.frequency.linearRampToValueAtTime(150, t + 0.15);
        osc.frequency.exponentialRampToValueAtTime(55, t + duration);
        flutter.type = 'square';
        flutter.frequency.setValueAtTime(32, t);
        flutter.frequency.linearRampToValueAtTime(14, t + duration);
        flutterDepth.gain.value = 22;
        filter.type = 'lowpass';
        filter.frequency.value = 650;
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.setValueAtTime(0.3, t + duration * 0.6);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

        flutter.connect(flutterDepth).connect(osc.frequency);
        osc.connect(filter).connect(gain).connect(this.ctx.destination);
        for (const node of [osc, flutter]) {
            node.start(t);
            node.stop(t + duration);
        }
    }
    levelUp() {
        [523, 659, 784, 1047].forEach((freq, i) => this.beep(freq, 'triangle', 0.22, 0.11, i * 0.09));
    }
    hurt() {
        this.beep(220, 'sawtooth', 0.22, 0.12, 0);
        this.beep(165, 'sawtooth', 0.3, 0.12, 0.14);
    }
}

const sound = new SoundManager();
