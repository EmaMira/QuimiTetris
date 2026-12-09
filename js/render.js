/* Desenho no canvas: tabuleiro, peças e efeitos. */

const NEXT_WIDTH = 92;
const NEXT_HEIGHT = 48;
const FALL_MS = 150;
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas = document.getElementById('gameCanvas');
const ctx = setupCanvas(canvas, BOARD_WIDTH, BOARD_HEIGHT);
const nextCanvas = document.getElementById('nextCanvas');
const nextCtx = setupCanvas(nextCanvas, NEXT_WIDTH, NEXT_HEIGHT);

// Aumenta a resolução interna para o desenho ficar nítido
function setupCanvas(element, width, height) {
    const scale = Math.max(2, (window.devicePixelRatio || 1) * 1.5);
    element.width = width * scale;
    element.height = height * scale;
    const context = element.getContext('2d');
    context.scale(scale, scale);
    return context;
}

/* --------------------------------------------------------------------------
   ÁTOMOS
   -------------------------------------------------------------------------- */

// A forma indica a família: metal = octógono, gás nobre = círculo, não-metal = quadrado
function atomPath(context, x, y, size, el) {
    const { noble, metal } = ELEMENTS[el];
    context.beginPath();
    if (noble) {
        context.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    } else if (metal) {
        const k = size * 0.27;
        const points = [[k, 0], [size - k, 0], [size, k], [size, size - k], [size - k, size], [k, size], [0, size - k], [0, k]];
        points.forEach(([px, py], i) => (i ? context.lineTo(x + px, y + py) : context.moveTo(x + px, y + py)));
        context.closePath();
    } else {
        roundRectPath(context, x, y, size, size, size * 0.24);
    }
}

function roundRectPath(context, x, y, w, h, r) {
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
}

// style: 'normal', 'ghost' (guia de queda) ou 'reacting' (em reação)
function drawAtom(context, px, py, cellSize, el, style = 'normal') {
    const info = ELEMENTS[el];
    const pad = cellSize * 0.05;
    const size = cellSize - pad * 2;
    const x = px + pad;
    const y = py + pad;
    const centerX = px + cellSize / 2;
    const centerY = py + cellSize / 2;
    const isGhost = style === 'ghost';
    const showNumber = !isGhost && cellSize >= 28; // só em tamanhos legíveis

    context.save();
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    if (isGhost) {
        context.globalAlpha = 0.55;
        context.strokeStyle = info.color;
        context.fillStyle = info.color;
        context.lineWidth = 1.5;
        context.setLineDash([3, 2.5]);
        atomPath(context, x + 1, y + 1, size - 2, el);
        context.stroke();
    } else {
        if (style === 'reacting') {
            context.shadowColor = '#ffffff';
            context.shadowBlur = 18;
        }
        context.fillStyle = info.color;
        atomPath(context, x, y, size, el);
        context.fill();
        context.shadowBlur = 0;

        // Volume: luz em cima, sombra embaixo
        const shade = context.createLinearGradient(0, y, 0, y + size);
        shade.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
        shade.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
        shade.addColorStop(1, 'rgba(15, 20, 40, 0.22)');
        context.fillStyle = style === 'reacting' ? 'rgba(255, 255, 255, 0.45)' : shade;
        context.fill();
        context.fillStyle = '#161b2c';
    }

    if (showNumber) {
        const isSquare = !info.noble && !info.metal;
        context.globalAlpha = 0.75;
        context.font = `800 ${cellSize * 0.25}px "Nunito", sans-serif`;
        context.textAlign = isSquare ? 'left' : 'center';
        context.fillText(info.atomic, isSquare ? x + size * 0.12 : centerX, y + size * 0.19);
        context.textAlign = 'center';
        context.globalAlpha = 1;
    }

    context.font = `700 ${cellSize * 0.47}px "Quicksand", "Nunito", sans-serif`;
    context.fillText(el, centerX, centerY + cellSize * (showNumber ? 0.1 : 0.03));
    context.restore();
}

