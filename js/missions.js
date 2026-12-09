/* Missões e progressão: cada nível libera elementos e traz um objetivo. */

const hasMetal = ({ req }) => Object.keys(req).some(el => ELEMENTS[el].metal);
const isIonic = hasMetal; // neste receituário, todo composto com metal é iônico
const isCovalent = recipe => !isIonic(recipe);
const isOxide = recipe => hasMetal(recipe) && Boolean(recipe.req.O);
const isOneOf = (...ids) => ({ id }) => ids.includes(id);
const isLargeMolecule = isOneOf('H2O', 'CO2', 'SO2', 'NH3', 'CH4', 'H2S');

// Uma missão conta substâncias ("counts") ou gases nobres liberados ("nobles").
const LEVELS = [
    {
        title: 'Primeiras ligações',
        elements: ['H', 'O'],
        lesson: '',
        mission: { text: 'Forme água (H₂O)', target: 3, counts: isOneOf('H2O') }
    },
    {
        title: 'Carbono',
        elements: ['C'],
        secretElements: ['S'], // começa a cair sem ser anunciado
        lesson: 'O carbono faz quatro ligações. Entre dois oxigênios, ele forma o gás carbônico.',
        mission: { text: 'Forme gás carbônico (CO₂)', target: 2, counts: isOneOf('CO2') }
    },
    {
        title: 'Sódio e cloro',
        elements: ['Na', 'Cl'],
        lesson: 'O sódio cede um elétron ao cloro. Os íons se atraem e formam o sal de cozinha.',
        mission: { text: 'Forme sal de cozinha (NaCl)', target: 3, counts: isOneOf('NaCl') }
    },
    {
        title: 'Nitrogênio',
        elements: ['N'],
        lesson: 'O nitrogênio é quase 80% do ar. No gás N₂, os dois átomos se unem por uma ligação tripla.',
        mission: { text: 'Use nitrogênio (N₂ ou NH₃)', target: 2, counts: isOneOf('N2', 'NH3') }
    },
    {
        title: 'Potássio e cálcio',
        elements: ['K', 'Ca'],
        lesson: 'Metais cedem elétrons: o potássio cede um e o cálcio cede dois. Por isso CaCl₂ leva dois cloros.',
        mission: { text: 'Forme compostos iônicos', target: 4, counts: isIonic }
    },
    {
        title: 'Magnésio',
        elements: ['Mg'],
        lesson: 'Um metal ligado ao oxigênio forma um óxido, como a cal virgem (CaO) e o MgO.',
        mission: { text: 'Forme óxidos de metais', target: 3, counts: isOxide }
    },
    {
        title: 'Gases nobres',
        elements: ['He', 'Ne'],
        lesson: 'Hélio e neônio têm a camada de valência completa e não se ligam. Complete a linha para liberá-los.',
        mission: { text: 'Libere gases nobres', target: 2, nobles: true }
    },
    {
        title: 'Moléculas maiores',
        elements: [],
        lesson: 'A água e o gás carbônico têm 3 átomos, a amônia tem 4 e o metano tem 5: experimente montar os maiores!',
        mission: { text: 'Forme moléculas com 3 ou mais átomos', target: 4, counts: isLargeMolecule }
    }
];

// Depois do último nível, as missões são sorteadas daqui
const EXTRA_MISSIONS = [
    { text: 'Forme água (H₂O)', target: 3, counts: isOneOf('H2O') },
    { text: 'Forme gás carbônico (CO₂)', target: 2, counts: isOneOf('CO2') },
    { text: 'Forme compostos iônicos', target: 6, counts: isIonic },
    { text: 'Forme substâncias covalentes', target: 6, counts: isCovalent },
    { text: 'Forme óxidos de metais', target: 4, counts: isOxide },
    { text: 'Libere gases nobres', target: 3, nobles: true },
    { text: 'Forme moléculas com 3 ou mais átomos', target: 4, counts: isLargeMolecule }
];

function getUnlockedElements(level) {
    return getMode().levels.slice(0, level).flatMap(({ elements, secretElements = [] }) => [...elements, ...secretElements]);
}

function isRecipeUnlocked(recipe, level) {
    const unlocked = getUnlockedElements(level);
    return isRecipeInMode(recipe) && Object.keys(recipe.req).every(el => unlocked.includes(el));
}

function setLevel(level) {
    const previousText = game.mission && game.mission.text;
    game.level = level;
    game.dropInterval = Math.max(DROP_INTERVAL_MIN, DROP_INTERVAL_START - (level - 1) * DROP_INTERVAL_STEP);
    const { levels } = getMode();
    game.mission = level <= levels.length ? levels[level - 1].mission : pickExtraMission(previousText);
    game.missionProgress = 0;
}

function pickExtraMission(previousText) {
    const options = getMode().extraMissions.filter(({ text }) => text !== previousText);
    return options[Math.floor(Math.random() * options.length)];
}

function addMissionProgress(amount) {
    game.missionProgress = Math.min(game.mission.target, game.missionProgress + amount);
    updateMission();
}

function countSubstances(recipes) {
    const { counts } = game.mission;
    if (counts) addMissionProgress(recipes.filter(counts).length);
}

function countNobleGases(amount) {
    if (game.mission.nobles) addMissionProgress(amount);
}

function isMissionComplete() {
    return game.missionProgress >= game.mission.target;
}

function getMissionText() {
    return `${game.mission.text}: ${game.missionProgress}/${game.mission.target}`;
}

// Sobe de nível e dá o bônus
function completeMission() {
    const bonus = MISSION_POINTS * game.level;
    game.score += bonus;
    setLevel(game.level + 1);
    updateHUD();
    updateMission();
    updateUnlocked();
    sound.levelUp();
    setStatusBanner(`Missão cumprida! +${bonus}`, true);
}

// Nos níveis com novidade, pausa para apresentá-la
function announceLevel() {
    const info = getMode().levels[game.level - 1];
    if (!info) return;
    resumeOnClose = false; // se a gaveta estiver aberta, fechá-la não pula o aviso
    releaseAllInputs();
    game.status = STATE.PAUSED;
    const { text, target } = game.mission;
    showOverlay(
        `Nível ${game.level}`,
        info.title,
        info.lesson,
        'Continuar',
        { elements: info.elements, mission: `${text}: ${target}` }
    );
}
