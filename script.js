// Pxl Studio — Interactive Web Features (Production Grade)

// ==========================================================================
// THEME MANAGEMENT (Light by default, Dark optional, persisted in localStorage)
// ==========================================================================
function getInitialTheme() {
  try {
    const saved = localStorage.getItem('pxl_theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch (e) {
    return 'light';
  }
}

function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  } else {
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
  }
  updateThemeToggleUI();
}

function toggleTheme() {
  const isDark = document.documentElement.classList.contains('dark');
  const newTheme = isDark ? 'light' : 'dark';
  try {
    localStorage.setItem('pxl_theme', newTheme);
  } catch (e) {}
  applyTheme(newTheme);
}

function updateThemeToggleUI() {
  const isDark = document.documentElement.classList.contains('dark');
  const btns = document.querySelectorAll('.theme-toggle-btn');
  btns.forEach(btn => {
    btn.setAttribute('aria-label', isDark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему');
    btn.setAttribute('title', isDark ? 'Светлая тема' : 'Тёмная тема');
  });
}

// Immediate theme execution to ensure perfect sync
applyTheme(getInitialTheme());
document.addEventListener('DOMContentLoaded', updateThemeToggleUI);



// State for Calculator
let currentRevenue = 7000000;
let currentFee = 30;
let currentShare = 20;

// Format numbers into Russian currency style (e.g. "7 000 000 ₽")
function formatCurrency(num) {
  return new Intl.NumberFormat('ru-RU').format(Math.round(num)) + ' ₽';
}

// 1. Audience Tab Switching (Used in index.html & audience.html)
function switchTab(tabKey) {
  const tabs = ['sellers', 'b2b', 'd2c'];
  
  tabs.forEach(key => {
    const btn = document.getElementById(`tab-${key}`);
    const content = document.getElementById(`content-${key}`);
    
    if (btn && content) {
      if (key === tabKey) {
        btn.classList.add('active', 'text-black', 'bg-white');
        btn.classList.remove('text-neutral-400', 'bg-transparent');
        content.classList.remove('hidden');
        content.classList.add('block');
      } else {
        btn.classList.remove('active', 'text-black', 'bg-white');
        btn.classList.add('text-neutral-400', 'bg-transparent');
        content.classList.add('hidden');
        content.classList.remove('block');
      }
    }
  });
}

// 2. Table Filtering for Operational Table (Photo 2 fix)
function filterContractors(category) {
  const buttons = document.querySelectorAll('.filter-tab-btn');
  buttons.forEach(btn => {
    btn.classList.remove('bg-white', 'text-black', 'font-semibold');
    btn.classList.add('bg-white/[0.03]', 'text-neutral-300', 'font-medium');
  });

  if (window.event && window.event.currentTarget) {
    const activeBtn = window.event.currentTarget;
    activeBtn.classList.add('bg-white', 'text-black', 'font-semibold');
    activeBtn.classList.remove('bg-white/[0.03]', 'text-neutral-300', 'font-medium');
  }

  const rows = document.querySelectorAll('.contractor-row');
  rows.forEach(row => {
    const rowCategory = row.getAttribute('data-category');
    if (category === 'all' || rowCategory === category) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

// 3. Interactive Margin Recovery Calculator (calculator.html & index.html)
function recalculateAll() {
  const annualRevenue = currentRevenue * 12;
  const annualMarketplaceLoss = annualRevenue * (currentFee / 100);
  
  // D2C recovered volume & savings
  const recoveredMonthlyVolume = currentRevenue * (currentShare / 100);
  const monthlyGain = recoveredMonthlyVolume * (currentFee / 100);
  const annualGain = monthlyGain * 12;
  
  // Payback time calculation (standard base investment ~290 000 ₽)
  const devCheck = 290000;
  const paybackWeeks = Math.max(1, Math.round((devCheck / monthlyGain) * 4));
  let paybackText = 'Менее ' + paybackWeeks + ' недель';
  if (paybackWeeks <= 2) paybackText = 'Менее 2 недель';
  if (paybackWeeks > 12) paybackText = '~' + Math.round(paybackWeeks / 4) + ' месяцев';

  // Support calculator.html IDs
  const calcRevVal = document.getElementById('calc-rev-val');
  if (calcRevVal) calcRevVal.innerText = formatCurrency(currentRevenue);

  const calcShareVal = document.getElementById('calc-share-val');
  if (calcShareVal) calcShareVal.innerText = currentShare + '% базы';

  const calcLossText = document.getElementById('calc-loss-text');
  if (calcLossText) calcLossText.innerText = formatCurrency(annualMarketplaceLoss);

  const calcGainText = document.getElementById('calc-gain-text');
  if (calcGainText) calcGainText.innerText = '+' + formatCurrency(annualGain) + ' / год';

  const calcMonthlyGain = document.getElementById('calc-monthly-gain');
  if (calcMonthlyGain) calcMonthlyGain.innerText = formatCurrency(monthlyGain) + ' / мес';

  const calcPayback = document.getElementById('calc-payback');
  if (calcPayback) calcPayback.innerText = paybackText;

  const gainBar = document.getElementById('gain-bar');
  if (gainBar) {
    gainBar.style.width = Math.min(100, Math.max(10, currentShare * 2.2)) + '%';
  }

  // Support index.html mini calculator IDs if present
  const revDisplay = document.getElementById('revenue-display');
  if (revDisplay) revDisplay.innerText = formatCurrency(currentRevenue);

  const shareDisplay = document.getElementById('share-display');
  if (shareDisplay) shareDisplay.innerText = currentShare + '% базы';

  const annualLoss = document.getElementById('annual-loss');
  if (annualLoss) annualLoss.innerText = formatCurrency(annualMarketplaceLoss);

  const monthlyGainEl = document.getElementById('monthly-gain');
  if (monthlyGainEl) monthlyGainEl.innerText = formatCurrency(monthlyGain) + ' / мес';

  const annualGainEl = document.getElementById('annual-gain');
  if (annualGainEl) annualGainEl.innerText = formatCurrency(annualGain) + ' дополнительного дохода в год';

  const paybackPeriodEl = document.getElementById('payback-period');
  if (paybackPeriodEl) paybackPeriodEl.innerText = paybackText;
}

// Set Presets (1-click scenarios)
function setPreset(rev, fee, share) {
  currentRevenue = rev;
  currentFee = fee;
  currentShare = share;

  const revInput = document.getElementById('calc-rev') || document.getElementById('revenue-range');
  if (revInput) revInput.value = rev;

  const shareInput = document.getElementById('calc-share') || document.getElementById('share-range');
  if (shareInput) shareInput.value = share;

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.classList.remove('active', 'border-[#0038ff]', 'bg-[#0038ff]/10');
    btn.classList.add('border-white/[0.08]', 'bg-white/[0.02]');
  });
  if (window.event && window.event.currentTarget) {
    window.event.currentTarget.classList.add('active', 'border-[#0038ff]', 'bg-[#0038ff]/10');
    window.event.currentTarget.classList.remove('border-white/[0.08]', 'bg-white/[0.02]');
  }

  updateFeeButtons(fee);
  recalculateAll();
}

// Update Fee options
function updateFee(fee) {
  currentFee = fee;
  updateFeeButtons(fee);
  recalculateAll();
}

function updateFeeButtons(fee) {
  document.querySelectorAll('.fee-option, .fee-btn').forEach(btn => {
    const text = btn.innerText.replace('%', '').trim();
    if (parseInt(text) === fee) {
      btn.classList.add('active', 'border-[#0038ff]', 'bg-[#0038ff]/10', 'text-white');
      btn.classList.remove('border-white/[0.08]', 'bg-white/[0.02]', 'text-neutral-300');
    } else {
      btn.classList.remove('active', 'border-[#0038ff]', 'bg-[#0038ff]/10', 'text-white');
      btn.classList.add('border-white/[0.08]', 'bg-white/[0.02]', 'text-neutral-300');
    }
  });
}

// 4. Modal Dialog Controls (Universal)
function openModal() {
  const modal = document.getElementById('booking-modal') || document.getElementById('contact-modal');
  const modalCard = document.getElementById('modal-card');
  if (modal) {
    modal.classList.remove('opacity-0', 'pointer-events-none', 'hidden');
    modal.classList.add('opacity-100', 'pointer-events-auto');
    if (modalCard) {
      modalCard.classList.remove('scale-95');
      modalCard.classList.add('scale-100');
    }
    document.body.style.overflow = 'hidden';
  }
}

function closeModal() {
  const modal = document.getElementById('booking-modal') || document.getElementById('contact-modal');
  const modalCard = document.getElementById('modal-card');
  if (modal) {
    modal.classList.remove('opacity-100', 'pointer-events-auto');
    modal.classList.add('opacity-0', 'pointer-events-none');
    if (modalCard) {
      modalCard.classList.remove('scale-100');
      modalCard.classList.add('scale-95');
    }
    document.body.style.overflow = '';
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

document.addEventListener('click', (e) => {
  const modal = document.getElementById('booking-modal') || document.getElementById('contact-modal');
  if (modal && e.target === modal) closeModal();
});

function submitForm(e) {
  if (e) e.preventDefault();
  const form = document.getElementById('audit-form') || document.getElementById('lead-form');
  const success = document.getElementById('form-success');
  
  if (form && success) {
    form.classList.add('hidden');
    success.classList.remove('hidden');
    
    setTimeout(() => {
      form.reset();
      form.classList.remove('hidden');
      success.classList.add('hidden');
      closeModal();
    }, 3500);
  }
}

function handleFormSubmit(e) {
  submitForm(e);
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  const calcRev = document.getElementById('calc-rev');
  if (calcRev) {
    calcRev.addEventListener('input', (e) => {
      currentRevenue = parseFloat(e.target.value);
      recalculateAll();
    });
  }

  const calcShare = document.getElementById('calc-share');
  if (calcShare) {
    calcShare.addEventListener('input', (e) => {
      currentShare = parseFloat(e.target.value);
      recalculateAll();
    });
  }

  const revRange = document.getElementById('revenue-range');
  if (revRange) {
    revRange.addEventListener('input', (e) => {
      currentRevenue = parseFloat(e.target.value);
      recalculateAll();
    });
  }

  const shareRange = document.getElementById('share-range');
  if (shareRange) {
    shareRange.addEventListener('input', (e) => {
      currentShare = parseFloat(e.target.value);
      recalculateAll();
    });
  }

  recalculateAll();
});


// 5. Ecosystem Interface View Switcher (ecosystem.html)
function switchPxlView(view) {
  const dashImg = document.getElementById('pxl-img-dash');
  const parserImg = document.getElementById('pxl-img-parser');
  const btnDash = document.getElementById('btn-view-dash');
  const btnParser = document.getElementById('btn-view-parser');

  const activeClasses = 'px-3.5 py-1.5 rounded-lg active bg-slate-900 text-white dark:bg-white dark:text-black font-semibold text-xs transition-all font-mono shadow-sm';
  const inactiveClasses = 'px-3.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 dark:bg-white/[0.04] dark:border-white/[0.08] text-slate-600 dark:text-neutral-300 hover:text-black dark:hover:text-white text-xs transition-all font-mono';

  if (view === 'dashboard') {
    if (dashImg) dashImg.classList.remove('hidden');
    if (parserImg) parserImg.classList.add('hidden');
    if (btnDash) btnDash.className = activeClasses;
    if (btnParser) btnParser.className = inactiveClasses;
  } else {
    if (dashImg) dashImg.classList.add('hidden');
    if (parserImg) parserImg.classList.remove('hidden');
    if (btnParser) btnParser.className = activeClasses;
    if (btnDash) btnDash.className = inactiveClasses;
  }
}

// 6. CustDev Seller Research Modal (The Mom Test 4-Step Quiz)

let surveyState = {
  step: 1,
  processZones: [], // Multi-select array
  problemText: '',
  costImpact: '',
  triedTools: '',
  revenueTier: '3–15 млн ₽',
  contact: '',
  callConsent: true
};

function openCustdevModal() {
  const modal = document.getElementById('custdev-modal');
  if (modal) {
    modal.classList.remove('opacity-0', 'pointer-events-none');
    modal.classList.add('opacity-100', 'pointer-events-auto');
    const card = modal.querySelector('#custdev-card');
    if (card) {
      card.classList.remove('scale-95');
      card.classList.add('scale-100');
    }
  }
}

function closeCustdevModal() {
  const modal = document.getElementById('custdev-modal');
  if (modal) {
    modal.classList.add('opacity-0', 'pointer-events-none');
    modal.classList.remove('opacity-100', 'pointer-events-auto');
    const card = modal.querySelector('#custdev-card');
    if (card) {
      card.classList.add('scale-95');
      card.classList.remove('scale-100');
    }
  }
}

// Step 1: Multi-Select Toggle Process Zone (Photo 2 Fix)
function toggleProcessZone(zone, btn) {
  const idx = surveyState.processZones.indexOf(zone);
  const check = btn.querySelector('.survey-check');

  if (idx > -1) {
    // Deselect
    surveyState.processZones.splice(idx, 1);
    btn.classList.remove('selected');
    if (check) check.classList.add('opacity-0');
  } else {
    // Select
    surveyState.processZones.push(zone);
    btn.classList.add('selected');
    if (check) check.classList.remove('opacity-0');
  }

  // Update Next Button State and Hint
  const nextBtn = document.getElementById('step1-next-btn');
  const hintEl = document.getElementById('step1-count-hint');
  const count = surveyState.processZones.length;

  if (count > 0) {
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      nextBtn.classList.add('cursor-pointer');
    }
    if (hintEl) {
      hintEl.innerText = `Выбрано зон: ${count} (можно выбрать ещё или продолжить)`;
      hintEl.classList.add('text-emerald-500', 'dark:text-emerald-400');
    }
  } else {
    if (nextBtn) {
      nextBtn.disabled = true;
      nextBtn.classList.add('opacity-50', 'cursor-not-allowed');
      nextBtn.classList.remove('cursor-pointer');
    }
    if (hintEl) {
      hintEl.innerText = 'Выберите один или несколько вариантов';
      hintEl.classList.remove('text-emerald-500', 'dark:text-emerald-400');
    }
  }
}

// Step 2: Problem Textarea Input Validation
function onProblemInput(textarea) {
  surveyState.problemText = textarea.value.trim();
  const len = textarea.value.length;
  const countEl = document.getElementById('char-count');
  const hintEl = document.getElementById('char-hint');
  const nextBtn = document.getElementById('step2-next-btn');

  if (countEl) countEl.innerText = `${len} символов`;

  if (len >= 5) {
    if (hintEl) {
      hintEl.innerText = 'Отлично, можно продолжать';
      hintEl.classList.add('text-emerald-500', 'dark:text-emerald-400');
    }
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      nextBtn.classList.add('cursor-pointer');
    }
  } else {
    if (hintEl) {
      hintEl.innerText = 'Минимум 5 символов';
      hintEl.classList.remove('text-emerald-500', 'dark:text-emerald-400');
    }
    if (nextBtn) {
      nextBtn.disabled = true;
      nextBtn.classList.add('opacity-50', 'cursor-not-allowed');
      nextBtn.classList.remove('cursor-pointer');
    }
  }
}

// Step 3: Select Cost Impact
function selectCostImpact(cost, btn) {
  surveyState.costImpact = cost;

  const btns = document.querySelectorAll('.survey-cost-btn');
  btns.forEach(b => {
    b.classList.remove('selected');
    const c = b.querySelector('.opacity-100');
    if (c) c.classList.remove('opacity-100');
  });

  if (btn) {
    btn.classList.add('selected');
    const chk = btn.querySelector('.text-emerald-600, .text-emerald-400');
    if (chk) chk.classList.add('opacity-100');
  }

  const nextBtn = document.getElementById('step3-next-btn');
  if (nextBtn) {
    nextBtn.disabled = false;
    nextBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    nextBtn.classList.add('cursor-pointer');
  }
}

// Step 4: Clean Single-Select Revenue Tier (Photo 3 Fix)
function selectRevenueTier(tier, btn) {
  surveyState.revenueTier = tier;

  const btns = document.querySelectorAll('.survey-rev-btn');
  btns.forEach(b => b.classList.remove('selected'));
  if (btn) btn.classList.add('selected');
}

// Contact Input Validation Logic (Photo 4 Fix)
function validateContact(val) {
  const clean = val.trim();
  if (!clean || clean.length < 4) return false;

  // 1. Telegram username: @username or t.me/username
  if (/^(@[a-zA-Z0-9_]{3,32}|t\.me\/[a-zA-Z0-9_]{3,32})$/i.test(clean)) {
    return true;
  }

  // 2. Phone number: Russian / international (+7, 8, digits with spaces/dashes/brackets, min 10 digits)
  const digits = clean.replace(/\D/g, '');
  if (digits.length >= 10 && digits.length <= 15) {
    return true;
  }

  // 3. Email format
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    return true;
  }

  // 4. MAX or Messenger ID (e.g. max: 12345, MAX @username, WA, VK)
  if (/^(max[:\s]|id[:\s]|vk[:\s]|wa[:\s]|max)/i.test(clean) && clean.length >= 4) {
    return true;
  }

  return false;
}

