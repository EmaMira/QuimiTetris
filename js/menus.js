/* Navegação nos menus: menu inicial, setas do teclado e fechar tocando fora. */

// Ao abrir um menu, ignora as setas por um instante: o jogador podia estar movendo a peça
const MENU_KEY_DELAY = 500;
let menuOpenedAt = 0;

function markMenuOpened() {
    menuOpenedAt = performance.now();
}

// Encerra a partida, se houver, e mostra o menu inicial
function openStartMenu() {
    closeDialogs();
    saveRecord();
    resetGameState();
    game.activePiece = null;
    game.status = STATE.START;
    previewMode();
    updateHUD();
    showStartMenu('Laboratório Interativo', 'Vamos sintetizar?', 'Junte átomos e forme substâncias. O átomo central precisa tocar todos os outros.');
}

function showStartMenu(tag, title, desc) {
    setStatusBanner('Pronto para sintetizar');
    showOverlay(tag, title, desc, 'Iniciar partida');
}

/* --------------------------------------------------------------------------
   SETAS DO TECLADO
   -------------------------------------------------------------------------- */

const MENU_ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

function getOpenMenu() {
    const dialogs = document.querySelectorAll('dialog[open]');
    if (dialogs.length > 0) return dialogs[dialogs.length - 1];
    if (document.body.classList.contains('recipes-open')) return null;
    return document.querySelector('.board-overlay:not(.hidden)');
}

function getMenuItems(menu) {
    return [...menu.querySelectorAll('button:enabled, input:checked, input[type="checkbox"], input[type="range"]')].filter(el => el.getClientRects().length > 0);
}

// Move o foco entre os botões do menu aberto. Retorna true se a tecla foi usada.
function navigateMenu(e) {
    const arrow = MENU_ARROWS[e.code];
    const menu = arrow && getOpenMenu();
    if (!menu || performance.now() - menuOpenedAt < MENU_KEY_DELAY) return false;

    const focused = document.activeElement;
    const isOption = ['radio', 'range'].includes(focused.type);
    if (isOption && arrow[0] !== 0) return false; // esquerda e direita mudam o valor

    const items = getMenuItems(menu);
    const isInside = menu.contains(focused) && items.includes(focused);
    const target = isInside
        ? findNearest(items, focused, arrow)
        : items.find(el => el.matches('.btn-primary, .btn-dialog')) || items[0];
    if (!target) return isOption;
    target.focus();
    return true;
}

// O item mais próximo na direção da seta, pela posição na tela. Para os lados, só na mesma linha.
function findNearest(items, from, [dx, dy]) {
    const center = el => {
        const { left, top, width, height } = el.getBoundingClientRect();
        return { x: left + width / 2, y: top + height / 2, height };
    };
    const origin = center(from);
    let best = null;
    let bestDistance = Infinity;
    for (const el of items) {
        const { x, y, height } = center(el);
        const isSameRow = Math.abs(y - origin.y) < (height + origin.height) / 2;
        const ahead = (x - origin.x) * dx + (y - origin.y) * dy;
        const aside = Math.abs((x - origin.x) * dy) + Math.abs((y - origin.y) * dx);
        const distance = ahead + aside * 2;
        if (ahead > 1 && distance < bestDistance && (dy !== 0 || isSameRow)) {
            best = el;
            bestDistance = distance;
        }
    }
    return best;
}

/* --------------------------------------------------------------------------
   FECHAR E VOLTAR
   -------------------------------------------------------------------------- */

function setupMenus() {
    const albumDialog = document.getElementById('albumDialog');
    // Esc na ficha volta para a lista; na lista, fecha o álbum
    albumDialog.addEventListener('cancel', e => {
        if (!isAlbumDetailOpen()) return;
        e.preventDefault();
        showAlbumList();
    });
    // O clique fora da caixa chega ao próprio <dialog>
    for (const dialog of [albumDialog, document.getElementById('soundDialog')]) {
        dialog.addEventListener('click', e => {
            const { left, right, top, bottom } = dialog.getBoundingClientRect();
            const isOutside = e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom;
            if (e.target === dialog && isOutside) dialog.close();
        });
    }

    document.getElementById('reportDialog').addEventListener('cancel', e => {
        e.preventDefault();
        openStartMenu();
    });

    // Gaveta de receitas: tocar fora só fecha, sem acionar o que está embaixo
    const drawer = document.getElementById('recipesDrawer');
    for (const type of ['pointerdown', 'touchstart', 'click']) {
        document.addEventListener(type, e => {
            if (!document.body.classList.contains('recipes-open') || drawer.contains(e.target)) return;
            e.stopPropagation();
            if (type !== 'click') return;
            e.preventDefault();
            closeRecipes();
        }, { capture: true });
    }
}
