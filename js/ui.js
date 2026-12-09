/* Interface em HTML: placar, avisos, telas sobre o tabuleiro e receituário. */

function initUILists() {
    // 1. Renderiza Receituário à direita com mini-blocos coloridos
    const recipesContainer = document.getElementById('recipesList');
    recipesContainer.innerHTML = RECIPES.map(r => `
        <div class="recipe-row" id="recipe-${r.id}">
            <div class="recipe-tile-badge" style="background-color: ${r.badgeColor};">${r.formula}</div>
            <div class="recipe-details">
                <div class="recipe-details-title">
                    <span>${r.name}</span>
                    <span class="recipe-pts-tag">+${r.points} pts</span>
                </div>
                <div class="recipe-details-desc">${r.desc}</div>
            </div>
        </div>
    `).join('');

    // 2. Renderiza os 11 Elementos Químicos coloridos abaixo do cartão branco
    const tilesRow = document.getElementById('availableTilesRow');
    tilesRow.innerHTML = Object.values(ELEMENTS).map(el => `
        <div class="domino-element-card" style="background-color: ${el.color};" title="${el.name} (${el.symbol}) — ${el.role}">
            <span class="el-num">${el.atomic}</span>
            ${el.noble ? '<span class="el-noble-star" title="Gás Nobre Inerte">★</span>' : ''}
            <span class="el-sym">${el.symbol}</span>
            <span class="el-val">${el.valence}</span>
        </div>
    `).join('');
}

function updateHUD() {
    document.getElementById('scoreVal').textContent = game.score;
    document.getElementById('levelVal').textContent = game.level;
    document.getElementById('substancesVal').textContent = game.substances;
    document.getElementById('chancesVal').textContent =
        '❤️'.repeat(game.chances) + '🤍'.repeat(MAX_CHANCES - game.chances);
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const total = Math.floor(game.elapsedMs / 1000);
    const mins = String(Math.floor(total / 60)).padStart(2, '0');
    const secs = String(total % 60).padStart(2, '0');
    const text = `${mins}:${secs}`;
    const el = document.getElementById('timerVal');
    if (el.textContent !== text) el.textContent = text;
}

function showOverlay(tag, title, desc, btnText, showStats) {
    document.getElementById('overlayTag').textContent = tag;
    document.getElementById('overlayTitle').textContent = title;
    document.getElementById('overlayDesc').textContent = desc;
    document.getElementById('btnStartGame').textContent = btnText;
    document.getElementById('overlaySummary').style.display = showStats ? 'grid' : 'none';
    document.getElementById('finalScore').textContent = game.score;
    document.getElementById('finalSubstances').textContent = game.substances;
    document.getElementById('boardOverlay').classList.remove('hidden');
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
        if (game.status === STATE.PLAYING) text.textContent = 'Monte e faça reagir!';
    }, 2200);
}

let recipeTimeout = null;
function highlightRecipes(ids) {
    clearTimeout(recipeTimeout);
    const clear = () => document.querySelectorAll('.recipe-row.highlighted').forEach(el => el.classList.remove('highlighted'));
    clear();
    for (const id of ids) {
        const card = document.getElementById(`recipe-${id}`);
        void card.offsetWidth; // reinicia a animação se a receita se repetir
        card.classList.add('highlighted');
    }
    recipeTimeout = setTimeout(clear, 1800);
}

// Mostra no botão Reagir quais substâncias estão prontas
function updateReactButton() {
    const formulas = game.reactions.map(({ recipe }) => recipe.formula);
    const extra = formulas.length > 3 ? ` +${formulas.length - 3}` : '';
    document.getElementById('reactLabel').textContent =
        formulas.length ? `Reagir: ${formulas.slice(0, 3).join(', ')}${extra}` : 'Reagir';
    document.getElementById('btnReact').classList.toggle('ready', formulas.length > 0);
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
