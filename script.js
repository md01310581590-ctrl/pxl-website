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
onDomReady(updateThemeToggleUI);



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

// 4. Modal Dialog Controls (Universal with Dynamic Mode: Audit vs Invest)
let currentModalMode = 'audit';

function openModal(mode = 'audit') {
  currentModalMode = mode;
  const modal = document.getElementById('booking-modal') || document.getElementById('contact-modal');
  const modalCard = document.getElementById('modal-card');
  
  const badgeEl = document.getElementById('modal-badge');
  const titleEl = document.getElementById('modal-title');
  const descEl = document.getElementById('modal-desc');
  const submitBtn = document.getElementById('modal-submit-btn');
  const nameLabel = document.getElementById('modal-name-label');
  const nameInput = document.getElementById('modal-name-input');
  const contactLabel = document.getElementById('modal-contact-label');
  const contactInput = document.getElementById('modal-contact-input');
  const segmentSelect = document.getElementById('modal-segment-select');

  if (mode === 'invest' || mode === 'venture') {
    if (badgeEl) badgeEl.textContent = 'Венчурный раунд // Investor Relations';
    if (titleEl) titleEl.textContent = 'Связаться по инвестициям';
    if (descEl) descEl.textContent = 'Запрос инвестиционного меморандума, финансовой модели и условий участия в раунде (Pre-Seed / Seed) холдинга Pxl.';
    if (nameLabel) nameLabel.textContent = 'Ваше имя / Фонд';
    if (nameInput) nameInput.placeholder = 'Константин (Инвестор / Фонд)';
    if (contactLabel) contactLabel.textContent = 'Telegram или Email для отправки Data Room';
    if (contactInput) contactInput.placeholder = '@username или investor@fund.vc';
    if (submitBtn) submitBtn.textContent = 'Запросить материалы раунда →';
    if (segmentSelect) {
      segmentSelect.innerHTML = `
        <option value="Венчурный фонд / Family Office">Венчурный фонд / Family Office</option>
        <option value="Бизнес-ангел / Частный инвестор">Бизнес-ангел / Частный инвестор</option>
        <option value="Стратегический партнер">Стратегический партнер</option>
        <option value="Другой формат инвестиций">Другой формат инвестиций</option>
      `;
    }
  } else {
    if (badgeEl) badgeEl.textContent = 'Архитектурный разбор';
    if (titleEl) titleEl.textContent = 'Забронировать аудит воронки';
    if (descEl) descEl.textContent = '20 минут диалога с ведущим архитектором студии. Без спама и шаблонных предложений.';
    if (nameLabel) nameLabel.textContent = 'Ваше имя';
    if (nameInput) nameInput.placeholder = 'Константин';
    if (contactLabel) contactLabel.textContent = 'Telegram или телефон';
    if (contactInput) contactInput.placeholder = '@username или +7 (999) 000-00-00';
    if (submitBtn) submitBtn.textContent = 'Подтвердить запись';
    if (segmentSelect) {
      segmentSelect.innerHTML = `
        <option value="Селлер маркетплейсов (Wildberries / Ozon)">Селлер маркетплейсов (Wildberries / Ozon)</option>
        <option value="B2B производитель / Оптовый поставщик">B2B производитель / Оптовый поставщик</option>
        <option value="D2C бренд / Онлайн-ритейл">D2C бренд / Онлайн-ритейл</option>
        <option value="Другой бизнес">Другой бизнес</option>
      `;
    }
  }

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

const PXL_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbwkP8_pPVdeISF5EQO_JBH05NtS69Y0ZD0Yow7bgdMl78s5623FHN1jIzupOJCZD2V_/exec';

function escapeTgHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sendToWebhook(payloadObj) {
  const bodyStr = JSON.stringify(payloadObj);
  return fetch(PXL_WEBHOOK_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: bodyStr,
    keepalive: true
  }).catch(err => {
    console.error('Webhook fetch failed, trying sendBeacon:', err);
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([bodyStr], { type: 'text/plain;charset=utf-8' });
        navigator.sendBeacon(PXL_WEBHOOK_URL, blob);
      }
    } catch (e) {}
  });
}