function onContactInput(input) {
  const errEl = document.getElementById('contact-error-msg');
  if (errEl && !errEl.classList.contains('hidden')) {
    if (validateContact(input.value)) {
      errEl.classList.add('hidden');
      input.classList.remove('border-red-500', 'ring-1', 'ring-red-500');
    }
  }
}

// Navigation: Next Step
function nextSurveyStep() {
  if (surveyState.step < 4) {
    surveyState.step++;
    updateSurveyUI();
  }
}

// Navigation: Previous Step
function prevSurveyStep() {
  if (surveyState.step > 1) {
    surveyState.step--;
    updateSurveyUI();
  }
}

// Update Step Views & Progress Bar (Photo 5 Centered UI)
function updateSurveyUI() {
  // Hide all step views
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`survey-step-${i}`);
    if (el) {
      if (i === surveyState.step) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  }

  // Update Progress Bar & Badge
  const pcts = { 1: 25, 2: 50, 3: 75, 4: 100 };
  const currentPct = pcts[surveyState.step] || 25;

  const badge = document.getElementById('survey-step-badge');
  const pctEl = document.getElementById('survey-step-pct');
  const bar = document.getElementById('survey-progress-bar');

  if (badge) badge.innerText = `Шаг ${surveyState.step} из 4`;
  if (pctEl) pctEl.innerText = `${currentPct}%`;
  if (bar) bar.style.width = `${currentPct}%`;
}

