/* Música de fundo: composição própria, tocada nota a nota com a Web Audio API. */

const MUSIC_BPM = 96; // sobe um pouco a cada nível
const MUSIC_BPM_STEP = 3;
const MUSIC_BPM_MAX = 126;
const MUSIC_LOOKAHEAD = 0.2; // segundos de notas agendadas com antecedência
const STEPS_PER_BAR = 8; // colcheias

// Um acorde por compasso: fundamental, terça, quinta e oitava (notas MIDI; 60 = dó central)
const MUSIC_CHORDS = [
    [60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67],
    [60, 64, 67, 72], [52, 55, 59, 64], [53, 57, 60, 65], [55, 59, 62, 67]
];
const MUSIC_ARPEGGIO = [0, 2, 1, 2, 3, 2, 1, 2];

// Melodia dos quatro últimos compassos: [passo, nota, duração em passos]
const MUSIC_MELODY = [
    [32, 76, 3], [35, 79, 1], [36, 81, 2], [38, 79, 2],
    [40, 76, 4], [44, 74, 2], [46, 71, 2],
    [48, 72, 3], [51, 74, 1], [52, 76, 2], [54, 81, 2],
    [56, 79, 4], [60, 74, 4]
];

const music = {
    step: 0,
    nextTime: 0,
    isPlaying: false,

    // Chamado a cada quadro: agenda as próximas notas ou silencia
    update() {
        const { ctx } = sound;
        if (!ctx) return;
        const shouldPlay = this.shouldPlay();
        if (shouldPlay !== this.isPlaying) {
            this.isPlaying = shouldPlay;
            sound.applyVolumes();
        }
        if (!shouldPlay) return;

        const bpm = Math.min(MUSIC_BPM_MAX, MUSIC_BPM + (game.level - 1) * MUSIC_BPM_STEP);
        const stepDuration = 60 / bpm / 2;
        if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.05;
        while (this.nextTime < ctx.currentTime + MUSIC_LOOKAHEAD) {
            this.playStep(this.step, this.nextTime, stepDuration);
            this.nextTime += stepDuration;
            this.step = (this.step + 1) % (MUSIC_CHORDS.length * STEPS_PER_BAR);
        }
    },

    // Durante a partida, ou no painel de som, para ouvir o ajuste
    shouldPlay() {
        if (!sound.enabled || sound.volumes.music === 0) return false;
        return game.status === STATE.PLAYING || game.status === STATE.RESOLVING
            || document.getElementById('soundDialog').open;
    },

    playStep(step, time, stepDuration) {
        const chord = MUSIC_CHORDS[Math.floor(step / STEPS_PER_BAR)];
        const beat = step % STEPS_PER_BAR;
        this.playNote(chord[MUSIC_ARPEGGIO[beat]], 'triangle', time, stepDuration * 1.6, 0.16);
        if (beat === 0 || beat === 4) this.playNote(chord[0] - 12, 'sine', time, stepDuration * 3.5, 0.3);
        for (const [start, note, length] of MUSIC_MELODY) {
            if (start === step) this.playNote(note, 'sine', time, stepDuration * length, 0.17);
        }
    },

    playNote(note, type, time, duration, volume) {
        const { ctx, outputs } = sound;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
        // Entrada suave, para não estalar
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(volume, time + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        osc.connect(gain).connect(outputs.music);
        osc.start(time);
        osc.stop(time + duration);
    }
};

/* --------------------------------------------------------------------------
   PAINEL DE SOM
   -------------------------------------------------------------------------- */

// Pausa a partida e a retoma ao fechar
function openSoundPanel() {
    sound.init();
    resumeOnClose = game.status === STATE.PLAYING || game.status === STATE.RESOLVING;
    if (game.status === STATE.PLAYING) togglePause();
    document.getElementById('soundDialog').showModal();
    markMenuOpened();
}

function renderSoundPanel() {
    document.getElementById('soundIcon').setAttribute('href', sound.enabled ? '#i-sound' : '#i-mute');
    document.getElementById('soundMute').checked = !sound.enabled;
    for (const name of Object.keys(sound.volumes)) {
        document.getElementById(`${name}Volume`).value = sound.volumes[name];
        document.getElementById(`${name}Value`).textContent = `${sound.volumes[name]}%`;
    }
}

function setupSoundPanel() {
    for (const name of Object.keys(sound.volumes)) {
        const slider = document.getElementById(`${name}Volume`);
        slider.addEventListener('input', () => {
            sound.volumes[name] = Number(slider.value);
            sound.enabled = true; // mexer no volume tira do mudo
            saveSound();
        });
    }
    // Ao soltar o controle, um exemplo do volume dos efeitos
    document.getElementById('effectsVolume').addEventListener('change', () => sound.reaction());
    document.getElementById('soundMute').addEventListener('change', toggleSound);

    document.getElementById('soundDialog').addEventListener('close', () => {
        if (resumeOnClose && game.status === STATE.PAUSED) togglePause();
        resumeOnClose = false;
    });
    renderSoundPanel();
}

function toggleSound() {
    sound.enabled = !sound.enabled;
    saveSound();
}

function saveSound() {
    sound.applyVolumes();
    renderSoundPanel();
    writeStorage('sound', JSON.stringify({ enabled: sound.enabled, ...sound.volumes }));
}
