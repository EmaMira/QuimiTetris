/* Configurações da partida e estado compartilhado entre os arquivos. */

const COLS = 10;
const ROWS = 16;
const CELL_SIZE = 30;
const BOARD_WIDTH = COLS * CELL_SIZE;
const BOARD_HEIGHT = ROWS * CELL_SIZE;

const MAX_CHANCES = 3;
const SUBSTANCES_PER_LEVEL = 5;
const NOBLE_POINTS = 100; // por gás nobre liberado em uma linha completa
const MAX_COMBO = 4; // multiplicador máximo ao reagir várias substâncias juntas

// Tempo (ms) entre cada descida automática da peça
const DROP_INTERVAL_START = 850;
const DROP_INTERVAL_MIN = 240;
const DROP_INTERVAL_STEP = 70;

// Duração (ms) do destaque das reações e da pausa após a gravidade
const HIGHLIGHT_MS = 240;
const SETTLE_MS = 160;

const STATE = {
    START: 'START',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    RESOLVING: 'RESOLVING', // reações em andamento, sem controle do jogador
    GAMEOVER: 'GAMEOVER'
};

const game = {
    status: STATE.START,
    runId: 0, // muda a cada partida; permite cancelar reações da partida anterior
    board: createEmptyBoard(),
    activePiece: null,
    nextPiece: null,
    reactions: [], // substâncias prontas para reagir
    highlightedCells: new Set(),
    popups: [],
    score: 0,
    level: 1,
    substances: 0,
    chances: MAX_CHANCES,
    elapsedMs: 0,
    dropCounter: 0,
    dropInterval: DROP_INTERVAL_START
};

function resetGameState() {
    game.runId++;
    game.board = createEmptyBoard();
    game.activePiece = createPiece();
    game.nextPiece = createPiece();
    game.reactions = [];
    game.highlightedCells.clear();
    game.popups = [];
    game.score = 0;
    game.level = 1;
    game.substances = 0;
    game.chances = MAX_CHANCES;
    game.elapsedMs = 0;
    game.dropCounter = 0;
    game.dropInterval = DROP_INTERVAL_START;
}

function createEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}
