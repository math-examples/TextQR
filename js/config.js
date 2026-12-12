/* ===== js/config.js ===== */
var TextQR = TextQR || {};
TextQR.Config = (function() {
var defaults = {
theme: 'neutral',
historyEnabled: true,
hapticEnabled: true,
maxHistory: 50,
logoType: 'none',
logoText: '✨',
logoImage: null,
logoShape: 'circle',
language: 'en'
};

// Detect browser language → 'zh' or 'en'
function detectLanguage() {
var lang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
return lang.indexOf('zh') === 0 ? 'zh' : 'en';
}

// First-run language initialization (only runs if no language saved)
function initLanguage() {
if (!get('language')) {
set('language', detectLanguage());
}
}

function get(key) {
try { return localStorage.getItem('textqr_' + key); }
catch(e) { return null; }
}

function set(key, value) {
try { localStorage.setItem('textqr_' + key, value); }
catch(e) { console.warn('[TextQR] Failed to save to localStorage:', e); }
}

function getTheme() { return get('theme') || defaults.theme; }

function getBool(key) {
var v = get(key);
if (v === null) return defaults[key];
return v === 'true';
}

function getJSON(key) {
try { var v = get(key); return v ? JSON.parse(v) : defaults[key]; }
catch(e) { return defaults[key]; }
}

function setJSON(key, value) {
try { set(key, JSON.stringify(value)); }
catch(e) { console.warn('[TextQR] Failed to save JSON to localStorage:', e); }
}

function getHistory() { return getJSON('history_data') || []; }

function setHistory(data) { setJSON('history_data', data.slice(0, defaults.maxHistory)); }

return {
defaults: defaults,
initLanguage: initLanguage, // ← exposed for app.js boot
get: function(key) {
if (key === 'theme') return getTheme();
if (key === 'historyEnabled') return getBool('historyEnabled');
if (key === 'hapticEnabled') return getBool('hapticEnabled');
if (key === 'history') return getHistory();
if (key === 'language') return get('language') || defaults.language;
// For logo/image (stored as strings, not JSON)
if (key === 'logoImage') return get('logoImage');
// For everything else try get, fallback to defaults
var v = get(key);
return v !== null ? v : defaults[key];
},
set: function(key, value) {
if (key === 'history') { setHistory(value); }
else { set(key, value); }
},
getHistory: getHistory,
setHistory: setHistory
};
})();

// Debounce utility (added for performance)
TextQR.debounce = function(func, wait) {
var timeout;
return function() {
var context = this, args = arguments;
clearTimeout(timeout);
timeout = setTimeout(function() { func.apply(context, args); }, wait);
};
};