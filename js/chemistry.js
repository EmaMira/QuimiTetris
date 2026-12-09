/* Busca por substâncias montadas no tabuleiro, respeitando a geometria:
   o átomo central precisa tocar (lado a lado) todos os outros átomos da receita. */

const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Lista as substâncias formadas: [{ recipe, cells }], com o átomo central em cells[0].
// Cada átomo entra em uma só reação. A ordem de RECIPES define a prioridade.
function findReactions(board) {
    const reactions = [];
    const used = new Set();
    for (const recipe of RECIPES.filter(isRecipeInMode)) {
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cells = matchRecipeAt(board, recipe, r, c, used);
                if (!cells) continue;
                cells.forEach(cell => used.add(`${cell.r},${cell.c}`));
                reactions.push({ recipe, cells });
            }
        }
    }
    return reactions;
}

// Tenta montar a receita com o átomo central em (r, c)
function matchRecipeAt(board, recipe, r, c, used) {
    if (board[r][c] !== recipe.center || used.has(`${r},${c}`)) return null;

    const missing = { ...recipe.req };
    missing[recipe.center]--;
    const cells = [{ r, c }];
    for (const [dr, dc] of DIRECTIONS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || used.has(`${nr},${nc}`)) continue;
        if (missing[board[nr][nc]] > 0) {
            missing[board[nr][nc]]--;
            cells.push({ r: nr, c: nc });
        }
    }
    return Object.values(missing).every(n => n === 0) ? cells : null;
}
