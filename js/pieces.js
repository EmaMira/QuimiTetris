/* Sorteio das peças e movimentos do jogador. */

const DOMINO_CHANCE = 0.75;
const REROLL_EQUAL_CHANCE = 0.65; // evita dominós com dois átomos iguais

// Deslocamentos tentados quando o giro não cabe: lados, baixo (teto) e cima (chão)
const ROTATION_KICKS = [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]];

function pickRandomElement(excludeNoble = false) {
    const keys = Object.keys(ELEMENTS).filter(k => !excludeNoble || !ELEMENTS[k].noble);
    const total = keys.reduce((acc, k) => acc + ELEMENTS[k].weight, 0);
    let r = Math.random() * total;
    for (const k of keys) {
        if (r < ELEMENTS[k].weight) return k;
        r -= ELEMENTS[k].weight;
    }
    return 'H';
}

function createPiece() {
    const el1 = pickRandomElement();
    const middle = Math.floor(COLS / 2);

    if (Math.random() >= DOMINO_CHANCE) {
        return { x: middle, y: 0, blocks: [{ dx: 0, dy: 0, el: el1 }] };
    }

    let el2 = pickRandomElement(ELEMENTS[el1].noble);
    if (el1 === el2 && Math.random() < REROLL_EQUAL_CHANCE) {
        el2 = pickRandomElement(true);
    }
    return {
        x: middle - 1,
        y: 0,
        blocks: [
            { dx: 0, dy: 0, el: el1 },
            { dx: 1, dy: 0, el: el2 }
        ]
    };
}

function movePiece(dx, dy) {
    const piece = game.activePiece;
    if (game.status !== STATE.PLAYING || !piece) return false;
    if (!canPlace(game.board, piece, dx, dy)) return false;
    piece.x += dx;
    piece.y += dy;
    if (dx !== 0) sound.move();
    return true;
}

function rotatePiece() {
    const piece = game.activePiece;
    if (game.status !== STATE.PLAYING || !piece || piece.blocks.length < 2) return;
    const rotated = piece.blocks.map(b => ({ dx: -b.dy, dy: b.dx, el: b.el }));
    for (const [kx, ky] of ROTATION_KICKS) {
        if (canPlace(game.board, piece, kx, ky, rotated)) {
            piece.x += kx;
            piece.y += ky;
            piece.blocks = rotated;
            sound.rotate();
            return;
        }
    }
}

function softDrop() {
    if (!movePiece(0, 1)) return;
    game.score += 1;
    game.dropCounter = 0;
    updateHUD();
}

function hardDrop() {
    const piece = game.activePiece;
    if (game.status !== STATE.PLAYING || !piece) return;
    while (canPlace(game.board, piece, 0, 1)) {
        piece.y++;
        game.score++;
    }
    sound.drop();
    lockAndEvaluate();
}
