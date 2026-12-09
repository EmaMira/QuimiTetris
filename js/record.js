/* Recorde do jogador em cada assunto: melhor pontuação e maior nível, guardados no navegador. */

const records = {};
for (const id of Object.keys(MODES)) records[id] = loadRecord(id);
let scoreToBeat = 0; // recorde no início da partida

// O jogo completo usa a chave sem sufixo, de antes de existirem os assuntos
function getRecordKey(modeId) {
    return modeId === 'completo' ? 'record' : `record-${modeId}`;
}

function loadRecord(modeId) {
    const [score, level] = (readStorage(getRecordKey(modeId)) || '').split(',').map(Number);
    return { score: score || 0, level: level || 1 };
}

// Recorde do assunto da partida atual
function getRecord() {
    return records[game.mode];
}

// Pode ser chamada a qualquer momento da partida: só guarda o que melhorou
function saveRecord() {
    if (tutorial.active) return;
    const record = getRecord();
    if (game.score <= record.score && game.level <= record.level) return;
    record.score = Math.max(record.score, game.score);
    record.level = Math.max(record.level, game.level);
    writeStorage(getRecordKey(game.mode), `${record.score},${record.level}`);
    renderRecord();
}

function isNewRecord() {
    return game.score > scoreToBeat;
}

function renderRecord() {
    const recordEl = document.getElementById('recordVal');
    recordEl.hidden = getRecord().score === 0;
    recordEl.textContent = `Recorde: ${getRecord().score.toLocaleString('pt-BR')}`;

    // Na tela sobre o tabuleiro, o recorde é o do assunto escolhido para a próxima partida
    const next = records[selectedMode];
    const overlayEl = document.getElementById('overlayRecord');
    overlayEl.hidden = game.status !== STATE.START || next.score === 0;
    overlayEl.textContent = `Recorde: ${next.score.toLocaleString('pt-BR')} pontos, nível ${next.level}`;
}

function setupRecord() {
    renderRecord();
    window.addEventListener('pagehide', saveRecord);
}
