/* Recorde do jogador: melhor pontuação e maior nível, guardados no navegador. */

const record = loadRecord();
let scoreToBeat = record.score; // recorde no início da partida

function loadRecord() {
    const [score, level] = (readStorage('record') || '').split(',').map(Number);
    return { score: score || 0, level: level || 1 };
}

// Pode ser chamada a qualquer momento da partida: só guarda o que melhorou
function saveRecord() {
    if (tutorial.active) return;
    if (game.score <= record.score && game.level <= record.level) return;
    record.score = Math.max(record.score, game.score);
    record.level = Math.max(record.level, game.level);
    writeStorage('record', `${record.score},${record.level}`);
    renderRecord();
}

function isNewRecord() {
    return game.score > scoreToBeat;
}

function renderRecord() {
    const score = record.score.toLocaleString('pt-BR');
    const recordEl = document.getElementById('recordVal');
    recordEl.hidden = record.score === 0;
    recordEl.textContent = `Recorde: ${score}`;
    document.getElementById('overlayRecord').textContent = `Recorde: ${score} pontos, nível ${record.level}`;
}

function setupRecord() {
    renderRecord();
    document.getElementById('overlayRecord').hidden = record.score === 0;
    window.addEventListener('pagehide', saveRecord);
}
