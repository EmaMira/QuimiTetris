/* Receita secreta: fica fora do receituário até o jogador descobrir. */

const FART_DELAY = 0.92; // segundos até o personagem soltar o pum, conforme a animação em game.css
let isSecretFound = readStorage('secret-found') === '1';

function isRecipeVisible(recipe) {
    return !recipe.secret || isSecretFound;
}

// Retorna true se for a primeira descoberta
function celebrateSecret() {
    playFart();
    if (isSecretFound) return false;
    isSecretFound = true;
    writeStorage('secret-found', '1');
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
