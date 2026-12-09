/* Ponto de entrada: prepara a tela e inicia o laço principal. */

let lastTime = performance.now();

function gameLoop(timestamp) {
    // Limita saltos de tempo (ex.: a aba ficou em segundo plano)
    const deltaTime = Math.min(100, Math.max(0, timestamp - lastTime));
    lastTime = timestamp;

    if (game.status === STATE.PLAYING) {
        game.elapsedMs += deltaTime;
        game.dropCounter += deltaTime;
        updateTimerDisplay();

        if (game.dropCounter >= game.dropInterval) {
            game.dropCounter = 0;
            if (!movePiece(0, 1)) lockAndEvaluate();
        }
    }

    drawBoard(deltaTime);
    requestAnimationFrame(gameLoop);
}

initUILists();
setupKeyboard();
setupButtons();
setupMouse();
setupTouch();
setupAutoPause();
game.nextPiece = createPiece();
renderNextPiecePreview();
requestAnimationFrame(gameLoop);
