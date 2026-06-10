// ===== STATE =====
let currentScreen = 'onboarding';
let quizStep = 0; // 0=budget, 1=travelers, 2=interests
const quizTitles = ["What's your travel budget?", "Who are you traveling with?", "What excites you most?"];
const quizIds = ['quiz-budget', 'quiz-travelers', 'quiz-interests'];

// ===== NAVIGATION =====
function navigateTo(screen) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + screen).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navBtn = document.querySelector(`.nav-item[data-screen="${screen}"]`);
  if (navBtn) navBtn.classList.add('active');
  currentScreen = screen;
  window.scrollTo(0, 0);
}

// ===== ONBOARDING =====
function nextOnboard() {
  document.getElementById('onboard-welcome').style.display = 'none';
  document.getElementById('onboard-quiz').style.display = 'flex';
}

function selectQuiz(el) {
  el.parentElement.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById('quiz-next-btn').disabled = false;
}

function toggleInterest(el) {
  el.classList.toggle('selected');
  const anySelected = el.parentElement.querySelector('.selected');
  document.getElementById('quiz-next-btn').disabled = !anySelected;
}

function nextQuiz() {
  if (quizStep < 2) {
    document.getElementById(quizIds[quizStep]).style.display = 'none';
    quizStep++;
    document.getElementById(quizIds[quizStep]).style.display = 'grid';
    document.getElementById('quiz-title').textContent = quizTitles[quizStep];
    document.getElementById('quiz-next-btn').disabled = true;
    if (quizStep === 2) {
      document.getElementById('quiz-next-btn').innerHTML = 'Finish <i class="fa-solid fa-check"></i>';
    }
  } else {
    document.getElementById('onboard-quiz').style.display = 'none';
    document.getElementById('onboard-social').style.display = 'flex';
  }
}

function skipSocial() { finishOnboarding(); }

function analyzeSocial() {
  const prog = document.getElementById('social-progress');
  const fill = document.getElementById('social-prog-fill');
  prog.style.display = 'block';
  let w = 0;
  const interval = setInterval(() => {
    w += Math.random() * 20 + 5;
    if (w >= 100) { w = 100; clearInterval(interval); setTimeout(finishOnboarding, 500); }
    fill.style.width = w + '%';
  }, 400);
}

function finishOnboarding() {
  document.getElementById('bottom-nav').style.display = 'flex';
  navigateTo('dashboard');
}

// ===== THEME =====
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  const icon = document.getElementById('theme-icon');
  if (icon) icon.className = isDark ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  const settingsToggle = document.getElementById('theme-toggle-settings');
  if (settingsToggle) settingsToggle.classList.toggle('on', !isDark);
}

// ===== LANGUAGE =====
document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
  });
});

// ===== CHAT =====
const botResponses = [
  "Great choice! 🌍 I'd love to help you plan that. How many days are you thinking?",
  "I found some amazing options! Here are flights starting from $420 round-trip. Want me to compare hotels too? 🏨",
  "Here's a quick itinerary draft:\n\n📅 Day 1: Arrival & city exploration\n📅 Day 2: Cultural landmarks\n📅 Day 3: Local food tour\n\nWant me to customize any day?",
  "Absolutely! I've added family-friendly activities and filtered out late-night venues. Your kids will love the interactive museum! 🎨",
  "I found 3 restaurants with amazing reviews nearby. The local seafood place has a 4.8★ rating. Shall I reserve a table? 🍽️",
  "Your budget is looking good! You're at about 70% of your planned spend. Would you like me to find some free activities to balance it out? 💰"
];
let botIndex = 0;

function sendMessage() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  input.value = '';
  // Show typing indicator
  setTimeout(() => {
    addMessage(botResponses[botIndex % botResponses.length], 'bot');
    botIndex++;
  }, 800 + Math.random() * 800);
}

function sendSuggestion(chip) {
  const text = chip.textContent.trim();
  addMessage(text, 'user');
  setTimeout(() => {
    addMessage(botResponses[botIndex % botResponses.length], 'bot');
    botIndex++;
  }, 800 + Math.random() * 800);
}

