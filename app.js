// ===== PROJECT LIFE — SHARED APP LOGIC =====

// ===== STATE MANAGER =====
const State = {
  defaults: {
    user: {
      name: 'Raja',
      initials: 'RS',
      points: 3420,
      xp: 68,
      tier: 2, // 1=Rookie 2=Grind 3=Elite 4=Legend
      streak: 14,
      streakTickets: 2,
      squadCode: 'SNUC26',
      avatarColor: '#00e5cc',
    },
    habits: {
      gym: { streak: 14, todayDone: false, lastVerified: null },
      leetcode: { streak: 22, todayDone: true, lastVerified: '2026-03-26', problem: 'Two Sum (Easy)' },
      study: { streak: 7, todayDone: false, lastVerified: null },
      custom: { streak: 3, todayDone: false, label: 'Morning Run' },
    },
    squad: [
      { name: 'Arjun M', initials: 'AM', color: '#9b59b6', points: 4820, streak: 28, tier: 3, gymToday: true, lcToday: true },
      { name: 'Priya K', initials: 'PK', color: '#3498db', points: 3950, streak: 21, tier: 3, gymToday: false, lcToday: true },
      { name: 'Nikhil R', initials: 'NR', color: '#e67e22', points: 3420, streak: 14, tier: 2, gymToday: false, lcToday: false },
      { name: 'Sneha V', initials: 'SV', color: '#e91e8c', points: 2790, streak: 9, tier: 2, gymToday: true, lcToday: false },
      { name: 'Dev A', initials: 'DA', color: '#2ecc71', points: 1840, streak: 5, tier: 1, gymToday: false, lcToday: true },
    ],
    juryQueue: [
      {
        id: 'j1',
        user: 'Anonymous User #47',
        track: '🏋️ Gym',
        timestamp: '2 min ago',
        confidence: 67,
        passVotes: 2,
        failVotes: 1,
        totalJurors: 5,
        resolved: false,
        userVoted: false,
        imgEmoji: '🏋️'
      },
      {
        id: 'j2',
        user: 'Anonymous User #22',
        track: '📚 Self-Study',
        timestamp: '8 min ago',
        confidence: 59,
        passVotes: 3,
        failVotes: 2,
        totalJurors: 5,
        resolved: false,
        userVoted: false,
        imgEmoji: '📖'
      }
    ],
    notifications: [],
    redeemedRewards: [],
  },

  get(key) {
    const raw = localStorage.getItem(`life_${key}`);
    return raw ? JSON.parse(raw) : this.defaults[key];
  },

  set(key, value) {
    localStorage.setItem(`life_${key}`, JSON.stringify(value));
  },

  update(key, patch) {
    const current = this.get(key);
    const updated = { ...current, ...patch };
    this.set(key, updated);
    return updated;
  },

  reset() {
    Object.keys(this.defaults).forEach(k => localStorage.removeItem(`life_${k}`));
  }
};

// ===== TIER SYSTEM =====
const TIERS = [
  { id: 1, name: 'Rookie', emoji: '🌱', color: '#aaaacc', min: 0, max: 999 },
  { id: 2, name: 'Grind', emoji: '⚡', color: '#7bc4e8', min: 1000, max: 4999 },
  { id: 3, name: 'Elite', emoji: '💎', color: '#c39bd3', min: 5000, max: 9999 },
  { id: 4, name: 'Legend', emoji: '👑', color: '#f5c842', min: 10000, max: Infinity }
];

function getTier(points) {
  return TIERS.find(t => points >= t.min && points <= t.max) || TIERS[0];
}

function getTierClass(tierId) {
  return ['', 'tier-rookie', 'tier-grind', 'tier-elite', 'tier-legend'][tierId] || 'tier-rookie';
}

// ===== NAVBAR INJECTION =====
function injectNavbar(activePage) {
  const user = State.get('user');
  const tier = getTier(user.points);
  const navHTML = `
    <div class="bg-mesh"></div>
    <nav class="navbar" id="main-navbar">
      <a href="index.html" class="navbar-brand">
        <div class="logo-icon">⚡</div>
        LIFE
      </a>
      <ul class="navbar-nav">
        <li><a href="dashboard.html" ${activePage==='dashboard'?'class="active"':''}>🏠 Dashboard</a></li>
        <li><a href="habits.html" ${activePage==='habits'?'class="active"':''}>✅ Habits</a></li>
        <li><a href="community.html" ${activePage==='community'?'class="active"':''}>👥 Community</a></li>
        <li><a href="rewards.html" ${activePage==='rewards'?'class="active"':''}>🎁 Rewards</a></li>
      </ul>
      <div class="navbar-user">
        <div class="user-points">💰 ${user.points.toLocaleString()}</div>
        <span class="tier-badge ${getTierClass(tier.id)}">${tier.emoji} ${tier.name}</span>
        <div class="user-avatar" title="${user.name}" style="background:linear-gradient(135deg,${user.avatarColor},#9b59b6)">${user.initials}</div>
      </div>
    </nav>
    <div id="toast-container"></div>
    <canvas id="confetti-canvas"></canvas>
  `;
  document.body.insertAdjacentHTML('afterbegin', navHTML);
}

