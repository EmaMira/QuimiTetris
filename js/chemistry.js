/* Busca por átomos vizinhos que completem alguma receita. */

const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Retorna { recipe, cells } da primeira receita encontrada, ou null.
// RECIPES está em ordem de prioridade: as moléculas maiores vêm primeiro.
function findMolecule(board) {
    for (const recipe of RECIPES) {
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const el = board[r][c];
                if (!el || !recipe.req[el]) continue;
                const cells = findRecipeCells(board, { r, c, el }, recipe.req);
                if (cells) return { recipe, cells };
            }
        }
    }
    return null;
}

// Expande o grupo a partir de uma célula até reunir todos os átomos da receita
function findRecipeCells(board, startCell, req) {
    const targetSize = Object.values(req).reduce((a, b) => a + b, 0);
    const path = [startCell];
    const counts = { [startCell.el]: 1 };
    const visited = new Set([`${startCell.r},${startCell.c}`]);

    function expand() {
        if (path.length === targetSize) return true;

        for (const nb of findNeighbors()) {
            visited.add(nb.key);
            counts[nb.el] = (counts[nb.el] || 0) + 1;
            path.push(nb);

            if (expand()) return true;

            path.pop();
            counts[nb.el]--;
            visited.delete(nb.key);
        }
        return false;
    }

    function findNeighbors() {
        const neighbors = [];
        for (const node of path) {
            for (const [dr, dc] of DIRECTIONS) {
                const r = node.r + dr;
                const c = node.c + dc;
                const key = `${r},${c}`;
                if (r < 0 || r >= ROWS || c < 0 || c >= COLS || visited.has(key)) continue;
                const el = board[r][c];
                if (el && (counts[el] || 0) < (req[el] || 0)) neighbors.push({ r, c, el, key });
            }
        }
        return neighbors;
    }

    return expand() ? path : null;
}
