/* Entrada do jogador: teclado, botões e toque. */

const KEY_ACTIONS = {
    ArrowLeft: () => movePiece(-1, 0),
    KeyA: () => movePiece(-1, 0),
    ArrowRight: () => movePiece(1, 0),
    KeyD: () => movePiece(1, 0),
    ArrowDown: softDrop,
    KeyS: softDrop,
    ArrowUp: rotatePiece,
    KeyW: rotatePiece,
    Space: hardDrop
};

function setupKeyboard() {
    document.addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.code === 'Escape' && document.body.classList.contains('recipes-open')) {
            closeRecipes();
            return;
        }
        if (document.body.classList.contains('recipes-open')) return;
        if (e.code === 'KeyP') {
            if (!e.repeat) togglePause();
            return;
        }

        const action = KEY_ACTIONS[e.code];
        const inGame = game.status === STATE.PLAYING || game.status === STATE.RESOLVING;
        if (!action || !inGame) return;
        e.preventDefault(); // impede rolar a página durante a partida
        if (e.code === 'Space' && e.repeat) return;
        action();
    });
}

function setupButtons() {
    const onClick = (id, action) => {
        document.getElementById(id).addEventListener('click', e => {
            // Tira o foco após o clique, para Espaço/Enter não repetirem o botão
            if (e.detail > 0) e.currentTarget.blur();
            action();
        });
    };

    onClick('btnStartGame', () => (game.status === STATE.PAUSED ? togglePause() : startGame()));
    onClick('btnLeft', () => movePiece(-1, 0));
    onClick('btnRight', () => movePiece(1, 0));
    onClick('btnRotate', rotatePiece);
    onClick('btnDown', softDrop);
    onClick('btnDrop', hardDrop);
    onClick('btnPause', togglePause);
    onClick('btnRestart', startGame);
    onClick('btnRecipes', openRecipes);
    onClick('btnCloseRecipes', closeRecipes);
    onClick('btnSound', () => {
        sound.enabled = !sound.enabled;
        document.getElementById('soundIcon').textContent = sound.enabled ? '🔊' : '🔇';
    });
}

// Arrastar para os lados move, tocar gira e deslizar para baixo encaixa
function setupTouch() {
    const TAP_LIMIT = 14;
    const SWIPE_DOWN = 40;
    let start = null;
    let lastX = 0;
    let dragged = false;

    canvas.addEventListener('touchstart', e => {
        if (game.status !== STATE.PLAYING) return;
        const t = e.touches[0];
        start = { x: t.clientX, y: t.clientY, piece: game.activePiece };
        lastX = t.clientX;
        dragged = false;
    }, { passive: true });

    canvas.addEventListener('touchmove', e => {
        if (!start || start.piece !== game.activePiece) return;
        const x = e.touches[0].clientX;
        const cell = canvas.getBoundingClientRect().width / COLS;
        while (Math.abs(x - lastX) >= cell) {
            const dir = Math.sign(x - lastX);
            movePiece(dir, 0);
            lastX += dir * cell;
            dragged = true;
        }
    }, { passive: true });

    canvas.addEventListener('touchend', e => {
        // Ignora o gesto se a peça encaixou enquanto o dedo estava na tela
        if (!start || start.piece !== game.activePiece) {
            start = null;
            return;
        }
        const dx = e.changedTouches[0].clientX - start.x;
        const dy = e.changedTouches[0].clientY - start.y;
        start = null;
        if (dragged) return;
        if (Math.abs(dx) < TAP_LIMIT && Math.abs(dy) < TAP_LIMIT) rotatePiece();
        else if (dy > SWIPE_DOWN && dy > Math.abs(dx)) hardDrop();
    }, { passive: true });

    canvas.addEventListener('touchcancel', () => { start = null; }, { passive: true });
}

function setupAutoPause() {
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && game.status === STATE.PLAYING) togglePause();
    });
}