// Finish & Submit Survey with Strict Validation (Photo 4)
function finishSurveyForm() {
  const contactInput = document.getElementById('survey-contact');
  const consentCheckbox = document.getElementById('survey-call-consent');
  const triedInput = document.getElementById('survey-tried-tools');
  const errEl = document.getElementById('contact-error-msg');

  if (!contactInput || !validateContact(contactInput.value)) {
    if (contactInput) {
      contactInput.focus();
      contactInput.classList.add('border-red-500', 'ring-1', 'ring-red-500');
    }
    if (errEl) {
      errEl.classList.remove('hidden');
    }
    return;
  }

  // Valid contact
  if (errEl) errEl.classList.add('hidden');
  contactInput.classList.remove('border-red-500', 'ring-1', 'ring-red-500');

  surveyState.contact = contactInput.value.trim();
  surveyState.callConsent = consentCheckbox ? consentCheckbox.checked : true;
  surveyState.triedTools = triedInput ? triedInput.value.trim() : '';

  // Submit survey data
  submitSurveyData(surveyState);

  // Switch to success screen
  const wrapper = document.getElementById('survey-steps-wrapper');
  const headerContainer = document.getElementById('survey-header-container');
  const success = document.getElementById('survey-success');

  if (wrapper) wrapper.classList.add('hidden');
  if (headerContainer) headerContainer.classList.add('hidden');
  if (success) success.classList.remove('hidden');
}

