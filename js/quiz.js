/* Quiz da última chance e relatório de fim de jogo. */

const QUIZ_SIZE = 3;
const QUIZ_PASS = 2; // acertos necessários para ganhar a chance extra

// Perguntas conceituais. "needs": elementos que o jogador já precisa conhecer.
// A primeira opção é a correta (são embaralhadas ao exibir).
const CONCEPT_QUESTIONS = [
    {
        needs: ['H', 'O'],
        topic: 'covalent',
        text: 'Na molécula de água, qual átomo fica no centro?',
        options: ['Oxigênio', 'Hidrogênio', 'Os dois hidrogênios'],
        why: 'O oxigênio faz duas ligações, uma com cada hidrogênio.'
    },
    {
        needs: ['O'],
        topic: 'covalent',
        text: 'Que ligação une os dois átomos do gás oxigênio (O₂)?',
        options: ['Dupla', 'Simples', 'Tripla'],
        why: 'Cada oxigênio compartilha dois elétrons: O=O.'
    },
    {
        needs: ['C'],
        topic: 'covalent',
        text: 'Quantas ligações o carbono costuma fazer?',
        options: ['Quatro', 'Duas', 'Uma'],
        why: 'O carbono tem 4 elétrons de valência e precisa de mais 4 para completar a camada.'
    },
    {
        needs: ['Na', 'Cl'],
        topic: 'ionic',
        text: 'O que acontece com o sódio ao formar o NaCl?',
        options: ['Perde um elétron e vira Na⁺', 'Ganha um elétron e vira Na⁻', 'Compartilha um elétron'],
        why: 'O sódio cede seu elétron de valência ao cloro.'
    },
    {
        needs: ['N'],
        topic: 'covalent',
        text: 'Que ligação une os dois átomos do gás nitrogênio (N₂)?',
        options: ['Tripla', 'Simples', 'Dupla'],
        why: 'Cada nitrogênio compartilha três elétrons: N≡N.'
    },
    {
        needs: ['Ca', 'Cl'],
        topic: 'ionic',
        text: 'Por que o CaCl₂ tem dois cloros para cada cálcio?',
        options: ['O cálcio cede dois elétrons, um para cada cloro', 'Cada cloro cede dois elétrons', 'O cálcio é um não-metal'],
        why: 'O cálcio forma Ca²⁺, e cada cloro recebe um elétron e vira Cl⁻.'
    },
    {
        needs: ['He', 'Ne'],
        topic: 'noble',
        text: 'Por que o hélio e o neônio não se ligam a outros átomos?',
        options: ['A camada de valência já está completa', 'Eles são metais', 'Eles não têm elétrons'],
        why: 'Com a camada completa, os gases nobres já são estáveis.'
    }
];

/* --------------------------------------------------------------------------
   MONTAGEM DAS PERGUNTAS
   -------------------------------------------------------------------------- */

function shuffle(list) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

function askFormula(recipe) {
    const others = shuffle(RECIPES.filter(other => other.id !== recipe.id && isRecipeVisible(other))).slice(0, 2);
    return {
        text: `Qual é a fórmula desta substância: ${recipe.name.toLowerCase()}?`,
        options: [recipe, ...others].map(({ formula }) => formula),
        why: recipe.fact
    };
}

function askBond(recipe) {
    const ionic = isIonic(recipe);
    return {
        text: `Que tipo de ligação existe em ${recipe.formula}?`,
        options: ionic ? ['Iônica', 'Covalente', 'Metálica'] : ['Covalente', 'Iônica', 'Metálica'],
        why: ionic
            ? 'O metal cede elétrons ao não-metal, e os íons se atraem.'
            : 'Os não-metais compartilham elétrons.'
    };
}

function askAtomCount(recipe) {
    const total = Object.values(recipe.req).reduce((a, b) => a + b, 0);
    const parts = Object.entries(recipe.req).map(([el, n]) => `${n} de ${ELEMENTS[el].name.toLowerCase()}`);
    return {
        text: `Quantos átomos aparecem na fórmula ${recipe.formula}?`,
        options: [total, total - 1, total + 1].map(String),
        why: `São ${parts.join(' e ')}.`
    };
}

// Uma pergunta conceitual e as demais sobre as substâncias que o jogador formou
function buildQuiz() {
    const unlocked = getUnlockedElements(game.level);
    const { topic: modeTopic } = getMode();
    const concepts = CONCEPT_QUESTIONS.filter(({ needs, topic }) =>
        needs.every(el => unlocked.includes(el)) && (!modeTopic || topic === modeTopic)
    );
    const formed = RECIPES.filter(({ id }) => game.formed[id]);
    const others = RECIPES.filter(recipe => !game.formed[recipe.id] && isRecipeVisible(recipe) && isRecipeInMode(recipe));
    const unlockedOthers = others.filter(recipe => isRecipeUnlocked(recipe, game.level));
    const lockedOthers = others.filter(recipe => !isRecipeUnlocked(recipe, game.level)); // só se faltarem as outras
    const recipes = [...shuffle(formed), ...shuffle(unlockedOthers), ...shuffle(lockedOthers)];
    const askers = shuffle([askFormula, askBond, askAtomCount]);

    const questions = [shuffle(concepts)[0]];
    for (let i = 0; questions.length < QUIZ_SIZE; i++) questions.push(askers[i](recipes[i]));
    return shuffle(questions);
}

