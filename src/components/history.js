/**
 * Typing History Manager using LocalStorage
 */

const HISTORY_KEY = "sinhala_pro_history";

export function getHistory() {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to read history", e);
    return [];
  }
}

export function saveToHistory(singlish, sinhala) {
  if (!singlish.trim() || !sinhala.trim()) return;

  const history = getHistory();
  // Don't add duplicate of most recent entry
  if (history.length > 0 && history[0].singlish === singlish) return;

  const newItem = {
    id: Date.now().toString(),
    singlish: singlish.trim(),
    sinhala: sinhala.trim(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  const updated = [newItem, ...history.filter(h => h.singlish !== singlish)].slice(0, 15);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save history", e);
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.error("Failed to clear history", e);
  }
}
