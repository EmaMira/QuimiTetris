/* Desenho no canvas: tabuleiro, peças e textos flutuantes. */

const canvas = document.getElementById('gameCanvas');
const ctx = setupCanvas(canvas, BOARD_WIDTH, BOARD_HEIGHT);
const nextCanvas = document.getElementById('nextCanvas');
const nextCtx = setupCanvas(nextCanvas, 96, 46);

// Aumenta a resolução interna para o desenho ficar nítido em telas de alta densidade
function setupCanvas(element, width, height) {
    const scale = Math.max(2, window.devicePixelRatio || 1);
    element.width = width * scale;
    element.height = height * scale;
    const context = element.getContext('2d');
    context.scale(scale, scale);
    return context;
}

function drawBoard(deltaTime) {
    ctx.clearRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    drawGrid();
    drawFixedAtoms();
    drawReadyReactions();
    drawActivePiece();
    drawPopups(deltaTime);
}

function drawGrid() {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) drawLine(c * CELL_SIZE, 0, c * CELL_SIZE, BOARD_HEIGHT);
    for (let r = 1; r < ROWS; r++) drawLine(0, r * CELL_SIZE, BOARD_WIDTH, r * CELL_SIZE);

    // Linha limite superior (zona de perigo)
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.28)';
    ctx.setLineDash([4, 4]);
    drawLine(0, CELL_SIZE * 2, BOARD_WIDTH, CELL_SIZE * 2);
    ctx.setLineDash([]);
}

function drawLine(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
}

function drawCell(r, c, el, isGhost = false, isHighlighted = false) {
    drawColoredAtomTile(ctx, c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, el, isGhost, isHighlighted);
}

function drawFixedAtoms() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const el = game.board[r][c];
            if (el) drawCell(r, c, el, false, game.highlightedCells.has(`${r},${c}`));
        }
    }
}

// Contorno pulsante e ligações nas substâncias prontas para reagir
function drawReadyReactions() {
    ctx.save();
    ctx.strokeStyle = '#16a34a';
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(performance.now() / 180);
    for (const { cells } of game.reactions) {
        const [center, ...others] = cells;
        ctx.lineWidth = 3;
        for (const { r, c } of cells) {
            roundRect(ctx, c * CELL_SIZE + 2, r * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4, 6);
            ctx.stroke();
        }
        // Traço curto sobre a divisa entre o átomo central e cada vizinho
        ctx.lineWidth = 6;
        for (const { r, c } of others) {
            const x = ((center.c + c) / 2 + 0.5) * CELL_SIZE;
            const y = ((center.r + r) / 2 + 0.5) * CELL_SIZE;
            const dx = (c - center.c) * 4;
            const dy = (r - center.r) * 4;
            drawLine(x - dx, y - dy, x + dx, y + dy);
        }
    }
    ctx.restore();
}

function drawActivePiece() {
    const piece = game.activePiece;
    if (!piece) return;

    for (const { r, c, el } of getLandingCells(game.board, piece)) drawCell(r, c, el, true);
    for (const b of piece.blocks) drawCell(piece.y + b.dy, piece.x + b.dx, b.el);
}

function addPopup(x, y, text) {
    game.popups.push({ x, y, text, alpha: 1 });
}

function drawPopups(deltaTime) {
    for (const p of game.popups) {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.font = '900 13px "Nunito", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#15803d';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();

        p.y -= deltaTime * 0.042;
        p.alpha = Math.max(0, p.alpha - deltaTime * 0.00096);
    }
    game.popups = game.popups.filter(p => p.alpha > 0);
}

function renderNextPiecePreview() {
    const width = 96;
    const height = 46;
    nextCtx.clearRect(0, 0, width, height);
    if (!game.nextPiece) return;

    const blocks = game.nextPiece.blocks;
    document.getElementById('nextPieceLabel').textContent =
        blocks.map(b => `${ELEMENTS[b.el].name} (${b.el})`).join(' + ');

    const size = 32;
    const gap = 6;
    const startX = (width - (blocks.length * (size + gap) - gap)) / 2;
    const startY = (height - size) / 2;
    blocks.forEach((b, i) => drawColoredAtomTile(nextCtx, startX + i * (size + gap), startY, size, b.el));
}

function drawColoredAtomTile(context, px, py, size, elKey, isGhost = false, isHighlighted = false) {
    const info = ELEMENTS[elKey];
    const pad = 1.5;
    const x = px + pad;
    const y = py + pad;
    const w = size - pad * 2;
    const h = size - pad * 2;
    const radius = 7;

    context.save();
    if (isGhost) context.globalAlpha = 0.28;

    // Sombra sutil sob o bloco
    if (!isGhost) {
        context.fillStyle = 'rgba(30, 36, 51, 0.14)';
        roundRect(context, x, y + 1.5, w, h, radius);
        context.fill();
    }

    // Preenchimento colorido vibrante de acordo com o elemento químico
    context.fillStyle = isHighlighted ? '#fef08a' : info.color;
    roundRect(context, x, y, w, h, radius);
    context.fill();

    // Brilho superior interno para aspecto lúdico e tátil
    if (!isGhost) {
        context.fillStyle = 'rgba(255, 255, 255, 0.35)';
        roundRect(context, x + 2, y + 1.5, w - 4, h * 0.28, 4);
        context.fill();
    }

    // Borda escura nítida (#1e2433) de 2px
    context.lineWidth = isHighlighted ? 2.5 : 2;
    context.strokeStyle = isHighlighted ? '#16a34a' : '#1e2433';
    roundRect(context, x, y, w, h, radius);
    context.stroke();

    // Número atômico no canto superior esquerdo
    if (!isGhost && size >= 28) {
        context.fillStyle = 'rgba(17, 24, 39, 0.78)';
        context.font = '800 8px "Nunito", sans-serif';
        context.textAlign = 'left';
        context.textBaseline = 'top';
        context.fillText(info.atomic, x + 4, y + 2.5);

        // Estrela indicadora nos Gases Nobres (He e Ne)
        if (info.noble) {
            context.fillStyle = '#78350f';
            context.textAlign = 'right';
            context.fillText('★', x + w - 3.5, y + 2.5);
        }
    }

    // Símbolo Químico centralizado em destaque
    context.fillStyle = '#111827';
    context.font = `700 ${Math.floor(size * 0.46)}px "Quicksand", "Nunito", sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(elKey, x + w / 2, y + h / 2 + (size >= 28 ? 2.5 : 0.5));

    context.restore();
}

function roundRect(context, x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.quadraticCurveTo(x + width, y, x + width, y + radius);
    context.lineTo(x + width, y + height - radius);
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    context.lineTo(x + radius, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - radius);
    context.lineTo(x, y + radius);
    context.quadraticCurveTo(x, y, x + radius, y);
    context.closePath();
}
