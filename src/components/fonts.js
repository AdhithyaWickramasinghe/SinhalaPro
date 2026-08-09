/**
 * Font Manager Component
 * Handles built-in Sinhala fonts and dynamically added custom local/web fonts.
 */

const STORAGE_FONTS_KEY = "sinhala_pro_custom_fonts";
const STORAGE_ACTIVE_FONT_KEY = "sinhala_pro_active_font";

// Popular built-in Sinhala Web Fonts
export const DEFAULT_FONTS = [
  { id: "noto-sans-sinhala", name: "Noto Sans Sinhala (Clean Sans)", family: "'Noto Sans Sinhala', sans-serif", type: "builtin" },
  { id: "abhaya-libre", name: "Abhaya Libre (Classic Serif)", family: "'Abhaya Libre', serif", type: "builtin" },
  { id: "noto-serif-sinhala", name: "Noto Serif Sinhala (Modern Serif)", family: "'Noto Serif Sinhala', serif", type: "builtin" },
  { id: "inter", name: "Inter / System Sans", family: "'Inter', sans-serif", type: "builtin" }
];

export function getCustomFonts() {
  try {
    const data = localStorage.getItem(STORAGE_FONTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load custom fonts", e);
    return [];
  }
}

export function getAllFonts() {
  const custom = getCustomFonts();
  return [...DEFAULT_FONTS, ...custom];
}

export function addCustomFont(fontData) {
  // fontData: { id, name, family, src, type: 'file' | 'url' }
  const existing = getCustomFonts();
  const updated = [...existing.filter(f => f.id !== fontData.id), fontData];
  try {
    localStorage.setItem(STORAGE_FONTS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save custom font", e);
  }
}

export function removeCustomFont(fontId) {
  const existing = getCustomFonts();
  const updated = existing.filter(f => f.id !== fontId);
  try {
    localStorage.setItem(STORAGE_FONTS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to remove custom font", e);
  }
}

export function getActiveFont() {
  return localStorage.getItem(STORAGE_ACTIVE_FONT_KEY) || DEFAULT_FONTS[0].family;
}

export function setActiveFont(family) {
  try {
    localStorage.setItem(STORAGE_ACTIVE_FONT_KEY, family);
  } catch (e) {
    console.error("Failed to save active font", e);
  }
}

/**
 * Dynamically injects a @font-face style rule into the document
 */
export function injectFontFace(fontName, fontDataUrl) {
  const styleId = `font-style-${fontName.replace(/[^a-zA-Z0-9]/g, '-')}`;
  if (document.getElementById(styleId)) return;

  const styleTag = document.createElement('style');
  styleTag.id = styleId;
  styleTag.textContent = `
    @font-face {
      font-family: '${fontName}';
      src: url('${fontDataUrl}');
      font-display: swap;
    }
  `;
  document.head.appendChild(styleTag);
}

/**
 * Loads all saved custom fonts into DOM head
 */
export function loadSavedCustomFonts() {
  const custom = getCustomFonts();
  custom.forEach(f => {
    if (f.src && f.type === 'file') {
      injectFontFace(f.name, f.src);
    } else if (f.src && f.type === 'url') {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = f.src;
      document.head.appendChild(link);
    }
  });
}
