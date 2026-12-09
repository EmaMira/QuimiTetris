/* Entrada do jogador: teclado, botões e toque. */

/* --------------------------------------------------------------------------
   COMANDOS CONTÍNUOS (segurar para repetir)
   -------------------------------------------------------------------------- */

const held = {
    direction: 0, // -1 esquerda, 1 direita, 0 parado
    timer: 0,
    left: false,
    right: false,
    down: false
};

function pressDirection(side) {
    held[side] = true;
    startDirection(side === 'left' ? -1 : 1);
}

function startDirection(direction) {
    held.direction = direction;
    held.timer = -HOLD_DELAY; // espera antes de começar a repetir
    movePiece(direction, 0);
}

function releaseDirection(side) {
    if (!held[side]) return;
    held[side] = false;
    const opposite = side === 'left' ? 'right' : 'left';
    const releasedDirection = side === 'left' ? -1 : 1;
    if (held.direction !== releasedDirection) return;
    if (held[opposite]) startDirection(-releasedDirection);
    else held.direction = 0;
}

function pressDown() {
    held.down = true;
    softDrop();
}

// Cada peça nova exige apertar de novo, para não descer sem querer
function releaseSoftDrop() {
    held.down = false;
}

function releaseAllInputs() {
    held.left = held.right = held.down = false;
    held.direction = 0;
}

// Chamado a cada quadro durante a partida
function updateHeldInputs(deltaTime) {
    if (held.direction === 0) return;
    held.timer += deltaTime;
    while (held.timer >= HOLD_REPEAT) {
        held.timer -= HOLD_REPEAT;
        movePiece(held.direction, 0);
    }
}

const ACTIONS = {
    left: { press: () => pressDirection('left'), release: () => releaseDirection('left') },
    right: { press: () => pressDirection('right'), release: () => releaseDirection('right') },
    down: { press: pressDown, release: releaseSoftDrop },
    rotate: { press: () => rotatePiece(1) },
    rotateBack: { press: () => rotatePiece(-1) },
    drop: { press: hardDrop }
};

/* --------------------------------------------------------------------------
   TECLADO
   -------------------------------------------------------------------------- */

const KEY_ACTIONS = {
    ArrowLeft: ACTIONS.left,
    KeyA: ACTIONS.left,
    ArrowRight: ACTIONS.right,
    KeyD: ACTIONS.right,
    ArrowDown: ACTIONS.down,
    KeyS: ACTIONS.down,
    ArrowUp: ACTIONS.rotate,
    KeyW: ACTIONS.rotate,
    KeyX: ACTIONS.rotate,
    KeyZ: ACTIONS.rotateBack,
    Space: ACTIONS.drop
};

function setupKeyboard() {
    document.addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (!e.repeat && navigateMenu(e)) {
            e.preventDefault();
            return;
        }
        if (isDialogOpen()) return;

        if (document.body.classList.contains('recipes-open')) {
            if (e.code === 'Escape') closeRecipes();
            return;
        }
        if (e.code === 'KeyP' || e.code === 'Escape') {
            if (!e.repeat) togglePause();
            return;
        }
        if (e.code === 'KeyM') {
            if (!e.repeat) toggleSound();
            return;
        }

        const inGame = game.status === STATE.PLAYING || game.status === STATE.RESOLVING;
        if (!inGame) {
            // Enter inicia ou continua, a menos que um botão já esteja em foco
            if (e.code === 'Enter' && !e.repeat && !e.target.closest('button')) startOrResume();
            return;
        }

        const action = KEY_ACTIONS[e.code];
        if (!action) return;
        e.preventDefault(); // impede rolar a página durante a partida
        if (!e.repeat) action.press();
    });

    document.addEventListener('keyup', e => {
        const action = KEY_ACTIONS[e.code];
        if (action && action.release) action.release();
    });

    window.addEventListener('blur', releaseAllInputs);
}

function startOrResume() {
    if (game.status === STATE.PAUSED) togglePause();
    else if (!tutorial.done) startTutorial();
    else startGame();
}

/* --------------------------------------------------------------------------
   BOTÕES
   -------------------------------------------------------------------------- */