// Pares de átomos que fazem parte de alguma receita do assunto (ex.: 'C,H')
const getBonds = () => new Set(RECIPES.filter(isRecipeInMode).flatMap(({ center, req }) =>
    Object.keys(req)
        .filter(el => el !== center || req[el] > 1)
        .flatMap(el => [`${center},${el}`, `${el},${center}`])
));

/* --------------------------------------------------------------------------
   TABULEIRO
   -------------------------------------------------------------------------- */

let bonds = new Set(); // atualizado a cada quadro

function drawBoard(deltaTime) {
    ctx.clearRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    drawGrid();
    drawFixedAtoms();
    drawBonds();
    drawTutorialTarget();
    drawActivePiece();
    drawParticles(deltaTime);
    drawPopups(deltaTime);
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) drawLine(ctx, c * CELL_SIZE, 0, c * CELL_SIZE, BOARD_HEIGHT);
    for (let r = 1; r < ROWS; r++) drawLine(ctx, 0, r * CELL_SIZE, BOARD_WIDTH, r * CELL_SIZE);

    // Zona de perigo: fica mais forte conforme a pilha se aproxima do topo
    const topRow = game.board.findIndex(row => row.some(Boolean));
    const danger = topRow === -1 ? 0 : Math.max(0, 1 - topRow / 6);
    ctx.strokeStyle = `rgba(248, 113, 113, ${0.3 + danger * 0.6})`;
    ctx.setLineDash([5, 5]);
    drawLine(ctx, 0, CELL_SIZE * 2, BOARD_WIDTH, CELL_SIZE * 2);
    ctx.setLineDash([]);
}

function drawLine(context, x1, y1, x2, y2) {
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
}

// Quantas linhas acima da posição final o átomo ainda está, durante a queda
function getFallOffset(key) {
    const rows = game.falls.get(key);
    if (!rows || REDUCED_MOTION) return 0;
    const p = Math.min(1, (performance.now() - game.fallStart) / FALL_MS);
    return rows * (1 - p * p);
}

function drawFixedAtoms() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const el = game.board[r][c];
            if (!el) continue;
            const key = `${r},${c}`;
            const style = game.highlightedCells.has(key) ? 'reacting' : 'normal';
            drawAtom(ctx, c * CELL_SIZE, (r - getFallOffset(key)) * CELL_SIZE, CELL_SIZE, el, style);
        }
    }
}

// Traços entre vizinhos que podem se ligar
function drawBonds() {
    bonds = getBonds();
    const isFalling = performance.now() - game.fallStart < FALL_MS;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';

    if (!isFalling) {
        ctx.lineWidth = 3;
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (hasBond(r, c, r, c + 1)) drawBond(r, c, r, c + 1, 3);
                if (hasBond(r, c, r + 1, c)) drawBond(r, c, r + 1, c, 3);
            }
        }
    }

    ctx.restore();
    game.reactions.forEach(drawReaction);
}

// Mostra o tipo de ligação: traços (covalente) ou elétrons transferidos (iônica)
function drawReaction({ recipe, cells }) {
    const [center, ...others] = cells;
    if (!isIonic(recipe)) {
        for (const other of others) {
            const x = ((center.c + other.c) / 2 + 0.5) * CELL_SIZE;
            const y = ((center.r + other.r) / 2 + 0.5) * CELL_SIZE;
            drawCovalentBond(ctx, x, y, other.c - center.c, other.r - center.r, recipe.bond, 1);
        }
        return;
    }
    const progress = REDUCED_MOTION ? 1 : Math.min(1, (performance.now() - game.reactionStart) / (HIGHLIGHT_MS * 0.6));
    if (progress < 1) others.forEach(other => drawElectronTransfer(center, other, progress));
    else cells.forEach(drawIonCharge);
}

// Um traço por par de elétrons compartilhado; (dx, dy) é a direção da ligação
function drawCovalentBond(context, x, y, dx, dy, order, scale) {
    const half = 6 * scale;
    const spacing = 6.5 * scale;
    context.save();
    context.lineCap = 'round';
    for (const [color, width] of [['#ffffff', 5.5], ['#161b2c', 2.5]]) {
        context.strokeStyle = color;
        context.lineWidth = width * scale;
        for (let i = 0; i < order; i++) {
            const offset = (i - (order - 1) / 2) * spacing;
            const ox = x + dy * offset;
            const oy = y + dx * offset;
            drawLine(context, ox - dx * half, oy - dy * half, ox + dx * half, oy + dy * half);
        }
    }
    context.restore();
}