function submitForm(e) {
  if (e) e.preventDefault();
  const form = document.getElementById('audit-form') || document.getElementById('lead-form');
  const success = document.getElementById('form-success');
  
  if (form) {
    const inputs = form.querySelectorAll('input:not([type="checkbox"]), select');
    const name = inputs[0] ? inputs[0].value.trim() : '';
    const contact = inputs[1] ? inputs[1].value.trim() : '';
    const segment = inputs[2] ? inputs[2].value.trim() : '';
    const isInvest = currentModalMode === 'invest' || currentModalMode === 'venture';
    const pageName = window.location.pathname.split('/').pop() || 'index.html';

    const title = isInvest
      ? '💎 НОВАЯ ИНВЕСТИЦИОННАЯ ЗАЯВКА (ВЕНЧУРНЫЙ РАУНД)'
      : '⚡ НОВАЯ ЗАЯВКА НА АУДИТ ВОРОНКИ (PXL STUDIO)';

    const lines = [
      `<b>${title}</b>`,
      '',
      `<b>Имя / Организация:</b> ${escapeTgHtml(name || 'Не указано')}`,
      `<b>Контакт:</b> ${escapeTgHtml(contact || 'Не указан')}`,
      `<b>Категория:</b> ${escapeTgHtml(segment || 'Не указано')}`,
      `<b>Страница:</b> ${escapeTgHtml(pageName)}`,
      `<b>Время:</b> ${new Date().toLocaleString('ru-RU')}`
    ];

    sendToWebhook({
      type: isInvest ? 'Венчур / Инвестиции' : 'Заявка на аудит',
      page: pageName,
      contact: `${name || 'Без имени'} | ${contact || 'Без контакта'}`,
      summary: `Сегмент: ${segment || 'Не указано'}`,
      telegramText: lines.join('\n')
    });
  }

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
onDomReady(() => {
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
  const pdConsent = document.getElementById('survey-pd-consent');
  const pdErr = document.getElementById('pd-error-msg');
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

  if (pdConsent && !pdConsent.checked) {
    if (pdErr) pdErr.classList.remove('hidden');
    pdConsent.focus();
    return;
  }
  if (pdErr) pdErr.classList.add('hidden');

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

// Dynamic Real-Time Survey Counter (Base 58 + increments with each completed survey)
const SURVEY_BASE_COUNT = 58;

function getSurveyCount() {
  try {
    const stored = JSON.parse(localStorage.getItem('pxl_survey_responses') || '[]');
    const extra = Array.isArray(stored) ? stored.length : 0;
    return SURVEY_BASE_COUNT + extra;
  } catch (e) {
    return SURVEY_BASE_COUNT;
  }
}

function updateSurveyCounterUI(animate = false) {
  const el = document.getElementById('survey-counter');
  if (!el) return;
  const count = getSurveyCount();
  el.textContent = count;
  if (animate) {
    el.classList.add('scale-125', 'text-emerald-500', 'dark:text-emerald-400');
    setTimeout(() => {
      el.classList.remove('scale-125', 'text-emerald-500', 'dark:text-emerald-400');
    }, 800);
  }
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
    updateSurveyCounterUI(true);
  } catch (e) {
    console.error('LocalStorage save error:', e);
  }

  // 2. Structured console log
  console.log('Новая анкета селлера (Pxl Studio CustDev):', record);

  // 3. Instant dispatch via Google Apps Script Webhook (works in RF without VPN)
  try {
    const rawZones = payload.processZones || payload.problems;
    const problemsList = Array.isArray(rawZones) && rawZones.length
      ? rawZones.join(', ')
      : (rawZones || 'Не указано');
    const costVal = payload.costImpact || payload.cost || 'Не указано';
    const problemDesc = payload.problemText || payload.painDescription || 'Не заполнено';
    const revenueVal = payload.revenueTier || 'Не указан';
    const triedVal = payload.triedTools || 'Не указано';

    const lines = [
      '📋 <b>НОВАЯ АНКЕТА ИЗ ОПРОСА CUSTDEV (САЙТ PXL STUDIO)</b>',
      '',
      '<b>Контакт клиента:</b> ' + escapeTgHtml(payload.contact || 'Не указан'),
      '<b>Оборот бизнеса в месяц:</b> ' + escapeTgHtml(revenueVal),
      '<b>Оценка потерь маржи:</b> ' + escapeTgHtml(costVal),
      '<b>Зоны рутины и потерь:</b> ' + escapeTgHtml(problemsList),
      '<b>Описание задачи / проблемы:</b> ' + escapeTgHtml(problemDesc),
      '<b>Что пробовали ранее:</b> ' + escapeTgHtml(triedVal),
      '<b>Готовность к 20-мин созвону:</b> ' + (payload.callConsent ? 'Да (согласен на разбор)' : 'Нет (только за бонусом)'),
      '<b>ID анкеты:</b> ' + escapeTgHtml(record.id),
      '<b>Дата отправки:</b> ' + new Date().toLocaleString('ru-RU')
    ];

    sendToWebhook({
      type: 'Опрос CustDev',
      page: window.location.pathname.split('/').pop() || 'index.html',
      contact: payload.contact || 'Не указан',
      summary: `Оборот: ${revenueVal} | Потери: ${costVal} | Зоны: ${problemsList} | Боль: ${problemDesc} | Созвон: ${payload.callConsent ? 'Да' : 'Нет'}`,
      telegramText: lines.join('\n')
    });
  } catch (err) {
    console.error('Dispatch error:', err);
  }
}

// Global console helper
window.getPxlSurveyResponses = function() {
  const data = JSON.parse(localStorage.getItem('pxl_survey_responses') || '[]');
  console.table(data);
  return data;
};

// Viral Link Sharing & Deep-Linking to Survey
function shareSurveyLink(btn) {
  let url = 'https://pxl-studio.ru/#survey';
  try {
    if (window.location && window.location.protocol && window.location.protocol.startsWith('http')) {
      const cleanPath = window.location.pathname.replace(/\/index\.html$/, '');
      url = window.location.origin + cleanPath + '/#survey';
    }
  } catch (e) {}

  function copyViaPrompt() {
    prompt('Скопируйте ссылку на опрос:', url);
  }

  function setCopiedState() {
    if (btn) {
      const originalText = btn.innerHTML;
      btn.innerHTML = '<span>Ссылка скопирована!</span> <span class="text-emerald-500 font-bold">✓</span>';
      btn.classList.add('border-emerald-500', 'text-emerald-600', 'dark:text-emerald-400');
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.classList.remove('border-emerald-500', 'text-emerald-600', 'dark:text-emerald-400');
      }, 2500);
    }
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url)
      .then(setCopiedState)
      .catch(() => copyViaPrompt());
  } else {
    copyViaPrompt();
  }
}