// Storage & Webhook Dispatcher
function submitSurveyData(payload) {
  const record = {
    id: 'SURVEY-' + Date.now(),
    submittedAt: new Date().toISOString(),
    ...payload
  };

  // 1. Save in localStorage
  try {
    const existing = JSON.parse(localStorage.getItem('pxl_survey_responses') || '[]');
    existing.push(record);
    localStorage.setItem('pxl_survey_responses', JSON.stringify(existing));
  } catch (e) {
    console.error('LocalStorage save error:', e);
  }

  // 2. Structured console log
  console.log('✅ Новая анкета селлера (Pxl Studio CustDev):', record);
}

// Global console helper
window.getPxlSurveyResponses = function() {
  const data = JSON.parse(localStorage.getItem('pxl_survey_responses') || '[]');
  console.table(data);
  return data;
};

// Viral Link Sharing
function shareSurveyLink(btn) {
  const url = window.location.origin + window.location.pathname + '#survey';
  navigator.clipboard.writeText(url).then(() => {
    if (btn) {
      const originalText = btn.innerHTML;
      btn.innerHTML = `<span class="text-emerald-500 dark:text-emerald-400 font-bold">✓ Ссылка скопирована в буфер!</span>`;
      setTimeout(() => {
        btn.innerHTML = originalText;
      }, 3000);
    }
  }).catch(() => {
    prompt('Скопируйте ссылку на исследование:', url);
  });
}

