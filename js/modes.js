/* Assuntos do jogo: cada um tem seus próprios níveis e missões.
   Um link pode abrir o jogo já no assunto certo. Ex.: index.html?modo=ionicas */

const LARGE_MOLECULES_LEVEL = LEVELS.find(({ title }) => title === 'Moléculas maiores');

// "accepts": receitas que reagem neste assunto. "topic": perguntas conceituais do quiz (sem ele, todas).
// "weights": muda a frequência com que os elementos caem, no assunto todo ou em um nível.
const MODES = {
    completo: {
        name: 'Completo',
        accepts: () => true,
        levels: LEVELS,
        extraMissions: EXTRA_MISSIONS
    },
    covalentes: {
        name: 'Covalentes',
        topic: 'covalent',
        accepts: isCovalent,
        levels: [
            LEVELS[0],
            LEVELS[1],
            LEVELS.find(({ title }) => title === 'Nitrogênio'),
            {
                title: 'Cloro',
                elements: ['Cl'],
                lesson: 'O cloro faz só uma ligação: com o hidrogênio forma HCl e com outro cloro forma Cl₂.',
                mission: { text: 'Use cloro (HCl ou Cl₂)', target: 3, counts: isOneOf('HCl', 'Cl2') }
            },
            LARGE_MOLECULES_LEVEL
        ],
        extraMissions: [
            { text: 'Forme água (H₂O)', target: 3, counts: isOneOf('H2O') },
            { text: 'Forme gás carbônico (CO₂)', target: 2, counts: isOneOf('CO2') },
            { text: 'Use nitrogênio (N₂ ou NH₃)', target: 3, counts: isOneOf('N2', 'NH3') },
            { text: 'Forme moléculas com 3 ou mais átomos', target: 4, counts: isLargeMolecule }
        ]
    },
    ionicas: {
        name: 'Iônicas',
        topic: 'ionic',
        accepts: isIonic,
        levels: [
            {
                title: 'Sódio e cloro',
                elements: ['Na', 'Cl'],
                weights: { Na: 12, Cl: 12 },
                lesson: '',
                mission: { text: 'Forme sal de cozinha (NaCl)', target: 3, counts: isOneOf('NaCl') }
            },
            {
                title: 'Oxigênio e enxofre',
                elements: ['O', 'S'],
                weights: { Na: 24, Cl: 10, O: 5, S: 2 },
                lesson: 'O oxigênio e o enxofre recebem dois elétrons. Como o sódio cede só um, são dois sódios: Na₂O e Na₂S.',
                mission: { text: 'Forme Na₂O ou Na₂S', target: 2, counts: isOneOf('Na2O', 'Na2S') }
            },
            {
                ...LEVELS.find(({ title }) => title === 'Potássio e cálcio'),
                weights: { Na: 14, Cl: 14, O: 10, S: 2 }
            },
            {
                ...LEVELS.find(({ title }) => title === 'Magnésio'),
                weights: { Na: 14, Cl: 18, O: 14, S: 2 }
            },
            {
                title: 'Íons de carga 2+',
                elements: [],
                weights: { Na: 14, Cl: 18, O: 14, S: 2 }, // vale também daqui em diante
                lesson: 'O cálcio e o magnésio cedem dois elétrons: a um só oxigênio ou a dois cloros.',
                mission: { text: 'Use cálcio ou magnésio', target: 4, counts: isOneOf('CaCl2', 'MgCl2', 'CaO', 'MgO') }
            }
        ],
        extraMissions: [
            { text: 'Forme sal de cozinha (NaCl)', target: 3, counts: isOneOf('NaCl') },
            { text: 'Forme óxidos de metais', target: 4, counts: isOxide },
            { text: 'Use cálcio ou magnésio', target: 4, counts: isOneOf('CaCl2', 'MgCl2', 'CaO', 'MgO') },
            { text: 'Forme compostos iônicos', target: 6, counts: isIonic }
        ]
    },
    nobres: {
        name: 'Gases nobres',
        topic: 'noble',
        accepts: () => true,
        weights: { He: 12, Ne: 12 },
        levels: [
            {
                title: 'Hélio e neônio',
                elements: ['H', 'O', 'He', 'Ne'],
                lesson: '',
                mission: { text: 'Libere gases nobres', target: 4, nobles: true }
            },
            {
                title: 'Carbono',
                elements: ['C'],
                lesson: 'O carbono reage com o hidrogênio e o oxigênio. O hélio e o neônio, já estáveis, continuam sem reagir.',
                mission: { text: 'Libere gases nobres', target: 6, nobles: true }
            },
            {
                title: 'Nitrogênio',
                elements: ['N'],
                lesson: 'O N₂ também é pouco reativo, mas por outro motivo: sua ligação tripla é muito forte.',
                mission: { text: 'Libere gases nobres', target: 8, nobles: true }
            }
        ],
        extraMissions: [
            { text: 'Libere gases nobres', target: 8, nobles: true },
            { text: 'Forme água (H₂O)', target: 3, counts: isOneOf('H2O') }
        ]
    }
};

let selectedMode = readModeFromLink(); // vale a partir da próxima partida

function readModeFromLink() {
    const id = new URLSearchParams(location.search).get('modo');
    return Object.hasOwn(MODES, id) ? id : 'completo';
}

// O tutorial usa sempre o jogo completo
function getMode() {
    return tutorial.active ? MODES.completo : MODES[game.mode];
}

function isRecipeInMode(recipe) {
    return getMode().accepts(recipe);
}

function getElementWeight(el) {
    const { levels, weights = {} } = getMode();
    const level = levels[Math.min(game.level, levels.length) - 1];
    return { ...weights, ...level.weights }[el] || ELEMENTS[el].weight;
}

function setupModes() {
    const options = document.getElementById('modeOptions');
    options.innerHTML = Object.entries(MODES).map(([id, { name }]) => `
        <label><input type="radio" name="mode" value="${id}" ${id === selectedMode ? 'checked' : ''}><span>${name}</span></label>
    `).join('');
    options.addEventListener('change', e => {
        selectedMode = e.target.value;
        previewMode();
        renderRecord();
    });
}

// Antes da partida, mostra a missão, as receitas e a próxima peça do assunto escolhido
function previewMode() {
    game.mode = selectedMode;
    setLevel(1);
    updateMission();
    updateUnlocked();
    game.nextPiece = createPiece();
    renderNextPiecePreview();
}
