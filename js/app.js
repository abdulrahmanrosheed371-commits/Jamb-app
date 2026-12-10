const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const toast = document.querySelector('.toast');

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

menuToggle?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

const authModal = document.querySelector('#auth-modal');
const authForm = document.querySelector('#auth-form');
let authMode = 'login';

function openAuth(mode = 'login') {
  if (!authModal) return;
  authMode = mode;
  document.querySelectorAll('[data-auth-tab]').forEach(tab => tab.classList.toggle('active', tab.dataset.authTab === mode));
  document.querySelector('#auth-submit').textContent = mode === 'signup' ? 'Create account' : 'Log in';
  document.querySelector('#auth-error').textContent = '';
  authModal.classList.add('open');
}

document.querySelectorAll('[data-auth]').forEach(button => button.addEventListener('click', () => openAuth(button.dataset.auth)));
document.querySelectorAll('[data-auth-tab]').forEach(tab => tab.addEventListener('click', () => openAuth(tab.dataset.authTab)));
document.querySelector('.close-modal')?.addEventListener('click', () => authModal.classList.remove('open'));
authModal?.addEventListener('click', event => { if (event.target === authModal) authModal.classList.remove('open'); });

authForm?.addEventListener('submit', event => {
  event.preventDefault();
  const email = document.querySelector('#auth-email').value.trim().toLowerCase();
  const password = document.querySelector('#auth-password').value;
  const error = document.querySelector('#auth-error');
  const users = JSON.parse(localStorage.getItem('jambplus_users') || '[]');

  if (authMode === 'signup') {
    if (users.some(user => user.email === email)) {
      error.textContent = 'An account with this email already exists.';
      return;
    }
    users.push({ email, password });
    localStorage.setItem('jambplus_users', JSON.stringify(users));
  } else if (!users.find(user => user.email === email && user.password === password)) {
    error.textContent = 'Invalid email or password.';
    return;
  }

  localStorage.setItem('jambplus_user', JSON.stringify({ email }));
  window.location.href = 'dashboard.html';
});