// Global click outside and ESC listeners
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeCustdevModal();
  }
});

document.addEventListener('click', (e) => {
  const custdevModal = document.getElementById('custdev-modal');
  if (custdevModal && e.target === custdevModal) {
    closeCustdevModal();
  }
});

// 7. FLUID ANIMATIONS, SCROLL REVEAL & INTERACTIVITY
// ==========================================================================

// 1. Automatic Scroll Reveal with Staggering
function initScrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // Target sections, main cards, hero elements, and grid items
  const targets = document.querySelectorAll(
    'section, .grid > div, .rounded-3xl, .rounded-2xl, #survey'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.06,
    rootMargin: '0px 0px -40px 0px'
  });

  targets.forEach((el) => {
    if (el.closest('#modal') || el.closest('#custdev-modal') || el.closest('header') || el.closest('footer')) {
      return;
    }
    el.classList.add('reveal-on-scroll');
    
    // Add staggered delay to grid children
    if (el.parentElement && el.parentElement.classList.contains('grid')) {
      const childIndex = Array.from(el.parentElement.children).indexOf(el);
      const staggerClass = `stagger-${(childIndex % 5) + 1}`;
      el.classList.add(staggerClass);
    }
    
    observer.observe(el);
  });
}

// 2. Interactive Spotlight Cursor Tracking (Linear / Vercel style)
function initSpotlightHover() {
  const cards = document.querySelectorAll('.rounded-3xl, .rounded-2xl, .floating-glass');
  
  cards.forEach(card => {
    card.classList.add('spotlight-card', 'interactive-card');
    
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

// 3. Live Solari Split-Flap Scoreboard Ticker
function initLiveSolariTicker() {
  const rows = document.querySelectorAll('.solari-row');
  if (rows.length === 0) return;

  let tickerInterval = null;
  const solariContainer = document.querySelector('.solari-row')?.closest('div');

  if (solariContainer) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (!tickerInterval) {
            tickerInterval = setInterval(tickRandomSolariCell, 3500);
          }
        } else {
          if (tickerInterval) {
            clearInterval(tickerInterval);
            tickerInterval = null;
          }
        }
      });
    }, { threshold: 0.2 });

    observer.observe(solariContainer);
  }
}

