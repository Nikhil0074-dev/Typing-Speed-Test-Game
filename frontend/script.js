// Global state
let currentUser = null;
let gameState = {
    targetText: '',
    userText: '',
    startTime: 0,
    timeLeft: 60,
    timer: null,
    errors: 0
};
let sentences = {};

// Elements
const elements = {
    authModal: document.getElementById('authModal'),
    gameScreen: document.getElementById('gameScreen'),
    loginBtn: document.getElementById('loginBtn'),
    startBtn: document.getElementById('startBtn'),
    targetText: document.getElementById('targetText'),
    userInput: document.getElementById('userInput'),
    stats: document.getElementById('stats'),
    timer: document.getElementById('timer'),
    liveWPM: document.getElementById('liveWPM'),
    liveAccuracy: document.getElementById('liveAccuracy'),
    typingArea: document.getElementById('typingArea'),
    results: document.getElementById('results'),
    finalWPM: document.getElementById('finalWPM'),
    finalAccuracy: document.getElementById('finalAccuracy'),
    errors: document.getElementById('errors'),
    leaderboardTable: document.getElementById('leaderboardTable'),
    historyTable: document.getElementById('historyTable'),
    profile: document.getElementById('profile'),
    difficulty: document.getElementById('difficulty'),
    timeLimit: document.getElementById('timeLimit'),
    themeToggle: document.getElementById('themeToggle')
};

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadSentences();
    setupEventListeners();
    updateTheme();
    loadLeaderboard();
    if (localStorage.getItem('currentUser')) {
        currentUser = localStorage.getItem('currentUser');
        elements.loginBtn.textContent = `Logged as ${currentUser}`;
    }
});

function loadSentences() {
    fetch('../data/sentences.json')
        .then(res => res.json())
        .then(data => {
            sentences = data;
        })
        .catch(() => {
            console.log('Using fallback sentences');
            sentences = {
                easy: ['Practice makes perfect.'],
                medium: ['Technology is evolving rapidly.'],
                hard: ['Advanced typing test paragraph.']
            };
        });
}

function setupEventListeners() {
    elements.loginBtn.addEventListener('click', () => elements.authModal.style.display = 'block');
    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.startBtn.addEventListener('click', startGame);
    elements.userInput.addEventListener('input', handleInput);
    document.querySelector('.close').addEventListener('click', () => elements.authModal.style.display = 'none');
    elements.saveScore.addEventListener('click', saveScore);
    elements.newTest.addEventListener('click', resetGame);
    document.getElementById('refreshLB').addEventListener('click', loadLeaderboard);
    document.getElementById('toggleAuth').addEventListener('click', toggleAuthMode);
    elements.authForm.addEventListener('submit', handleAuth);
}

function toggleAuthMode() {
    const title = document.getElementById('modalTitle');
    const btn = document.getElementById('toggleAuth');
    if (title.textContent === 'Login') {
        title.textContent = 'Register';
        btn.textContent = 'Login instead';
        document.getElementById('email').required = true;
    } else {
        title.textContent = 'Login';
        btn.textContent = 'Register instead';
        document.getElementById('email').required = false;
    }
}

async function handleAuth(e) {
    e.preventDefault();
    const isRegister = document.getElementById('modalTitle').textContent === 'Register';
    const userData = {
        username: document.getElementById('username').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        isRegister
    };

        const endpoint = isRegister ? '/api/register' : '/api/login';
        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(userData)
            });
        if (res.ok) {
            currentUser = userData.username;
            localStorage.setItem('currentUser', currentUser);
            elements.loginBtn.textContent = `Logged as ${currentUser}`;
            elements.authModal.style.display = 'none';
            loadUserHistory();
            elements.profile.classList.remove('hidden');
        } else {
            alert('Login/Register failed');
        }
    } catch (err) {
        alert('Server error. Run backend for auth.');
    }
}

function startGame() {
    gameState.timeLeft = parseInt(elements.timeLimit.value);
    gameState.difficulty = elements.difficulty.value;
    gameState.targetText = getRandomSentence();
    elements.targetText.textContent = gameState.targetText;
    elements.userInput.disabled = false;
    elements.userInput.focus();
    elements.userInput.value = '';
    elements.typingArea.classList.remove('hidden');
    elements.stats.classList.remove('hidden');
    elements.startBtn.disabled = true;
    gameState.startTime = Date.now();
    gameState.errors = 0;
    updateLiveStats();
    gameState.timer = setInterval(updateTimer, 1000);
}