// ===== TOAST SYSTEM =====
function showToast(message, type = 'success', icon = null) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icon || icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.4s cubic-bezier(0.4,0,0.2,1) forwards';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// ===== MODAL SYSTEM =====
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}
function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllModals(); });

// ===== POINTS ENGINE =====
function awardPoints(amount, reason) {
  const user = State.get('user');
  const newPoints = user.points + amount;
  State.update('user', { points: newPoints });
  showToast(`+${amount} LIFE Points — ${reason}! 🎉`, 'success', '💰');
  updateNavbarPoints(newPoints);
  return newPoints;
}

function updateNavbarPoints(points) {
  const el = document.querySelector('.user-points');
  if (el) el.innerHTML = `💰 ${points.toLocaleString()}`;
}

// ===== SIMULATION ENGINE =====
const SimEngine = {
  gymVerify(confidence) {
    return new Promise(resolve => {
      setTimeout(() => {
        let verdict;
        if (confidence >= 85) verdict = 'pass';
        else if (confidence >= 50) verdict = 'jury';
        else verdict = 'fail';
        resolve({ verdict, confidence, reason: SimEngine.gymReason(verdict, confidence) });
      }, 2800);
    });
  },

  gymReason(verdict, conf) {
    if (verdict === 'pass') return `Detected: gym equipment (barbell, rack) + pose authentication gesture. Confidence: ${conf}%.`;
    if (verdict === 'jury') return `Borderline detection: partial gym equipment visible. Sending to Jury for peer review. Confidence: ${conf}%.`;
    return `Could not verify gym environment. No recognizable equipment detected. Confidence: ${conf}%.`;
  },

  leetcodeSync() {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          success: true,
          problem: 'Longest Palindromic Substring (Medium)',
          runtime: '72ms (beats 94%)',
          timestamp: new Date().toLocaleTimeString()
        });
      }, 2200);
    });
  },

  generateQuiz(topic) {
    const quizBank = {
      default: [
        {
          q: `In "${topic}", what is the time complexity of a naïve brute-force approach?`,
          options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
          answer: 2
        },
        {
          q: `Which data structure is most commonly used to optimize "${topic}" problems?`,
          options: ['Stack', 'Hash Map', 'Linked List', 'Queue'],
          answer: 1
        },
        {
          q: `What principle does dynamic programming apply in "${topic}" contexts?`,
          options: ['Divide & Conquer', 'Optimal Substructure', 'Greedy Choice', 'Backtracking'],
          answer: 1
        }
      ]
    };
    return new Promise(resolve => {
      setTimeout(() => resolve(quizBank.default), 1500);
    });
  }
};

// ===== CONFETTI ENGINE =====
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    r: Math.random() * 8 + 4,
    d: Math.random() * 60 + 20,
    color: ['#00e5cc','#f5c842','#9b59b6','#ff6b35','#2ecc71','#3498db'][Math.floor(Math.random()*6)],
    tilt: Math.floor(Math.random()*10) - 10,
    tiltAngle: 0,
    tiltAngleInc: Math.random() * 0.07 + 0.05
  }));
  let angle = 0;
  let frame;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    angle += 0.01;
    pieces.forEach(p => {
      p.tiltAngle += p.tiltAngleInc;
      p.y += (Math.cos(angle + p.d) + 2) * 1.5;
      p.x += Math.sin(angle) * 1.2;
      p.tilt = Math.sin(p.tiltAngle) * 12;
      ctx.beginPath();
      ctx.lineWidth = p.r / 2;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x + p.tilt + p.r / 4, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 4);
      ctx.stroke();
    });
    frame = requestAnimationFrame(draw);
  }
  draw();
  setTimeout(() => { cancelAnimationFrame(frame); ctx.clearRect(0,0,canvas.width,canvas.height); }, 3500);
}

// ===== STREAK DISPLAY =====
function renderStreakFlame(count) {
  return `<span class="flame-icon">🔥</span> <strong>${count}</strong>`;
}

// ===== TIME HELPERS =====
function timeAgo(date) {
  const now = new Date();
  const diff = (now - new Date(date)) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}

// ===== EXPORT/GLOBAL =====
window.LIFE = { State, SimEngine, TIERS, getTier, getTierClass, injectNavbar, showToast, openModal, closeModal, awardPoints, launchConfetti, renderStreakFlame };