function tickRandomSolariCell() {
  const cells = document.querySelectorAll('.solari-cell:not(.space)');
  if (cells.length === 0) return;

  const numCells = Array.from(cells).filter(c => /^[0-9]$/.test(c.innerText.trim()));
  if (numCells.length === 0) return;

  const target = numCells[Math.floor(Math.random() * numCells.length)];
  target.classList.add('flipping');
  
  setTimeout(() => {
    let current = parseInt(target.innerText.trim(), 10);
    target.innerText = (current + 1) % 10;
    target.classList.remove('flipping');
  }, 120);
}

// 4. Ambient Floating Glow Backgrounds
function initAmbientGlows() {
  const glows = document.querySelectorAll('.blur-\[120px\], .blur-\[130px\], .blur-\[140px\], .blur-\[150px\]');
  glows.forEach(g => g.classList.add('ambient-glow'));
}

// Initialize on DOM ready

// 5. Rolling Metric Counters (Animation from 0 to Target)
function initHeroCounterMetrics() {
  const board = document.getElementById('hero-metrics-board');
  if (!board) return;

  const metrics = board.querySelectorAll('.counter-metric');
  if (!metrics.length) return;

  let hasAnimated = false;

  function runCounters() {
    if (hasAnimated) return;
    hasAnimated = true;

    metrics.forEach(el => el.classList.add('counting'));

    const duration = 1800; // 1.8 seconds smooth rollout
    const startTime = performance.now();

    // Random spin digits for 0% commission
    const zeroSpinDigits = [0, 4, 9, 2, 8, 3, 1, 0];

    function update(now) {
      const elapsed = now - startTime;
      const rawProgress = Math.min(elapsed / duration, 1);
      // Ease out expo: snappy start, smooth decelerating landing
      const easeProgress = rawProgress === 1 ? 1 : 1 - Math.pow(2, -10 * rawProgress);

      metrics.forEach(el => {
        const target = parseFloat(el.getAttribute('data-target') || '0');
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const spinZero = el.getAttribute('data-spin-zero') === 'true';

        if (spinZero) {
          if (rawProgress < 0.85) {
            // Rapid reel spin through digits before settling to 0
            const stepIdx = Math.floor(rawProgress * 20) % zeroSpinDigits.length;
            el.innerText = `${zeroSpinDigits[stepIdx]}${suffix}`;
          } else {
            el.innerText = `0${suffix}`;
          }
        } else {
          const currentVal = (target * easeProgress).toFixed(decimals);
          el.innerText = `${currentVal}${suffix}`;
        }
      });

      if (rawProgress < 1) {
        requestAnimationFrame(update);
      } else {
        // Guarantee exact target figures at the end
        metrics.forEach(el => {
          const target = parseFloat(el.getAttribute('data-target') || '0');
          const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
          const suffix = el.getAttribute('data-suffix') || '';
          el.innerText = `${target.toFixed(decimals)}${suffix}`;
          el.classList.remove('counting');
        });
      }
    }

    requestAnimationFrame(update);
  }

  // Trigger on scroll or immediate if in view
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounters();
          observer.unobserve(board);
        }
      });
    }, { threshold: 0.1 });

    observer.observe(board);
  } else {
    runCounters();
  }

  // Immediate check in case already visible on initial load
  setTimeout(() => {
    const rect = board.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      runCounters();
    }
  }, 100);

  // Optional: re-spin on click for playful tactile feel
  board.addEventListener('click', () => {
    hasAnimated = false;
    runCounters();
  });
}