/* --------------------------------------------------------------------------
   QUIZ
   -------------------------------------------------------------------------- */

const quiz = { questions: [], index: 0, hits: 0, mistakes: [] };

function openQuiz() {
    game.quizUsed = true;
    quiz.questions = buildQuiz();
    quiz.index = 0;
    quiz.hits = 0;
    quiz.mistakes = [];
    document.getElementById('quizIntro').hidden = false;
    renderQuestion();
    document.getElementById('quizDialog').showModal();
    markMenuOpened();
}

function renderQuestion() {
    const question = quiz.questions[quiz.index];
    document.getElementById('quizStep').textContent = `Pergunta ${quiz.index + 1} de ${quiz.questions.length}`;
    document.getElementById('quizQuestion').textContent = question.text;
    document.getElementById('quizFeedback').textContent = '';
    document.getElementById('btnQuizNext').hidden = true;

    const [correct] = question.options;
    const container = document.getElementById('quizOptions');
    container.replaceChildren(...shuffle(question.options).map(option => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quiz-option';
        button.textContent = option;
        button.dataset.correct = option === correct;
        button.addEventListener('click', () => answerQuestion(button));
        return button;
    }));
}

function answerQuestion(chosen) {
    const isRight = chosen.dataset.correct === 'true';
    if (isRight) quiz.hits++;
    isRight ? sound.lineClear() : sound.hurt();

    for (const button of document.querySelectorAll('.quiz-option')) {
        button.disabled = true;
        if (button.dataset.correct === 'true') button.classList.add('right');
    }
    if (!isRight) chosen.classList.add('wrong');

    const { text, options, why } = quiz.questions[quiz.index];
    if (!isRight) quiz.mistakes.push({ text, chosen: chosen.textContent, correct: options[0], why });
    document.getElementById('quizFeedback').textContent = `${isRight ? 'Certo!' : 'Não foi dessa vez.'} ${why}`;

    const next = document.getElementById('btnQuizNext');
    const isLast = quiz.index === quiz.questions.length - 1;
    const passed = quiz.hits >= QUIZ_PASS;
    next.textContent = !isLast ? 'Próxima pergunta' : passed ? 'Voltar ao jogo com 1 chance' : 'Ver resultado';
    next.hidden = false;
    next.focus();
}

function nextQuestion() {
    document.getElementById('quizIntro').hidden = true;
    quiz.index++;
    if (quiz.index < quiz.questions.length) {
        renderQuestion();
        return;
    }
    finishQuiz();
}

// Também usada ao pular: quem já acertou o suficiente não perde a chance
function finishQuiz() {
    document.getElementById('quizDialog').close();
    if (quiz.hits >= QUIZ_PASS) reviveGame();
    else openReport();
}

/* --------------------------------------------------------------------------
   RELATÓRIO FINAL
   -------------------------------------------------------------------------- */

function openReport() {
    saveRecord();
    document.getElementById('reportRecord').textContent = isNewRecord()
        ? 'Novo recorde!'
        : `Seu recorde: ${getRecord().score.toLocaleString('pt-BR')} pontos`;
    document.getElementById('reportRecord').classList.toggle('new', isNewRecord());
    document.getElementById('reportScore').textContent = game.score.toLocaleString('pt-BR');
    document.getElementById('reportLevel').textContent = game.level;
    document.getElementById('reportTime').textContent = formatTime();

    const formed = RECIPES.filter(({ id }) => game.formed[id]);
    document.getElementById('reportFormed').innerHTML = formed.map(({ id, formula, name }) => `
        <li title="${name}"><canvas id="report-${id}" aria-hidden="true"></canvas><strong>${formula}</strong><span>${game.formed[id]}x</span></li>
    `).join('') || '<li>Nenhuma desta vez.</li>';
    for (const recipe of formed) drawRecipeDiagram(document.getElementById(`report-${recipe.id}`), recipe);

    renderMistakes();

    const { name, fact } = shuffle(formed.length ? formed : RECIPES.filter(isRecipeVisible))[0];
    document.getElementById('reportFactTitle').textContent = `Você sabia? ${name}`;
    document.getElementById('reportFact').textContent = fact;
    document.getElementById('reportDialog').showModal();
    markMenuOpened();
}

function renderMistakes() {
    document.getElementById('reportReview').hidden = quiz.mistakes.length === 0;
    document.getElementById('reportMistakes').innerHTML = quiz.mistakes.map(({ text, chosen, correct, why }) => `
        <li>
            <strong>${text}</strong>
            <p class="answer-wrong">Sua resposta: ${chosen}</p>
            <p class="answer-right">Resposta certa: ${correct}</p>
            <p>${why}</p>
        </li>
    `).join('');
}

function isDialogOpen() {
    return Boolean(document.querySelector('dialog[open]'));
}

function closeDialogs() {
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
}