function setupButtons() {
    const onClick = (id, action) => {
        document.getElementById(id).addEventListener('click', e => {
            // Tira o foco após o clique, para Espaço/Enter não repetirem o botão
            if (e.detail > 0) e.currentTarget.blur();
            action();
        });
    };
    onClick('btnStartGame', startOrResume);
    onClick('btnRestart', startGame);
    onClick('btnMenu', openStartMenu);
    onClick('btnTutorial', startTutorial);
    onClick('btnSkipTutorial', startGame);
    onClick('btnAlbum', openAlbum);
    onClick('btnAlbumBack', showAlbumList);
    onClick('btnAlbumPrev', () => stepAlbum(-1));
    onClick('btnAlbumNext', () => stepAlbum(1));
    onClick('btnAlbumClose', closeDialogs);
    onClick('btnPause', togglePause);
    onClick('btnSound', openSoundPanel);
    onClick('btnSoundClose', closeDialogs);
    onClick('btnRecipes', openRecipes);
    onClick('btnCloseRecipes', closeRecipes);

    onClick('btnQuizNext', nextQuestion);
    onClick('btnQuizSkip', finishQuiz);
    onClick('btnReportMenu', openStartMenu);
    onClick('btnReportRestart', startGame);
    // Esc no quiz equivale a pular
    document.getElementById('quizDialog').addEventListener('cancel', e => {
        e.preventDefault();
        finishQuiz();
    });

    setupHoldButton('btnLeft', ACTIONS.left);
    setupHoldButton('btnRight', ACTIONS.right);
    setupHoldButton('btnDown', ACTIONS.down);
    setupHoldButton('btnDrop', ACTIONS.drop);
    setupHoldButton('btnRotate', ACTIONS.rotate);
}

// Responde ao encostar (sem esperar soltar) e repete enquanto o botão estiver pressionado
function setupHoldButton(id, { press, release = () => {} }) {
    const button = document.getElementById(id);
    button.addEventListener('pointerdown', e => {
        e.preventDefault();
        press();
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
        button.addEventListener(type, release);
    }
    button.addEventListener('click', e => {
        if (e.detail !== 0) return; // só cliques vindos do teclado ou leitor de tela
        press();
        release();
    });
    button.addEventListener('contextmenu', e => e.preventDefault());
}

/* --------------------------------------------------------------------------
   TOQUE NO TABULEIRO
   Arrastar move a peça junto com o dedo, tocar gira e um deslize rápido encaixa.
   -------------------------------------------------------------------------- */

function setupTouch() {
    const AXIS_LIMIT = 10; // px até decidir entre toque e arrasto
    const FLICK_SPEED = 0.7; // px por ms
    const FLICK_DISTANCE = 45;
    let gesture = null;

    canvas.addEventListener('touchstart', e => {
        if (game.status !== STATE.PLAYING) return;
        const t = e.touches[0];
        gesture = {
            startX: t.clientX, startY: t.clientY,
            lastX: t.clientX, lastY: t.clientY,
            startTime: e.timeStamp,
            axis: null,
            piece: game.activePiece
        };
    }, { passive: true });

    canvas.addEventListener('touchmove', e => {
        // Para de responder se a peça encaixou enquanto o dedo estava na tela
        if (!gesture || gesture.piece !== game.activePiece) return;
        const { clientX, clientY } = e.touches[0];
        const dx = clientX - gesture.startX;
        const dy = clientY - gesture.startY;
        if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= AXIS_LIMIT) {
            gesture.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        }

        const cell = canvas.getBoundingClientRect().width / COLS;
        if (gesture.axis === 'x') {
            while (Math.abs(clientX - gesture.lastX) >= cell) {
                const direction = Math.sign(clientX - gesture.lastX);
                movePiece(direction, 0);
                gesture.lastX += direction * cell;
            }
        } else if (gesture.axis === 'y') {
            while (clientY - gesture.lastY >= cell) {
                softDrop();
                gesture.lastY += cell;
            }
        }
    }, { passive: true });

    canvas.addEventListener('touchend', e => {
        const g = gesture;
        gesture = null;
        if (!g || g.piece !== game.activePiece) return;
        if (!g.axis) {
            rotatePiece(1);
            return;
        }
        const dy = e.changedTouches[0].clientY - g.startY;
        const speed = dy / Math.max(1, e.timeStamp - g.startTime);
        if (g.axis === 'y' && dy > FLICK_DISTANCE && speed > FLICK_SPEED) hardDrop();
    }, { passive: true });

    canvas.addEventListener('touchcancel', () => { gesture = null; }, { passive: true });
}

function setupAutoPause() {
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && game.status === STATE.PLAYING) togglePause();
    });
}