function checkSurveyDeepLink() {
  const hash = (window.location.hash || '').toLowerCase();
  if (hash === '#survey' || hash === '#quiz' || hash === '#research') {
    const surveySection = document.getElementById('survey');
    if (surveySection) {
      surveySection.scrollIntoView({ behavior: 'smooth' });
    }
    setTimeout(() => {
      openCustdevModal();
    }, 450);
  }
}

window.addEventListener('hashchange', checkSurveyDeepLink);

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
  try {
    const glows = document.querySelectorAll('[class*="blur-"]');
    glows.forEach(g => {
      if (/blur-\[(120|130|140|150)px\]/.test(g.className)) {
        g.classList.add('ambient-glow');
      }
    });
  } catch (e) {
    console.warn('initAmbientGlows warning:', e);
  }
}

// Initialize on DOM ready

// 5. Digital Odometer / Rolling Number Counter (Photo 2 Fix)
function initHeroCounterMetrics() {
  const board = document.getElementById('hero-metrics-board');
  if (!board) return;

  const metrics = board.querySelectorAll('.counter-metric');
  if (!metrics.length) return;

  let animFrameId = null;

  function runRollingCounters() {
    if (animFrameId) cancelAnimationFrame(animFrameId);

    const duration = 2000; // 2 seconds of smooth rolling
    const startTime = performance.now();
    const digitReel = [0, 8, 3, 7, 2, 9, 4, 1, 6, 5, 0];

    function step(now) {
      const elapsed = now - startTime;
      const rawProgress = Math.min(elapsed / duration, 1);
      // Quartic ease out: fast exciting spin at start, mechanical deceleration at finish
      const easeProgress = 1 - Math.pow(1 - rawProgress, 4);

      metrics.forEach((el, i) => {
        const target = parseFloat(el.getAttribute('data-target') || '0');
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const spinZero = el.getAttribute('data-spin-zero') === 'true';

        if (spinZero) {
          if (rawProgress < 0.88) {
            const stepIdx = Math.floor(rawProgress * 28 + i * 3) % digitReel.length;
            el.innerText = `${digitReel[stepIdx]}${suffix}`;
          } else {
            el.innerText = `0${suffix}`;
          }
        } else {
          const currentVal = (target * easeProgress).toFixed(decimals);
          el.innerText = `${currentVal}${suffix}`;
        }
      });

      if (rawProgress < 1) {
        animFrameId = requestAnimationFrame(step);
      } else {
        metrics.forEach(el => {
          const target = parseFloat(el.getAttribute('data-target') || '0');
          const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
          const suffix = el.getAttribute('data-suffix') || '';
          el.innerText = `${target.toFixed(decimals)}${suffix}`;
        });
      }
    }

    animFrameId = requestAnimationFrame(step);
  }

  let hasRun = false;
  function triggerOnce() {
    if (hasRun) return;
    hasRun = true;
    runRollingCounters();
  }

  // Trigger on load with slight delay
  setTimeout(triggerOnce, 300);

  // Re-run on scroll into view
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          triggerOnce();
          observer.unobserve(board);
        }
      });
    }, { threshold: 0.15 });

    observer.observe(board);
  }

  // Re-run on click for tactile feel
  board.addEventListener('click', runRollingCounters);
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

