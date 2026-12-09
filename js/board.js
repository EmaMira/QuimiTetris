/* Regras do tabuleiro: colisão, gravidade e linhas. Funções puras, sem tela nem som. */

function canPlace(board, piece, offX = 0, offY = 0, blocks = piece.blocks) {
    return blocks.every(b => {
        const x = piece.x + b.dx + offX;
        const y = piece.y + b.dy + offY;
        return x >= 0 && x < COLS && y >= 0 && y < ROWS && board[y][x] === null;
    });
}

function placePiece(board, piece) {
    for (const b of piece.blocks) {
        board[piece.y + b.dy][piece.x + b.dx] = b.el;
    }
}

// Derruba os átomos soltos e devolve quantas linhas cada um desceu
function applyGravity(board) {
    const falls = new Map();
    for (let c = 0; c < COLS; c++) {
        let writeRow = ROWS - 1;
        for (let r = ROWS - 1; r >= 0; r--) {
            const el = board[r][c];
            if (el === null) continue;
            board[r][c] = null;
            board[writeRow][c] = el;
            if (writeRow !== r) falls.set(`${writeRow},${c}`, writeRow - r);
            writeRow--;
        }
    }
    return falls;
}

// Onde cada átomo da peça vai parar, já considerando a gravidade individual
function getLandingCells(board, piece) {
    const taken = new Set();
    const fromBottom = [...piece.blocks].sort((a, b) => b.dy - a.dy);
    return fromBottom.map(b => {
        const c = piece.x + b.dx;
        let r = piece.y + b.dy;
        while (r + 1 < ROWS && board[r + 1][c] === null && !taken.has(`${r + 1},${c}`)) r++;
        taken.add(`${r},${c}`);
        return { r, c, el: b.el };
    });
}

function getFullRows(board) {
    const full = [];
    for (let r = 0; r < ROWS; r++) {
        if (board[r].every(cell => cell !== null)) full.push(r);
    }
    return full;
}

function clearCells(board, cells) {
    for (const { r, c } of cells) board[r][c] = null;
}

// Gases nobres que podem ser liberados: só os que estão em linhas completas
function getNobleCellsInRows(board, rows) {
    return cellsOfRows(rows).filter(({ r, c }) => ELEMENTS[board[r][c]].noble);
}

function cellsOfRows(rows) {
    return rows.flatMap(r => Array.from({ length: COLS }, (_, c) => ({ r, c })));
}
