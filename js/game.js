/* Fluxo da partida: início, pausa, encaixe, reações em cadeia e fim de jogo. */

function startGame() {
    sound.init();
    resetGameState();
    renderNextPiecePreview();
    updateHUD();
    hideOverlay();
    setStatusBanner('Sintetizando Moléculas...');
    game.status = STATE.PLAYING;
}

function togglePause() {
    if (game.status === STATE.PLAYING) {
        game.status = STATE.PAUSED;
        showOverlay('Pausado', 'Jogo Pausado', 'Clique abaixo para continuar sintetizando no QuimiTetris.', 'Continuar', false);
    } else if (game.status === STATE.PAUSED) {
        hideOverlay();
        game.status = STATE.PLAYING;
    }
}

function triggerGameOver() {
    game.status = STATE.GAMEOVER;
    setStatusBanner('Fim de experimento');
    showOverlay(
        'Fim de Experimento',
        'Reator Saturado!',
        'Suas chances acabaram. Analise seu desempenho e tente bater seu recorde!',
        'Jogar Novamente',
        true
    );
}

// Fixa a peça, resolve todas as reações e chama a próxima peça
async function lockAndEvaluate() {
    const runId = game.runId;
    game.status = STATE.RESOLVING;
    placePiece(game.board, game.activePiece);
    game.activePiece = null;
    applyGravity(game.board);

    await resolveReactions(runId);
    if (runId !== game.runId) return; // o jogador reiniciou durante as reações

    updateHUD();
    spawnNextPiece();
}

async function resolveReactions(runId) {
    for (let combo = 1; ; combo++) {
        const match = findMolecule(game.board);
        const fullRows = match ? [] : getFullRows(game.board);
        if (!match && fullRows.length === 0) return;

        const cells = match ? match.cells : cellsOfRows(fullRows);
        if (match) scoreMolecule(match, combo);
        else scoreRows(fullRows, combo); // única forma de remover gases nobres

        game.highlightedCells = new Set(cells.map(({ r, c }) => `${r},${c}`));
        updateHUD();
        await sleep(HIGHLIGHT_MS);
        if (runId !== game.runId) return;

        clearCells(game.board, cells);
        game.highlightedCells.clear();
        applyGravity(game.board);
        await sleep(SETTLE_MS);
        if (runId !== game.runId) return;
    }
}

function scoreMolecule({ recipe, cells }, combo) {
    const gained = recipe.points * combo;
    game.score += gained;
    game.molecules++;
    game.level = Math.floor(game.molecules / MOLECULES_PER_LEVEL) + 1;
    game.dropInterval = Math.max(DROP_INTERVAL_MIN, DROP_INTERVAL_START - (game.level - 1) * DROP_INTERVAL_STEP);

    sound.reaction(combo);
    setStatusBanner(`${recipe.formula} (${recipe.name}) +${gained} pts!`, true);
    highlightRecipe(recipe.id);

    const avgC = cells.reduce((s, cell) => s + cell.c, 0) / cells.length;
    const avgR = cells.reduce((s, cell) => s + cell.r, 0) / cells.length;
    addPopup((avgC + 0.5) * CELL_SIZE, avgR * CELL_SIZE, `${recipe.formula} +${gained}`);
}

function scoreRows(rows, combo) {
    const gained = rows.length * LINE_POINTS * combo;
    game.score += gained;
    sound.lineClear();
    setStatusBanner(`Linha Completa! +${gained} pts`, true);
    addPopup(BOARD_WIDTH / 2, rows[0] * CELL_SIZE, `LINHA +${gained}`);
}

function spawnNextPiece() {
    game.activePiece = game.nextPiece;
    game.nextPiece = createPiece();
    game.dropCounter = 0;
    renderNextPiecePreview();

    if (!canPlace(game.board, game.activePiece)) {
        loseChance();
        if (game.status === STATE.GAMEOVER) return;
    }
    game.status = STATE.PLAYING;
    if (document.hidden || document.body.classList.contains('recipes-open')) togglePause();
}

// Tabuleiro cheio: perde uma chance e limpa a metade de cima
function loseChance() {
    game.chances--;
    sound.hurt();
    updateHUD();

    if (game.chances === 0) {
        game.activePiece = null;
        triggerGameOver();
        return;
    }
    const topRows = Array.from({ length: Math.floor(ROWS / 2) }, (_, r) => r);
    clearCells(game.board, cellsOfRows(topRows));
    setStatusBanner(`Câmara cheia! Restam ${game.chances} chance(s)`);
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
