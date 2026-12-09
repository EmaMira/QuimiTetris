/* Álbum: coleção permanente das substâncias formadas, guardada no navegador. */

const album = loadAlbum(); // quantas vezes cada substância foi formada, por id

let shownRecipe = null; // ficha aberta

const STATE_NAMES = { gas: 'Gás', liquid: 'Líquido', solid: 'Sólido' };
const BOND_NAMES = { 1: 'simples', 2: 'dupla', 3: 'tripla' };

function loadAlbum() {
    let saved = {};
    try {
        saved = JSON.parse(readStorage('album')) || {};
    } catch { /* dado inválido: começa vazio */ }
    const counts = {};
    for (const { id } of RECIPES) {
        if (saved[id] > 0) counts[id] = saved[id];
    }
    if (isSecretFound && !counts.H2S) counts.H2S = 1; // descoberta antes de existir o álbum
    return counts;
}

// Registra as substâncias formadas e devolve as que são novas no álbum
function addToAlbum(recipes) {
    if (tutorial.active) return [];
    const added = recipes.filter(({ id }, i) => !album[id] && recipes.findIndex(r => r.id === id) === i);
    for (const { id } of recipes) album[id] = (album[id] || 0) + 1;
    writeStorage('album', JSON.stringify(album));
    if (added.length > 0) renderAlbumCount();
    return added;
}

function renderAlbumCount() {
    const found = Object.keys(album).length;
    document.getElementById('btnAlbum').textContent = `Álbum: ${found} de ${RECIPES.length}`;
    document.getElementById('albumCount').textContent = `${found} de ${RECIPES.length} substâncias formadas`;
    document.getElementById('albumBar').style.width = `${found / RECIPES.length * 100}%`;
}

function openAlbum() {
    shownRecipe = null;
    renderAlbumCount();
    document.getElementById('albumList').replaceChildren(...RECIPES.map(createAlbumCard));
    showAlbumList();
    const dialog = document.getElementById('albumDialog');
    dialog.showModal();
    dialog.scrollTop = 0;
    markMenuOpened();
}

function createAlbumCard(recipe) {
    const isFound = Boolean(album[recipe.id]);
    const isHidden = !isRecipeVisible(recipe);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'album-card';
    card.disabled = !isFound;
    card.innerHTML = `
        <canvas aria-hidden="true"></canvas>
        <strong>${isHidden ? '?' : recipe.formula}</strong>
        <span>${isHidden ? 'Receita secreta' : recipe.name}</span>
        <small>${isFound ? `Formada ${album[recipe.id]}x` : 'Ainda não formada'}</small>
    `;
    if (!isHidden) drawRecipeDiagram(card.querySelector('canvas'), recipe);
    card.dataset.id = recipe.id;
    card.addEventListener('click', () => showAlbumDetail(recipe));
    return card;
}

function showAlbumDetail(recipe) {
    drawRecipeDiagram(document.getElementById('albumDiagram'), recipe);
    const bond = isIonic(recipe) ? 'Iônica: elétrons transferidos' : `Covalente ${BOND_NAMES[recipe.bond]}: elétrons compartilhados`;
    const texts = {
        albumFormula: recipe.formula,
        albumName: recipe.name,
        albumBond: bond,
        albumState: STATE_NAMES[recipe.state],
        albumUse: recipe.use,
        albumFact: recipe.fact
    };
    shownRecipe = recipe;
    for (const [id, text] of Object.entries(texts)) document.getElementById(id).textContent = text;
    const wasOpen = isAlbumDetailOpen();
    setAlbumView(true);
    document.getElementById('albumSteps').hidden = getFoundRecipes().length < 2;
    document.getElementById('albumDialog').scrollTop = 0;
    if (!wasOpen) document.getElementById('btnAlbumBack').focus();
}

// Volta à lista, no cartão que estava aberto
function showAlbumList() {
    setAlbumView(false);
    if (shownRecipe) document.querySelector(`.album-card[data-id="${shownRecipe.id}"]`).focus();
    shownRecipe = null;
}

function isAlbumDetailOpen() {
    return !document.getElementById('albumDetail').hidden;
}

function getFoundRecipes() {
    return RECIPES.filter(({ id }) => album[id]);
}

// step: 1 = próxima ficha, -1 = anterior
function stepAlbum(step) {
    const found = getFoundRecipes();
    const index = found.indexOf(shownRecipe) + step;
    showAlbumDetail(found[(index + found.length) % found.length]);
}

function setAlbumView(isDetail) {
    document.getElementById('albumDetail').hidden = !isDetail;
    document.getElementById('albumOverview').hidden = isDetail;
}