// Elétrons saindo do metal em direção ao não-metal
function drawElectronTransfer(cellA, cellB, progress) {
    const elA = game.board[cellA.r][cellA.c];
    const elB = game.board[cellB.r][cellB.c];
    const [from, to] = ELEMENTS[elA].metal ? [cellA, cellB] : [cellB, cellA];
    const count = Math.min(Math.abs(ION_CHARGES[elA]), Math.abs(ION_CHARGES[elB]));
    const dc = to.c - from.c;
    const dr = to.r - from.r;
    const x = (from.c + 0.5 + dc * progress) * CELL_SIZE;
    const y = (from.r + 0.5 + dr * progress) * CELL_SIZE;

    ctx.save();
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#161b2c';
    ctx.lineWidth = 2;
    for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * 11;
        ctx.beginPath();
        ctx.arc(x + dr * offset, y + dc * offset, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }
    ctx.restore();
}

function drawIonCharge({ r, c }) {
    const charge = ION_CHARGES[game.board[r][c]];
    const size = Math.abs(charge) > 1 ? Math.abs(charge) : '';
    const label = size + (charge > 0 ? '+' : '−');
    const x = (c + 0.76) * CELL_SIZE;
    const y = (r + 0.24) * CELL_SIZE;

    ctx.save();
    ctx.fillStyle = '#161b2c';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 11px "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
    ctx.restore();
}

function hasBond(r1, c1, r2, c2) {
    const a = game.board[r1][c1];
    const b = game.board[r2] && game.board[r2][c2];
    return Boolean(a && b) && bonds.has(`${a},${b}`);
}

function drawBond(r1, c1, r2, c2, half) {
    const x = ((c1 + c2) / 2 + 0.5) * CELL_SIZE;
    const y = ((r1 + r2) / 2 + 0.5) * CELL_SIZE;
    const dx = (c2 - c1) * half;
    const dy = (r2 - r1) * half;
    drawLine(ctx, x - dx, y - dy, x + dx, y + dy);
}

function drawActivePiece() {
    const piece = game.activePiece;
    if (!piece) return;
    for (const { r, c, el } of getLandingCells(game.board, piece)) {
        drawAtom(ctx, c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, el, 'ghost');
    }
    for (const b of piece.blocks) {
        drawAtom(ctx, (piece.x + b.dx) * CELL_SIZE, (piece.y + b.dy) * CELL_SIZE, CELL_SIZE, b.el);
    }
}

/* --------------------------------------------------------------------------
   EFEITOS
   -------------------------------------------------------------------------- */

// Texto que sobe a partir do centro das células
function addPopup(cells, text) {
    const x = (cells.reduce((s, { c }) => s + c, 0) / cells.length + 0.5) * CELL_SIZE;
    const y = (cells.reduce((s, { r }) => s + r, 0) / cells.length) * CELL_SIZE;
    const margin = 60;
    game.popups.push({ x: Math.min(BOARD_WIDTH - margin, Math.max(margin, x)), y, text, life: 1 });
}

function drawPopups(deltaTime) {
    ctx.save();
    ctx.font = '900 16px "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1b2136';
    ctx.fillStyle = '#ffffff';
    for (const p of game.popups) {
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillText(p.text, p.x, p.y);
        p.y -= deltaTime * 0.035;
        p.life -= deltaTime / 1100;
    }
    ctx.restore();
    game.popups = game.popups.filter(p => p.life > 0);
}

// Efeito conforme o estado físico: gás solta bolhas, líquido pinga e sólido vira cristais
const PARTICLE_STYLES = {
    gas: { shape: 'bubble', gravity: -0.00025, speed: 0.05 },
    liquid: { shape: 'drop', gravity: 0.0005, speed: 0.11 },
    solid: { shape: 'crystal', gravity: 0.0002, speed: 0.13 }
};

