/* Ponto de entrada: prepara a tela e inicia o laço principal. */

let lastTime = performance.now();

function gameLoop(timestamp) {
    // Limita saltos de tempo (ex.: a aba ficou em segundo plano)
    const deltaTime = Math.min(100, Math.max(0, timestamp - lastTime));
    lastTime = timestamp;

    if (game.status === STATE.PLAYING) {
        if (!tutorial.active) game.elapsedMs += deltaTime;
        updateTimerDisplay();
        updateHeldInputs(deltaTime);
        updatePiece(deltaTime, held.down);
    }

    drawBoard(deltaTime);
    requestAnimationFrame(gameLoop);
}

initUILists();
setupKeyboard();
setupButtons();
setupTouch();
setupAutoPause();
setupSecret();
setupRecord();
renderAlbumCount();
document.getElementById('btnTutorial').hidden = !tutorial.done; // na primeira vez, já começa por ele
setLevel(1);
updateHUD();
updateMission();
updateUnlocked();
game.nextPiece = createPiece();
renderStaticDrawings();
document.fonts.ready.then(renderStaticDrawings); // redesenha com as fontes carregadas
requestAnimationFrame(gameLoop);