async function startCheckout() {
  if (!localStorage.getItem('jambplus_user')) {
    openAuth('signup');
    showToast('Create an account before subscribing.');
    return;
  }
  try {
    const response = await fetch('/api/create-checkout-session', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not start checkout');
    window.location.href = data.url;
  } catch (error) {
    showToast(error.message);
  }
}

document.querySelectorAll('[data-checkout]').forEach(button => button.addEventListener('click', startCheckout));

const params = new URLSearchParams(window.location.search);
if (params.get('success') === 'true') {
  localStorage.setItem('jambplus_paid', 'true');
  showToast('Payment successful! JAMB+ access unlocked.');
}
if (params.get('canceled') === 'true') showToast('Checkout canceled. No payment was completed.');

if (document.body.classList.contains('dashboard-body')) initDashboard();

function initDashboard() {
  const user = JSON.parse(localStorage.getItem('jambplus_user') || 'null');
  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  document.querySelector('#welcome-title').textContent = `Welcome back, ${user.email.split('@')[0]}`;
  const paid = localStorage.getItem('jambplus_paid') === 'true';
  if (paid) {
    document.querySelector('#plan-badge').textContent = 'JAMB+ Member';
    document.querySelector('#plan-badge').style.background = '#d7ef77';
  }

  document.querySelector('#logout-button').addEventListener('click', () => {
    localStorage.removeItem('jambplus_user');
    window.location.href = 'index.html';
  });

  renderVideos(paid);
  applyLocks(paid);
  initQuiz();

  const revealTargets = document.querySelectorAll('.feature-card, .price-card, .dashboard-section, .progress-card-large, .quick-card, .quiz-launch');
  if ('IntersectionObserver' in window) {
    revealTargets.forEach(target => target.classList.add('reveal-ready'));
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(target => revealObserver.observe(target));
  }

  const dashboardActions = document.querySelector('.dashboard-actions');
  if (dashboardActions && !document.querySelector('.student-avatar')) {
    const avatar = document.createElement('span');
    avatar.className = 'student-avatar';
    avatar.textContent = user.email.charAt(0).toUpperCase();
    avatar.title = user.email;
    dashboardActions.prepend(avatar);
  }

  document.querySelectorAll('.sidebar a').forEach(link => {
    link.addEventListener('click', () => {
      document.querySelectorAll('.sidebar a').forEach(item => item.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

function renderVideos(paid) {
  const videos = [
    ['English', 'Comprehension', 'dQw4w9WgXcQ'],
    ['English', 'Lexis and Structure', 'dQw4w9WgXcQ'],
    ['Maths', 'Algebra', 'dQw4w9WgXcQ'],
    ['Maths', 'Trigonometry', 'dQw4w9WgXcQ'],
    ['Chemistry', 'Periodic Table', 'dQw4w9WgXcQ'],
    ['Chemistry', 'Chemical Bonding', 'dQw4w9WgXcQ'],
    ['Biology', 'Cell', 'dQw4w9WgXcQ'],
    ['Biology', 'Ecology', 'dQw4w9WgXcQ']
  ];

  document.querySelector('#video-grid').innerHTML = videos.map((video, index) => {
    const locked = !paid && index !== 0;
    return `<article class="video-card ${locked ? 'lock-overlay' : ''}">
      <iframe src="https://www.youtube.com/embed/${video[2]}" title="${video[1]}" allowfullscreen></iframe>
      <h4>${video[1]}</h4><p>${video[0]} · ${locked ? 'Locked' : 'Free preview'}</p>
    </article>`;
  }).join('');
}

function applyLocks(paid) {
  document.querySelectorAll('.locked-pdf').forEach(card => {
    const link = card.querySelector('.pdf-download');
    if (paid) return;
    card.classList.add('lock-overlay');
    link.setAttribute('aria-disabled', 'true');
    link.addEventListener('click', event => {
      event.preventDefault();
      showToast('Subscribe to download past questions.');
    });
  });

  if (paid) {
    document.querySelector('#pdf-lock').textContent = 'Your past question PDFs are unlocked.';
    document.querySelector('#video-lock').textContent = 'All 8 videos are unlocked.';
    document.querySelector('#cbt-lock').textContent = 'Full timed CBT practice is unlocked.';
  }
}

const quizQuestions = [
  { subject: 'English', question: 'Choose the word that best completes the sentence: The student was advised to ___ her mistakes.', options: ['ignore', 'rectify', 'delay', 'repeat'], answer: 1 },
  { subject: 'English', question: 'Which word is opposite in meaning to “generous”?', options: ['Kind', 'Mean', 'Charitable', 'Open'], answer: 1 },
  { subject: 'Maths', question: 'If 3x + 5 = 20, what is x?', options: ['3', '5', '15', '25'], answer: 1 },
  { subject: 'Maths', question: 'What is sin(30°)?', options: ['1', '1/2', '√3/2', '0'], answer: 1 },
  { subject: 'Chemistry', question: 'Which element has atomic number 1?', options: ['Helium', 'Oxygen', 'Hydrogen', 'Carbon'], answer: 2 },
  { subject: 'Chemistry', question: 'An ionic bond usually forms between:', options: ['Two metals', 'A metal and a non-metal', 'Two non-metals', 'Two noble gases'], answer: 1 },
  { subject: 'Biology', question: 'Which organelle controls the activities of a cell?', options: ['Vacuole', 'Nucleus', 'Cell wall', 'Chloroplast'], answer: 1 },
  { subject: 'Biology', question: 'The interaction between organisms and their environment is studied in:', options: ['Ecology', 'Anatomy', 'Genetics', 'Cytology'], answer: 0 }
];

function initQuiz() {
  let current = 0;
  let seconds = 480;
  let answers = [];
  let timer;
  const start = document.querySelector('#start-quiz');
  const section = document.querySelector('#quiz-section');
  const results = document.querySelector('#results-section');
  const next = document.querySelector('#quiz-next');

  function renderQuestion() {
    const question = quizQuestions[current];
    document.querySelector('#quiz-counter').textContent = `Question ${current + 1} of 8`;
    document.querySelector('#quiz-progress').style.width = `${((current + 1) / 8) * 100}%`;
    document.querySelector('#quiz-question').textContent = question.question;
    document.querySelector('#quiz-options').innerHTML = question.options.map((option, index) =>
      `<button type="button" class="quiz-option" data-option="${index}">${String.fromCharCode(65 + index)}. ${option}</button>`
    ).join('');

    document.querySelectorAll('.quiz-option').forEach(option => option.addEventListener('click', () => {
      document.querySelectorAll('.quiz-option').forEach(item => item.classList.remove('selected'));
      option.classList.add('selected');
      answers[current] = Number(option.dataset.option);
    }));
    next.textContent = current === 7 ? 'View my results' : 'Next question';
  }

  function finishQuiz() {
    clearInterval(timer);
    section.hidden = true;
    results.hidden = false;
    const scores = { English: 0, Maths: 0, Chemistry: 0, Biology: 0 };
    quizQuestions.forEach((question, index) => {
      if (answers[index] === question.answer) scores[question.subject]++;
    });

    const total = Object.values(scores).reduce((sum, score) => sum + score, 0);
    document.querySelector('#results-score').textContent = `Total score: ${total}/8`;
    const recommendations = {
      English: ['New General English', 'Comprehension'],
      Maths: ['New General Mathematics', 'Algebra'],
      Chemistry: ['New School Chemistry', 'Periodic Table'],
      Biology: ['Modern Biology', 'Cell']
    };

    document.querySelector('#results-grid').innerHTML = Object.entries(scores).map(([subject, score]) => {
      const weak = score <= 1;
      const recommendation = weak
        ? `<p><strong>Recommended:</strong> ${recommendations[subject][0]} · ${recommendations[subject][1]} · 2 focused videos</p>`
        : '<p>Keep practising to maintain this strong area.</p>';
      return `<div class="result-subject"><strong>${subject}</strong> <span class="${weak ? 'weak' : 'strong'}">${weak ? 'WEAK' : 'STRONG'} — ${score}/2</span>${recommendation}</div>`;
    }).join('');
    results.scrollIntoView({ behavior: 'smooth' });
  }

  start.addEventListener('click', () => {
    current = 0;
    seconds = 480;
    answers = [];
    section.hidden = false;
    results.hidden = true;
    section.scrollIntoView({ behavior: 'smooth' });
    renderQuestion();
    clearInterval(timer);
    timer = setInterval(() => {
      seconds--;
      const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
      const secs = (seconds % 60).toString().padStart(2, '0');
      document.querySelector('#quiz-timer').textContent = `${minutes}:${secs}`;
      if (seconds <= 0) finishQuiz();
    }, 1000);
  });

  next.addEventListener('click', () => {
    if (answers[current] === undefined) {
      showToast('Please choose an answer.');
      return;
    }
    if (current < 7) {
      current++;
      renderQuestion();
    } else {
      finishQuiz();
    }
  });
}
