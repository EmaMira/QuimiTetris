/* Fluxo da partida: início, pausa, encaixe, reações em cadeia e fim de jogo. */

function startGame() {
    sound.init();
    resetGameState();
    renderNextPiecePreview();
    updateHUD();
    updateReactButton();
    hideOverlay();
    setStatusBanner('Monte e faça reagir!');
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

// Fixa a peça, libera gases nobres e chama a próxima peça
async function lockAndEvaluate() {
    const runId = game.runId;
    game.status = STATE.RESOLVING;
    placePiece(game.board, game.activePiece);
    game.activePiece = null;
    applyGravity(game.board);
    refreshReactions();

    await releaseNobleGases(runId);
    if (runId !== game.runId) return; // o jogador reiniciou durante a animação

    updateHUD();
    spawnNextPiece();
}

// Recalcula as substâncias prontas; chamar sempre que o tabuleiro mudar
function refreshReactions() {
    game.reactions = findReactions(game.board);
    updateReactButton();
}

// Reage tudo o que está pronto (botão Reagir ou tecla E)
function reactAll() {
    if (game.status !== STATE.PLAYING) return;
    if (game.reactions.length === 0) {
        setStatusBanner('Nenhuma substância pronta ainda');
        return;
    }
    runReactions(game.reactions);
}

// Reage só a substância daquela célula. Retorna false se não houver nenhuma.
function reactAt(r, c) {
    if (game.status !== STATE.PLAYING) return false;
    const reaction = game.reactions.find(({ cells }) => cells.some(cell => cell.r === r && cell.c === c));
    if (!reaction) return false;
    runReactions([reaction]);
    return true;
}

async function runReactions(reactions) {
    const runId = game.runId;
    game.status = STATE.RESOLVING;
    scoreReactions(reactions);

    await removeCells(reactions.flatMap(({ cells }) => cells), runId);
    if (runId !== game.runId) return;
    await releaseNobleGases(runId);
    if (runId !== game.runId) return;

    updateHUD();
    resumePlaying();
}

// Gases nobres não reagem: só saem quando a linha em que estão fica completa
async function releaseNobleGases(runId) {
    while (runId === game.runId) {
        const cells = getNobleCellsInRows(game.board, getFullRows(game.board));
        if (cells.length === 0) return;
        scoreNobleGases(cells);
        await removeCells(cells, runId);
    }
}

// Destaca e remove os átomos, depois aplica a gravidade
async function removeCells(cells, runId) {
    game.highlightedCells = new Set(cells.map(({ r, c }) => `${r},${c}`));
    updateHUD();
    await sleep(HIGHLIGHT_MS);
    if (runId !== game.runId) return;

    clearCells(game.board, cells);
    game.highlightedCells.clear();
    applyGravity(game.board);
    refreshReactions();
    await sleep(SETTLE_MS);
}

// Reagir N substâncias juntas multiplica os pontos de todas por N (até MAX_COMBO)
function scoreReactions(reactions) {
    const combo = Math.min(reactions.length, MAX_COMBO);
    let total = 0;
    for (const { recipe, cells } of reactions) {
        const gained = recipe.points * combo;
        total += gained;
        const avgC = cells.reduce((s, cell) => s + cell.c, 0) / cells.length;
        const avgR = cells.reduce((s, cell) => s + cell.r, 0) / cells.length;
        addPopup((avgC + 0.5) * CELL_SIZE, avgR * CELL_SIZE, `${recipe.formula} +${gained}`);
    }
    game.score += total;
    game.substances += reactions.length;
    game.level = Math.floor(game.substances / SUBSTANCES_PER_LEVEL) + 1;
    game.dropInterval = Math.max(DROP_INTERVAL_MIN, DROP_INTERVAL_START - (game.level - 1) * DROP_INTERVAL_STEP);

    sound.reaction(combo);
    highlightRecipes(reactions.map(({ recipe }) => recipe.id));
    const [{ recipe }] = reactions;
    setStatusBanner(
        reactions.length === 1
            ? `${recipe.formula} (${recipe.name}) +${total} pts!`
            : `${reactions.length} reações ×${combo}: +${total} pts!`,
        true
    );
}

function scoreNobleGases(cells) {
    const gained = cells.length * NOBLE_POINTS;
    game.score += gained;
    sound.lineClear();
    setStatusBanner(`Gás nobre liberado! +${gained} pts`, true);
    addPopup(BOARD_WIDTH / 2, cells[0].r * CELL_SIZE, `GÁS NOBRE +${gained}`);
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
    resumePlaying();
}

// Devolve o controle ao jogador, ou pausa se ele não estiver vendo o tabuleiro
function resumePlaying() {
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
    refreshReactions();
    setStatusBanner(`Câmara cheia! Restam ${game.chances} chance(s)`);
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
