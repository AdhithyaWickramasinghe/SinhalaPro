import { singlishToSinhala } from './engine/singlish.js';
import { KEYMAP_DATA } from './components/keymap.js';
import { QUICK_PHRASES } from './components/phrases.js';
import { getHistory, saveToHistory, clearHistory } from './components/history.js';
import {
  getAllFonts,
  addCustomFont,
  removeCustomFont,
  getActiveFont,
  setActiveFont,
  injectFontFace,
  loadSavedCustomFonts
} from './components/fonts.js';

// DOM Elements
const singlishInput = document.getElementById('singlish-input');
const sinhalaOutput = document.getElementById('sinhala-output');
const singlishCount = document.getElementById('singlish-count');
const sinhalaCount = document.getElementById('sinhala-count');
const phrasesContainer = document.getElementById('phrases-container');
const historyContainer = document.getElementById('history-container');

// Font DOM Elements
const fontSelect = document.getElementById('font-select');
const btnAddFont = document.getElementById('btn-add-font');
const fontModal = document.getElementById('font-modal');
const btnCloseFontModal = document.getElementById('btn-close-font-modal');
const btnSaveFontFile = document.getElementById('btn-save-font-file');
const btnSaveWebFont = document.getElementById('btn-save-web-font');
const customFontNameInput = document.getElementById('custom-font-name');
const customFontFileInput = document.getElementById('custom-font-file');
const webFontNameInput = document.getElementById('web-font-name');
const webFontUrlInput = document.getElementById('web-font-url');
const customFontsContainer = document.getElementById('custom-fonts-container');

// General Buttons
const btnCopy = document.getElementById('btn-copy');
const btnClear = document.getElementById('btn-clear');
const btnSample = document.getElementById('btn-sample');
const btnDownload = document.getElementById('btn-download');
const btnSpeak = document.getElementById('btn-speak');
const btnTheme = document.getElementById('btn-theme');
const btnKeymap = document.getElementById('btn-keymap');
const btnCloseModal = document.getElementById('btn-close-modal');
const keymapModal = document.getElementById('keymap-modal');
const tabContent = document.getElementById('tab-content');
const btnClearHistory = document.getElementById('btn-clear-history');
const btnFontInc = document.getElementById('btn-font-inc');
const btnFontDec = document.getElementById('btn-font-dec');

let currentFontSize = 1.15;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  loadSavedCustomFonts();
  initFontSelector();
  initPhrases();
  renderHistory();
  renderKeymapTab('vowels');
  setupEventListeners();

  // Load saved theme
  const savedTheme = localStorage.getItem('sinhala_pro_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
});

// Font Management Functions
function initFontSelector() {
  const allFonts = getAllFonts();
  fontSelect.innerHTML = '';

  allFonts.forEach(font => {
    const option = document.createElement('option');
    option.value = font.family;
    option.textContent = font.name;
    fontSelect.appendChild(option);
  });

  const activeFamily = getActiveFont();
  fontSelect.value = activeFamily;
  applyFont(activeFamily);

  renderCustomFontList();
}

function applyFont(fontFamily) {
  sinhalaOutput.style.fontFamily = fontFamily;
  setActiveFont(fontFamily);
}

function renderCustomFontList() {
  const allFonts = getAllFonts();
  const customFonts = allFonts.filter(f => f.type !== 'builtin');

  if (customFonts.length === 0) {
    customFontsContainer.innerHTML = `<p style="font-size:0.82rem; color:var(--text-muted);">No custom fonts added yet.</p>`;
    return;
  }

  customFontsContainer.innerHTML = '';
  customFonts.forEach(font => {
    const item = document.createElement('div');
    item.className = 'custom-font-item';
    item.innerHTML = `
      <div>
        <strong style="font-size:0.9rem;">${escapeHtml(font.name)}</strong>
        <p style="font-size:0.78rem; color:var(--text-muted);">${font.type === 'file' ? 'Local Font File' : 'Web Font URL'}</p>
      </div>
      <button class="btn-icon btn-delete-font" data-id="${font.id}" title="Remove Font" style="width:32px; height:32px; color:var(--accent-rose);">
        &times;
      </button>
    `;

    item.querySelector('.btn-delete-font').addEventListener('click', () => {
      removeCustomFont(font.id);
      initFontSelector();
      showToast(`Removed font: ${font.name}`);
    });

    customFontsContainer.appendChild(item);
  });
}

