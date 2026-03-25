const DOM = {
    startScreen: document.getElementById('start-screen'),
    gameScreen: document.getElementById('game-screen'),
    gameOverScreen: document.getElementById('game-over-screen'),
    gameHeader: document.getElementById('game-header'),
    startBtn: document.getElementById('start-btn'),
    restartBtn: document.getElementById('restart-btn'),
    score: document.getElementById('score'),
    combo: document.getElementById('combo'),
    comboBoard: document.getElementById('combo-board'),
    lives: document.getElementById('lives'),
    num1: document.getElementById('num1'),
    num2: document.getElementById('num2'),
    currentAnswer: document.getElementById('current-answer'),
    answerBox: document.getElementById('answer-box'),
    finalScore: document.getElementById('final-score'),
    effectsContainer: document.getElementById('effects-container'),
    numKeys: document.querySelectorAll('.num-key'),
    btnClear: document.getElementById('btn-clear'),
    btnSubmit: document.getElementById('btn-submit'),
};

const STATE = {
    score: 0,
    combo: 0,
    lives: 3,
    currentNum1: 0,
    currentNum2: 0,
    answerInput: '',
    isPlaying: false
};

const LIVES_TEXT = ['💔💔💔', '❤️💔💔', '❤️❤️💔', '❤️❤️❤️'];

// Initialize event listeners
function init() {
    DOM.startBtn.addEventListener('click', startGame);
    DOM.restartBtn.addEventListener('click', startGame);
    
    // Keypad listeners
    DOM.numKeys.forEach(btn => {
        btn.addEventListener('click', () => {
            if (!STATE.isPlaying) return;
            const val = btn.getAttribute('data-val');
            inputNumber(val);
        });
    });

    DOM.btnClear.addEventListener('click', () => {
        if (!STATE.isPlaying) return;
        STATE.answerInput = '';
        updateAnswerDisplay();
    });

    DOM.btnSubmit.addEventListener('click', () => {
        if (!STATE.isPlaying) return;
        checkAnswer();
    });

    // Let kids also use keyboard
    window.addEventListener('keydown', (e) => {
        if (!STATE.isPlaying) return;
        if (e.key >= '0' && e.key <= '9') {
            inputNumber(e.key);
        } else if (e.key === 'Backspace') {
            STATE.answerInput = STATE.answerInput.slice(0, -1);
            updateAnswerDisplay();
        } else if (e.key === 'Enter') {
            checkAnswer();
        }
    });
}

function startGame() {
    STATE.score = 0;
    STATE.combo = 0;
    STATE.lives = 3;
    STATE.answerInput = '';
    STATE.isPlaying = true;

    updateUI();
    
    DOM.startScreen.classList.add('hidden');
    DOM.gameOverScreen.classList.add('hidden');
    DOM.gameScreen.classList.remove('hidden');
    DOM.gameHeader.classList.remove('hidden');

    nextQuestion();
}

function nextQuestion() {
    // Generate numbers 2 to 9
    STATE.currentNum1 = Math.floor(Math.random() * 8) + 2;
    STATE.currentNum2 = Math.floor(Math.random() * 8) + 2;
    
    STATE.answerInput = '';
    updateAnswerDisplay();
    
    // Add cool pop animation to numbers
    DOM.num1.textContent = STATE.currentNum1;
    DOM.num2.textContent = STATE.currentNum2;
    
    DOM.num1.style.animation = 'none';
    DOM.num2.style.animation = 'none';
    setTimeout(() => {
        DOM.num1.style.animation = 'pulse 0.5s ease-out';
        DOM.num2.style.animation = 'pulse 0.5s ease-out';
    }, 10);

    DOM.answerBox.className = 'answer-box';
}

function inputNumber(num) {
    if (STATE.answerInput.length < 3) { // Max 3 digits
        STATE.answerInput += num;
        updateAnswerDisplay();
    }
}

function updateAnswerDisplay() {
    DOM.currentAnswer.textContent = STATE.answerInput;
}

function updateUI() {
    DOM.score.textContent = STATE.score;
    DOM.lives.textContent = LIVES_TEXT[STATE.lives];
    
    if (STATE.combo > 1) {
        DOM.comboBoard.classList.add('active');
        DOM.combo.textContent = STATE.combo;
        setTimeout(() => DOM.comboBoard.classList.remove('active'), 1500);
    } else {
        DOM.comboBoard.classList.remove('active');
    }
}

function checkAnswer() {
    if (STATE.answerInput === '') return;

    const correctAnswer = STATE.currentNum1 * STATE.currentNum2;
    const userAnswer = parseInt(STATE.answerInput, 10);

    if (userAnswer === correctAnswer) {
        handleCorrect();
    } else {
        handleWrong();
    }
}

function handleCorrect() {
    DOM.answerBox.classList.add('correct');
    
    // Calculate score
    STATE.combo++;
    const points = 10 * STATE.combo;
    STATE.score += points;
    
    createParticles('🌟', DOM.answerBox);
    if (STATE.combo > 2) createParticles('🔥', DOM.comboBoard);

    updateUI();
    
    STATE.isPlaying = false; // Block inputs momentarily
    setTimeout(() => {
        STATE.isPlaying = true;
        nextQuestion();
    }, 800);
}

function handleWrong() {
    DOM.answerBox.classList.add('wrong');
    STATE.combo = 0;
    STATE.lives--;
    
    createParticles('❌', DOM.answerBox);
    updateUI();

    if (STATE.lives <= 0) {
        endGame();
    } else {
        setTimeout(() => {
            DOM.answerBox.classList.remove('wrong');
            STATE.answerInput = '';
            updateAnswerDisplay();
        }, 800);
    }
}

function endGame() {
    STATE.isPlaying = false;
    setTimeout(() => {
        DOM.gameScreen.classList.add('hidden');
        DOM.gameHeader.classList.add('hidden');
        DOM.gameOverScreen.classList.remove('hidden');
        DOM.finalScore.textContent = STATE.score;
    }, 800);
}

function createParticles(emoji, targetElement) {
    const rect = targetElement.getBoundingClientRect();
    for (let i = 0; i < 3; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = emoji;
        
        // Randomize position slightly
        const xOffset = (Math.random() - 0.5) * 50;
        
        particle.style.left = `${rect.left + rect.width / 2 + xOffset}px`;
        particle.style.top = `${rect.top}px`;
        
        DOM.effectsContainer.appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, 1000);
    }
}

init();
