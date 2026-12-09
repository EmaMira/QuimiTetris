/* Sons sintetizados com a Web Audio API (sem arquivos de áudio). */

// ============================================================================
// ÁUDIO SINTETIZADO (WEB AUDIO API)
// ============================================================================
class SoundManager {
    constructor() {
        const saved = this.loadSettings();
        this.enabled = saved.enabled !== false;
        this.volumes = { music: saved.music ?? 50, effects: saved.effects ?? 80 }; // de 0 a 100
        this.ctx = null;
        this.outputs = null; // um controle de volume por canal
    }
    loadSettings() {
        try {
            return JSON.parse(readStorage('sound')) || {};
        } catch {
            return {};
        }
    }
    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
                this.outputs = { music: this.ctx.createGain(), effects: this.ctx.createGain() };
                for (const output of Object.values(this.outputs)) {
                    output.gain.value = 0;
                    output.connect(this.ctx.destination);
                }
                this.applyVolumes();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    }
    applyVolumes() {
        if (!this.ctx) return;
        for (const [name, output] of Object.entries(this.outputs)) {
            const maxGain = name === 'music' ? 0.9 : 1.5; // a soma dos dois não distorce
            const isSilent = !this.enabled || (name === 'music' && !music.isPlaying);
            // Ao quadrado, pois o ouvido percebe melhor assim a metade do volume
            const target = isSilent ? 0 : maxGain * (this.volumes[name] / 100) ** 2;
            const fade = name === 'music' ? 0.08 : 0.005;
            output.gain.cancelScheduledValues(this.ctx.currentTime);
            output.gain.setTargetAtTime(target, this.ctx.currentTime, fade);
        }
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
        gain.connect(this.outputs.effects);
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
        osc.connect(filter).connect(gain).connect(this.outputs.effects);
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
