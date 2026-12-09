/* Configurações da partida e estado compartilhado entre os arquivos. */

const COLS = 10;
const ROWS = 16;
const CELL_SIZE = 30;
const BOARD_WIDTH = COLS * CELL_SIZE;
const BOARD_HEIGHT = ROWS * CELL_SIZE;

const MAX_CHANCES = 3;
const MISSION_POINTS = 500; // bônus por missão, multiplicado pelo nível
const NOBLE_POINTS = 100; // por gás nobre liberado em uma linha completa

// Tempo (ms) entre cada descida automática da peça
const DROP_INTERVAL_START = 850;
const DROP_INTERVAL_MIN = 240;
const DROP_INTERVAL_STEP = 70;

// Duração (ms) do destaque das reações e da pausa após a gravidade
const HIGHLIGHT_MS = 550;
const SETTLE_MS = 180;

// Controles (ms): espera e ritmo ao segurar uma direção, descida rápida,
// e tempo para ajustar a peça depois que ela encosta no fundo
const HOLD_DELAY = 160;
const HOLD_REPEAT = 45;
const SOFT_DROP_INTERVAL = 45;
const LOCK_DELAY = 450;
const MAX_LOCK_RESETS = 12;

const STATE = {
    START: 'START',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    RESOLVING: 'RESOLVING', // reações em andamento, sem controle do jogador
    GAMEOVER: 'GAMEOVER'
};

const game = {
    status: STATE.START,
    mode: 'completo', // assunto da partida (ver modes.js)
    runId: 0, // muda a cada partida; permite cancelar reações da partida anterior
    board: createEmptyBoard(),
    activePiece: null,
    nextPiece: null,
    reactions: [], // substâncias reagindo agora (para o desenho)
    highlightedCells: new Set(),
    popups: [],
    particles: [],
    falls: new Map(), // átomos caindo: 'linha,coluna' -> linhas percorridas
    fallStart: 0,
    score: 0,
    level: 1,
    mission: null,
    missionProgress: 0,
    substances: 0,
    formed: {}, // quantas vezes cada receita foi formada, por id
    quizUsed: false, // a chance extra do quiz só vale uma vez por partida
    reactionStart: 0,
    chances: MAX_CHANCES,
    elapsedMs: 0,
    dropCounter: 0,
    dropInterval: DROP_INTERVAL_START,
    lockTimer: 0,
    lockResets: 0
};

function resetGameState() {
    game.runId++;
    setLevel(1); // antes das peças, pois define os elementos sorteados
    game.board = createEmptyBoard();
    game.activePiece = createPiece();
    game.nextPiece = createPiece();
    game.reactions = [];
    game.highlightedCells.clear();
    game.popups = [];
    game.particles = [];
    game.falls.clear();
    game.score = 0;
    game.substances = 0;
    game.formed = {};
    game.quizUsed = false;
    game.chances = MAX_CHANCES;
    game.elapsedMs = 0;
    resetLock();
}

function resetLock() {
    game.dropCounter = 0;
    game.lockTimer = 0;
    game.lockResets = 0;
}

function createEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}
