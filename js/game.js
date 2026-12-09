/* Fluxo da partida: início, pausa, encaixe, reações em cadeia e fim de jogo. */

function startGame() {
    closeDialogs();
    sound.init();
    saveRecord(); // da partida anterior, se foi interrompida
    if (tutorial.active) closeTutorial();
    game.mode = selectedMode;
    scoreToBeat = getRecord().score;
    resetGameState();
    releaseAllInputs();
    renderNextPiecePreview();
    updateHUD();
    updateMission();
    updateUnlocked();
    hideOverlay();
    setStatusBanner(getMissionText());
    game.status = STATE.PLAYING;
}

function togglePause() {
    if (game.status === STATE.PLAYING) {
        game.status = STATE.PAUSED;
        releaseAllInputs();
        showOverlay('Experimento em espera', 'Jogo pausado', 'Pense na próxima ligação e continue quando quiser.', 'Continuar', { restart: true });
    } else if (game.status === STATE.PAUSED) {
        hideOverlay();
        game.status = STATE.PLAYING;
    }
}

function triggerGameOver() {
    game.status = STATE.GAMEOVER;
    saveRecord();
    setStatusBanner('Fim de experimento');
    showOverlay(
        'Fim de experimento',
        'Reator saturado',
        'Suas chances acabaram. Veja o resultado e tente de novo.',
        'Jogar novamente',
        { summary: true }
    );
    if (game.quizUsed) openReport();
    else openQuiz();
}

// Chance extra ganha no quiz
function reviveGame() {
    game.chances = 1;
    clearTopHalf();
    updateHUD();
    hideOverlay();
    spawnNextPiece();
}

// Fixa a peça, resolve as reações em cadeia e chama a próxima peça
async function lockAndEvaluate() {
    const runId = game.runId;
    game.status = STATE.RESOLVING;
    placePiece(game.board, game.activePiece);
    game.activePiece = null;
    updateHUD();
    if (dropLooseAtoms()) await sleep(SETTLE_MS);

    await resolveReactions(runId);
    if (runId !== game.runId) return; // o jogador reiniciou durante a animação

    if (tutorial.active) {
        finishTutorialStep();
        return;
    }

    const leveledUp = isMissionComplete();
    if (leveledUp) completeMission();

    updateHUD();
    spawnNextPiece();
    if (leveledUp && game.status !== STATE.GAMEOVER) announceLevel();
}

async function resolveReactions(runId) {
    for (let combo = 1; runId === game.runId; combo++) {
        game.reactions = findReactions(game.board);
        let cells = game.reactions.flatMap(reaction => reaction.cells);

        if (cells.length > 0) {
            scoreReactions(game.reactions, combo);
        } else {
            // Gases nobres não reagem: só saem quando a linha fica completa
            cells = getNobleCellsInRows(game.board, getFullRows(game.board));
            if (cells.length === 0) return;
            scoreNobleGases(cells, combo);
        }
        await removeCells(cells, runId);
    }
}

// Destaca e remove os átomos, depois aplica a gravidade
async function removeCells(cells, runId) {
    game.reactionStart = performance.now();
    game.highlightedCells = new Set(cells.map(({ r, c }) => `${r},${c}`));
    updateHUD();
    await sleep(HIGHLIGHT_MS);
    if (runId !== game.runId) return;

    addReactionEffects(cells);
    clearCells(game.board, cells);
    game.reactions = [];
    game.highlightedCells.clear();
    dropLooseAtoms();
    await sleep(SETTLE_MS);
}

// Aplica a gravidade com animação. Retorna false se nada caiu.
function dropLooseAtoms() {
    game.falls = applyGravity(game.board);
    game.fallStart = performance.now();
    return game.falls.size > 0;
}

// Reações em cadeia multiplicam os pontos
function scoreReactions(reactions, combo) {
    let total = 0;
    for (const { recipe, cells } of reactions) {
        const gained = recipe.points * combo;
        total += gained;
        game.formed[recipe.id] = (game.formed[recipe.id] || 0) + 1;
        addPopup(cells, `${recipe.formula} +${gained}`);
    }
    game.score += total;
    game.substances += reactions.length;
    countSubstances(reactions.map(({ recipe }) => recipe));

    const added = addToAlbum(reactions.map(({ recipe }) => recipe));
    const hasSecret = reactions.some(({ recipe }) => recipe.secret);
    const isDiscovery = hasSecret && celebrateSecret();
    sound.reaction(combo);
    highlightRecipes(reactions.map(({ recipe }) => recipe.id));
    const names = reactions.map(({ recipe }) => recipe.name).join(' + ');
    if (isDiscovery) setStatusBanner('Receita secreta descoberta!', true);
    else if (added.length > 0) setStatusBanner(`Nova no álbum: ${added.map(({ name }) => name).join(' + ')}`, true);
    else setStatusBanner(combo > 1 ? `Cadeia x${combo}: ${names}` : names, true);
}

function scoreNobleGases(cells, combo) {
    const gained = cells.length * NOBLE_POINTS * combo;
    game.score += gained;
    countNobleGases(cells.length);
    sound.lineClear();
    setStatusBanner('Gás nobre liberado', true);
    addPopup(cells, `Gás nobre +${gained}`);
}

function spawnNextPiece() {
    game.activePiece = game.nextPiece;
    game.nextPiece = createPiece();
    resetLock();
    releaseSoftDrop();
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
    clearTopHalf();
    setStatusBanner(`Câmara cheia! Restam ${game.chances} chance(s)`);
}

function clearTopHalf() {
    const topRows = Array.from({ length: Math.floor(ROWS / 2) }, (_, r) => r);
    clearCells(game.board, cellsOfRows(topRows));
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
