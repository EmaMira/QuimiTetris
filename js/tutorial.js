/* Tutorial jogável: três passos até a primeira água, sem queda automática. */

const tutorial = {
    active: false,
    done: readStorage('tutorial-done') === '1',
    step: 0
};

// "touch" substitui "keys" onde os controles aparecem na tela.
// "target": onde o passo sugere encaixar. "board" e "target" usam linhas a partir do chão.
const TUTORIAL_STEPS = [
    {
        text: 'Encaixe o oxigênio ao lado do hidrogênio.',
        keys: 'Mova com ← → e encaixe com Espaço.',
        touch: 'Mova com as setas e encaixe com o botão de seta e traço.',
        board: [{ row: 0, c: 3, el: 'H' }],
        piece: ['O'],
        target: [{ row: 0, c: 4, el: 'O' }],
        isDone: () => [[0, 2], [0, 4], [1, 3]].some(([row, c]) => game.board[ROWS - 1 - row][c] === 'O'),
        success: 'Isso! Agora falta um hidrogênio.',
        retry: 'Quase! Os dois átomos precisam ficar lado a lado.'
    },
    {
        text: 'A água é H₂O: encoste outro hidrogênio no oxigênio.',
        keys: 'Mova com ← → e encaixe com Espaço.',
        touch: 'Mova com as setas e encaixe com o botão de seta e traço.',
        board: [{ row: 0, c: 3, el: 'H' }, { row: 0, c: 4, el: 'O' }],
        piece: ['H'],
        target: [{ row: 0, c: 5, el: 'H' }],
        isDone: () => game.formed.H2O > 0,
        success: 'Você formou água! Os átomos reagem sozinhos.',
        retry: 'Quase! O oxigênio é o átomo central: ele precisa tocar os dois hidrogênios.'
    },
    {
        text: 'O oxigênio precisa ficar entre os dois hidrogênios. Gire a peça!',
        keys: 'Gire com ↑ e leve até o canto esquerdo.',
        touch: 'Gire com o botão branco e leve até o canto esquerdo.',
        board: [{ row: 0, c: 0, el: 'H' }],
        piece: ['H', 'O'],
        target: [{ row: 0, c: 1, el: 'O' }, { row: 1, c: 1, el: 'H' }],
        isDone: () => game.formed.H2O > 0,
        success: 'Perfeito! Girar é o segredo.',
        retry: 'Quase! Deixe o oxigênio embaixo, encostado no hidrogênio do canto.'
    }
];

function startTutorial() {
    closeDialogs();
    sound.init();
    saveRecord();
    tutorial.active = true; // antes do resto, pois define o assunto
    resetGameState();
    tutorial.step = 0;
    game.dropInterval = Infinity; // a peça espera o jogador
    releaseAllInputs();
    hideOverlay();
    updateHUD();
    updateMission();
    updateUnlocked();
    document.getElementById('tutorialBox').hidden = false;
    loadTutorialStep();
}

function loadTutorialStep() {
    const { text, keys, touch, board, piece } = TUTORIAL_STEPS[tutorial.step];
    game.board = createEmptyBoard();
    for (const { row, c, el } of board) game.board[ROWS - 1 - row][c] = el;
    game.formed = {};
    game.activePiece = buildTutorialPiece(piece);
    game.nextPiece = buildTutorialPiece((TUTORIAL_STEPS[tutorial.step + 1] || TUTORIAL_STEPS[0]).piece);
    resetLock();
    releaseSoftDrop();
    renderNextPiecePreview();

    const hasTouchControls = window.matchMedia('(max-width: 860px), (pointer: coarse)').matches;
    showTutorialText(text, hasTouchControls ? touch : keys);
    setStatusBanner('Tutorial');
    resumePlaying();
}

function buildTutorialPiece(elements) {
    return { x: 6, y: 0, blocks: elements.map((el, dx) => ({ dx, dy: 0, el })) };
}

function showTutorialText(text, hint = '', result = '') {
    const box = document.getElementById('tutorialBox');
    box.classList.toggle('right', result === 'right');
    box.classList.toggle('wrong', result === 'wrong');
    document.getElementById('tutorialStep').textContent = `Passo ${tutorial.step + 1} de ${TUTORIAL_STEPS.length}`;
    document.getElementById('tutorialText').textContent = text;
    document.getElementById('tutorialHint').textContent = hint;
}

// Chamado quando a peça encaixa: avança ou repete o passo
async function finishTutorialStep() {
    const runId = game.runId;
    const { isDone, success, retry } = TUTORIAL_STEPS[tutorial.step];
    const isRight = isDone();
    showTutorialText(isRight ? success : retry, '', isRight ? 'right' : 'wrong');
    await sleep(isRight ? 1600 : 2600);
    if (runId !== game.runId) return; // pulou ou recomeçou

    if (isRight) tutorial.step++;
    if (tutorial.step < TUTORIAL_STEPS.length) loadTutorialStep();
    else completeTutorial();
}

function completeTutorial() {
    closeTutorial();
    resetGameState();
    game.activePiece = null;
    game.status = STATE.START;
    previewMode();
    updateHUD();
    sound.levelUp();
    setStatusBanner('Pronto para sintetizar');
    showOverlay(
        'Tutorial concluído',
        'Você já sabe jogar!',
        'Agora as peças caem sozinhas. Veja no receituário o que dá para formar.',
        'Iniciar partida'
    );
}

// Concluído ou pulado, não aparece mais sozinho
function closeTutorial() {
    tutorial.active = false;
    tutorial.done = true;
    writeStorage('tutorial-done', '1');
    document.getElementById('tutorialBox').hidden = true;
}

function drawTutorialTarget() {
    if (!tutorial.active || game.status !== STATE.PLAYING) return;
    ctx.save();
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = REDUCED_MOTION ? 1 : 0.65 + 0.35 * Math.sin(performance.now() / 220);
    for (const { row, c, el } of TUTORIAL_STEPS[tutorial.step].target) {
        atomPath(ctx, c * CELL_SIZE + 2, (ROWS - 1 - row) * CELL_SIZE + 2, CELL_SIZE - 4, el);
        ctx.stroke();
    }
    ctx.restore();
}
