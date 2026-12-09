/* Dados guardados no navegador. Se ele bloquear o armazenamento, valem só até fechar a página. */

const STORAGE_PREFIX = 'quimitetris-';

function readStorage(key) {
    try {
        return localStorage.getItem(STORAGE_PREFIX + key);
    } catch {
        return null;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(STORAGE_PREFIX + key, value);
    } catch { /* sem armazenamento */ }
}