function getRandomSentence() {
    const level = sentences[gameState.difficulty] || sentences.hard;
    return level[Math.floor(Math.random() * level.length)];
}

function handleInput() {
    gameState.userText = elements.userInput.value;
    highlightText();
    updateLiveStats();
    if (gameState.userText === gameState.targetText) {
        clearInterval(gameState.timer);
        endGame();
    }
}

function highlightText() {
    const target = elements.targetText;
    target.innerHTML = '';
    const userLen = gameState.userText.length;
    for (let i = 0; i < gameState.targetText.length; i++) {
        const span = document.createElement('span');
        if (i < userLen) {
            if (gameState.targetText[i] === gameState.userText[i]) {
                span.className = 'correct';
            } else {
                span.className = 'wrong';
                gameState.errors++;
            }
        }
        span.textContent = gameState.targetText[i];
        target.appendChild(span);
    }
}

function updateLiveStats() {
    const elapsed = (Date.now() - gameState.startTime) / 1000 / 60; // minutes
    const correctChars = gameState.userText.length - gameState.errors;
    const wpm = Math.round((correctChars / 5) / elapsed) || 0;
    const accuracy = gameState.userText.length ? Math.round((correctChars / gameState.userText.length) * 100) : 0;
    elements.liveWPM.textContent = wpm;
    elements.liveAccuracy.textContent = accuracy;
}

function updateTimer() {
    elements.timer.textContent = gameState.timeLeft;
    gameState.timeLeft--;
    if (gameState.timeLeft < 0) {
        clearInterval(gameState.timer);
        endGame();
    }
}

function endGame() {
    elements.userInput.disabled = true;
    const elapsedMin = (Date.now() - gameState.startTime) / 60000;
    const correctChars = gameState.targetText.length - gameState.errors; // assume completed approx
    const wpm = Math.round((correctChars / 5) / elapsedMin);
    const accuracy = Math.round((correctChars / gameState.targetText.length) * 100);
    
    elements.finalWPM.textContent = wpm;
    elements.finalAccuracy.textContent = accuracy;
    elements.errors.textContent = gameState.errors;
    elements.results.classList.remove('hidden');
    elements.liveWPM.textContent = wpm;
    elements.liveAccuracy.textContent = accuracy;
}

async function saveScore() {
    if (!currentUser) return alert('Login first');
    const scoreData = {
        username: currentUser,
        wpm: parseInt(elements.finalWPM.textContent),
        accuracy: parseFloat(elements.finalAccuracy.textContent),
        difficulty: gameState.difficulty,
        date: new Date().toISOString().split('T')[0]
    };
    try {
        const res = await fetch('/api/submit_score', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(scoreData)
        });
        if (res.ok) {
            alert('Score saved!');
            loadLeaderboard();
            loadUserHistory();
        }
    } catch {
        alert('Run backend to save scores.');
    }
}

function resetGame() {
    clearInterval(gameState.timer);
    elements.results.classList.add('hidden');
    elements.typingArea.classList.add('hidden');
    elements.stats.classList.add('hidden');
    elements.startBtn.disabled = false;
}

async function loadLeaderboard() {
    try {
        const res = await fetch('/api/leaderboard');
        const data = await res.json();
        const tbody = elements.leaderboardTable.querySelector('tbody');
        tbody.innerHTML = '';
        data.forEach((row, i) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${i+1}</td><td>${row.username}</td><td>${row.wpm}</td><td>${row.accuracy}%</td>`;
            tbody.appendChild(tr);
        });
    } catch {
        // Fallback static data
        const tbody = elements.leaderboardTable.querySelector('tbody');
        tbody.innerHTML = '<tr><td>1</td><td>Demo</td><td>85</td><td>97%</td></tr>';
    }
}

async function loadUserHistory() {
    if (!currentUser) return;
    try {
        const res = await fetch(`/api/history?user=${currentUser}`);
        const data = await res.json();
        const tbody = elements.historyTable.querySelector('tbody');
        tbody.innerHTML = '';
        data.forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${row.date}</td><td>${row.wpm}</td><td>${row.accuracy}%</td><td>${row.difficulty}</td>`;
            tbody.appendChild(tr);
        });
    } catch {
        // Empty
    }
}

function toggleTheme() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    document.body.setAttribute('data-theme', isDark ? 'light' : 'dark');
    elements.themeToggle.textContent = isDark ? ' Light' : ' Dark';
    localStorage.setItem('theme', isDark ? 'light' : 'dark');
}

function updateTheme() {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        elements.themeToggle.textContent = ' Light';
    }
}