function addMessage(text, type) {
  const container = document.getElementById('chat-messages');
  const msg = document.createElement('div');
  msg.className = 'message ' + type;
  msg.textContent = text;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

function toggleVoice() {
  const btn = document.getElementById('voice-btn');
  btn.classList.toggle('recording');
  if (btn.classList.contains('recording')) {
    setTimeout(() => {
      btn.classList.remove('recording');
      document.getElementById('chat-input').value = 'Find me a cozy hotel near the city center';
    }, 2000);
  }
}

function toggleChatSidebar() {
  document.getElementById('chat-sidebar').classList.toggle('open');
  document.getElementById('chat-overlay').classList.toggle('open');
}

// ===== ITINERARY =====
function switchDay(day) {
  document.querySelectorAll('.day-tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.day-tab[data-day="${day}"]`).classList.add('active');
  // Animate timeline refresh
  const timeline = document.getElementById('timeline-container');
  timeline.style.opacity = '0';
  timeline.style.transform = 'translateY(10px)';
  setTimeout(() => {
    timeline.style.transition = 'all 0.4s ease';
    timeline.style.opacity = '1';
    timeline.style.transform = 'translateY(0)';
  }, 150);
}

function regenerateDay() {
  const timeline = document.getElementById('timeline-container');
  timeline.style.opacity = '0.3';
  timeline.style.pointerEvents = 'none';
  // Show loading overlay
  const overlay = document.createElement('div');
  overlay.className = 'ai-loading';
  overlay.innerHTML = '<div class="ai-dots"><span></span><span></span><span></span></div><span style="color:var(--text-secondary);">Regenerating day...</span>';
  overlay.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10;background:var(--bg-card);padding:16px 24px;border-radius:var(--radius);box-shadow:var(--shadow-lg);';
  timeline.style.position = 'relative';
  timeline.appendChild(overlay);
  setTimeout(() => {
    timeline.removeChild(overlay);
    timeline.style.opacity = '1';
    timeline.style.pointerEvents = 'auto';
  }, 2000);
}

// Drag and drop for activity cards
let dragItem = null;
document.addEventListener('DOMContentLoaded', () => {
  const items = document.querySelectorAll('.timeline-item[draggable]');
  items.forEach(item => {
    item.addEventListener('dragstart', () => { dragItem = item; item.querySelector('.activity-card').classList.add('dragging'); });
    item.addEventListener('dragend', () => { item.querySelector('.activity-card').classList.remove('dragging'); dragItem = null; });
    item.addEventListener('dragover', e => { e.preventDefault(); });
    item.addEventListener('drop', e => {
      e.preventDefault();
      if (dragItem && dragItem !== item) {
        const container = item.parentElement;
        const items = [...container.children];
        const dragIdx = items.indexOf(dragItem);
        const dropIdx = items.indexOf(item);
        if (dragIdx < dropIdx) item.after(dragItem);
        else item.before(dragItem);
      }
    });
  });
});

// ===== GENERATE ITINERARY =====
function generateItinerary() {
  const prog = document.getElementById('gen-progress');
  const fill = document.getElementById('gen-progress-fill');
  const status = document.getElementById('gen-status');
  prog.style.display = 'block';
  const stages = [
    { pct: 20, text: '🔍 Analyzing destinations...' },
    { pct: 45, text: '✈️ Finding best flights...' },
    { pct: 65, text: '🏨 Comparing hotels...' },
    { pct: 85, text: '🗓️ Building your itinerary...' },
    { pct: 100, text: '✨ Almost done!' }
  ];
  let i = 0;
  const interval = setInterval(() => {
    if (i < stages.length) {
      fill.style.width = stages[i].pct + '%';
      status.textContent = stages[i].text;
      i++;
    } else {
      clearInterval(interval);
      setTimeout(() => { prog.style.display = 'none'; fill.style.width = '0%'; navigateTo('itinerary'); }, 600);
    }
  }, 800);
}

// ===== BOOKING MODAL =====
function openBooking(type) {
  const modal = document.getElementById('booking-modal');
  const content = document.getElementById('booking-content');
  const configs = {
    hotel: { title: 'Book Hotel', icon: 'fa-hotel', providers: [
      { name: 'Booking.com', price: '$165', icon: 'B' },
      { name: 'Hotels.com', price: '$178', icon: 'H' },
      { name: 'Expedia', price: '$172', icon: 'E' }
    ]},
    activity: { title: 'Book Activity', icon: 'fa-ticket', providers: [
      { name: 'GetYourGuide', price: '$28', icon: 'G' },
      { name: 'Viator', price: '$32', icon: 'V' },
      { name: 'Direct', price: '$25', icon: 'D' }
    ]},
    transfer: { title: 'Book Transfer', icon: 'fa-taxi', providers: [
      { name: 'Uber', price: '$45', icon: 'U' },
      { name: 'Bolt', price: '$38', icon: 'B' },
      { name: 'Private', price: '$65', icon: 'P' }
    ]},
    restaurant: { title: 'Reserve Table', icon: 'fa-utensils', providers: [
      { name: 'OpenTable', price: 'Free', icon: 'O' },
      { name: 'TheFork', price: '-20%', icon: 'T' }
    ]},
    cruise: { title: 'Book Cruise', icon: 'fa-ship', providers: [
      { name: 'Bateaux', price: '$95', icon: 'B' },
      { name: 'Vedettes', price: '$85', icon: 'V' },
      { name: 'Marina', price: '$110', icon: 'M' }
    ]}
  };
  const cfg = configs[type] || configs.activity;

  content.innerHTML = `
    <h2><i class="fa-solid ${cfg.icon}" style="color:var(--primary);margin-right:8px;"></i>${cfg.title}</h2>
    <div class="booking-steps">
      <div class="booking-step active"></div>
      <div class="booking-step"></div>
      <div class="booking-step"></div>
    </div>
    <h3 style="margin-bottom:12px;font-size:0.95rem;color:var(--text-secondary);">Compare Prices</h3>
    <div class="price-compare">
      ${cfg.providers.map((p, i) => `
        <div class="price-option ${i === 0 ? 'selected' : ''}" onclick="selectPrice(this)">
          <div class="price-option-left">
            <div class="provider-icon">${p.icon}</div>
            <div><strong>${p.name}</strong><br><span style="font-size:0.8rem;color:var(--text-muted);">Best price guarantee</span></div>
          </div>
          <span class="price-amount">${p.price}</span>
        </div>
      `).join('')}
    </div>
    <h3 style="margin-bottom:12px;font-size:0.95rem;color:var(--text-secondary);">Select Date</h3>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-bottom:20px;text-align:center;">
      ${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => `<span style="font-size:0.75rem;color:var(--text-muted);font-weight:600;">${d}</span>`).join('')}
      ${Array.from({length:31}, (_, i) => {
        const d = i + 1;
        const sel = d === 15 ? 'background:var(--primary);color:#fff;border-radius:50%;' : '';
        const today = d >= 15 && d <= 20 ? 'background:rgba(74,144,217,0.1);border-radius:50%;' : '';
        return `<span style="padding:8px;font-size:0.85rem;cursor:pointer;${sel}${today}" class="cal-day">${d}</span>`;
      }).join('')}
    </div>
    <div style="display:flex;gap:12px;">
      <button class="btn btn-secondary" style="flex:1;" onclick="closeBooking()">Cancel</button>
      <button class="btn btn-primary" style="flex:1;" onclick="confirmBooking()"><i class="fa-solid fa-lock"></i> Confirm</button>
    </div>
  `;
  modal.classList.add('open');
}

function selectPrice(el) {
  el.parentElement.querySelectorAll('.price-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
}

function closeBooking() {
  document.getElementById('booking-modal').classList.remove('open');
}

function confirmBooking() {
  const content = document.getElementById('booking-content');
  content.innerHTML = `
    <div class="booking-steps">
      <div class="booking-step done"></div>
      <div class="booking-step done"></div>
      <div class="booking-step done"></div>
    </div>
    <div class="booking-confirmation">
      <i class="fa-solid fa-circle-check"></i>
      <h2>Booking Confirmed! 🎉</h2>
      <p class="subtitle" style="margin:8px 0 20px;">Added to your itinerary automatically.</p>
      <button class="btn btn-primary btn-block" onclick="closeBooking()">
        <i class="fa-solid fa-route"></i> View in Itinerary
      </button>
    </div>
  `;
}

// Close modal on overlay click
document.getElementById('booking-modal')?.addEventListener('click', function(e) {
  if (e.target === this) closeBooking();
});
