// --- DATABASE (Mock) ---
let state = {
    user: JSON.parse(localStorage.getItem('user')) || null,
    courses: JSON.parse(localStorage.getItem('courses')) || [
        { id: 1, title: "JavaScript Mastery", vid: "dQw4w9WgXcQ", desc: "Complete guide to modern JS." }
    ],
    quiz: [
        { q: "What is 10 + '10' in JS?", a: ["20", "1010", "NaN"], c: 1 },
        { q: "Which is a frontend library?", a: ["Node", "React", "Express"], c: 1 }
    ]
};

// --- AUTH LOGIC ---
function setAuthMode(mode) {
    document.getElementById('auth-title').innerText = mode === 'login' ? "Welcome Back" : "Create Account";
    document.getElementById('name-group').style.display = mode === 'login' ? 'none' : 'block';
    document.querySelectorAll('.auth-header button').forEach(b => b.classList.remove('active'));
    document.getElementById(`${mode}-tab`).classList.add('active');
}

document.getElementById('auth-form').onsubmit = (e) => {
    e.preventDefault();
    const role = document.getElementById('user-role').value;
    const name = document.getElementById('user-name').value || "User";
    
    state.user = { name, role, xp: 0, certificates: [] };
    localStorage.setItem('user', JSON.stringify(state.user));
    initApp();
};

// --- APP INITIALIZATION ---
function initApp() {
    if (!state.user) return;
    document.getElementById('auth-overlay').classList.add('hidden');
    document.getElementById('nav-user-name').innerText = state.user.name;
    renderSidebar();
    renderCourses();
    updateXP();
}

function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    let items = `<li class="active" onclick="showPage('student-dash')">Dashboard</li>`;
    if (state.user.role === 'admin') {
        items += `<li onclick="showPage('admin-dash')">Admin Tools</li>`;
    }
    items += `<li onclick="showPage('profile-page')">Profile</li>`;
    nav.innerHTML = `<ul>${items}</ul>`;
}

// --- ADMIN: UPLOAD COURSE ---
document.getElementById('add-course-form').onsubmit = (e) => {
    e.preventDefault();
    const newC = {
        id: Date.now(),
        title: document.getElementById('new-title').value,
        vid: document.getElementById('new-vid').value,
        desc: document.getElementById('new-desc').value
    };
    state.courses.push(newC);
    localStorage.setItem('courses', JSON.stringify(state.courses));
    alert("Course Published!");
    renderCourses();
    e.target.reset();
};

// --- STUDENT: DASHBOARD & QUIZ ---
function renderCourses() {
    const list = document.getElementById('course-list');
    list.innerHTML = state.courses.map(c => `
        <div class="course-card">
            <h3>${c.title}</h3>
            <p>${c.desc}</p>
            <button class="btn-primary" onclick="startQuiz()">Start Quiz & Earn XP</button>
        </div>
    `).join('');
}

let currentScore = 0;
function startQuiz() {
    showPage('quiz-page');
    currentScore = 0;
    loadQuestion(0);
}

function loadQuestion(index) {
    const q = state.quiz[index];
    const container = document.getElementById('quiz-options');
    document.getElementById('quiz-question').innerText = q.q;
    container.innerHTML = '';
    
    q.a.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.innerText = opt;
        btn.className = 'btn-primary';
        btn.onclick = () => {
            if (i === q.c) currentScore++;
            if (index + 1 < state.quiz.length) loadQuestion(index + 1);
            else endQuiz();
        };
        container.appendChild(btn);
    });
}

function endQuiz() {
    document.getElementById('quiz-options').innerHTML = '';
    document.getElementById('quiz-question').innerText = "Quiz Results";
    document.getElementById('quiz-results').classList.remove('hidden');
    document.getElementById('score-text').innerText = `You got ${currentScore}/${state.quiz.length} correct!`;
    
    state.user.xp += (currentScore * 50);
    localStorage.setItem('user', JSON.stringify(state.user));
    updateXP();
}

function updateXP() {
    document.getElementById('xp-display').innerText = `${state.user.xp} XP`;
    document.getElementById('rank-display').innerText = state.user.xp > 200 ? "Expert" : "Beginner";
}

// --- UTILS ---
function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    document.getElementById('view-title').innerText = id.split('-')[0].toUpperCase();
}

function logout() {
    localStorage.removeItem('user');
    location.reload();
}

// Dark Mode
document.getElementById('dark-mode-toggle').onchange = (e) => {
    document.body.setAttribute('data-theme', e.target.checked ? 'dark' : 'light');
};

// Initialize on Load
window.onload = initApp;