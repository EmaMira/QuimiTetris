/* Sorteio das peças e movimentos do jogador. */

const DOMINO_CHANCE = 0.75;
const REROLL_EQUAL_CHANCE = 0.65; // evita dominós com dois átomos iguais

// Deslocamentos tentados quando o giro não cabe: lados e cima (chão)
const ROTATION_KICKS = [[0, 0], [-1, 0], [1, 0], [0, -1]];

function pickRandomElement(excludeNoble = false) {
    const keys = getUnlockedElements(game.level).filter(k => !excludeNoble || !ELEMENTS[k].noble);
    const total = keys.reduce((acc, k) => acc + getElementWeight(k), 0);
    let r = Math.random() * total;
    for (const k of keys) {
        if (r < getElementWeight(k)) return k;
        r -= getElementWeight(k);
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
    delayLock();
    if (dx !== 0) sound.move();
    return true;
}

// direction: 1 = horário, -1 = anti-horário
function rotatePiece(direction = 1) {
    const piece = game.activePiece;
    if (game.status !== STATE.PLAYING || !piece || piece.blocks.length < 2) return;

    // Gira e realinha ao canto, para a peça não "andar" a cada giro
    const turned = piece.blocks.map(b => ({ dx: -b.dy * direction, dy: b.dx * direction, el: b.el }));
    const minX = Math.min(...turned.map(b => b.dx));
    const minY = Math.min(...turned.map(b => b.dy));
    const rotated = turned.map(b => ({ dx: b.dx - minX, dy: b.dy - minY, el: b.el }));

    for (const [kx, ky] of ROTATION_KICKS) {
        if (!canPlace(game.board, piece, kx, ky, rotated)) continue;
        piece.x += kx;
        piece.y += ky;
        piece.blocks = rotated;
        delayLock();
        sound.rotate();
        return;
    }
}

// Mover ou girar reinicia o tempo de encaixe, até um limite por peça
function delayLock() {
    if (game.lockResets >= MAX_LOCK_RESETS) return;
    if (game.lockTimer > 0) game.lockResets++;
    game.lockTimer = 0;
}

function softDrop() {
    game.dropCounter = 0;
    if (!movePiece(0, 1)) return;
    game.score += 1;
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

// Queda automática e encaixe, chamado a cada quadro
function updatePiece(deltaTime, isSoftDropping) {
    if (!canPlace(game.board, game.activePiece, 0, 1)) {
        game.lockTimer += deltaTime;
        if (game.lockTimer >= LOCK_DELAY) {
            sound.drop();
            lockAndEvaluate();
        }
        return;
    }
    game.dropCounter += deltaTime;
    if (isSoftDropping) {
        if (game.dropCounter >= SOFT_DROP_INTERVAL) softDrop();
    } else if (game.dropCounter >= game.dropInterval) {
        game.dropCounter = 0;
        movePiece(0, 1);
    }
}
