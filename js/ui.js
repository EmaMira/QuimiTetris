/* Interface em HTML: placar, avisos, telas sobre o tabuleiro e receituário. */

function initUILists() {
    document.getElementById('recipesList').innerHTML = RECIPES.map(r => `
        <div class="recipe" id="recipe-${r.id}" title="${r.desc}">
            <canvas aria-hidden="true"></canvas>
            <div>
                <strong>${r.formula}</strong>
                <span>${r.name}</span>
                <small>${r.points} pts</small>
            </div>
        </div>
    `).join('');

    const families = [
        ['Não-metais', el => !el.metal && !el.noble],
        ['Metais', el => el.metal],
        ['Gases nobres', el => el.noble]
    ];
    document.getElementById('elementsLegend').innerHTML = families.map(([title, belongs]) => `
        <div class="family">
            <h3>${title}</h3>
            <div class="family-atoms">
                ${Object.values(ELEMENTS).filter(belongs).map(el => `
                    <div class="element" id="element-${el.symbol}" title="${el.role}">
                        <canvas aria-hidden="true"></canvas>
                        <span>${el.name}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function updateHUD() {
    document.getElementById('scoreVal').textContent = game.score.toLocaleString('pt-BR');
    document.getElementById('levelVal').textContent = game.level;
    document.getElementById('substancesVal').textContent = game.substances;
    const hearts = document.getElementById('chancesVal');
    hearts.setAttribute('aria-label', `${game.chances} de ${MAX_CHANCES} chances`);
    hearts.innerHTML = Array.from({ length: MAX_CHANCES }, (_, i) =>
        `<svg class="heart ${i < game.chances ? '' : 'lost'}"><use href="#i-heart"/></svg>`
    ).join('');
    updateTimerDisplay();
}

function formatTime() {
    const total = Math.floor(game.elapsedMs / 1000);
    const mins = String(Math.floor(total / 60)).padStart(2, '0');
    const secs = String(total % 60).padStart(2, '0');
    return `${mins}:${secs}`;
}

function updateTimerDisplay() {
    const text = formatTime();
    const el = document.getElementById('timerVal');
    if (el.textContent !== text) el.textContent = text;
}

function showOverlay(tag, title, desc, btnText, { summary = false, restart = false, elements = [], mission = '' } = {}) {
    document.getElementById('overlayTag').textContent = tag;
    document.getElementById('overlayTitle').textContent = title;
    document.getElementById('overlayDesc').textContent = desc;
    document.getElementById('btnStartGame').textContent = btnText;
    document.getElementById('btnRestart').hidden = !restart;
    document.getElementById('overlaySummary').hidden = !summary;
    document.getElementById('btnTutorial').hidden = !isBetweenGames();
    document.getElementById('modeField').hidden = !isBetweenGames();
    document.getElementById('btnAlbum').hidden = Boolean(mission); // só fora do aviso de nível
    renderRecord();
    document.getElementById('finalScore').textContent = game.score.toLocaleString('pt-BR');
    document.getElementById('finalSubstances').textContent = game.substances;
    document.getElementById('finalLevel').textContent = game.level;
    showNewElements(elements);
    document.getElementById('overlayMission').hidden = !mission;
    document.getElementById('overlayMission').textContent = mission;
    document.getElementById('boardOverlay').classList.remove('hidden');
}

// Antes da primeira partida ou depois do fim de jogo
function isBetweenGames() {
    return game.status === STATE.START || game.status === STATE.GAMEOVER;
}

function showNewElements(elements) {
    const container = document.getElementById('overlayElements');
    container.hidden = elements.length === 0;
    container.innerHTML = elements.map(() => '<canvas></canvas>').join('');
    container.querySelectorAll('canvas').forEach((el, i) => drawAtom(setupCanvas(el, 52, 52), 0, 0, 52, elements[i]));
}

function updateMission() {
    const { text, target } = game.mission;
    document.getElementById('missionText').textContent = text;
    document.getElementById('missionCount').textContent = `${game.missionProgress} de ${target}`;
    document.getElementById('missionBar').style.width = `${game.missionProgress / target * 100}%`;
}

// Apaga da legenda os elementos bloqueados e mostra só as receitas possíveis neste nível
function updateUnlocked() {
    const unlocked = getUnlockedElements(game.level);
    for (const el of Object.keys(ELEMENTS)) {
        document.getElementById(`element-${el}`).classList.toggle('locked', !unlocked.includes(el));
    }
    for (const recipe of RECIPES) {
        const isAvailable = isRecipeUnlocked(recipe, game.level) && isRecipeVisible(recipe);
        document.getElementById(`recipe-${recipe.id}`).hidden = !isAvailable;
    }
}

function hideOverlay() {
    document.getElementById('boardOverlay').classList.add('hidden');
}

let statusTimeout = null;
function setStatusBanner(msg, isReaction = false) {
    const pill = document.getElementById('statusPill');
    const text = document.getElementById('statusText');
    clearTimeout(statusTimeout);
    text.textContent = msg;
    pill.classList.toggle('reaction-active', isReaction);
    statusTimeout = setTimeout(() => {
        pill.classList.remove('reaction-active');
        if (game.status === STATE.PLAYING) text.textContent = tutorial.active ? 'Tutorial' : getMissionText();
    }, 2200);
}

let recipeTimeout = null;
function highlightRecipes(ids) {
    clearTimeout(recipeTimeout);
    const clear = () => document.querySelectorAll('.recipe.highlighted').forEach(el => el.classList.remove('highlighted'));
    clear();
    ids.forEach(id => document.getElementById(`recipe-${id}`).classList.add('highlighted'));
    recipeTimeout = setTimeout(clear, 1800);
}

function toggleSound() {
    sound.enabled = !sound.enabled;
    document.getElementById('soundIcon').setAttribute('href', sound.enabled ? '#i-sound' : '#i-mute');
}

// Gaveta de receitas (celular): pausa ao abrir e retoma ao fechar
let resumeOnClose = false;
function openRecipes() {
    resumeOnClose = game.status === STATE.PLAYING || game.status === STATE.RESOLVING;
    if (game.status === STATE.PLAYING) togglePause();
    document.body.classList.add('recipes-open');
}

function closeRecipes() {
    document.body.classList.remove('recipes-open');
    if (resumeOnClose && game.status === STATE.PAUSED) togglePause();
    resumeOnClose = false;
}
