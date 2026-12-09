/* Receita secreta: fica fora do receituário até o jogador descobrir. */

const SECRET_KEY = 'quimitetris-secret-found';
const FART_DELAY = 0.92; // segundos até o personagem soltar o pum, conforme a animação em game.css
let isSecretFound = loadSecret();

// O navegador pode bloquear o armazenamento; nesse caso a descoberta vale só até fechar a página
function loadSecret() {
    try {
        return localStorage.getItem(SECRET_KEY) === '1';
    } catch {
        return false;
    }
}

function isRecipeVisible(recipe) {
    return !recipe.secret || isSecretFound;
}

// Retorna true se for a primeira descoberta
function celebrateSecret() {
    playFart();
    if (isSecretFound) return false;
    isSecretFound = true;
    try {
        localStorage.setItem(SECRET_KEY, '1');
    } catch { /* sem armazenamento */ }
    updateUnlocked();
    return true;
}

function playFart() {
    sound.fart(FART_DELAY);
    const scene = document.getElementById('fartScene');
    scene.classList.remove('active');
    void scene.getBoundingClientRect(); // reinicia a animação se já estiver tocando
    scene.classList.add('active');
}

function setupSecret() {
    const scene = document.getElementById('fartScene');
    scene.addEventListener('animationend', e => {
        if (e.target === scene) scene.classList.remove('active');
    });
}