// 7. Comprehensive Mobile Navigation System (Hamburger Drawer)
let _pxlLastMenuToggleTs = 0;

function toggleMobileMenu() {
  const now = Date.now();
  if (now - _pxlLastMenuToggleTs < 120) return;
  _pxlLastMenuToggleTs = now;

  const menu = document.getElementById('pxl-mobile-menu');
  const btn = document.getElementById('pxl-mobile-menu-btn');
  if (!menu || !btn) return;

  const isOpen = menu.classList.contains('open');
  if (isOpen) {
    closeMobileMenu();
  } else {
    menu.classList.add('open');
    btn.classList.add('active');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflowY = 'hidden';
  }
}

function closeMobileMenu() {
  const menu = document.getElementById('pxl-mobile-menu');
  const btn = document.getElementById('pxl-mobile-menu-btn');
  if (menu) menu.classList.remove('open');
  if (btn) {
    btn.classList.remove('active');
    btn.setAttribute('aria-expanded', 'false');
  }
  document.body.style.overflowY = '';
}

window.toggleMobileMenu = toggleMobileMenu;
window.closeMobileMenu = closeMobileMenu;

function initMobileNavigation() {
  const header = document.querySelector('header');
  if (!header) return;

  const actionsContainer = header.querySelector('.flex.items-center.gap-3');
  if (!actionsContainer) return;

  // 1. Create Hamburger Button if not present
  if (!document.getElementById('pxl-mobile-menu-btn')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pxl-mobile-menu-btn';
    btn.className = 'md:hidden flex flex-col justify-center items-center w-9 h-9 rounded-full border border-slate-300 dark:border-white/[0.1] bg-slate-100 dark:bg-white/[0.04] text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-white/[0.1] transition-all p-2 focus:outline-none cursor-pointer';
    btn.setAttribute('aria-label', 'Меню навигации');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = `
      <span class="pxl-hamburger-line"></span>
      <span class="pxl-hamburger-line my-1"></span>
      <span class="pxl-hamburger-line"></span>
    `;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleMobileMenu();
    });
    actionsContainer.appendChild(btn);
  }

  // 2. Create Mobile Drawer Overlay in document.body (avoids sticky/backdrop-blur clipping)
  if (!document.getElementById('pxl-mobile-menu')) {
    const menu = document.createElement('div');
    menu.id = 'pxl-mobile-menu';

    const currentPath = window.location.pathname.split('/').pop() || 'index.html';

    const links = [
      { name: 'Решения', href: 'solutions.html', num: '01' },
      { name: 'Тарифы и окупаемость', href: 'pricing.html', num: '02' },
      { name: 'Для кого', href: 'audience.html', num: '03' },
      { name: 'Калькулятор маржи', href: 'calculator.html', num: '04' },
      { name: 'Экосистема Pxl', href: 'ecosystem.html', num: '05' },
      { name: 'Гарантии и сравнение', href: 'trust.html', num: '06' },
      { name: 'Исследования болей', href: 'research.html', num: '07' },
      { name: 'Правовая база (152-ФЗ)', href: 'legal.html', num: '08' }
    ];

    const linksHtml = links.map(item => {
      const isActive = currentPath === item.href;
      return `
        <a href="${item.href}" class="pxl-mobile-link ${isActive ? 'active' : ''}">
          <span class="font-medium">${item.name}</span>
          <span class="text-[11px] font-mono opacity-60">${item.num}</span>
        </a>
      `;
    }).join('');

    menu.innerHTML = `
      <div class="px-5 py-6 max-w-lg mx-auto flex flex-col gap-1.5 font-sans">
        <div class="text-[10px] font-mono text-slate-500 dark:text-neutral-500 uppercase tracking-widest px-3 mb-1">Разделы платформы</div>
        ${linksHtml}
        <div class="my-3 border-t border-slate-200 dark:border-white/[0.08]"></div>
        <div class="flex flex-col gap-2 pt-1">
          <button type="button" onclick="closeMobileMenu(); openModal();" class="w-full py-3 rounded-xl bg-[#0038ff] hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-md text-center flex items-center justify-center gap-2 cursor-pointer">
            <span>Обсудить запуск и смету</span>
            <span>→</span>
          </button>
          <button type="button" onclick="closeMobileMenu(); openCustdevModal();" class="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-800 dark:text-white border border-slate-200 dark:border-white/[0.1] text-xs font-medium transition-all text-center flex items-center justify-center gap-2 cursor-pointer">
            <span>Опрос селлеров (бонус в боте)</span>
            <span>↗</span>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(menu);
  }

  // Close on click outside (guard against double-init)
  if (!window._pxlMobileNavBound) {
    window._pxlMobileNavBound = true;
    document.addEventListener('click', (e) => {
      const menu = document.getElementById('pxl-mobile-menu');
      const btn = document.getElementById('pxl-mobile-menu-btn');
      if (!menu || !btn || !menu.classList.contains('open')) return;
      if (e.target && e.target.closest && (e.target.closest('#pxl-mobile-menu-btn') || e.target.closest('#pxl-mobile-menu'))) {
        return;
      }
      closeMobileMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768) {
        closeMobileMenu();
      }
    });
  }
}

// Bulletproof DOM ready helper (works in file:/// and http/https)
function onDomReady(callback) {
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(callback, 10);
  } else {
    document.addEventListener('DOMContentLoaded', callback);
  }
}

function initRevenueChartAnimation() {
  const card = document.getElementById('revenue-chart-card');
  if (!card) return;

  const triggerAnim = () => {
    card.classList.remove('chart-animated');
    void card.offsetWidth; // force reflow for clean replay
    card.classList.add('chart-animated');
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          triggerAnim();
          observer.unobserve(card);
        }
      });
    }, { threshold: 0.25 });
    observer.observe(card);
  } else {
    setTimeout(triggerAnim, 300);
  }

  // Click card to replay animation
  card.addEventListener('click', triggerAnim);
}

onDomReady(() => {
  // Mobile navigation initialized across all pages
  try { initMobileNavigation(); } catch (e) { console.error('Mobile nav error:', e); }
  // Revenue chart animation
  try { initRevenueChartAnimation(); } catch (e) { console.error('Chart anim error:', e); }
  // Hero counters called first with guaranteed error shielding
  try { initHeroCounterMetrics(); } catch (e) { console.error('Hero metrics counter error:', e); }
  try { updateSurveyCounterUI(); } catch (e) {}
  try { checkSurveyDeepLink(); } catch (e) {}
  try { initScrollReveal(); } catch (e) { console.error('Scroll reveal error:', e); }
  try { initSpotlightHover(); } catch (e) { console.error('Spotlight error:', e); }
  try { initLiveSolariTicker(); } catch (e) { console.error('Solari ticker error:', e); }
  try { initAmbientGlows(); } catch (e) { console.error('Ambient glow error:', e); }
  try { initCookieConsent(); } catch (e) { console.error('Cookie error:', e); }
  try { if (typeof updateThemeToggleUI === 'function') updateThemeToggleUI(); } catch (e) {}
});