// Real-time conversion & count updates
function handleInput() {
  const text = singlishInput.value;
  const converted = singlishToSinhala(text);
  sinhalaOutput.value = converted;

  updateCounts();

  // Debounced save to history
  if (window.historyTimeout) clearTimeout(window.historyTimeout);
  window.historyTimeout = setTimeout(() => {
    if (text.trim().length > 3) {
      saveToHistory(text, converted);
      renderHistory();
    }
  }, 1200);
}

function updateCounts() {
  const inText = singlishInput.value;
  const inWords = inText.trim() ? inText.trim().split(/\s+/).length : 0;
  singlishCount.textContent = `${inText.length} characters | ${inWords} words`;

  const outText = sinhalaOutput.value;
  const outWords = outText.trim() ? outText.trim().split(/\s+/).length : 0;
  sinhalaCount.textContent = `${outText.length} characters | ${outWords} words`;
}

// Quick Phrases Setup
function initPhrases() {
  QUICK_PHRASES.forEach(p => {
    const chip = document.createElement('button');
    chip.className = 'phrase-chip';
    chip.textContent = `${p.label} (${p.singlish})`;
    chip.addEventListener('click', () => {
      singlishInput.value = singlishInput.value ? singlishInput.value + " " + p.singlish : p.singlish;
      handleInput();
      singlishInput.focus();
      showToast(`Inserted phrase: ${p.label}`);
    });
    phrasesContainer.appendChild(chip);
  });
}