// 6. Cookie Consent Banner (152-ФЗ РФ Compliance)
function initCookieConsent() {
  const CONSENT_KEY = 'pxl_cookie_accepted';
  if (localStorage.getItem(CONSENT_KEY)) return;

  const banner = document.createElement('div');
  banner.id = 'pxl-cookie-banner';
  banner.className = 'fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-50 p-4 sm:p-5 rounded-2xl bg-white/95 dark:bg-[#0c0d12]/95 backdrop-blur-md border border-slate-300 dark:border-white/[0.15] shadow-2xl transition-all duration-500 transform translate-y-24 opacity-0 flex flex-col gap-3 font-sans';
  
  banner.innerHTML = `
    <div class="flex items-start gap-3">
      <div class="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-[#0038ff] dark:text-blue-400 flex items-center justify-center shrink-0 text-xs font-mono font-bold">
        152
      </div>
      <div class="text-xs text-slate-700 dark:text-neutral-300 leading-relaxed">
        Мы используем cookie для корректной работы сайта и сбора обезличенной аналитики по 152-ФЗ. Оставаясь на сайте, вы соглашаетесь с 
        <a href="legal.html" class="underline hover:text-black dark:hover:text-white font-medium">Политикой конфиденциальности</a>.
      </div>
    </div>
    <div class="flex items-center justify-end gap-2.5 pt-1 border-t border-slate-100 dark:border-white/[0.06]">
      <a href="legal.html#privacy" class="text-[11px] font-mono text-slate-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors px-2 py-1">
        Подробнее
      </a>
      <button id="pxl-cookie-accept-btn" class="px-4 py-1.5 rounded-full bg-[#0038ff] text-white hover:bg-blue-700 text-xs font-semibold font-sans transition-all active:scale-95 shadow-md cursor-pointer">
        Принять
      </button>
    </div>
  `;

  document.body.appendChild(banner);

  // Smooth slide up after 800ms
  setTimeout(() => {
    banner.classList.remove('translate-y-24', 'opacity-0');
    banner.classList.add('show');
  }, 800);

  // Handle accept
  const acceptBtn = document.getElementById('pxl-cookie-accept-btn');
  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => {
      localStorage.setItem(CONSENT_KEY, 'true');
      banner.classList.remove('show');
      banner.classList.add('translate-y-24', 'opacity-0');
      setTimeout(() => banner.remove(), 500);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initSpotlightHover();
  initLiveSolariTicker();
  initAmbientGlows();
  initHeroCounterMetrics();
  initCookieConsent();
});