function addReactionEffects(cells) {
    if (REDUCED_MOTION) return;
    if (game.reactions.length === 0) {
        addParticles(cells, 'gas'); // gases nobres
        return;
    }
    for (const { recipe, cells: group } of game.reactions) addParticles(group, recipe.state);
}

function addParticles(cells, state) {
    const { shape, gravity, speed: maxSpeed } = PARTICLE_STYLES[state];
    for (const { r, c } of cells) {
        const { color } = ELEMENTS[game.board[r][c]];
        for (let i = 0; i < 7; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = maxSpeed * (0.3 + Math.random() * 0.7);
            game.particles.push({
                x: (c + 0.2 + Math.random() * 0.6) * CELL_SIZE,
                y: (r + 0.2 + Math.random() * 0.6) * CELL_SIZE,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: 2 + Math.random() * 3,
                spin: Math.random() * Math.PI,
                life: 1,
                color,
                shape,
                gravity
            });
        }
    }
}

function drawParticles(deltaTime) {
    for (const p of game.particles) {
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5;
        ctx.translate(p.x, p.y);
        ctx.beginPath();
        if (p.shape === 'crystal') {
            ctx.rotate(p.spin);
            ctx.rect(-p.radius, -p.radius, p.radius * 2, p.radius * 2);
            ctx.fill();
        } else {
            ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
            if (p.shape === 'bubble') ctx.stroke();
            else ctx.fill();
        }
        ctx.restore();

        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;
        p.vy += p.gravity * deltaTime;
        p.spin += deltaTime * 0.006;
        p.life -= deltaTime / 750;
    }
    game.particles = game.particles.filter(p => p.life > 0);
}

/* --------------------------------------------------------------------------
   PAINÉIS (próxima peça, receitas e legenda)
   -------------------------------------------------------------------------- */

function renderNextPiecePreview() {
    nextCtx.clearRect(0, 0, NEXT_WIDTH, NEXT_HEIGHT);
    if (!game.nextPiece) return;

    const blocks = game.nextPiece.blocks;
    document.getElementById('nextPieceLabel').textContent = blocks.map(b => ELEMENTS[b.el].name).join(' + ');

    const size = 34;
    const startX = (NEXT_WIDTH - blocks.length * size) / 2;
    blocks.forEach((b, i) => drawAtom(nextCtx, startX + i * size, (NEXT_HEIGHT - size) / 2, size, b.el));
}

// Posições dos vizinhos ao redor do átomo central, conforme a quantidade
const DIAGRAM_SLOTS = {
    1: [[1, 0]],
    2: [[-1, 0], [1, 0]],
    3: [[-1, 0], [1, 0], [0, -1]],
    4: [[-1, 0], [1, 0], [0, -1], [0, 1]]
};

function drawRecipeDiagram(element, recipe) {
    const size = 18;
    const context = setupCanvas(element, size * 3, size * 3);
    const others = Object.entries(recipe.req).flatMap(([el, n]) =>
        Array(el === recipe.center ? n - 1 : n).fill(el)
    );
    const slots = DIAGRAM_SLOTS[others.length];
    const xs = [0, ...slots.map(s => s[0])];
    const ys = [0, ...slots.map(s => s[1])];
    const originX = size * (1 - (Math.min(...xs) + Math.max(...xs)) / 2);
    const originY = size * (1 - (Math.min(...ys) + Math.max(...ys)) / 2);

    drawAtom(context, originX, originY, size, recipe.center);
    others.forEach((el, i) => {
        const [dx, dy] = slots[i];
        drawAtom(context, originX + dx * size, originY + dy * size, size, el);
        if (recipe.bond) {
            const x = originX + (0.5 + dx / 2) * size;
            const y = originY + (0.5 + dy / 2) * size;
            drawCovalentBond(context, x, y, dx, dy, recipe.bond, 0.5);
        }
    });
}

function renderStaticDrawings() {
    for (const recipe of RECIPES) {
        drawRecipeDiagram(document.querySelector(`#recipe-${recipe.id} canvas`), recipe);
    }
    for (const el of Object.keys(ELEMENTS)) {
        drawAtom(setupCanvas(document.querySelector(`#element-${el} canvas`), 44, 44), 0, 0, 44, el);
    }
    renderNextPiecePreview();
}