// Render History
function renderHistory() {
  const history = getHistory();
  if (history.length === 0) {
    historyContainer.innerHTML = `<div style="padding:1rem; text-align:center; color:var(--text-muted); font-size:0.88rem;">No saved history yet. Type above to auto-save phrases.</div>`;
    return;
  }

  historyContainer.innerHTML = '';
  history.forEach(item => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <div class="history-text">
        <span class="history-sinhala">${escapeHtml(item.sinhala)}</span>
        <span class="history-singlish">${escapeHtml(item.singlish)} (${item.timestamp})</span>
      </div>
      <button class="btn-icon" title="Copy Sinhala" style="width:32px; height:32px;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      </button>
    `;
    div.querySelector('button').addEventListener('click', (e) => {
      e.stopPropagation();
      navigator.clipboard.writeText(item.sinhala);
      showToast('Copied from history!');
    });
    div.addEventListener('click', () => {
      singlishInput.value = item.singlish;
      handleInput();
      showToast('Restored phrase to editor');
    });
    historyContainer.appendChild(div);
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, function(m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
  });
}

// Keymap Modal Tabs
function renderKeymapTab(tabKey) {
  const items = KEYMAP_DATA[tabKey] || [];
  tabContent.innerHTML = '';
  items.forEach(item => {
    const cell = document.createElement('div');
    cell.className = 'keymap-cell';
    cell.innerHTML = `
      <span class="code">${item.code}</span>
      <span class="char">${item.char}</span>
    `;
    tabContent.appendChild(cell);
  });
}

// Event Listeners
function setupEventListeners() {
  singlishInput.addEventListener('input', handleInput);

  // Font Selection Event
  fontSelect.addEventListener('change', (e) => {
    applyFont(e.target.value);
    showToast('Changed Sinhala font style!');
  });

  // Open / Close Custom Font Modal
  btnAddFont.addEventListener('click', () => {
    fontModal.classList.add('active');
  });

  btnCloseFontModal.addEventListener('click', () => {
    fontModal.classList.remove('active');
  });

  fontModal.addEventListener('click', (e) => {
    if (e.target === fontModal) fontModal.classList.remove('active');
  });

  // Handle Font File Upload
  btnSaveFontFile.addEventListener('click', () => {
    const name = customFontNameInput.value.trim();
    const file = customFontFileInput.files[0];

    if (!name || !file) {
      showToast('Please enter a font name and select a file!');
      return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
      const dataUrl = e.target.result;
      const fontFamily = `'${name}', sans-serif`;

      injectFontFace(name, dataUrl);

      const fontObj = {
        id: `custom-file-${Date.now()}`,
        name: `${name} (Local File)`,
        family: fontFamily,
        src: dataUrl,
        type: 'file'
      };

      addCustomFont(fontObj);
      initFontSelector();
      fontSelect.value = fontFamily;
      applyFont(fontFamily);

      customFontNameInput.value = '';
      customFontFileInput.value = '';
      fontModal.classList.remove('active');
      showToast(`Added custom font: ${name}!`);
    };

    reader.readAsDataURL(file);
  });

  // Handle Web Font URL Add
  btnSaveWebFont.addEventListener('click', () => {
    const name = webFontNameInput.value.trim();
    const url = webFontUrlInput.value.trim();

    if (!name || !url) {
      showToast('Please enter family name and CSS URL!');
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    document.head.appendChild(link);

    const fontFamily = `'${name}', sans-serif`;

    const fontObj = {
      id: `custom-web-${Date.now()}`,
      name: `${name} (Web Font)`,
      family: fontFamily,
      src: url,
      type: 'url'
    };

    addCustomFont(fontObj);
    initFontSelector();
    fontSelect.value = fontFamily;
    applyFont(fontFamily);

    webFontNameInput.value = '';
    webFontUrlInput.value = '';
    fontModal.classList.remove('active');
    showToast(`Added web font: ${name}!`);
  });

  // Utility Actions
  btnCopy.addEventListener('click', () => {
    if (!sinhalaOutput.value) return;
    navigator.clipboard.writeText(sinhalaOutput.value);
    showToast('Copied Sinhala text to clipboard!');
  });

  btnClear.addEventListener('click', () => {
    singlishInput.value = '';
    sinhalaOutput.value = '';
    updateCounts();
    singlishInput.focus();
    showToast('Cleared editor');
  });

  btnSample.addEventListener('click', () => {
    singlishInput.value = "subha dawasak obata, mama sinhalapro eken type karana wachanayak. shri lankawata sthuthi!";
    handleInput();
    showToast('Loaded sample text');
  });

  btnDownload.addEventListener('click', () => {
    const text = sinhalaOutput.value;
    if (!text) {
      showToast('No text to download!');
      return;
    }
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sinhala_text_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded TXT document!');
  });

  btnSpeak.addEventListener('click', () => {
    const text = sinhalaOutput.value;
    if (!text) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
      showToast('Reading text aloud...');
    } else {
      showToast('Speech synthesis not supported in this browser');
    }
  });

  // Font adjusters
  btnFontInc.addEventListener('click', () => {
    if (currentFontSize < 2.5) {
      currentFontSize += 0.1;
      sinhalaOutput.style.fontSize = `${currentFontSize}rem`;
      singlishInput.style.fontSize = `${currentFontSize}rem`;
    }
  });

  btnFontDec.addEventListener('click', () => {
    if (currentFontSize > 0.8) {
      currentFontSize -= 0.1;
      sinhalaOutput.style.fontSize = `${currentFontSize}rem`;
      singlishInput.style.fontSize = `${currentFontSize}rem`;
    }
  });

  // Theme Toggle
  btnTheme.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('sinhala_pro_theme', newTheme);
    showToast(`Switched to ${newTheme} mode`);
  });

  // Keymap Modal open/close
  btnKeymap.addEventListener('click', () => {
    keymapModal.classList.add('active');
  });

  btnCloseModal.addEventListener('click', () => {
    keymapModal.classList.remove('active');
  });

  keymapModal.addEventListener('click', (e) => {
    if (e.target === keymapModal) keymapModal.classList.remove('active');
  });

  // Tab switching in modal
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderKeymapTab(btn.dataset.tab);
    });
  });

  // Clear history
  btnClearHistory.addEventListener('click', () => {
    clearHistory();
    renderHistory();
    showToast('Cleared typing history');
  });
}

// Toast Notifications
function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
    <span>${escapeHtml(message)}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}
